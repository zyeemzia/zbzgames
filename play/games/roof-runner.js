/* Roof Runner · ZBZGames™ original. Run the rooftops: jump the gaps, jump again in mid-air, and grab the stars. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const G = 1900, SIZE = 26;
  let roofs = [], stars = [], v = 250, y = 0, vy = 0, jumps = 0, grounded = true, t = 0, squash = 0, on = null, trail = [];
  const far = Array.from({ length: 14 }, (_, i) => ({ x: i * 90 + Math.random() * 40, w: 50 + Math.random() * 50, h: .2 + Math.random() * .35 }));
  const px = () => w() * .25;
  function addRoof() {
    const H = h(), last = roofs[roofs.length - 1];
    // A gap is always within one jump at the current pace; the second jump is a spare.
    const gap = api.rand(55, Math.min(40 + v * .3, 230));
    const top = Math.max(H * .42, Math.min(H * .8, last.y + api.rand(-50, 60)));
    const r = { x: last.x + last.w + gap, w: api.rand(150, 300), y: top, hue: api.pick([255, 275, 215, 300]), seen: false };
    roofs.push(r);
    if (Math.random() < .45) stars.push({ x: r.x + r.w * api.rand(.3, .7), y: r.y - api.rand(70, 120) });
  }
  roofs.push({ x: -40, w: w() * .8 + 200, y: h() * .66, hue: 255, seen: true });
  on = roofs[0]; y = on.y;
  for (let i = 0; i < 6; i++) addRoof();
  function jump() {
    if (!api.alive || jumps >= 2) return;
    vy = jumps ? -560 : -650; jumps++; grounded = false; on = null; api.sfx('tap');
    api.fx.burst(px(), y, '#a78bfa', 6, 90);
  }
  api.tap(jump);
  api.key((k, e) => { if ((k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'Enter') && !e.repeat) jump(); });
  api.probe = () => { const X = px(), cur = roofs.find(r => X + 10 > r.x && X - 10 < r.x + r.w); const nx = roofs.find(r => r.x > X); return { grounded, jumps, vy, y, edge: on ? on.x + on.w - X : 0, below: !!cur && cur.y >= y - 1, nextTop: nx ? nx.y : 0 }; };
  api.loop(dt => {
    const W = w(), H = h(), X = px();
    t += dt; v = Math.min(560, v + dt * 7); squash = Math.max(0, squash - dt * 6);
    const dx = v * dt;
    roofs.forEach(r => { r.x -= dx; }); stars.forEach(s => { s.x -= dx; });
    if (grounded) {
      if (!on || X - 10 > on.x + on.w) { grounded = false; on = null; jumps = Math.max(jumps, 1); }   // ran off the edge: one air jump left
    }
    if (!grounded) {
      const before = y; vy += G * dt; y += vy * dt;
      if (vy >= 0) {
        const r = roofs.find(q => X + 10 > q.x && X - 10 < q.x + q.w && before <= q.y + 1 && y >= q.y);
        if (r) {
          y = r.y; vy = 0; grounded = true; jumps = 0; on = r; squash = 1;
          if (!r.seen) { r.seen = true; api.add(1); api.sfx('point'); }
        }
      }
      if (y > H + 80) { api.fx.shake(8); api.end('Missed the roof. Jump a little later next time.'); return; }
    }
    while (roofs[roofs.length - 1].x < W + 300) addRoof();
    roofs = roofs.filter(r => r.x + r.w > -60); stars = stars.filter(s => s.x > -30 && !s.got);
    // night sky, far skyline, roofs
    api.bg(ctx, W, H);
    const dk = api.c.dark;
    // a big moon (or sun), then two layers of skyline with lit windows
    { const mx = W * .78, my = H * .2, mr = Math.min(W, H) * .1, hl = ctx.createRadialGradient(mx, my, mr * .5, mx, my, mr * 3.4);
      hl.addColorStop(0, dk ? 'rgba(200,210,255,.35)' : 'rgba(255,220,140,.6)'); hl.addColorStop(1, 'rgba(200,210,255,0)'); ctx.fillStyle = hl; ctx.fillRect(0, 0, W, H);
      const mg = ctx.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, dk ? '#c5cdf3' : '#ffd36b');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
      if (dk) { ctx.fillStyle = 'rgba(120,130,190,.4)'; [[-.3, -.1, .2], [.3, .25, .16], [.05, -.45, .12]].forEach(q => { ctx.beginPath(); ctx.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, 7); ctx.fill(); }); } }
    [[.05, .9, dk ? '#1a1f52' : '#aab3e0', .35], [.12, 1.25, dk ? '#232a68' : '#8f9ad4', .6]].forEach((L, li) => far.forEach((b, bi) => {
      if ((bi + li) % 2) return;
      const span = W + 200, bx = ((b.x * 1.3 - t * v * L[0]) % span + span) % span - 100, bh = H * b.h * L[1], by = H - bh;
      ctx.fillStyle = L[2]; ctx.fillRect(bx, by, b.w, bh);
      if (bi % 3 === 0) { ctx.fillRect(bx + b.w * .45, by - 18, 3, 18); ctx.fillStyle = '#ff5470'; ctx.globalAlpha = .5 + .5 * Math.sin(t * 3 + bi); ctx.fillRect(bx + b.w * .45 - 1, by - 21, 5, 4); ctx.globalAlpha = 1; }
      ctx.fillStyle = `rgba(255,214,120,${L[3] * (dk ? .55 : .35)})`;
      for (let wy = by + 10; wy < H - 6; wy += 16) for (let wx = bx + 6; wx < bx + b.w - 8; wx += 12) if ((Math.round(wx - bx) + Math.round(wy - by) * 3 + bi * 5) % 4 === 0) ctx.fillRect(wx, wy, 5, 8);
    }));
    for (const r of roofs) {
      const g = ctx.createLinearGradient(0, r.y, 0, H);
      g.addColorStop(0, `hsl(${r.hue},55%,${api.c.dark ? 34 : 52}%)`); g.addColorStop(1, `hsl(${r.hue},50%,${api.c.dark ? 14 : 34}%)`);
      ctx.fillStyle = g; api.rr(ctx, r.x, r.y, r.w, H - r.y + 20, 8); ctx.fill();
      // roof furniture: a water tank, an aerial and a vent, then the lit ledge
      const kit = Math.round(r.w) % 3, kx = r.x + r.w * .68;
      if (r.w > 170) {
        if (kit === 0) { ctx.fillStyle = dk ? '#3b3f7a' : '#6d76b8'; ctx.fillRect(kx - 3, r.y - 12, 3, 12); ctx.fillRect(kx + 18, r.y - 12, 3, 12); api.rr(ctx, kx - 7, r.y - 38, 32, 28, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(kx - 4, r.y - 35, 5, 22); }
        else if (kit === 1) { ctx.strokeStyle = dk ? '#7f88d6' : '#4b55a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(kx, r.y); ctx.lineTo(kx, r.y - 44); ctx.moveTo(kx - 9, r.y - 34); ctx.lineTo(kx + 9, r.y - 34); ctx.moveTo(kx - 6, r.y - 26); ctx.lineTo(kx + 6, r.y - 26); ctx.stroke(); ctx.fillStyle = '#ff5470'; ctx.globalAlpha = .5 + .5 * Math.sin(t * 5); ctx.beginPath(); ctx.arc(kx, r.y - 46, 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
        else { ctx.fillStyle = dk ? '#3b3f7a' : '#6d76b8'; api.rr(ctx, kx - 14, r.y - 18, 34, 18, 3); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,30,.35)'; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(kx - 9 + i * 8, r.y - 14); ctx.lineTo(kx - 9 + i * 8, r.y - 4); ctx.stroke(); } }
      }
      ctx.fillStyle = dk ? '#2a2f6e' : '#5a64b0'; ctx.fillRect(r.x - 3, r.y, r.w + 6, 9);
      ctx.fillStyle = '#56e0ff'; ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 10; ctx.fillRect(r.x - 3, r.y, r.w + 6, 3); ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,220,120,.5)';
      for (let wx = r.x + 16; wx < r.x + r.w - 22; wx += 30) for (let wy = r.y + 22; wy < H - 10; wy += 34) if ((Math.round(wx - r.x) * 7 + Math.round(wy - r.y) * 3 + Math.round(r.w)) % 5 < 3) ctx.fillRect(wx, wy, 12, 16);
    }
    for (const s of stars) {
      ctx.save(); ctx.translate(s.x, s.y + Math.sin(t * 4 + s.x * .01) * 4); ctx.rotate(t);
      ctx.fillStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 14; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? 5 : 12, aa = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
      ctx.fill(); ctx.restore(); ctx.shadowBlur = 0;
      if (Math.hypot(s.x - X, s.y - (y - SIZE / 2)) < 30) { s.got = true; api.add(3); api.sfx('star'); api.fx.burst(s.x, s.y, '#ffd23f', 12); api.fx.text(s.x, s.y - 18, '+3', '#ffd23f', 20); }
    }
    // the runner
    trail.push([X, y - SIZE / 2]); if (trail.length > 9) trail.shift();
    trail.forEach(([tx, ty], i) => { ctx.fillStyle = `rgba(167,139,250,${i / trail.length * .3})`; api.rr(ctx, tx - SIZE / 2 - (trail.length - i) * 5, ty - SIZE / 2, SIZE, SIZE, 7); ctx.fill(); });
    const sq = 1 + squash * .22;
    ctx.save(); ctx.translate(X, y); ctx.scale(sq, 1 / sq); if (!grounded) ctx.rotate(Math.max(-.35, Math.min(.5, vy / 1600)));
    // the runner: legs, a hooded body, a visor, and a scarf that streams behind
    const ink = dk ? '#ffffff' : '#2b2f6b';
    if (grounded) { const leg = Math.sin(t * v * .06) * 7; ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(-5 + leg, 4); ctx.moveTo(5, -3); ctx.lineTo(5 - leg, 4); ctx.stroke(); }
    else { ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(-10, 3); ctx.moveTo(5, -3); ctx.lineTo(9, 1); ctx.stroke(); }
    ctx.strokeStyle = '#ff5ea8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6, -SIZE * .5);
    ctx.bezierCurveTo(-16, -SIZE * .5 + Math.sin(t * 12) * 4, -24, -SIZE * .6 + Math.cos(t * 10) * 5, -34, -SIZE * .5 + Math.sin(t * 9) * 6); ctx.stroke();
    const bg2 = ctx.createLinearGradient(0, -SIZE - 4, 0, 0); bg2.addColorStop(0, dk ? '#ffffff' : '#4b55c9'); bg2.addColorStop(1, dk ? '#aab4ff' : '#2b2f6b');
    ctx.fillStyle = bg2; ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = 18; api.rr(ctx, -SIZE / 2, -SIZE - 4, SIZE, SIZE + 2, 10); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff5ea8'; ctx.fillRect(-SIZE / 2, -SIZE * .56, SIZE, 5);
    ctx.fillStyle = '#12163a'; api.rr(ctx, -2, -SIZE * .95, SIZE / 2 + 1, 9, 4.5); ctx.fill();
    ctx.fillStyle = '#56e0ff'; ctx.beginPath(); ctx.arc(7, -SIZE * .95 + 4.5, 2.4, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = api.c.ink2; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(Math.round(t * v / 60) + ' m' + (jumps === 1 && !grounded ? '   one jump left' : ''), 12, 26);
  });
} });
