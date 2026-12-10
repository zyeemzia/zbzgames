/* Meteor Drift · ZBZGames™ original. Steer through the meteor shower, grab crystals, and let a shield take one hit for you. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let sx = w() / 2, tx = sx, rocks = [], items = [], t = 0, spawn = 1.2, gemT = 2.5, shieldT = 12, shield = false, tick = 0, tilt = 0, crystals = 0;
  const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
  const keys = {};
  const follow = e => { const r = api.stage.getBoundingClientRect(); tx = e.clientX - r.left; };
  api.on(api.stage, 'pointermove', follow); api.on(api.stage, 'pointerdown', follow);
  api.on(window, 'keydown', e => { keys[e.key] = true; }); api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; });
  function rock(W) {
    const r = api.rand(14, Math.min(34, 20 + t));   // the shower starts with small rocks
    rocks.push({ x: api.rand(r, Math.max(r + 1, W - r)), y: -r - 10, r, vx: api.rand(-45, 45), vy: api.rand(130, 210), rot: api.rand(0, 6), vr: api.rand(-2, 2), shape: Array.from({ length: 9 }, () => api.rand(.72, 1.08)), hue: api.pick([18, 28, 350, 265]) });
  }
  api.loop(dt => {
    const W = w(), H = h(), sy = H - 78, pace = Math.min(2.6, 1 + t / 40);
    t += dt;
    if (keys.ArrowLeft || keys.a || keys.A) tx -= 560 * dt;
    if (keys.ArrowRight || keys.d || keys.D) tx += 560 * dt;
    tx = Math.max(18, Math.min(W - 18, tx));
    const before = sx; sx += (tx - sx) * Math.min(1, dt * 12); tilt += ((sx - before) / Math.max(dt, .001) / 900 - tilt) * Math.min(1, dt * 10);
    tick += dt; if (tick >= .5) { tick -= .5; api.add(1); }
    spawn -= dt; if (spawn <= 0) { rock(W); spawn = Math.max(.22, .95 - t * .012); }
    gemT -= dt; if (gemT <= 0) { items.push({ x: api.rand(24, Math.max(25, W - 24)), y: -20, kind: 'gem', vy: 150 }); gemT = api.rand(2, 4); }
    shieldT -= dt; if (shieldT <= 0) { if (!shield) items.push({ x: api.rand(24, Math.max(25, W - 24)), y: -20, kind: 'shield', vy: 130 }); shieldT = api.rand(14, 20); }
    api.bg(ctx, W, H);
    // deep space: coloured gas clouds and a far planet
    [[.2, .25, .55, 265], [.85, .6, .6, 200], [.4, .9, .5, 320]].forEach(n => { const ng = ctx.createRadialGradient(n[0] * W, n[1] * H, 0, n[0] * W, n[1] * H, n[2] * Math.max(W, H)); ng.addColorStop(0, `hsla(${n[3]},90%,60%,${api.c.dark ? .2 : .12})`); ng.addColorStop(1, `hsla(${n[3]},90%,60%,0)`); ctx.fillStyle = ng; ctx.fillRect(0, 0, W, H); });
    { const pr = Math.min(W, H) * .16, px = W * .82, py = H * .2 + Math.sin(t * .1) * 4, pg = ctx.createRadialGradient(px - pr * .4, py - pr * .4, pr * .1, px, py, pr);
      pg.addColorStop(0, '#ffd9a8'); pg.addColorStop(.55, '#d9746a'); pg.addColorStop(1, '#3a1b4f');
      ctx.globalAlpha = api.c.dark ? .85 : .6; ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(90,30,60,.35)'; ctx.lineWidth = pr * .12; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.ellipse(px, py + i * pr * .36, pr * 1.2, pr * .16, -.25, 0, 7); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = 'rgba(255,226,180,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px, py, pr * 1.7, pr * .34, -.35, .15, Math.PI - .15); ctx.stroke(); ctx.globalAlpha = 1; }
    stars.forEach(([x, y, s]) => {
      ctx.fillStyle = api.c.dark ? `rgba(255,255,255,${.25 + s * .55})` : `rgba(60,70,140,${.15 + s * .3})`;
      ctx.fillRect(x * W, ((y * H + t * (30 + s * 120) * pace) % H), 1 + s * 1.6, 1 + s * 4 * pace);
    });
    for (const it of items) {
      it.y += it.vy * pace * dt;
      ctx.save(); ctx.translate(it.x, it.y);
      if (it.kind === 'gem') {
        ctx.rotate(t * 2); ctx.fillStyle = '#56e0ff'; ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(10, 0); ctx.lineTo(0, 13); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(10, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      } else {
        ctx.strokeStyle = '#3ddc84'; ctx.shadowColor = '#3ddc84'; ctx.shadowBlur = 16; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 12 + Math.sin(t * 6) * 2, 0, 7); ctx.stroke(); ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
      }
      ctx.restore(); ctx.shadowBlur = 0;
      if (Math.hypot(it.x - sx, it.y - sy) < 30) {
        it.got = true;
        if (it.kind === 'gem') { crystals++; api.add(5); api.sfx('point'); api.fx.burst(it.x, it.y, '#56e0ff', 12); api.fx.text(it.x, it.y - 20, '+5', '#56e0ff', 20); }
        else { shield = true; api.sfx('star'); api.fx.text(sx, sy - 34, 'Shield on', '#3ddc84', 20); }
      }
    }
    items = items.filter(i => !i.got && i.y < H + 30);
    for (const r of rocks) {
      r.x += r.vx * dt; r.y += r.vy * pace * dt; r.rot += r.vr * dt;
      if (r.x < r.r || r.x > W - r.r) r.vx *= -1;
      // a hot streak behind each falling rock
      const tl = ctx.createLinearGradient(r.x, r.y, r.x - r.vx * .22, r.y - r.vy * .3); tl.addColorStop(0, 'rgba(255,150,60,.5)'); tl.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.strokeStyle = tl; ctx.lineWidth = r.r * 1.3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.vx * .22, r.y - r.vy * .3); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot);
      const g = ctx.createRadialGradient(-r.r * .3, -r.r * .3, r.r * .1, 0, 0, r.r);
      g.addColorStop(0, `hsl(${r.hue},45%,62%)`); g.addColorStop(1, `hsl(${r.hue},40%,28%)`);
      ctx.fillStyle = g; ctx.beginPath();
      r.shape.forEach((k, i) => { const a = i / r.shape.length * Math.PI * 2; ctx.lineTo(Math.cos(a) * r.r * k, Math.sin(a) * r.r * k); });
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,200,140,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.arc(r.r * .25, r.r * .15, r.r * .2, 0, 7); ctx.arc(-r.r * .3, r.r * .3, r.r * .12, 0, 7); ctx.fill();
      ctx.restore();
      if (!r.hit && Math.hypot(r.x - sx, r.y - sy) < r.r * .85 + 12) {
        r.hit = true;
        api.fx.burst(r.x, r.y, `hsl(${r.hue},45%,60%)`, 20, 240);
        if (shield) { shield = false; api.sfx('pop'); api.fx.shake(6); api.fx.text(sx, sy - 34, 'Shield gone', '#ff9f43', 20); }
        else { api.fx.burst(sx, sy, '#ff5470', 30, 300); api.fx.shake(11); api.end(`You drifted for ${Math.round(t)} seconds and took ${crystals} crystals.`); return; }
      }
    }
    rocks = rocks.filter(r => !r.hit && r.y < H + 60);
    // the ship
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.max(-.45, Math.min(.45, tilt)));
    ctx.scale(1.45, 1.45);
    // twin engine flames
    [-6, 6].forEach(ex => { const fl = 12 + Math.random() * 12, fg = ctx.createLinearGradient(0, 13, 0, 13 + fl); fg.addColorStop(0, '#fff7c2'); fg.addColorStop(.4, '#ffb347'); fg.addColorStop(1, 'rgba(255,80,60,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(ex - 4, 13); ctx.quadraticCurveTo(ex, 13 + fl * 1.3, ex + 4, 13); ctx.fill(); });
    ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = 16;
    // wings
    const wg = ctx.createLinearGradient(-20, 0, 20, 0); wg.addColorStop(0, '#5b4bd6'); wg.addColorStop(.5, '#a9b6ff'); wg.addColorStop(1, '#5b4bd6');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(20, 12); ctx.lineTo(20, 17); ctx.lineTo(6, 12); ctx.lineTo(-6, 12); ctx.lineTo(-20, 17); ctx.lineTo(-20, 12); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff5ea8'; ctx.fillRect(-21, 10, 3, 8); ctx.fillRect(18, 10, 3, 8);
    // body
    const sg = ctx.createLinearGradient(-8, 0, 8, 0); sg.addColorStop(0, '#9aa6d8'); sg.addColorStop(.45, '#ffffff'); sg.addColorStop(1, '#7f8bc4');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(9, -8, 8, 14); ctx.lineTo(-8, 14); ctx.quadraticCurveTo(-9, -8, 0, -26); ctx.fill();
    ctx.fillStyle = '#3a3f66'; ctx.fillRect(-8, 12, 5, 4); ctx.fillRect(3, 12, 5, 4);
    const cg = ctx.createLinearGradient(0, -14, 0, 0); cg.addColorStop(0, '#c9f6ff'); cg.addColorStop(1, '#1b7fbf');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(0, -8, 4, 7.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-1.3, -10.5, 1.2, 2.6, 0, 0, 7); ctx.fill();
    ctx.scale(1 / 1.45, 1 / 1.45);
    if (shield) { ctx.strokeStyle = 'rgba(61,220,132,.85)'; ctx.lineWidth = 3; ctx.shadowColor = '#3ddc84'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, -2, 30 + Math.sin(t * 5) * 1.5, 0, 7); ctx.stroke(); }
    ctx.restore(); ctx.shadowBlur = 0;
    ctx.fillStyle = api.c.ink2; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('💎 ' + crystals + (shield ? '   Shield ready' : ''), 12, 26);
  });
} });
