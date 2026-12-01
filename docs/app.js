import { firebaseConfig, eventInfo } from './config.js?v=6';
import { createStore } from './store.js?v=6';
import { activate, openPortal, needsNewPassword, MIN_PASSWORD } from './flow.js?v=6';
import { parseEvent } from './santa-core.js?v=6';

const $ = id => document.getElementById(id);
const show = (id, on = true) => $(id).classList.toggle('hidden', !on);
let store, ev, portal, pending = null;

function fatal(msg) {
  show('login', false); show('closed', false);
  $('fatal-msg').textContent = msg; show('fatal');
}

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
    const user = $('in-user').value, pw = $('in-pw').value;
    try { portal = await openPortal(store, ev, user, pw); return enter(); } catch { /* maybe first login */ }
    if (await needsNewPassword(store, ev, user, pw)) {
      pending = { user, name: pw };
      $('in-pw').value = '';
      show('f-in', false); show('f-new');
      $('fi-pw').focus();
      return;
    }
    throw new Error('İstifadəçi adı və ya şifrə səhvdir. İlk dəfə girirsənsə, şifrə yerinə adını ingiliscə yaz (məs. Javanshir).');
  });
});

$('f-new').addEventListener('submit', e => {
  e.preventDefault();
  busy(e.target, async () => {
    const pw = $('fi-pw').value;
    if (pw.length < MIN_PASSWORD) throw new Error(`Şifrə ən azı ${MIN_PASSWORD} simvol olmalıdır`);
    if (pw !== $('fi-pw2').value) throw new Error('Şifrələr eyni deyil');
    portal = await activate(store, ev, pending.user, pending.name, pw);
    pending = null;
    enter();
  });
});

function enter() {
  for (const id of ['in-pw', 'fi-pw', 'fi-pw2']) $(id).value = '';
  $('greet').textContent = `Salam, ${portal.me}! Hədiyyəni açmaq üçün qutuya toxun`;
  const budget = eventInfo?.budget || portal.meta.b, date = eventInfo?.date || portal.meta.d;
  $('budget').textContent = budget ? `Büdcə: ${budget}` : '';
  $('date').textContent = date ? `Hədiyyə günü: ${date}` : '';
  show('login', false); show('closed');
}

// Name appears like a slot machine: random letters settle one by one into the real name.
function scramble(el, text, ms = 1600) {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZƏÖÜĞŞÇİ';
  const t0 = performance.now();
  return new Promise(done => {
    (function frame(now) {
      const k = Math.min(1, (now - t0) / ms), fixed = Math.floor(k * text.length);
      el.textContent = [...text].map((ch, i) => i < fixed || ch === ' ' ? ch : abc[Math.floor(Math.random() * abc.length)]).join('');
      if (k < 1) requestAnimationFrame(frame); else { el.textContent = text; done(); }
    })(t0);
  });
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

$('gift').addEventListener('click', async () => {
  const gift = $('gift');
  gift.disabled = true; $('greet').textContent = '🥁 ...';
  gift.classList.add('shake');
  await wait(900);
  gift.classList.remove('shake'); gift.classList.add('open');
  document.querySelector('.stage')?.classList.add('opened');
  window.dispatchEvent(new Event('santa:burst'));
  $('greet').textContent = '';
  await wait(800);
  // the box disappears; only the card with the name stays, right under the title
  $('closed').classList.add('fade-out');
  await wait(350);
  show('closed', false);
  $('who').textContent = '';
  $('result').classList.add('show');
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  await wait(300);
  if (!reduce) await scramble($('who'), portal.receiver); else $('who').textContent = portal.receiver;
  $('who').classList.add('landed');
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
