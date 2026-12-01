// Draw, first-login activation and participant portal on top of a store
// (Firebase in the site, an in-memory fake in tests).
import {
  draw, deriveIdentity, seal, open, randomToken, usernameFor,
  parseEvent, secretFromLogin, normalizeUsername, loginCandidates, MAX_WISH,
} from './santa-core.js?v=5';

export const MIN_PASSWORD = 8;
const firstName = name => String(name).trim().split(/\s+/)[0];
const str = (v, n) => String(v ?? '').slice(0, n);
const identity = async (ev, username, secret) => deriveIdentity(await secretFromLogin(ev, username, secret));

// Tries every reading of what was typed; returns the first account that signs in.
async function signInAny(store, ev, usernames, secrets) {
  for (const u of usernames) for (const k of secrets) {
    const id = await identity(ev, u, k);
    try { return { id, uid: await store.signIn(id.email, id.password), username: u }; } catch { /* next */ }
  }
  return null;
}

// Creates one activation account per person (username + their first name for the first login),
// then writes each
// giver's encrypted assignment. Returns { ev, link, people: [{ name, username, code }] }.
// Pairs are never returned or shown.
export async function runDraw(store, names, meta, base, onProgress = () => {}, keepEvent = null) {
  const ev = keepEvent ? parseEvent(keepEvent) : randomToken(9); // 12 chars
  const m = { e: str(meta.e, 80), b: str(meta.b, 80), d: str(meta.d, 80) };
  const people = new Map();
  const taken = new Set();
  const total = names.length * 2;
  let step = 0;

  for (const name of names) {
    const username = usernameFor(name, taken);
    const key = normalizeUsername(firstName(name));              // e.g. "javanshir"
    const code = key.charAt(0).toUpperCase() + key.slice(1);     // first password shown: "Javanshir"
    const id = await identity(ev, username, key);
    const uid = await store.createUser(id.email, id.password);
    const wid = randomToken(12);             // id of this person's wishlist
    const wk = randomToken(32);              // key of this person's wishlist
    await store.putOwner(ev, wid, uid);
    people.set(name, { username, code, id, uid, wid, wk });
    onProgress(++step, total);
  }

  for (const { giver, receiver } of draw(names)) {
    const g = people.get(giver), r = people.get(receiver);
    await store.signIn(g.id.email, g.id.password);
    const payload = { me: giver, r: receiver, rw: r.wid, rk: r.wk, mw: g.wid, mk: g.wk, m };
    await store.putAssignment(ev, g.uid, await seal(g.id.assignKey, payload));
    onProgress(++step, total);
  }

  return {
    ev, link: `${base}#${ev}`,
    people: names.map(name => { const p = people.get(name); return { name, username: p.username, code: p.code }; }),
  };
}

// First login: username + one-time code + the person's own new password.
// Moves the assignment to the new password, then burns the code.
export async function activate(store, event, username, code, newPw) {
  const ev = parseEvent(event);
  const nameKeys = loginCandidates(code);
  if (loginCandidates(newPw).some(k => nameKeys.includes(k))) throw new Error('Yeni şifrə adından fərqli olmalıdır');
  if (String(newPw).length < MIN_PASSWORD) throw new Error(`Şifrə ən azı ${MIN_PASSWORD} simvol olmalıdır`);

  const hit = await signInAny(store, ev, loginCandidates(username), nameKeys);
  if (!hit) throw new Error('İstifadəçi adı və ya ad səhvdir, yaxud ilk giriş artıq edilib');
  const { id: a, uid: uidA } = hit;
  const sealed = await store.getAssignment(ev, uidA);
  if (!sealed) throw new Error('İlk giriş artıq edilib');
  const payload = await open(a.assignKey, sealed);

  const b = await identity(ev, hit.username, newPw);
  let uidB;
  try { uidB = await store.createUser(b.email, b.password); }
  catch (e) {
    if (!/email-already-in-use/.test(e?.code || e?.message || '')) throw e;
    uidB = await store.signIn(b.email, b.password); // retry after an interrupted activation
  }
  if (!(await store.getAssignment(ev, uidB))) {
    await store.putAssignment(ev, uidB, await seal(b.assignKey, payload));
  }

  await store.signIn(a.email, a.password);
  await store.putOwner(ev, payload.mw, uidB);
  await store.deleteAssignment(ev, uidA);
  await store.deleteCurrentUser(); // the code no longer works

  return openPortal(store, ev, hit.username, newPw);
}

export async function openPortal(store, event, username, password) {
  const ev = parseEvent(event);
  const hit = await signInAny(store, ev, loginCandidates(username), [String(password)]);
  if (!hit) throw new Error('İstifadəçi adı və ya şifrə səhvdir');
  const { id, uid } = hit;
  const sealed = await store.getAssignment(ev, uid);
  if (!sealed) throw new Error('Bu hesab tapılmadı');
  const a = await open(id.assignKey, sealed);
  // The first password (the person's own name) only unlocks the "set a new password" step.
  if (loginCandidates(password).includes(normalizeUsername(firstName(a.me)))) {
    const e = new Error('İlk girişdə yeni şifrə təyin etməlisən');
    e.code = 'NEEDS_NEW_PASSWORD';
    throw e;
  }

  const readWish = async (wid, key) => {
    const c = await store.getWish(ev, wid);
    return c ? str((await open(key, c)).t, MAX_WISH) : '';
  };

  return {
    me: str(a.me, 60), receiver: str(a.r, 60),
    meta: { e: str(a.m?.e, 80), b: str(a.m?.b, 80), d: str(a.m?.d, 80) },
    loadReceiverWish: () => readWish(a.rw, a.rk),
    loadMyWish: () => readWish(a.mw, a.mk),
    async saveMyWish(text) {
      const t = String(text).trim();
      if (t.length > MAX_WISH) throw new Error(`Wishlist ən çox ${MAX_WISH} simvol ola bilər`);
      await store.putWish(ev, a.mw, await seal(a.mk, { t }));
    },
  };
}

// True when what was typed as password is the person's first name and the first login
// has not been done yet. Changes nothing.
export async function needsNewPassword(store, event, username, typed) {
  const ev = parseEvent(event);
  const hit = await signInAny(store, ev, loginCandidates(username), loginCandidates(typed));
  return !!hit && !!(await store.getAssignment(ev, hit.uid));
}
