// Festive decorations: string lights, hanging baubles, snowy hills with trees, countdown.
import { eventInfo } from './config.js?v=8';

const SVG = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, ns) => {
  const e = ns ? document.createElementNS(SVG, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

// 1) string lights along the top
function lights() {
  const w = 1440, svg = el('svg', { class: 'lights', viewBox: `0 0 ${w} 70`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, true);
  const colors = ['#ffd54a', '#4ade80', '#60a5fa', '#ffffff', '#f472b6'];
  svg.append(el('path', { d: `M0,8 Q${w / 8},48 ${w / 4},12 T${w / 2},12 T${(3 * w) / 4},12 T${w},12`, class: 'wire' }, true));
  const n = 28;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (w / n);
    const t = (x % (w / 4)) / (w / 4);            // position inside one sag
    const y = 12 + 30 * Math.sin(Math.PI * t) + 6;
    const g = el('g', { class: 'bulb', style: `--d:${(i % 5) * 0.35}s; --c:${colors[i % colors.length]}` }, true);
    g.append(el('rect', { x: x - 3, y: y - 6, width: 6, height: 6, rx: 1, class: 'cap' }, true));
    g.append(el('ellipse', { cx: x, cy: y + 6, rx: 6, ry: 9 }, true));
    svg.append(g);
  }
  document.body.prepend(svg);
}

// 2) baubles hanging from the top corners
function baubles() {
  const box = el('div', { class: 'baubles', 'aria-hidden': 'true' });
  [['8%', 70, '#ffd54a'], ['15%', 120, '#ffffff'], ['85%', 95, '#ffd54a'], ['92%', 55, '#ffffff']].forEach(([left, len, color], i) => {
    const b = el('div', { class: 'bauble', style: `left:${left}; --len:${len}px; --c:${color}; --d:${i * 0.6}s` });
    b.append(el('span', { class: 'string' }), el('span', { class: 'ball' }));
    box.append(b);
  });
  document.body.prepend(box);
}

// 3) little pine trees standing on the snow hills
function trees() {
  const svg = document.querySelector('.waves');
  if (!svg) return;
  [[120, 225, 1], [190, 240, .7], [1180, 205, 1.1], [1270, 195, .8], [1350, 190, .6]].forEach(([x, y, s]) => {
    const g = el('g', { transform: `translate(${x},${y}) scale(${s})`, class: 'tree' }, true);
    g.append(el('polygon', { points: '0,-70 -26,-20 -14,-20 -34,10 34,10 14,-20 26,-20' }, true));
    g.append(el('rect', { x: -5, y: 10, width: 10, height: 12, class: 'trunk' }, true));
    g.append(el('polygon', { points: '0,-82 3,-74 11,-74 5,-69 7,-61 0,-66 -7,-61 -5,-69 -11,-74 -3,-74', class: 'star' }, true));
    svg.append(g);
  });
}

// 4) live countdown to the gift day (Baku time), down to the second
function countdown() {
  const box = document.getElementById('countdown');
  if (!box || !eventInfo?.dayISO) return;
  const target = new Date(eventInfo.dayISO.length === 10 ? eventInfo.dayISO + 'T00:00:00+04:00' : eventInfo.dayISO).getTime();
  const pad = n => String(n).padStart(2, '0');
  box.hidden = false;
  const draw = () => {
    let s = Math.floor((target - Date.now()) / 1000);
    if (s <= 0) { box.textContent = '🎁 Bu gün OneTeam günüdür! 🎄'; return false; }
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    box.innerHTML = '';
    box.append('🎁 OneTeam gününə ');
    for (const [v, u] of [[d, 'gün'], [pad(h), 'saat'], [pad(m), 'dəq'], [pad(s), 'san']]) {
      const seg = document.createElement('span'); seg.className = 'cd-seg';
      const b = document.createElement('b'); b.textContent = v;
      const i = document.createElement('i'); i.textContent = u;
      seg.append(b, i); box.append(seg);
    }
    return true;
  };
  if (draw()) { const t = setInterval(() => { if (!draw()) clearInterval(t); }, 1000); }
}

lights(); baubles(); trees(); countdown();

// 5) Santa sipping a red cola can (bottom-left) and a waving snowman (bottom-right). Original drawings.
function characters() {
  const box = el('div', { class: 'chars', 'aria-hidden': 'true' });
  box.innerHTML = `
  <div class="santa">
    <div class="bubble">Ho-ho-ho! 🎅</div>
    <svg viewBox="0 0 140 170" width="140" height="170">
      <ellipse cx="70" cy="164" rx="46" ry="5" fill="rgba(0,0,0,.12)"/>
      <rect x="44" y="140" width="20" height="22" rx="4" fill="#1b1b1b"/><rect x="76" y="140" width="20" height="22" rx="4" fill="#1b1b1b"/>
      <path d="M30 150 Q28 95 70 88 Q112 95 110 150 Z" fill="#d6001f"/>
      <rect x="66" y="96" width="8" height="54" fill="#fff"/>
      <rect x="30" y="126" width="80" height="10" fill="#1b1b1b"/><rect x="62" y="124" width="16" height="14" rx="2" fill="none" stroke="#ffd54a" stroke-width="3"/>
      <rect x="28" y="146" width="84" height="7" rx="3" fill="#fff"/>
      <g class="arm-left"><path d="M36 104 Q16 118 20 134" stroke="#d6001f" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="20" cy="136" r="7" fill="#fff"/></g>
      <g class="head">
        <circle cx="70" cy="62" r="22" fill="#f6c6a3"/>
        <path d="M44 66 Q46 104 70 108 Q94 104 96 66 Q86 80 70 80 Q54 80 44 66 Z" fill="#fff"/>
        <path d="M58 79 Q70 86 82 79 Q70 82 58 79 Z" fill="#e8e8e8"/>
        <ellipse cx="70" cy="70" rx="5" ry="4" fill="#e98a7a"/>
        <circle cx="56" cy="70" r="5" fill="#f2a196" opacity=".7"/><circle cx="84" cy="70" r="5" fill="#f2a196" opacity=".7"/>
        <g class="eyes"><ellipse cx="62" cy="60" rx="2.6" ry="3.2" fill="#1b1b1b"/><ellipse cx="78" cy="60" rx="2.6" ry="3.2" fill="#1b1b1b"/></g>
        <path d="M56 52 Q62 48 67 52 M73 52 Q78 48 84 52" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M46 48 Q52 14 92 18 Q108 22 112 40 Q100 30 92 34 L96 48 Z" fill="#d6001f"/>
        <rect x="44" y="42" width="54" height="11" rx="5.5" fill="#fff"/>
        <circle cx="113" cy="42" r="7" fill="#fff"/>
      </g>
      <path d="M64 81 Q70 85 76 81" stroke="#7a2a20" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <g class="arm-right">
        <path d="M102 100 Q118 112 116 126" stroke="#d6001f" stroke-width="13" fill="none" stroke-linecap="round">
          <animate attributeName="d" dur="6s" repeatCount="indefinite" keyTimes="0;.3;.42;.63;.75;1" calcMode="spline"
            keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1"
            values="M102 100 Q118 112 116 126;M102 100 Q118 112 116 126;M102 100 Q110 88 86 82;M102 100 Q110 88 86 82;M102 100 Q118 112 116 126;M102 100 Q118 112 116 126"/>
        </path>
        <g>
          <animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite" keyTimes="0;.3;.42;.63;.75;1" calcMode="spline"
            keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1" values="109 113;109 113;75 64;75 64;109 113;109 113"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" dur="6s" repeatCount="indefinite" keyTimes="0;.3;.42;.63;.75;1" calcMode="spline"
              keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1" values="0 7 11;0 7 11;-62 7 11;-62 7 11;0 7 11;0 7 11"/>
            <rect x="0" y="0" width="14" height="22" rx="3" fill="#e4002b"/>
            <rect x="0" y="0" width="14" height="3" rx="1.5" fill="#cfcfcf"/><rect x="0" y="19" width="14" height="3" rx="1.5" fill="#cfcfcf"/>
            <text x="7" y="13.5" font-family="Segoe UI, Arial, sans-serif" font-size="5" font-weight="800" fill="#fff" text-anchor="middle">Cola</text>
            <circle cx="12" cy="14" r="6.5" fill="#fff"/>
          </g>
        </g>
      </g>
      <g class="fizz"><circle cx="84" cy="58" r="1.6"/><circle cx="88" cy="52" r="1.2"/><circle cx="80" cy="50" r="1"/></g>
    </svg>
  </div>
  <div class="snowman">
    <svg viewBox="0 0 120 160" width="110" height="146">
      <ellipse cx="60" cy="154" rx="40" ry="5" fill="rgba(0,0,0,.1)"/>
      <defs><radialGradient id="snowball" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#eef4fb"/><stop offset="1" stop-color="#c9d8ea"/></radialGradient></defs>
      <circle cx="60" cy="122" r="32" fill="url(#snowball)" stroke="#8aa3bf" stroke-width="2.5"/>
      <circle cx="60" cy="74" r="24" fill="url(#snowball)" stroke="#8aa3bf" stroke-width="2.5"/>
      <g class="sm-arm-l"><path d="M38 76 L12 60 M20 65 L14 56" stroke="#6b4226" stroke-width="3.5" stroke-linecap="round"/></g>
      <g class="sm-arm-r"><path d="M82 76 L108 58 M100 63 L108 54 M102 62 L112 64" stroke="#6b4226" stroke-width="3.5" stroke-linecap="round"/></g>
      <circle cx="60" cy="66" r="2.6" fill="#1b1b1b"/><circle cx="60" cy="80" r="2.6" fill="#1b1b1b"/><circle cx="60" cy="112" r="3" fill="#1b1b1b"/><circle cx="60" cy="126" r="3" fill="#1b1b1b"/>
      <g class="sm-head">
        <circle cx="60" cy="36" r="19" fill="url(#snowball)" stroke="#8aa3bf" stroke-width="2.5"/>
        <circle cx="53" cy="32" r="2.4" fill="#1b1b1b"/><circle cx="67" cy="32" r="2.4" fill="#1b1b1b"/>
        <path d="M60 37 L78 40 L60 42 Z" fill="#f28c28"/>
        <path d="M51 45 Q60 51 69 45" stroke="#1b1b1b" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="1 3"/>
        <g class="sm-hat"><rect x="44" y="18" width="32" height="5" rx="2" fill="#1b1b1b"/><rect x="48" y="0" width="24" height="19" rx="3" fill="#1b1b1b"/><rect x="48" y="12" width="24" height="5" fill="#e4002b"/></g>
      </g>
      <path d="M40 52 Q60 62 80 52 L80 59 Q60 69 40 59 Z" fill="#e4002b"/>
      <path d="M70 58 L74 84 L66 84 L64 60 Z" fill="#e4002b"/><path d="M66 70 L73 70 M66 77 L74 77" stroke="#0f5132" stroke-width="2.5"/>
    </svg>
  </div>`;
  document.body.append(box);
  // Santa says "Ho-ho-ho!" now and then
  const bubble = box.querySelector('.bubble');
  const say = () => { bubble.classList.add('show'); setTimeout(() => bubble.classList.remove('show'), 2600); };
  setTimeout(say, 1500); setInterval(say, 12000);
}
characters();
