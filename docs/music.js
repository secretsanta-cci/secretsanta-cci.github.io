// Background music: "Jingle Bells" by Kevin MacLeod (incompetech.com), CC BY 3.0,
// streamed from Wikimedia Commons. Starts on the first tap (browsers block autoplay); toggle with the button.
const SRC = 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Jingle_Bells_%28ISRC_USUAN1100187%29.mp3';
const audio = new Audio(SRC);
audio.loop = true;
audio.volume = 0.5;
audio.preload = 'auto';

const btn = document.createElement('button');
btn.className = 'music-btn'; btn.type = 'button'; btn.textContent = '🎵';
btn.setAttribute('aria-label', 'Musiqi'); btn.title = 'Musiqi';
document.body.append(btn);

const set = on => { btn.textContent = on ? '🔊' : '🔇'; btn.setAttribute('aria-pressed', String(on)); };
const play = () => audio.play().then(() => set(true)).catch(() => set(false));
const stop = () => { audio.pause(); set(false); };
const save = v => { try { localStorage.setItem('santa-music', v); } catch { /* ignore */ } };

btn.addEventListener('click', e => {
  e.stopPropagation();
  if (audio.paused) { play(); save('on'); } else { stop(); save('off'); }
});

let pref = null;
try { pref = localStorage.getItem('santa-music'); } catch { /* ignore */ }

const hint = document.createElement('div');
hint.className = 'music-hint'; hint.textContent = '🎵 Musiqi üçün toxun';
const hideHint = () => hint.remove();

if (pref !== 'off') {
  const events = ['pointerdown', 'touchstart', 'keydown', 'click'];
  const first = () => { play(); hideHint(); events.forEach(ev => window.removeEventListener(ev, first, true)); };
  // 1) try to start right away (works when the browser allows autoplay)
  audio.play().then(() => { set(true); events.forEach(ev => window.removeEventListener(ev, first, true)); })
    .catch(() => { set(false); document.body.append(hint); });
  // 2) otherwise start on the very first touch anywhere on the page
  events.forEach(ev => window.addEventListener(ev, first, { capture: true, passive: true }));
}
