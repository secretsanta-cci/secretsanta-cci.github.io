(() => {
  const c = document.getElementById('snow');
  if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = c.getContext('2d');
  let w, h, flakes = [];
  const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const make = (burst) => ({
    x: burst ? w / 2 + (Math.random() - .5) * 120 : Math.random() * w,
    y: burst ? h * .35 : Math.random() * h - h,
    r: Math.random() * 2.6 + .8,
    vy: burst ? Math.random() * -4 - 1 : Math.random() * .8 + .4,
    vx: burst ? (Math.random() - .5) * 7 : (Math.random() - .5) * .4,
    gold: burst && Math.random() < .5,
    life: burst ? 160 : Infinity,
  });
  for (let i = 0; i < Math.min(140, w / 8); i++) flakes.push(make(false));
  addEventListener('santa:burst', () => { for (let i = 0; i < 120; i++) flakes.push(make(true)); });
  (function tick() {
    ctx.clearRect(0, 0, w, h);
    flakes = flakes.filter(f => f.life > 0);
    for (const f of flakes) {
      f.vy += f.life !== Infinity ? .08 : 0;
      f.x += f.vx; f.y += f.vy; f.life--;
      if (f.life === Infinity && f.y > h) { f.y = -5; f.x = Math.random() * w; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7);
      ctx.fillStyle = f.gold ? 'rgba(232,184,74,.95)' : 'rgba(255,255,255,.85)';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  })();
})();
