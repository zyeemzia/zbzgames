/* Sky Glider · ZBZGames™ original. Tap to lift; glide through the gates. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let y = h() / 2, vy = 0, gates = [], t = 0, started = false, drift = 0, clock = 0, puffs = [];
  const stars = Array.from({ length: 60 }, () => [Math.random(), Math.random(), Math.random()]);
  const flap = () => { vy = -330; started = true; api.sfx('tap'); puffs.push({ x: w() * .28 - 12, y, life: .4 }); };
  api.tap(flap);
  api.key(k => { if (k === ' ' || k === 'ArrowUp' || k === 'Enter' || k === 'w') flap(); });
  const GW = 58;
  api.loop(dt => {
    const W = w(), H = h(), x = W * .28, gap = Math.max(150, H * .3);
    drift += dt * 20; clock += dt;
    if (started) { vy += 900 * dt; y += vy * dt; t -= dt; }
    else y = H / 2 + Math.sin(clock * 3.3) * 8;
    if (started && t <= 0) { gates.push({ x: W + 40, top: api.rand(60, Math.max(70, H - gap - 60)), done: false, hue: api.pick([265, 285, 245]) }); t = 1.55; }
    api.bg(ctx, W, H);
    const dk = api.c.dark;
    // the sky: a dusk (or morning) wash, then a glowing moon or sun
    { const sk = ctx.createLinearGradient(0, 0, 0, H);
      if (dk) { sk.addColorStop(0, 'rgba(14,16,58,.9)'); sk.addColorStop(.6, 'rgba(58,36,110,.75)'); sk.addColorStop(1, 'rgba(190,90,120,.55)'); }
      else { sk.addColorStop(0, 'rgba(120,170,255,.75)'); sk.addColorStop(.65, 'rgba(200,225,255,.6)'); sk.addColorStop(1, 'rgba(255,220,180,.7)'); }
      ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
      const mx = W * .76, my = H * .2, mr = Math.min(W, H) * .085, hl = ctx.createRadialGradient(mx, my, mr * .5, mx, my, mr * 3.6);
      hl.addColorStop(0, dk ? 'rgba(210,215,255,.35)' : 'rgba(255,240,170,.75)'); hl.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = hl; ctx.fillRect(0, 0, W, H);
      const mg = ctx.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, dk ? '#c9cff5' : '#ffd86b');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
      if (dk) { ctx.fillStyle = 'rgba(120,130,190,.4)'; [[-.3, -.1, .2], [.3, .25, .16], [.05, -.45, .12]].forEach(q => { ctx.beginPath(); ctx.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, 7); ctx.fill(); }); } }
    // stars by night (they twinkle), high birds-eye specks by day
    stars.forEach(([sx, sy, s], i) => {
      ctx.fillStyle = dk ? `rgba(255,255,255,${(.25 + s * .5) * (.7 + .3 * Math.sin(clock * 3 + i))})` : `rgba(255,255,255,${.3 + s * .4})`;
      ctx.fillRect(((sx * W - drift * (.4 + s)) % W + W) % W, sy * H * (dk ? 1 : .7), 1 + s * 1.8, 1 + s * 1.8);
    });
    // two ranges of far hills that slide by slowly, with mist at their feet
    [[.25, .2, dk ? '#2a2a72' : '#a9c3ee', 190], [.5, .13, dk ? '#1c1d55' : '#86a8de', 130]].forEach((L, li) => {
      const off = drift * L[0], base = H - H * L[1]; ctx.fillStyle = L[2]; ctx.beginPath(); ctx.moveTo(0, H);
      for (let px = 0; px <= W + 24; px += 24) { const q = (px + off) / L[3]; ctx.lineTo(px, base - (Math.sin(q + li * 2) * .5 + Math.sin(q * 2.3 + 1 + li) * .3 + Math.sin(q * .6) * .4) * H * .06); }
      ctx.lineTo(W + 24, H); ctx.closePath(); ctx.fill();
    });
    { const ms = ctx.createLinearGradient(0, H * .8, 0, H); ms.addColorStop(0, 'rgba(255,255,255,0)'); ms.addColorStop(1, dk ? 'rgba(160,140,255,.28)' : 'rgba(255,255,255,.7)'); ctx.fillStyle = ms; ctx.fillRect(0, H * .8, W, H * .2); }
    // drifting clouds, each made of a few soft puffs
    for (let i = 0; i < 6; i++) {
      const s = stars[i], sp = .8 + s[2] * 1.4, span = W + 260, cx = ((s[0] * span - drift * sp) % span + span) % span - 130, cy = H * (.1 + s[1] * .5), cs = 16 + s[2] * 16;
      ctx.fillStyle = dk ? `rgba(150,150,230,${.1 + s[2] * .1})` : `rgba(255,255,255,${.55 + s[2] * .3})`;
      ctx.beginPath(); ctx.arc(cx, cy, cs, 0, 7); ctx.arc(cx + cs * 1.1, cy - cs * .35, cs * 1.25, 0, 7); ctx.arc(cx + cs * 2.3, cy, cs * .95, 0, 7); ctx.arc(cx + cs * 1.1, cy + cs * .3, cs * 1.1, 0, 7); ctx.fill();
    }
    for (const g of gates) {
      g.x -= 170 * dt;
      const grad = ctx.createLinearGradient(g.x, 0, g.x + GW, 0);
      grad.addColorStop(0, `hsl(${g.hue},80%,62%)`); grad.addColorStop(1, `hsl(${g.hue + 20},75%,38%)`);
      ctx.fillStyle = grad;
      api.rr(ctx, g.x, -20, GW, g.top + 20, 12); ctx.fill();
      api.rr(ctx, g.x, g.top + gap, GW, H - g.top - gap + 20, 12); ctx.fill();
      ctx.fillStyle = '#56e0ff'; ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 16;
      api.rr(ctx, g.x - 5, g.top - 12, GW + 10, 12, 6); ctx.fill();
      api.rr(ctx, g.x - 5, g.top + gap, GW + 10, 12, 6); ctx.fill(); ctx.shadowBlur = 0;
      // pillar detail: a lit edge, a shaded edge, carved bands, and shine on the glowing caps
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(g.x + 6, 0, 5, Math.max(0, g.top - 16)); ctx.fillRect(g.x + 6, g.top + gap + 16, 5, H);
      ctx.fillStyle = 'rgba(10,0,40,.25)'; ctx.fillRect(g.x + GW - 12, 0, 12, Math.max(0, g.top - 12)); ctx.fillRect(g.x + GW - 12, g.top + gap + 12, 12, H);
      ctx.fillStyle = 'rgba(10,0,40,.22)';
      for (let by = g.top - 46; by > 0; by -= 54) ctx.fillRect(g.x, by, GW, 4);
      for (let by = g.top + gap + 42; by < H; by += 54) ctx.fillRect(g.x, by, GW, 4);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; api.rr(ctx, g.x, g.top - 10, GW, 3, 1.5); ctx.fill(); api.rr(ctx, g.x, g.top + gap + 2, GW, 3, 1.5); ctx.fill();
      // a faint light curtain across the gap
      { const lc = ctx.createLinearGradient(0, g.top, 0, g.top + gap); lc.addColorStop(0, 'rgba(86,224,255,.22)'); lc.addColorStop(.25, 'rgba(86,224,255,0)'); lc.addColorStop(.75, 'rgba(86,224,255,0)'); lc.addColorStop(1, 'rgba(86,224,255,.22)'); ctx.fillStyle = g.done ? 'rgba(86,224,255,0)' : lc; ctx.fillRect(g.x + 4, g.top, GW - 8, gap); }
      if (x + 14 > g.x && x - 14 < g.x + GW && (y - 11 < g.top || y + 11 > g.top + gap)) { api.fx.burst(x, y, '#e2b95c', 24, 240); api.fx.shake(8); api.end('Clipped a gate.'); return; }
      if (!g.done && g.x + GW < x) { g.done = true; api.add(1); api.sfx('point'); api.fx.text(x, y - 26, '+1', '#56e0ff', 20); }
    }
    gates = gates.filter(g => g.x > -90);
    if (started && (y > H - 10 || y < -40)) { api.fx.shake(8); api.end('Lost the sky.'); return; }
puffs.forEach(p => { p.life -= dt; p.x -= 120 * dt; ctx.fillStyle = `rgba(255,244,214,${Math.max(0, p.life) * 1.4})`; ctx.beginPath(); ctx.arc(p.x, p.y, 10 * (1 - p.life) + 3, 0, 7); ctx.arc(p.x - 7, p.y + 4, 7 * (1 - p.life) + 2, 0, 7); ctx.fill(); });
    // a thin wind streak behind the glider
    { const ws = ctx.createLinearGradient(x - 70, 0, x - 10, 0); ws.addColorStop(0, 'rgba(255,255,255,0)'); ws.addColorStop(1, dk ? 'rgba(255,230,170,.45)' : 'rgba(255,255,255,.85)'); ctx.strokeStyle = ws; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.quadraticCurveTo(x - 40, y - vy * .03, x - 70, y - vy * .07); ctx.stroke(); }
    puffs = puffs.filter(p => p.life > 0);
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.max(-.5, Math.min(.9, vy / 600)));
    ctx.shadowColor = '#e2b95c'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#f0cc74'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-15, -13); ctx.lineTo(-8, 0); ctx.lineTo(-15, 13); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#b8862f'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-8, 0); ctx.lineTo(-15, 13); ctx.closePath(); ctx.fill();
    // glider detail: a sunlit upper wing, a centre fold, a dark outline and a small pilot pod
    { const wg = ctx.createLinearGradient(-15, -13, 20, 0); wg.addColorStop(0, '#fff3c4'); wg.addColorStop(1, '#f0cc74'); ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-15, -13); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,55,10,.65)'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-15, -13); ctx.lineTo(-8, 0); ctx.lineTo(-15, 13); ctx.closePath(); ctx.moveTo(20, 0); ctx.lineTo(-8, 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(15, -1.6); ctx.lineTo(-11, -10.5); ctx.stroke();
      ctx.fillStyle = '#3a2a6b'; ctx.beginPath(); ctx.ellipse(3, 0, 6, 2.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#56e0ff'; ctx.beginPath(); ctx.ellipse(5, -.6, 2.6, 1.3, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    if (!started) { ctx.fillStyle = api.c.ink2; ctx.font = '700 20px Rajdhani,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Tap to take off', W / 2, H * .75); ctx.textAlign = 'left'; }
  });
} });
