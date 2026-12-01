import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNames, draw, usernameFor, normalizeUsername, loginCandidates } from '../docs/santa-core.js';
import { runDraw, activate, openPortal, needsNewPassword } from '../docs/flow.js';
import { createFakeStore } from './fake-store.mjs';

const BASE = 'https://example.github.io/cci-santa/';
const META = { e: 'CCI Gizli Şaxta Baba', b: '30 AZN', d: '27.12.2026' };
const pw = row => `Sifre-uzun-${row.username}`;
const activateAll = async (db, ev, rows) => {
  const out = {};
  for (const row of rows) out[row.name] = await activate(db.client(), ev, row.username, row.code, pw(row));
  return out;
};

test('parseNames / draw basics', () => {
  assert.deepEqual(parseNames(' A \n\nB\nC '), ['A', 'B', 'C']);
  assert.throws(() => parseNames('Əli\nəli'), /təkrar/);
  assert.throws(() => draw(['A', 'B']), /3/);
  for (const p of draw(['A', 'B', 'C', 'D'])) assert.notEqual(p.giver, p.receiver);
});

test('35 people: activate, then log in with own password; one receiver each, never self', async () => {
  const db = createFakeStore();
  const names = Array.from({ length: 35 }, (_, i) => `İşçi${i + 1} Əliyev`);
  const res = await runDraw(db.client(), names, META, BASE);
  assert.equal(res.link, `${BASE}#${res.ev}`);
  assert.deepEqual(res.people.map(p => p.name), names);
  assert.equal(new Set(res.people.map(p => p.username)).size, 35);
  await activateAll(db, res.ev, res.people);

  const seen = new Map();
  for (const row of res.people) {
    const p = await openPortal(db.client(), res.ev, row.username, pw(row));
    assert.equal(p.me, row.name);
    assert.notEqual(p.receiver, row.name);
    assert.deepEqual(p.meta, META);
    seen.set(row.name, p.receiver);
  }
  assert.equal(new Set(seen.values()).size, 35);
});

test('first-login name is one-time: after activation it no longer works', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['A', 'B', 'C'], META, BASE);
  const [row, row2] = res.people;
  await activate(db.client(), res.ev, row.username, row.code, 'menim-sifrem');
  await assert.rejects(activate(db.client(), res.ev, row.username, row.code, 'basqa-sifre'), /ilk giriş|ad səhv/i);
  await assert.rejects(openPortal(db.client(), res.ev, row.username, row.code), /səhv/);
  // if someone else burned a code first, the real person sees it immediately
  await activate(db.client(), res.ev, row2.username, row2.code, 'ogurlanmis1');
  await assert.rejects(activate(db.client(), res.ev, row2.username, row2.code, 'esl-sifre-1'), /artıq edilib/);
});

test('wrong password / unknown user / bad event are rejected; typed full name works', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['Aysel Məmmədova', 'B', 'C'], META, BASE);
  const row = res.people[0];
  await activate(db.client(), res.ev, row.username, row.code, 'menim-sifrem');
  await assert.rejects(openPortal(db.client(), res.ev, row.username, 'yanlis-sifre'), /səhv/);
  await assert.rejects(openPortal(db.client(), res.ev, 'kimse', 'menim-sifrem'), /səhv/);
  await assert.rejects(openPortal(db.client(), 'garbage', row.username, 'menim-sifrem'));
  assert.equal((await openPortal(db.client(), res.ev, ' Aysel Məmmədova ', 'menim-sifrem')).me, 'Aysel Məmmədova');
});

test('password rules on activation', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['A', 'B', 'C'], META, BASE);
  const row = res.people[0];
  await assert.rejects(activate(db.client(), res.ev, row.username, row.code, 'qisa'), /8/);
  await assert.rejects(activate(db.client(), res.ev, row.username, row.code, row.code), /fərqli/);
  await assert.rejects(activate(db.client(), res.ev, row.username, 'Yanlisad', 'menim-sifrem'), /ilk giriş|ad səhv/i);
});

