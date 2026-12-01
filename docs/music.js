// Background music: "Jingle Bells" by Kevin MacLeod (incompetech.com), CC BY 3.0,
// streamed from Wikimedia Commons. Starts on the first tap (browsers block autoplay); toggle with the button.
const SRC = 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Jingle_Bells_%28ISRC_USUAN1100187%29.mp3';
const audio = new Audio(SRC);
audio.loop = true;
audio.volume = 0.5;
audio.preload = 'none';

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
if (pref !== 'off') {
  const first = () => { play(); window.removeEventListener('pointerdown', first, true); window.removeEventListener('keydown', first, true); };
  window.addEventListener('pointerdown', first, true);
  window.addEventListener('keydown', first, true);
}
