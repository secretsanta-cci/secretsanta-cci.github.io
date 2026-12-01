// Festive decorations: string lights, hanging baubles, snowy hills with trees, countdown.
import { eventInfo } from './config.js?v=3';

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

// 4) countdown to the gift day
function countdown() {
  const box = document.getElementById('countdown');
  if (!box || !eventInfo?.dayISO) return;
  const day = new Date(eventInfo.dayISO + 'T00:00:00');
  const now = new Date();
  const days = Math.ceil((day - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  box.textContent = days > 0 ? `🎁 OneTeam gününə ${days} gün qaldı` : days === 0 ? '🎁 Bu gün OneTeam günüdür!' : '🎄 Yeni iliniz mübarək!';
  box.hidden = false;
}

lights(); baubles(); trees(); countdown();
