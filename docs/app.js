import { firebaseConfig } from './config.js';
import { createStore } from './store.js';
import { activate, openPortal, MIN_PASSWORD } from './flow.js';
import { parseEvent } from './santa-core.js';

const $ = id => document.getElementById(id);
const show = (id, on = true) => $(id).classList.toggle('hidden', !on);
let store, ev, portal;

function fatal(msg) {
  show('login', false); show('closed', false);
  $('fatal-msg').textContent = msg; show('fatal');
}

function tab(first) {
  $('tab-in').setAttribute('aria-selected', String(!first));
  $('tab-first').setAttribute('aria-selected', String(first));
  show('f-in', !first); show('f-first', first);
  $('err').textContent = '';
}
$('tab-in').addEventListener('click', () => tab(false));
$('tab-first').addEventListener('click', () => tab(true));

async function busy(form, fn) {
  const btn = form.querySelector('button[type=submit]');
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = 'Gözlə…'; $('err').textContent = '';
  try { await fn(); }
  catch (e) { $('err').textContent = e?.message?.startsWith('Firebase') ? 'Bağlantı xətası, bir az sonra yenə yoxla' : (e?.message || 'Xəta'); }
  finally { btn.disabled = false; btn.textContent = label; }
}

$('f-in').addEventListener('submit', e => {
  e.preventDefault();
  busy(e.target, async () => {
    portal = await openPortal(store, ev, $('in-user').value, $('in-pw').value);
    enter();
  });
});

$('f-first').addEventListener('submit', e => {
  e.preventDefault();
  busy(e.target, async () => {
    const pw = $('fi-pw').value;
    if (pw.length < MIN_PASSWORD) throw new Error(`Şifrə ən azı ${MIN_PASSWORD} simvol olmalıdır`);
    if (pw !== $('fi-pw2').value) throw new Error('Şifrələr eyni deyil');
    portal = await activate(store, ev, $('fi-user').value, $('fi-code').value.trim(), pw);
    enter();
  });
});

function enter() {
  for (const id of ['in-pw', 'fi-pw', 'fi-pw2', 'fi-code']) $(id).value = '';
  if (portal.meta.e) { $('event').textContent = portal.meta.e; document.title = portal.meta.e; }
  $('greet').textContent = `Salam, ${portal.me}! Hədiyyəni açmaq üçün qutuya toxun`;
  $('who').textContent = portal.receiver;
  $('budget').textContent = portal.meta.b ? `Büdcə: ${portal.meta.b}` : '';
  $('date').textContent = portal.meta.d ? `Hədiyyə günü: ${portal.meta.d}` : '';
  show('login', false); show('closed');
}

$('gift').addEventListener('click', () => {
  $('gift').classList.add('open'); $('gift').disabled = true; $('greet').textContent = '';
  $('result').classList.add('show');
  window.dispatchEvent(new Event('santa:burst'));
  loadTheirWish();
  portal.loadMyWish().then(t => { $('my-wish').value = t; }).catch(() => {});
});

async function loadTheirWish() {
  const box = $('their-wish');
  box.textContent = 'Yüklənir…'; box.classList.add('empty');
  try {
    const t = await portal.loadReceiverWish();
    box.textContent = t || 'Hələ wishlist yazmayıb. Sonra yenə bax.';
    box.classList.toggle('empty', !t);
  } catch { box.textContent = 'Yüklənmədi. "Yenilə" düyməsini bas.'; }
}
$('refresh').addEventListener('click', loadTheirWish);

$('save').addEventListener('click', async () => {
  $('saved').textContent = ''; $('save').disabled = true;
  try { await portal.saveMyWish($('my-wish').value); $('saved').textContent = 'Yadda saxlandı ✓'; }
  catch (e) { $('saved').textContent = ''; $('err').textContent = e.message; alert(e.message); }
  finally { $('save').disabled = false; }
});

(async () => {
  try { ev = parseEvent(location.hash); } catch { return fatal('Link natamamdır. Təşkilatçının göndərdiyi linki tam aç.'); }
  if (!firebaseConfig) return fatal('Sayt hələ qurulmayıb.');
  try { store = await createStore(firebaseConfig); } catch { return fatal('Bağlantı qurulmadı. Bir az sonra yenə yoxla.'); }
})();
addEventListener('hashchange', () => location.reload());
