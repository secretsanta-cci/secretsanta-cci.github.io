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
    const lab = document.createElement('span'); lab.className = 'cd-label'; lab.textContent = '🎁 OneTeam gününə'; box.append(lab);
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

// 6) more festive bits: icicles, twinkling stars, big snowflakes, flying sleigh, gift piles, big tree
function extras() {
  const small = matchMedia('(max-width: 640px)').matches;
  const frag = document.createDocumentFragment();

  // icicles under the string lights
  const ice = el('svg', { class: 'icicles', viewBox: '0 0 1440 40', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, true);
  let d = 'M0,0 ';
  for (let x = 0; x <= 1440; x += 24) { const h = 10 + ((x * 7) % 26); d += `L${x + 6},0 L${x + 12},${h} L${x + 18},0 `; }
  ice.append(el('path', { d: d + 'L1440,0 Z' }, true));
  frag.append(ice);

  // twinkling stars and a few large drifting snowflakes
  const sky = el('div', { class: 'sky', 'aria-hidden': 'true' });
  for (let i = 0; i < (small ? 14 : Math.max(28, Math.round(innerWidth / 36))); i++) {
    const st = el('span', { class: 'twk', style: `left:${(i * 37) % 100}%; top:${8 + ((i * 53) % 55)}%; --d:${(i % 7) * .4}s; --s:${.6 + (i % 3) * .3}` });
    st.textContent = '✦'; sky.append(st);
  }
  for (let i = 0; i < (small ? 6 : Math.max(12, Math.round(innerWidth / 80))); i++) {
    const f = el('span', { class: 'flake', style: `left:${(i * 83) % 100}%; --d:${(i * 1.7) % 12}s; --t:${10 + (i % 5) * 3}s; --sz:${14 + (i % 4) * 6}px` });
    f.textContent = '❄'; sky.append(f);
  }
  frag.append(sky);

  // Santa's sleigh with reindeer flying across the sky every ~22s
  const sl = el('div', { class: 'sleigh', 'aria-hidden': 'true' });
  // Reindeer lead on the left, all facing left (the flight goes right → left); sleigh behind.
  const deer = (x, y, nose) => `<g transform="translate(${x} ${y})">
      <path d="M20 38 L12 47 M25 40 L19 49" stroke="#d9a520" stroke-width="3" stroke-linecap="round"/>
      <path d="M42 38 L51 46 M45 36 L56 41" stroke="#d9a520" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="33" cy="34" rx="16" ry="8" fill="#ffd54a"/>
      <ellipse cx="49" cy="30" rx="3" ry="2.5" fill="#fff"/>
      <path d="M20 31 L13 18 L20 15 L27 30 Z" fill="#ffd54a"/>
      <path d="M15 11 L17 2 M16.5 6 L21 4 M18 11 L24 4 M21.5 7 L27 7" stroke="#b07d12" stroke-width="2" stroke-linecap="round" fill="none"/>
      <ellipse cx="20" cy="12" rx="3.2" ry="1.8" fill="#ffd54a" transform="rotate(-25 20 12)"/>
      <ellipse cx="13" cy="16" rx="7" ry="5" fill="#ffd54a"/>
      <ellipse cx="6" cy="18" rx="4.5" ry="3.2" fill="#f2c33a"/>
      <circle cx="2.6" cy="17.6" r="2.3" fill="${nose}"/>
      <circle cx="12" cy="14" r="1.2" fill="#3b2a12"/>
    </g>`;
  sl.innerHTML = `<svg viewBox="0 0 280 64" width="${small ? 180 : 280}" height="${small ? 41 : 64}">
    <path d="M24 30 Q100 22 198 30" stroke="#fff" stroke-width="1.3" fill="none" opacity=".85"/>
    ${deer(0, 6, '#e4002b')}${deer(60, 2, '#3b2a12')}${deer(120, 6, '#3b2a12')}
    <path d="M186 46 Q178 48 180 54 Q182 58 190 58 L266 58" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M200 44 L198 58 M254 44 L256 58" stroke="#fff" stroke-width="2.5"/>
    <circle cx="246" cy="22" r="9" fill="#8b5a2b"/>
    <circle cx="222" cy="24" r="10" fill="#e4002b"/>
    <circle cx="219" cy="11" r="6" fill="#f7c9a8"/>
    <path d="M213 13 Q219 22 225 13 Z" fill="#fff"/>
    <path d="M212 8 Q219 -2 226 8 Z" fill="#e4002b"/><circle cx="212" cy="8" r="2" fill="#fff"/>
    <path d="M196 30 Q194 46 206 46 L262 46 Q268 46 266 30 Z" fill="#fff"/>
    <path d="M196 30 Q188 30 190 22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="200" y="36" width="62" height="3" fill="#e4002b"/>
  </svg>`;
  frag.append(sl);

  // gift piles next to Santa and the snowman
  const pile = (cls) => {
    const g = el('div', { class: `gifts ${cls}`, 'aria-hidden': 'true' });
    g.innerHTML = `<svg viewBox="0 0 90 60" width="90" height="60">
      <rect x="2" y="26" width="34" height="32" rx="3" fill="#0f5132"/><rect x="16" y="26" width="6" height="32" fill="#ffd54a"/><rect x="2" y="38" width="34" height="6" fill="#ffd54a"/>
      <rect x="38" y="16" width="30" height="42" rx="3" fill="#fff"/><rect x="50" y="16" width="6" height="42" fill="#e4002b"/><rect x="38" y="32" width="30" height="6" fill="#e4002b"/>
      <path d="M53 16 Q44 6 48 4 Q52 2 53 14 Q54 2 58 4 Q62 6 53 16 Z" fill="#e4002b"/>
      <rect x="66" y="36" width="22" height="22" rx="3" fill="#ffd54a"/><rect x="75" y="36" width="5" height="22" fill="#e4002b"/>
    </svg>`;
    return g;
  };
  frag.append(pile('by-santa'), pile('by-snowman'));

  // a big decorated tree (wide screens only)
  if (!small) {
    const t = el('div', { class: 'bigtree', 'aria-hidden': 'true' });
    const balls = [[60, 62, '#ffd54a'], [44, 92, '#fff'], [78, 96, '#60a5fa'], [36, 128, '#e4002b'], [62, 126, '#ffd54a'], [88, 130, '#fff'], [30, 162, '#ffd54a'], [56, 160, '#60a5fa'], [84, 166, '#e4002b'], [104, 160, '#ffd54a']];
    t.innerHTML = `<svg viewBox="0 0 130 210" width="150" height="242">
      <rect x="56" y="186" width="18" height="22" fill="#5b3a1e"/>
      <polygon points="65,20 20,90 40,90 10,140 34,140 2,190 128,190 96,140 120,140 90,90 110,90" fill="#0f5132"/>
      <path d="M32 84 Q65 100 98 82 M22 134 Q65 152 108 132 M12 182 Q65 200 118 180" stroke="#ffd54a" stroke-width="2" fill="none" stroke-dasharray="1 6" stroke-linecap="round"/>
      ${balls.map(([x, y, c], i) => `<circle class="tb" style="--d:${i * .3}s" cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join('')}
      <polygon class="topstar" points="65,2 70,15 84,15 73,23 77,36 65,28 53,36 57,23 46,15 60,15" fill="#ffd54a"/>
    </svg>`;
    frag.append(t);
  }
  document.body.append(frag);

  // holly leaves on every card corner
  document.querySelectorAll('.card').forEach(c => {
    const h = el('div', { class: 'holly', 'aria-hidden': 'true' });
    h.innerHTML = `<svg viewBox="0 0 60 40" width="54" height="36">
      <path d="M30 22 Q16 4 4 10 Q10 14 8 18 Q14 18 14 24 Q20 20 30 22 Z" fill="#0f5132"/>
      <path d="M30 22 Q44 4 56 10 Q50 14 52 18 Q46 18 46 24 Q40 20 30 22 Z" fill="#14713f"/>
      <circle cx="26" cy="24" r="5" fill="#e4002b"/><circle cx="34" cy="24" r="5" fill="#c8102e"/><circle cx="30" cy="18" r="5" fill="#e4002b"/>
      <circle cx="28" cy="16" r="1.4" fill="#fff" opacity=".8"/></svg>`;
    c.append(h);
  });
  // polar bears: one peeks over each card, a mum and cub sit in the snow (wide screens)
  const W = '#f8fbff', S = '#c9d4e2';
  const head = (x, y, r) => `<circle cx="${x - r * .72}" cy="${y - r * .78}" r="${r * .36}" fill="${W}" stroke="${S}" stroke-width="1.5"/>
    <circle cx="${x + r * .72}" cy="${y - r * .78}" r="${r * .36}" fill="${W}" stroke="${S}" stroke-width="1.5"/>
    <circle cx="${x - r * .72}" cy="${y - r * .78}" r="${r * .18}" fill="#e3e9f2"/><circle cx="${x + r * .72}" cy="${y - r * .78}" r="${r * .18}" fill="#e3e9f2"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${W}" stroke="${S}" stroke-width="1.5"/>
    <g class="pb-eyes"><circle cx="${x - r * .36}" cy="${y - r * .12}" r="${r * .12}" fill="#1f2937"/><circle cx="${x + r * .36}" cy="${y - r * .12}" r="${r * .12}" fill="#1f2937"/></g>
    <ellipse cx="${x}" cy="${y + r * .38}" rx="${r * .46}" ry="${r * .34}" fill="#eef3f8"/>
    <ellipse cx="${x}" cy="${y + r * .2}" rx="${r * .2}" ry="${r * .14}" fill="#1f2937"/>
    <path d="M${x - r * .18} ${y + r * .5} Q${x} ${y + r * .62} ${x + r * .18} ${y + r * .5}" stroke="#1f2937" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="${x - r * .62}" cy="${y + r * .3}" r="${r * .14}" fill="#ffb3c1" opacity=".7"/><circle cx="${x + r * .62}" cy="${y + r * .3}" r="${r * .14}" fill="#ffb3c1" opacity=".7"/>`;
  document.querySelectorAll('.card').forEach(c => {
    const b = el('div', { class: 'peekbear', 'aria-hidden': 'true' });
    b.innerHTML = `<svg viewBox="0 0 84 56" width="84" height="56">${head(42, 30, 20)}
      <ellipse cx="16" cy="50" rx="11" ry="6" fill="${W}" stroke="${S}" stroke-width="1.5"/><ellipse cx="68" cy="50" rx="11" ry="6" fill="${W}" stroke="${S}" stroke-width="1.5"/></svg>`;
    c.append(b);
  });
  if (matchMedia('(min-width: 1100px)').matches) {
    const fam = el('div', { class: 'bears', 'aria-hidden': 'true' });
    const sit = (x, y, r, scarf) => `<ellipse cx="${x}" cy="${y + r * 1.9}" rx="${r * 1.35}" ry="${r * 1.25}" fill="${W}" stroke="${S}" stroke-width="1.5"/>
      <ellipse cx="${x - r * .7}" cy="${y + r * 3}" rx="${r * .55}" ry="${r * .35}" fill="${W}" stroke="${S}" stroke-width="1.5"/>
      <ellipse cx="${x + r * .7}" cy="${y + r * 3}" rx="${r * .55}" ry="${r * .35}" fill="${W}" stroke="${S}" stroke-width="1.5"/>
      <path d="M${x - r * .9} ${y + r * .85} Q${x} ${y + r * 1.25} ${x + r * .9} ${y + r * .85} L${x + r * .9} ${y + r * 1.15} Q${x} ${y + r * 1.55} ${x - r * .9} ${y + r * 1.15} Z" fill="${scarf}"/>
      <rect x="${x + r * .3}" y="${y + r * 1.2}" width="${r * .32}" height="${r * .9}" rx="3" fill="${scarf}"/>
      ${head(x, y, r)}`;
    fam.innerHTML = `<svg viewBox="0 0 170 130" width="170" height="130">${sit(60, 34, 26, '#e4002b')}${sit(132, 66, 15, '#0f5132')}</svg>`;
    document.body.append(fam);
  }
}
extras();


// 7) even more: hanging ornaments and a 2027 sign, wreaths, a second big tree, candy canes, fireworks
function festive() {
  let fit2 = () => {};
  const W = innerWidth, small = W <= 640, frag = document.createDocumentFragment();
  const gold = '#ffd54a', red = '#e4002b', green = '#0f5132', white = '#fff';
  const shapes = {
    star: `<svg viewBox="0 0 40 40" width="38" height="38"><polygon points="20,2 25,15 39,15 28,24 32,38 20,30 8,38 12,24 1,15 15,15" fill="${gold}" stroke="#d9a520" stroke-width="1.5"/></svg>`,
    bell: `<svg viewBox="0 0 40 44" width="36" height="40"><path d="M20 4 Q8 6 8 22 L6 32 L34 32 L32 22 Q32 6 20 4 Z" fill="${gold}" stroke="#d9a520" stroke-width="1.5"/><circle cx="20" cy="36" r="4" fill="#d9a520"/><path d="M12 6 Q20 0 28 6" stroke="${red}" stroke-width="4" fill="none"/></svg>`,
    cane: `<svg viewBox="0 0 30 60" width="26" height="54"><path d="M8 58 L8 16 Q8 4 18 4 Q26 4 26 14" stroke="${white}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M8 58 L8 16 Q8 4 18 4 Q26 4 26 14" stroke="${red}" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="5 6"/></svg>`,
    sock: `<svg viewBox="0 0 44 56" width="40" height="52"><rect x="6" y="2" width="24" height="10" rx="3" fill="${white}"/><path d="M8 12 L28 12 L28 34 L38 42 Q42 52 32 54 L12 50 Q6 48 8 40 Z" fill="${red}"/><circle cx="18" cy="28" r="3" fill="${gold}"/><path d="M14 40 L22 40" stroke="${white}" stroke-width="2"/></svg>`,
    ginger: `<svg viewBox="0 0 44 50" width="40" height="46"><path d="M22 2 A8 8 0 0 1 22 18 A8 8 0 0 1 22 2 Z M10 20 Q22 16 34 20 L42 24 Q44 30 36 28 L32 28 L34 46 Q30 50 26 46 L22 38 L18 46 Q14 50 10 46 L12 28 L8 28 Q0 30 2 24 Z" fill="#b5651d"/><circle cx="19" cy="9" r="1.4" fill="${white}"/><circle cx="25" cy="9" r="1.4" fill="${white}"/><path d="M18 13 Q22 16 26 13" stroke="${white}" stroke-width="1.3" fill="none"/><circle cx="22" cy="25" r="1.8" fill="${red}"/><circle cx="22" cy="31" r="1.8" fill="${green}"/><path d="M4 25 L8 23 M40 25 L36 23" stroke="${white}" stroke-width="1.4"/></svg>`,
  };
  // hanging ornaments (clear of the title in the middle)
  const spots = small ? [['4%', 34, 'star'], ['93%', 30, 'bell']]
    : [['3%', 150, 'star'], ['11.5%', 210, 'cane'], ['19%', 95, 'bell'], ['26%', 165, 'sock'], ['74%', 150, 'ginger'], ['80.5%', 230, 'star'], ['88.5%', 175, 'sock'], ['96.5%', 120, 'cane']];
  const box = el('div', { class: 'hangs', 'aria-hidden': 'true' });
  spots.forEach(([left, len, kind], i) => {
    const h = el('div', { class: 'hang', style: `left:${left}; --len:${len}px; --d:${(i % 4) * .7}s` });
    h.innerHTML = `<span class="string"></span>${shapes[kind]}`;
    box.append(h);
  });
  frag.append(box);

  if (W >= 1100) {
    // hanging "2027" sign
    const sign = el('div', { class: 'sign2027', 'aria-hidden': 'true' });
    sign.innerHTML = `<svg viewBox="0 0 150 120" width="150" height="120">
      <path d="M30 0 L40 52 M120 0 L110 52" stroke="${white}" stroke-width="1.5" opacity=".8"/>
      <rect x="8" y="50" width="134" height="58" rx="12" fill="${green}" stroke="${gold}" stroke-width="4"/>
      <path d="M10 60 Q20 44 40 52 Q60 42 80 52 Q100 42 120 52 Q136 46 140 60 L140 56 Q130 50 120 56 Q100 48 80 56 Q60 48 40 56 Q22 50 10 60 Z" fill="${white}"/>
      <text x="75" y="98" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="34" fill="${gold}">2027</text>
      <circle cx="20" cy="98" r="4" fill="${red}"/><circle cx="130" cy="98" r="4" fill="${red}"/></svg>`;
    frag.append(sign);

    // wreaths on both sides
    const wreath = (cls) => {
      const w = el('div', { class: `wreath ${cls}`, 'aria-hidden': 'true' });
      const leaves = Array.from({ length: 18 }, (_, i) => {
        const a = i / 18 * Math.PI * 2, x = 60 + Math.cos(a) * 40, y = 60 + Math.sin(a) * 40;
        return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="13" ry="7" fill="${i % 2 ? green : '#14713f'}" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }).join('');
      const berries = Array.from({ length: 9 }, (_, i) => {
        const a = i / 9 * Math.PI * 2 + .3; return `<circle cx="${(60 + Math.cos(a) * 42).toFixed(1)}" cy="${(60 + Math.sin(a) * 42).toFixed(1)}" r="4" fill="${i % 3 ? red : gold}"/>`;
      }).join('');
      w.innerHTML = `<svg viewBox="0 0 120 130" width="120" height="130">${leaves}${berries}
        <path d="M60 98 L44 124 L54 120 L58 128 Z M60 98 L76 124 L66 120 L62 128 Z" fill="${red}"/>
        <path d="M60 98 Q40 82 42 96 Q44 108 60 100 Q76 108 78 96 Q80 82 60 98 Z" fill="${red}"/><circle cx="60" cy="99" r="5" fill="#b0001f"/></svg>`;
      return w;
    };
    frag.append(wreath('wl'), wreath('wr'));

    // a second big tree on the right
    const left = document.querySelector('.bigtree');
    if (left) { const t = left.cloneNode(true); t.classList.add('right'); frag.append(t); }

    // candy canes standing in the snow
    const canes = el('div', { class: 'canes', 'aria-hidden': 'true' });
    canes.innerHTML = shapes.cane.replace('width="26" height="54"', 'width="34" height="70"') + shapes.cane.replace('width="26" height="54"', 'width="26" height="54"');
    frag.append(canes);
  }
  if (W >= 1000) {
    // two small snowy villages in the free space beside the card, plus a greeting under the footer
    const house = (x, w, h, roof, wall) => `<g transform="translate(${x} ${110 - h})">
      <rect x="${w * .62}" y="${-h * .18}" width="${w * .12}" height="${h * .3}" fill="#7a2e1a"/>
      <g class="smoke"><circle cx="${w * .68}" cy="${-h * .26}" r="5" fill="#fff" opacity=".7"/><circle cx="${w * .72}" cy="${-h * .42}" r="7" fill="#fff" opacity=".5"/></g>
      <rect x="0" y="${h * .38}" width="${w}" height="${h * .62}" fill="${wall}"/>
      <polygon points="${-6},${h * .42} ${w / 2},0 ${w + 6},${h * .42}" fill="${roof}"/>
      <path d="M${-6} ${h * .42} L${w / 2} 0 L${w + 6} ${h * .42} L${w + 2} ${h * .46} Q${w / 2} ${h * .12} ${-2} ${h * .46} Z" fill="#fff"/>
      <rect class="win" x="${w * .14}" y="${h * .55}" width="${w * .22}" height="${h * .2}" rx="2" fill="#ffd54a"/>
      <rect class="win" style="animation-delay:1.3s" x="${w * .64}" y="${h * .55}" width="${w * .22}" height="${h * .2}" rx="2" fill="#ffd54a"/>
      <rect x="${w * .42}" y="${h * .66}" width="${w * .16}" height="${h * .34}" rx="2" fill="#5b3a1e"/></g>`;
    const pine = (x, s) => `<g transform="translate(${x} ${110}) scale(${s})"><polygon points="0,-60 -22,-16 -12,-16 -28,10 28,10 12,-16 22,-16" fill="#0f5132"/><path d="M-12 -18 L12 -18 M-20 6 L20 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
    const village = (cls, parts) => {
      const v = el('div', { class: `village ${cls}`, 'aria-hidden': 'true' });
      v.innerHTML = `<svg viewBox="0 0 300 124" width="300" height="124">${parts}
        <path d="M0 112 Q75 102 150 110 T300 108 L300 124 L0 124 Z" fill="#fff"/></svg>`;
      return v;
    };
    const vl = village('vl', `${pine(14, .7)}${house(30, 64, 74, '#b0001f', '#fff3e0')}${pine(112, .9)}${house(132, 80, 92, '#7a2e1a', '#fff8ec')}${house(222, 58, 64, '#0f5132', '#ffe4c4')}${pine(290, .7)}`);
    const vr = village('vr', `${pine(12, .7)}${house(28, 58, 66, '#0f5132', '#ffe4c4')}${house(98, 76, 88, '#b0001f', '#fff3e0')}${pine(190, .9)}${house(208, 64, 72, '#7a2e1a', '#fff8ec')}${pine(288, .7)}`);
    const rib = el('div', { class: 'greet', 'aria-hidden': 'true' });
    rib.textContent = '✨ Yeni iliniz mübarək! ✨';
    frag.append(vl, vr, rib);
    // place each village centred in the gap between the big tree and the card; never over content
    const fit = () => {
      const card = [...document.querySelectorAll('.card')].find(c => c.offsetParent);
      const r = card ? card.getBoundingClientRect() : { left: innerWidth / 2 - 280, right: innerWidth / 2 + 280 };
      const edge = innerWidth * .02 + 160;                 // right edge of the big side tree
      const gap = r.left - edge - 16;
      const sc = Math.min(1, gap / 300);
      for (const [v, x] of [[vl, edge + gap / 2], [vr, innerWidth - edge - gap / 2]]) {
        v.style.left = `${x}px`;
        v.style.transform = `translateX(-50%) scale(${sc})`;
        v.classList.toggle('off', sc < .55);
      }
      const foot = document.querySelector('footer');
      const fb = foot ? foot.getBoundingClientRect().bottom : innerHeight;
      rib.style.top = `${fb + 18}px`;
      rib.classList.toggle('off', fb + 18 + 46 > innerHeight * .8);
    };
    fit2 = () => { fit(); addEventListener('resize', fit); addEventListener('scroll', fit, { passive: true }); new ResizeObserver(fit).observe(document.body); };
  }
  document.body.append(frag);
  fit2();

  // fireworks: rockets rise and burst on both sides of the sky (fewer and smaller on phones)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const colors = [gold, white, '#ff7aa2', '#7dd3fc', '#86efac', '#fdba74', '#c4b5fd'];
    const pick = () => colors[Math.floor(Math.random() * colors.length)];
    const fire = () => {
      if (document.hidden) return;
      const side = Math.random() < .5 ? .02 + Math.random() * (small ? .25 : .24) : (small ? .73 : .74) + Math.random() * .24;
      const x = side * innerWidth, y = innerHeight * (small ? .06 + Math.random() * .1 : .1 + Math.random() * .32);
      const R = small ? 28 + Math.random() * 14 : 55 + Math.random() * 45;
      const rocket = el('div', { class: 'rocket', 'aria-hidden': 'true' });
      rocket.style.cssText = `left:${x}px; top:${y}px; --rise:${Math.min(innerHeight * .55, 420)}px`;
      document.body.append(rocket);
      setTimeout(() => {
        rocket.remove();
        const f = el('div', { class: 'firework', 'aria-hidden': 'true' });
        f.style.left = `${x}px`; f.style.top = `${y}px`;
        const c1 = pick(), c2 = pick(), n = small ? 16 : 28;
        for (let i = 0; i < n; i++) {
          const s = el('span'), a = i / n * Math.PI * 2, k = i % 2 ? 1 : .62;
          const c = i % 2 ? c1 : c2;
          s.style.cssText = `--x:${Math.cos(a) * R * k}px; --y:${Math.sin(a) * R * k}px; background:${c}; color:${c}`;
          f.append(s);
        }
        const flash = el('i'); f.append(flash);
        document.body.append(f);
        setTimeout(() => f.remove(), 1700);
      }, 700);
    };
    setInterval(fire, small ? 1600 : 650);
    if (!small) setInterval(() => { fire(); setTimeout(fire, 180); setTimeout(fire, 360); }, 5200); // a volley now and then
  }
}
festive();