test('wishlist: only my Santa reads it, works in any activation order, editable', async () => {
  const db = createFakeStore();
  const names = ['A1', 'B2', 'C3', 'D4', 'E5'];
  const res = await runDraw(db.client(), names, META, BASE);
  const rowC = res.people.find(p => p.name === 'C3');
  const c3 = await activate(db.client(), res.ev, rowC.username, rowC.code, pw(rowC)); // before their Santa
  await c3.saveMyWish('Kofe dəsti');
  await c3.saveMyWish('Kofe dəsti və şokolad');
  assert.equal(await c3.loadMyWish(), 'Kofe dəsti və şokolad');

  const portals = await activateAll(db, res.ev, res.people.filter(p => p.name !== 'C3'));
  portals.C3 = c3;
  const santaOfC = names.find(n => portals[n].receiver === 'C3');
  assert.equal(await portals[santaOfC].loadReceiverWish(), 'Kofe dəsti və şokolad');
  for (const n of names) if (n !== santaOfC) assert.notEqual(await portals[n].loadReceiverWish(), 'Kofe dəsti və şokolad');
  assert.equal(await portals.A1.loadMyWish(), '');
});

test('rules: a user can write only their own wishlist and cannot take over another', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['A', 'B', 'C', 'D'], META, BASE);
  await activateAll(db, res.ev, res.people);
  const c = db.client();
  await openPortal(c, res.ev, res.people[0].username, pw(res.people[0])); // c is signed in as A
  const wids = [...db.docs.keys()].filter(k => k.includes('/o/')).map(k => k.split('/')[3]);
  let wrote = 0;
  for (const wid of wids) { try { await c.putWish(res.ev, wid, 'x'); wrote++; } catch { /* denied */ } }
  assert.equal(wrote, 1); // only A's own list
  let tookOver = 0;
  for (const wid of wids) { try { await c.putOwner(res.ev, wid, 'someone'); tookOver++; } catch { /* denied */ } }
  assert.equal(tookOver, 1); // only A's own owner record (harmless: A gives away own list)
});

test('database holds no names, usernames, pairs, wishes or event details in plain form', async () => {
  const db = createFakeStore();
  const names = ['Aysel Məmmədova', 'Rəşad Hüseynov', 'Nigar Əliyeva', 'Cavanşir Quliyev'];
  const res = await runDraw(db.client(), names, META, BASE);
  const portals = await activateAll(db, res.ev, res.people);
  await portals['Aysel Məmmədova'].saveMyWish('Qırmızı termos və kitab');
  const dump = db.dump(); // ciphertext is random base64, so compare case-sensitively
  for (const n of names) for (const part of n.split(' ')) assert.ok(!dump.includes(part), `leak: ${part}`);
  for (const r of res.people) for (const part of r.username.split('.')) assert.ok(!dump.includes(part), `leak: ${part}`);
  for (const w of ['termos', '30 AZN', 'Şaxta', '27.12.2026']) assert.ok(!dump.includes(w), `leak: ${w}`);
});

test('wishlist length is limited', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['A', 'B', 'C'], META, BASE);
  const p = await activate(db.client(), res.ev, res.people[0].username, res.people[0].code, 'menim-sifrem');
  await assert.rejects(p.saveMyWish('x'.repeat(1001)), /1000/);
});

test('usernames: official passport-style latin, unique', () => {
  const taken = new Set();
  assert.equal(usernameFor('Cavanşir Quliyev', taken), 'javanshir.guliyev');
  assert.equal(usernameFor('Şəhla Əliyeva', taken), 'shahla.aliyeva');
  assert.equal(usernameFor('Shahla Aliyeva', taken), 'shahla.aliyeva2');
  assert.equal(usernameFor('Çingiz Ömərov', taken), 'chingiz.omarov');
  assert.equal(usernameFor('İlqar Ağayev', taken), 'ilgar.aghayev');
  assert.equal(usernameFor('Xəyal Cəfərov', taken), 'khayal.jafarov');
  assert.equal(usernameFor('Sadıq Məmmədov', taken), 'sadig.mammadov');
  assert.equal(usernameFor('Rüstəm Qəhrəmanov-Əli', taken), 'rustam.gahramanov.ali');
  assert.equal(normalizeUsername('  Şəhla Əliyeva '), 'shahla.aliyeva');
  // what people may type: Azerbaijani spelling or the English username itself
  assert.ok(loginCandidates('Cavanşir Quliyev').includes('javanshir.guliyev'));
  assert.ok(loginCandidates('javanshir.guliyev').includes('javanshir.guliyev'));
  assert.ok(loginCandidates('JAVANSHIR.GULIYEV').includes('javanshir.guliyev'));
  assert.ok(loginCandidates('Javanshir').includes('javanshir'));
  assert.ok(loginCandidates('Cavanşir').includes('javanshir'));
});

