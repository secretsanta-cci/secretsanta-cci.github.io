import { firebaseConfig } from './config.js';
import { createStore } from './store.js';
import { runDraw } from './flow.js';
import { parseNames } from './santa-core.js';

const $ = id => document.getElementById(id);
const base = new URL('./', location.href).href;
let res = null;

$('names').addEventListener('input', () => {
  try { $('count').textContent = `${parseNames($('names').value).length} nəfər`; $('err').textContent = ''; }
  catch (e) { $('err').textContent = e.message; }
});

const leaveGuard = e => { e.preventDefault(); e.returnValue = ''; };

$('go').addEventListener('click', async () => {
  $('err').textContent = '';
  if (!firebaseConfig) { $('err').textContent = 'Sayt hələ qurulmayıb (Firebase config yoxdur).'; return; }
  let names;
  try { names = parseNames($('names').value); if (names.length < 3) throw new Error('Püşk üçün ən azı 3 nəfər lazımdır'); }
  catch (e) { $('err').textContent = e.message; return; }
  $('go').disabled = true; $('prog').classList.remove('hidden');
  addEventListener('beforeunload', leaveGuard);
  try {
    const store = await createStore(firebaseConfig);
    res = await runDraw(store, names,
      { e: $('event').value.trim(), b: $('budget').value.trim(), d: $('date').value.trim() }, base,
      (i, total) => { $('bar').style.width = `${Math.round(i / total * 100)}%`; $('progtxt').textContent = `Hesablar hazırlanır: ${i}/${total}`; });
    render();
  } catch (e) {
    $('err').textContent = `Püşk yarımçıq qaldı: ${e?.message || e}. Yenidən "Püşk at" bas (yeni püşk sıfırdan başlayır).`;
  } finally {
    removeEventListener('beforeunload', leaveGuard);
    $('go').disabled = false;
  }
});

function render() {
  $('link').textContent = res.link;
  const tb = $('rows'); tb.replaceChildren();
  res.people.forEach((p, i) => {
    const tr = document.createElement('tr');
    for (const v of [String(i + 1), p.name, p.username, p.code]) {
      const td = document.createElement('td'); td.textContent = v; tr.append(td);
    }
    const td = document.createElement('td');
    const b = document.createElement('button');
    b.className = 'btn sm ghost'; b.textContent = 'Mesajı kopyala';
    b.addEventListener('click', () => copy(b, message(p)));
    td.append(b); tr.append(td); tb.append(tr);
  });
  $('n').textContent = res.people.length;
  $('setup').classList.add('hidden'); $('done').classList.remove('hidden');
}

const message = p => `Salam, ${p.name}! 🎄 CCI Azerbaijan Secret Santa başladı.\nLink: ${res.link}\nİstifadəçi adı: ${p.username}\nİlk dəfə "İlk giriş" bölməsindən istifadəçi adın və adınla (${p.code}) gir, sonra öz şifrəni təyin et.`;

async function copy(btn, text) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Kopyalandı ✓'; }
  catch { btn.textContent = 'Alınmadı'; }
}
$('copylink').addEventListener('click', e => copy(e.target, res.link));

const cell = v => {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};
$('csv').addEventListener('click', () => {
  const rows = [['Ad soyad', 'İstifadəçi adı', 'İlk giriş (ad)', 'Link', 'Mesaj'],
    ...res.people.map(p => [p.name, p.username, p.code, res.link, message(p)])];
  const blob = new Blob(['﻿' + rows.map(r => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'secret-santa-cci-azerbaijan.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
