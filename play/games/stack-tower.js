/* Stack Tower · ZBZGames™ original. Tap to drop each block; only the overlap stays. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const BH = 28;
  let dirn = 1, cam = 0, falling = [], cur, combo = 0;
  const blocks = [{ x: w() * .25, wd: w() * .5, i: 0 }];
  const spawn = () => {
    const top = blocks[blocks.length - 1];
    // Enter from just inside the edge, so the block reaches the tower quickly.
    cur = { x: dirn > 0 ? -top.wd * .25 : w() - top.wd * .75, wd: top.wd, i: blocks.length, v: Math.min(520, 190 + blocks.length * 7) };
  };
  spawn();
  const yOf = i => h() - 44 - i * BH + cam;
  function drop() {
    if (!api.alive) return;
    const top = blocks[blocks.length - 1];
    const l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.wd, top.x + top.wd);
    if (r - l <= 2) { falling.push({ ...cur, vy: 0, y: 0 }); api.fx.shake(7); api.end('The block missed the tower.'); return; }
    const perfect = Math.abs(r - l - top.wd) < 6;
    if (!perfect) {
      combo = 0;
      if (cur.x < l) falling.push({ x: cur.x, wd: l - cur.x, i: cur.i, vy: 0, y: 0 });
      if (cur.x + cur.wd > r) falling.push({ x: r, wd: cur.x + cur.wd - r, i: cur.i, vy: 0, y: 0 });
    } else combo++;
    const nb = { x: perfect ? top.x : l, wd: perfect ? top.wd : r - l, i: cur.i, flash: perfect ? 1 : 0 };
    blocks.push(nb);
    const pts = perfect ? 3 : 1;
    api.add(pts); api.sfx(perfect ? 'star' : 'point');
    if (perfect) { api.fx.text(nb.x + nb.wd / 2, yOf(nb.i) - 12, 'Perfect +' + pts, '#ffd23f'); api.fx.burst(nb.x + nb.wd / 2, yOf(nb.i) + BH / 2, '#ffd23f', 16); }
    dirn = -dirn; spawn();
  }
  api.tap(drop);
  api.key(k => { if (k === ' ' || k === 'Enter' || k === 'ArrowDown') drop(); });
  const hueOf = i => (i * 13 + 200) % 360;
  api.loop(dt => {
    const W = w(), H = h();
    cur.x += dirn * cur.v * dt;
    if ((dirn > 0 && cur.x > W - cur.wd * .25) || (dirn < 0 && cur.x + cur.wd < cur.wd * .25)) dirn = -dirn;
    const want = Math.max(0, blocks.length * BH - H * .55);
    cam += (want - cam) * Math.min(1, dt * 5);
    api.bg(ctx, W, H);
    const dk = api.c.dark, T = api.time();
    // the sky: a sun or moon with a halo, drifting clouds, and stars that come out as the tower climbs
    { const mx = W * .8, my = H * .18 + cam * .04, mr = Math.min(W, H) * .08, hl = ctx.createRadialGradient(mx, my, mr * .5, mx, my, mr * 3.6);
      hl.addColorStop(0, dk ? 'rgba(200,210,255,.3)' : 'rgba(255,225,150,.65)'); hl.addColorStop(1, dk ? 'rgba(200,210,255,0)' : 'rgba(255,225,150,0)'); ctx.fillStyle = hl; ctx.fillRect(0, 0, W, H);
      const mg = ctx.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, dk ? '#c5cdf3' : '#ffd36b'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
      if (dk) for (let i = 0; i < 26; i++) { ctx.globalAlpha = (.25 + .35 * Math.abs(Math.sin(T * 1.3 + i * 2.1))) * Math.min(1, .35 + cam / 500); ctx.fillStyle = '#ffffff'; ctx.fillRect((i * 137.5) % W, ((i * 71 + cam * .06) % (H * .8) + H * .8) % (H * .8), i % 5 ? 1.4 : 2.2, i % 5 ? 1.4 : 2.2); }
      ctx.globalAlpha = 1; ctx.fillStyle = dk ? 'rgba(170,185,255,.1)' : 'rgba(255,255,255,.75)';
      for (let i = 0; i < 4; i++) { const span = W + 240, x = ((i * 190 + T * (6 + i * 3)) % span + span) % span - 120, y = ((H * (.16 + i * .17) + cam * (.12 + i * .04)) % (H + 80) + H + 80) % (H + 80) - 40, s = 16 + i * 5; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.arc(x + s * 1.1, y - s * .35, s * 1.2, 0, 7); ctx.arc(x + s * 2.3, y, s * .95, 0, 7); ctx.rect(x, y, s * 2.3, s * .98); ctx.fill(); } }
    // a far skyline that sinks away as the camera rises, then the paved ground and the tower's footing
    { const gy = H - 16 + cam; if (gy < H + 220) {
      for (let i = 0; i < 12; i++) { const bw = W / 12 + 2, bh = 40 + ((i * 53) % 90), bx = i * W / 12, by = gy - bh; ctx.fillStyle = dk ? (i % 2 ? '#1a1f52' : '#232a68') : (i % 2 ? '#aab3e0' : '#98a3d8'); ctx.fillRect(bx, by, bw, bh); ctx.fillStyle = dk ? 'rgba(255,214,120,.4)' : 'rgba(255,255,255,.4)'; for (let r = 0; r * 14 + 16 < bh; r++) for (let q = 0; q * 11 + 14 < bw; q++) if ((q * 3 + r * 7 + i * 5) % 4 === 0) ctx.fillRect(bx + 6 + q * 11, by + 8 + r * 14, 4, 6); }
      const gg = ctx.createLinearGradient(0, gy, 0, gy + 40); gg.addColorStop(0, dk ? '#3a4085' : '#7c86c8'); gg.addColorStop(1, dk ? '#15193f' : '#525c9e'); ctx.fillStyle = gg; ctx.fillRect(0, gy, W, 60);
      ctx.fillStyle = dk ? 'rgba(190,200,255,.5)' : 'rgba(255,255,255,.7)'; ctx.fillRect(0, gy, W, 2);
      ctx.fillStyle = 'rgba(0,0,30,.22)'; for (let x = 10; x < W; x += 46) ctx.fillRect(x, gy + 2, 1.5, 40);
      const b0 = blocks[0]; ctx.fillStyle = 'rgba(0,0,20,.3)'; ctx.beginPath(); ctx.ellipse(b0.x + b0.wd / 2, gy + 3, b0.wd * .6, 6, 0, 0, 7); ctx.fill(); } }
    const draw = (b, dy = 0, alpha = 1) => {
      const y = yOf(b.i) + dy; if (y > H + 10 || y < -BH) return;
      ctx.globalAlpha = alpha;
      const g = ctx.createLinearGradient(0, y, 0, y + BH);
      g.addColorStop(0, `hsl(${hueOf(b.i)},88%,${66 + (b.flash || 0) * 20}%)`); g.addColorStop(1, `hsl(${hueOf(b.i) + 14},80%,46%)`);
      ctx.fillStyle = g; api.rr(ctx, b.x, y, b.wd, BH - 3, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; api.rr(ctx, b.x + 2, y + 2, Math.max(0, b.wd - 4), 4, 2); ctx.fill();
      // each block is a floor of the tower: a shaded slab underneath, darker ends, and a row of windows
      ctx.fillStyle = 'rgba(0,0,40,.28)'; api.rr(ctx, b.x, y + BH - 8, b.wd, 5, 3); ctx.fill();
      if (b.wd > 12) { ctx.fillStyle = 'rgba(0,0,40,.16)'; ctx.fillRect(b.x + b.wd - 4, y + 3, 3, BH - 9); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(b.x + 1, y + 3, 2, BH - 9); }
      const nw = Math.floor((b.wd - 8) / 13), w0 = b.x + (b.wd - nw * 13 + 5) / 2;
      for (let k = 0; k < nw; k++) { const lit = (k * 7 + b.i * 5) % 4 < 2; ctx.fillStyle = lit ? (dk ? 'rgba(255,232,150,.92)' : 'rgba(255,255,255,.85)') : 'rgba(10,14,60,.45)'; ctx.fillRect(w0 + k * 13, y + 9, 8, 9); ctx.fillStyle = 'rgba(0,0,40,.3)'; ctx.fillRect(w0 + k * 13 + 3.5, y + 9, 1, 9); }
      ctx.globalAlpha = 1;
    };
    blocks.forEach(b => { if (b.flash) b.flash = Math.max(0, b.flash - dt * 3); draw(b); });
    if (api.alive) {
      // a faint guide under the moving block
      const top = blocks[blocks.length - 1];
      ctx.fillStyle = api.c.dark ? 'rgba(255,255,255,.05)' : 'rgba(40,50,120,.05)'; ctx.fillRect(top.x, 0, top.wd, yOf(top.i));
      // the crane: a trolley on a rail at the top, two cables and a hook plate holding the moving block
      { const cy0 = yOf(cur.i), mx = cur.x + cur.wd / 2; if (cy0 > 14) {
        ctx.fillStyle = dk ? '#2a2f6e' : '#5a64b0'; ctx.fillRect(0, 0, W, 5); ctx.fillStyle = '#ffb02e'; for (let x = (mx % 24) - 24; x < W; x += 24) ctx.fillRect(x, 5, 12, 2);
        ctx.strokeStyle = dk ? 'rgba(210,220,255,.6)' : 'rgba(40,50,110,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx - 5, 9); ctx.lineTo(mx - Math.min(18, cur.wd * .3), cy0 - 3); ctx.moveTo(mx + 5, 9); ctx.lineTo(mx + Math.min(18, cur.wd * .3), cy0 - 3); ctx.stroke();
        ctx.fillStyle = '#ffb02e'; api.rr(ctx, mx - 13, 2, 26, 10, 3); ctx.fill(); ctx.fillStyle = 'rgba(0,0,30,.4)'; ctx.fillRect(mx - 9, 10, 5, 3); ctx.fillRect(mx + 4, 10, 5, 3);
        ctx.fillStyle = dk ? '#aab4ff' : '#2b2f6b'; api.rr(ctx, mx - Math.min(22, cur.wd * .36), cy0 - 5, Math.min(44, cur.wd * .72), 5, 2); ctx.fill(); } }
      ctx.shadowColor = `hsl(${hueOf(cur.i)},90%,60%)`; ctx.shadowBlur = 18; draw(cur); ctx.shadowBlur = 0;
    }
    falling.forEach(f => { f.vy += 900 * dt; f.y += f.vy * dt; draw(f, f.y, .55); });
    falling = falling.filter(f => f.y < H);
    ctx.fillStyle = api.c.ink2; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('Height ' + (blocks.length - 1) + (combo > 1 ? '   Perfect ×' + combo : ''), 14, 26);
  });
} });