test('login works with Azerbaijani or English spelling of username and first name', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['Cavanşir Quliyev', 'Xəyal Cəfərov', 'Aysel Məmmədova'], META, BASE);
  assert.deepEqual(res.people.map(p => p.username), ['javanshir.guliyev', 'khayal.jafarov', 'aysel.mammadova']);
  const p = await activate(db.client(), res.ev, 'Cavanşir Quliyev', 'Javanshir', 'menim-sifrem');
  assert.equal(p.me, 'Cavanşir Quliyev');
  assert.equal((await openPortal(db.client(), res.ev, 'javanshir.guliyev', 'menim-sifrem')).me, 'Cavanşir Quliyev');
  assert.equal((await openPortal(db.client(), res.ev, 'Cavanşir Quliyev', 'menim-sifrem')).me, 'Cavanşir Quliyev');
  assert.equal((await activate(db.client(), res.ev, 'khayal.jafarov', 'Xəyal', 'menim-sifrem')).me, 'Xəyal Cəfərov');
});

test('first login uses the person\'s own first name, typed in any reasonable form', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['Şəhla Əliyeva', 'Aysel Məmmədova', 'Çingiz Ömərov'], META, BASE);
  assert.deepEqual(res.people.map(p => p.code), ['Shahla', 'Aysel', 'Chingiz']);
  const [s, a, c] = res.people;
  assert.equal((await activate(db.client(), res.ev, s.username, 'shahla', 'menim-sifrem')).me, 'Şəhla Əliyeva');
  assert.equal((await activate(db.client(), res.ev, a.username, ' AYSEL ', 'menim-sifrem')).me, 'Aysel Məmmədova');
  // new password may not be the name itself
  await assert.rejects(activate(db.client(), res.ev, c.username, 'Çingiz', 'çingiz'), /8|fərqli/);
  await assert.rejects(activate(db.client(), res.ev, c.username, 'Çingiz', 'abc1234'), /8/);
  await assert.rejects(activate(db.client(), res.ev, c.username, 'Çingiz', 'Chingiz!'), /fərqli|addan/);
  // wrong name fails
  await assert.rejects(activate(db.client(), res.ev, c.username, 'Aysel', 'menim-sifrem'), /səhv/);
});

test('single login form: name as first password is detected, then a new password is required', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['Cavanşir Quliyev', 'Aysel Məmmədova', 'Nigar Əliyeva'], META, BASE);
  // first time: password field contains the first name
  assert.equal(res.people[0].code, 'Javanshir');
  assert.equal(await needsNewPassword(db.client(), res.ev, 'javanshir.guliyev', 'Javanshir'), true);
  assert.equal(await needsNewPassword(db.client(), res.ev, 'javanshir.guliyev', 'Cavanşir'), true);
  assert.equal(await needsNewPassword(db.client(), res.ev, 'javanshir.guliyev', 'Yanlis'), false);
  const p = await activate(db.client(), res.ev, 'javanshir.guliyev', 'Cavanşir', 'menim-sifrem');
  assert.equal(p.me, 'Cavanşir Quliyev');
  // afterwards the name no longer counts as a first login, the own password works
  assert.equal(await needsNewPassword(db.client(), res.ev, 'javanshir.guliyev', 'Cavanşir'), false);
  assert.equal((await openPortal(db.client(), res.ev, 'javanshir.guliyev', 'menim-sifrem')).me, 'Cavanşir Quliyev');
});

test('a re-draw can keep the same event id (same link)', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['A', 'B', 'C'], META, BASE, () => {}, 'SameEvent123');
  assert.equal(res.ev, 'SameEvent123');
  assert.equal(res.link, `${BASE}#SameEvent123`);
});

test('first password (the name, in any case or spelling) never opens the portal directly', async () => {
  const db = createFakeStore();
  const res = await runDraw(db.client(), ['Cavanşir Quliyev', 'Aysel Məmmədova', 'Nigar Əliyeva'], META, BASE);
  for (const typed of ['javanshir', 'Javanshir', 'JAVANSHIR', 'Cavanşir', ' javanshir ']) {
    await assert.rejects(openPortal(db.client(), res.ev, 'javanshir.guliyev', typed));
    assert.equal(await needsNewPassword(db.client(), res.ev, 'javanshir.guliyev', typed), true);
  }
  // after setting a real password, that password opens the portal
  await activate(db.client(), res.ev, 'javanshir.guliyev', 'javanshir', 'menim-sifrem');
  assert.equal((await openPortal(db.client(), res.ev, 'javanshir.guliyev', 'menim-sifrem')).me, 'Cavanşir Quliyev');
});
