import { firebaseConfig, eventInfo, participants } from './config.js?v=10';
import { createStore } from './store.js?v=8';
import { activate, openPortal, needsNewPassword, MIN_PASSWORD } from './flow.js?v=8';
import { parseEvent } from './santa-core.js?v=8';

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

// Prize drum: everyone's names spin past fast, slow down with a tick per name, and stop on the receiver.
let actx;
function tick(t, loud = false) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(), at = actx.currentTime + t;
    o.type = 'square'; o.frequency.value = loud ? 520 : 1600;
    g.gain.setValueAtTime(loud ? .25 : .06, at); g.gain.exponentialRampToValueAtTime(.0001, at + (loud ? .25 : .03));
    o.connect(g).connect(actx.destination); o.start(at); o.stop(at + .3);
  } catch { /* no sound, no problem */ }
}

function drum(el, finalName, ms = 4200) {
  const pool = (participants || []).filter(n => n !== finalName && n !== portal.me);
  const seq = [];
  for (let i = 0; i < 34; i++) seq.push(pool.length ? pool[Math.floor(Math.random() * pool.length)] : '🎁');
  seq.push(finalName);
  const filler = pool.length ? pool[Math.floor(Math.random() * pool.length)] : '🎁';
  seq.push(filler); // one name below the winner, so the window stays full
  el.textContent = '';
  el.classList.add('drum');
  const strip = document.createElement('div');
  strip.className = 'drum-strip';
  for (const n of seq) { const d = document.createElement('div'); d.className = 'drum-item'; d.textContent = n; strip.append(d); }
  el.append(strip);
  const itemH = strip.firstChild.offsetHeight; // layout size, not affected by the card's opening animation
  const winner = strip.children[seq.length - 2];
  const total = winner.offsetTop - itemH; // winner ends exactly in the middle row
  const ease = k => 1 - Math.pow(1 - k, 4); // fast start, long slow ending
  const t0 = performance.now();
  let lastIdx = -1;
  return new Promise(done => {
    (function frame(now) {
      const k = Math.min(1, (now - t0) / ms), y = ease(k) * total;
      strip.style.transform = `translateY(${-y}px)`;
      const idx = Math.floor(y / itemH + .5);
      if (idx !== lastIdx) { lastIdx = idx; if (k < 1) tick(0); }
      if (k < 1) return requestAnimationFrame(frame);
      tick(0, true); // "tap" — stopped
      // what is really visible in the middle of the window (used by the automated check)
      const mid = el.getBoundingClientRect(), cy = mid.top + mid.height / 2;
      const shown = [...strip.children].find(d => { const r = d.getBoundingClientRect(); return r.top <= cy && r.bottom >= cy; });
      el.dataset.stoppedOn = shown ? shown.textContent : '';
      el.classList.remove('drum');
      el.textContent = finalName;
      done();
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
  if (!reduce) await drum($('who'), portal.receiver); else $('who').textContent = portal.receiver;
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
