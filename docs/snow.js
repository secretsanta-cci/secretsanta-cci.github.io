(() => {
  const c = document.getElementById('snow');
  if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = c.getContext('2d');
  let w, h, flakes = [];
  const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const make = (burst) => ({
    x: burst ? w / 2 + (Math.random() - .5) * 120 : Math.random() * w,
    y: burst ? h * .3 : Math.random() * h - h,
    r: Math.random() * 2.6 + .8,
    vy: burst ? Math.random() * -9 - 3 : Math.random() * .8 + .4,
    vx: burst ? (Math.random() - .5) * 14 : (Math.random() - .5) * .4,
    color: burst ? ['#ffd54a', '#ffffff', '#4ade80', '#60a5fa', '#f472b6', '#ffb703'][Math.floor(Math.random() * 6)] : null,
    rot: Math.random() * 6, vr: (Math.random() - .5) * .3, conf: burst && Math.random() < .75,
    life: burst ? 220 : Infinity,
  });
  for (let i = 0; i < Math.min(140, w / 8); i++) flakes.push(make(false));
  addEventListener('santa:burst', () => { for (let i = 0; i < 160; i++) flakes.push(make(true)); });
  (function tick() {
    ctx.clearRect(0, 0, w, h);
    flakes = flakes.filter(f => f.life > 0);
    for (const f of flakes) {
      f.vy += f.life !== Infinity ? .16 : 0;
      f.x += f.vx; f.y += f.vy; f.life--;
      if (f.life === Infinity && f.y > h) { f.y = -5; f.x = Math.random() * w; }
      if (f.conf) { // paper confetti
        f.rot += f.vr; f.vx *= .985;
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.fillStyle = f.color; ctx.fillRect(-f.r * 1.8, -f.r, f.r * 3.6, f.r * 2 * Math.abs(Math.cos(f.rot * 2)) + 1);
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7);
        ctx.fillStyle = f.color || 'rgba(255,255,255,.85)';
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  })();
})();
