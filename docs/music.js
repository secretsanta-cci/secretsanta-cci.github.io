// "Jingle Bells" (James Lord Pierpont, 1857, public domain) played with Web Audio bells.
// No audio files: the sound is generated in the browser. Starts on the first tap; toggle with 🎵.
const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, C4: 261.63, G3: 196.0, F3: 174.61 };
const tune = [
  ['E5',1],['E5',1],['E5',2], ['E5',1],['E5',1],['E5',2], ['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],
  ['F5',1],['F5',1],['F5',1.5],['F5',.5], ['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],
  ['E5',1],['D5',1],['D5',1],['E5',1], ['D5',2],['G5',2],
  ['E5',1],['E5',1],['E5',2], ['E5',1],['E5',1],['E5',2], ['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],
  ['F5',1],['F5',1],['F5',1.5],['F5',.5], ['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],
  ['G5',1],['G5',1],['F5',1],['D5',1], ['C5',4],
];
const BEAT = 60 / 150;
let ctx, master, playing = false, timer = null;

function bell(t, f, len) {
  for (const [mult, gain] of [[1, .22], [2.76, .06], [5.4, .025]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f * mult;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(.35, len * 1.2));
    o.connect(g).connect(master); o.start(t); o.stop(t + len * 1.3 + .1);
  }
}
function jingle(t) { // short sleigh-bell shimmer
  const len = .12, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
  hp.type = 'highpass'; hp.frequency.value = 6000; g.gain.value = .05;
  s.buffer = buf; s.connect(hp).connect(g).connect(master); s.start(t);
}
function bass(t, f, len) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.0001, t + len * .95);
  o.connect(g).connect(master); o.start(t); o.stop(t + len);
}
function loop() {
  if (!playing) return;
  let t = ctx.currentTime + .1, beats = 0;
  for (const [n, b] of tune) { bell(t, N[n], b * BEAT); t += b * BEAT; beats += b; }
  const start = ctx.currentTime + .1;
  for (let i = 0; i < beats; i++) {
    const tt = start + i * BEAT;
    jingle(tt);
    if (i % 2 === 0) bass(tt, [N.C4, N.G3, N.F3, N.G3][Math.floor(i / 4) % 4], BEAT * 2);
  }
  timer = setTimeout(loop, (beats * BEAT + 1.2) * 1000);
}
function start() {
  if (playing) return;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (!master) { master = ctx.createGain(); master.gain.value = .6; master.connect(ctx.destination); }
  ctx.resume(); playing = true; loop(); btn.textContent = '🔊'; btn.setAttribute('aria-pressed', 'true');
}
function stop() {
  playing = false; clearTimeout(timer);
  if (ctx) ctx.suspend();
  btn.textContent = '🔇'; btn.setAttribute('aria-pressed', 'false');
}

const pref = (() => { try { return localStorage.getItem('santa-music'); } catch { return null; } })();
const btn = document.createElement('button');
btn.className = 'music-btn'; btn.type = 'button'; btn.textContent = '🎵';
btn.setAttribute('aria-label', 'Musiqi'); btn.title = 'Musiqi';
btn.addEventListener('click', e => {
  e.stopPropagation();
  playing ? stop() : start();
  try { localStorage.setItem('santa-music', playing ? 'on' : 'off'); } catch { /* ignore */ }
});
document.body.append(btn);

// Browsers only allow sound after a user action: start on the first tap unless turned off before.
if (pref !== 'off') {
  const first = () => { start(); window.removeEventListener('pointerdown', first, true); window.removeEventListener('keydown', first, true); };
  window.addEventListener('pointerdown', first, true);
  window.addEventListener('keydown', first, true);
}
