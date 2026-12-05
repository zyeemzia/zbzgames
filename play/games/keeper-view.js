/* Keeper View · ZBZGames™ original. First-person goalkeeping: watch the ball off the striker's boot and get your gloves to it. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let glove = null, lives = 3, saves = 0, streak = 0, phase = 'wait', wait = 1.4, p = 0, T = 1.5, shot = null, t = 0, over = false, flash = 0, net = 0, last = null;
  const keys = {};
  const U = () => Math.min(w(), h()), R = () => U() * .13;
  const spot = (u, v) => [w() / 2 + u * w() * .42, h() * .86 - v * h() * .5];
  function kick() {
    const u = api.rand(-.92, .92), v = api.rand(.04, .95), [tx, ty] = spot(u, v); T = Math.max(.72, 1.5 - saves * .028) * api.rand(.92, 1.08);
    shot = { tx, ty, curve: api.rand(-1, 1) * Math.min(.22, .04 + saves * .008) * w(), lift: api.rand(.05, .2) * h() }; phase = 'fly'; p = 0; api.note(200, .08, .06);
  }
  function ball(q) { const sx = w() / 2, sy = h() * .43, k = Math.sin(q * Math.PI), r0 = U() * .016, r1 = U() * .08; return { x: sx + (shot.tx - sx) * q + shot.curve * k, y: sy + (shot.ty - sy) * q - shot.lift * k, r: r0 / (1 - q * (1 - r0 / r1)) }; }
  function arrive() {
    const d = Math.hypot(shot.tx - glove[0], shot.ty - glove[1]); phase = 'wait'; wait = Math.max(.55, 1 - saves * .01); last = { x: shot.tx, y: shot.ty, a: 1, saved: d <= R() };
    if (d <= R()) { saves++; streak++; const clean = d <= R() * .45, pts = (clean ? 3 : 2) + (streak % 5 === 0 ? 3 : 0); api.add(pts); api.sfx(clean ? 'star' : 'pop'); api.fx.burst(shot.tx, shot.ty, '#ffd23f', 14, 180); api.fx.text(shot.tx, shot.ty - 40, (clean ? 'Caught! +' : 'Parried +') + pts, '#ffd23f', 22); }
    else { lives--; streak = 0; flash = 1; net = 1; api.sfx('bad'); api.fx.shake(10); api.fx.text(w() / 2, h() * .3, 'Goal!', '#ff5470', 28); if (lives <= 0) { over = true; api.after(700, () => api.end(`${saves} save${saves === 1 ? '' : 's'}. Follow the ball, not the striker: it tells you the corner early.`)); } }
  }
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const clamp = g => [Math.max(R() * .6, Math.min(w() - R() * .6, g[0])), Math.max(h() * .3, Math.min(h() - R() * .4, g[1]))];
  api.on(api.stage, 'pointermove', e => { glove = clamp(at(e)); });
  api.on(api.stage, 'pointerdown', e => { glove = clamp(at(e)); });
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
  api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; });
  api.probe = () => ({ phase, p, T, target: shot ? [shot.tx, shot.ty] : null, glove: glove ? glove.slice() : null, reach: R(), saves, lives, over });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, HZ = H * .4, u = U(); t += dt; flash = Math.max(0, flash - dt * 3); net = Math.max(0, net - dt * 2);
    if (!glove) glove = [W / 2, H * .62];
    const mx = (keys.ArrowRight || keys.d || keys.D ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.A ? 1 : 0), my = (keys.ArrowDown || keys.s || keys.S ? 1 : 0) - (keys.ArrowUp || keys.w || keys.W ? 1 : 0);
    if (mx || my) glove = clamp([glove[0] + mx * W * 1.5 * dt, glove[1] + my * H * 1.2 * dt]);
    if (!over) {
      if (phase === 'wait') { wait -= dt; if (wait <= 0) kick(); }
      else { p += dt / T; if (p >= 1) { p = 1; arrive(); } }   // judged once, as the ball reaches the goal line
    }
    // evening sky, stand, pitch
    const sky = ctx.createLinearGradient(0, 0, 0, HZ); sky.addColorStop(0, dark ? '#050718' : '#5b8fe8'); sky.addColorStop(1, dark ? `hsl(${(hue + 230) % 360},60%,24%)` : '#cfe3ff'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HZ);
    ctx.fillStyle = dark ? '#11163c' : '#7f93cc'; ctx.fillRect(0, HZ * .52, W, HZ * .48);
    for (let i = 0; i < 90; i++) { ctx.fillStyle = `hsla(${(i * 47) % 360},70%,${dark ? 62 : 80}%,${.35 + ((i * 13) % 10) / 25})`; ctx.fillRect((i * 97) % W, HZ * .56 + ((i * 53) % 100) / 100 * HZ * .38, 3, 3); }
    for (const fx of [.12, .88]) { const g = ctx.createRadialGradient(W * fx, HZ * .2, 0, W * fx, HZ * .2, u * .3); g.addColorStop(0, 'rgba(255,255,230,.55)'); g.addColorStop(1, 'rgba(255,255,230,0)'); ctx.fillStyle = g; ctx.fillRect(W * fx - u * .3, HZ * .2 - u * .3, u * .6, u * .6); ctx.fillStyle = '#fffbe0'; ctx.fillRect(W * fx - 9, HZ * .2 - 4, 18, 8); }
    for (let i = 0; i < 8; i++) { const z0 = i / 8, z1 = (i + 1) / 8, y0 = HZ + (H - HZ) * z0 * z0, y1 = HZ + (H - HZ) * z1 * z1; ctx.fillStyle = i % 2 ? (dark ? '#14532d' : '#3fae5a') : (dark ? '#17643a' : '#4cc06a'); ctx.fillRect(0, y0, W, y1 - y0 + 1); }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(W / 2, HZ + (H - HZ) * .09, W * .2, (H - HZ) * .05, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W * .1, HZ + (H - HZ) * .3); ctx.lineTo(W * .9, HZ + (H - HZ) * .3); ctx.lineTo(W * 1.2, H); ctx.moveTo(W * .1, HZ + (H - HZ) * .3); ctx.lineTo(-W * .2, H); ctx.stroke();
    // the striker, far off, winding up as the kick comes
    const sx = W / 2, sy = H * .43, su = u * .05, wind = phase === 'wait' ? Math.max(0, 1 - wait / .5) : 0;
    ctx.fillStyle = `hsl(${(hue + 150) % 360},85%,${dark ? 60 : 45}%)`; api.rr(ctx, sx - su * .5 - wind * su, sy - su * 2.3, su, su * 1.3, su * .3); ctx.fill(); ctx.fillStyle = dark ? '#e8ecff' : '#1b2050'; ctx.beginPath(); ctx.arc(sx - wind * su, sy - su * 2.7, su * .36, 0, 7); ctx.fill(); ctx.fillRect(sx - su * .42 - wind * su, sy - su, su * .3, su); ctx.fillRect(sx + su * .1 - wind * su * (1 - wind * 2), sy - su, su * .3, su);
    if (phase === 'wait' && !over) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, sy, u * .016, 0, 7); ctx.fill(); }
    // goal frame round the edges of the view
    ctx.strokeStyle = dark ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(6, u * .02); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.moveTo(W * .03, H); ctx.lineTo(W * .03, H * .3); ctx.lineTo(W * .97, H * .3); ctx.lineTo(W * .97, H); ctx.stroke(); ctx.shadowBlur = 0;
    if (net > 0) { ctx.strokeStyle = `rgba(255,255,255,${net * .5})`; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < 12; i++) { ctx.moveTo(W * .03 + i * W * .94 / 12, H * .3); ctx.lineTo(W * .03 + i * W * .94 / 12 + Math.sin(t * 20 + i) * 4 * net, H); } for (let i = 1; i < 9; i++) { ctx.moveTo(W * .03, H * .3 + i * H * .7 / 9); ctx.lineTo(W * .97, H * .3 + i * H * .7 / 9); } ctx.stroke(); }
    if (last) { last.a -= dt * 1.6; if (last.a <= 0) last = null; else { ctx.strokeStyle = last.saved ? `rgba(255,210,63,${last.a})` : `rgba(255,84,112,${last.a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(last.x, last.y, u * .05 + (1 - last.a) * u * .08, 0, 7); ctx.stroke(); } }
    // the ball in flight, with its shadow on the grass
    if (phase === 'fly') {
      const b = ball(p), gy = sy + (H * .9 - sy) * p; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b.x, Math.max(gy, b.y + b.r), b.r * .9, b.r * .3, 0, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(b.x - b.r * .35, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r); g.addColorStop(0, '#ffffff'); g.addColorStop(.7, '#e6e9f5'); g.addColorStop(1, '#8f98c7'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b2050'; for (let i = 0; i < 5; i++) { const a = t * 7 + i * 1.257; ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * b.r * .55, b.y + Math.sin(a) * b.r * .55, b.r * .16, 0, 7); ctx.fill(); } ctx.beginPath(); ctx.arc(b.x, b.y, b.r * .2, 0, 7); ctx.fill();
    }
    // your gloves
    const [gx, gy] = glove, gr = R() * .52;
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(gx + s * gr * .95, gy); ctx.rotate(s * .18); const gg = ctx.createLinearGradient(-gr, -gr, gr, gr); gg.addColorStop(0, `hsl(${hue},95%,66%)`); gg.addColorStop(1, `hsl(${hue},85%,40%)`); ctx.fillStyle = gg; ctx.shadowColor = `hsl(${hue},95%,62%)`; ctx.shadowBlur = 12; api.rr(ctx, -gr * .8, -gr, gr * 1.6, gr * 2, gr * .5); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { api.rr(ctx, -gr * .66 + i * gr * .36, -gr * .86, gr * .24, gr * .8, gr * .12); ctx.fill(); } ctx.fillStyle = '#12163a'; api.rr(ctx, -gr * .7, gr * .7, gr * 1.4, gr * .34, gr * .1); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(gx, gy, R(), 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (flash > 0) { ctx.fillStyle = `rgba(255,84,112,${flash * .28})`; ctx.fillRect(0, 0, W, H); }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 4; ctx.fillText('♥'.repeat(Math.max(0, lives)), 14, 20);
    ctx.textAlign = 'center'; ctx.fillText(saves + ' saves', W / 2, 20); ctx.textAlign = 'right'; ctx.fillText(streak > 1 ? streak + ' in a row' : '', W - 14, 20); if (!saves && t < 8) { ctx.textAlign = 'center'; ctx.fillText('Move your gloves to the ball', W / 2, H - 16); } ctx.shadowBlur = 0;
  });
} });
