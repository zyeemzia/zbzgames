/* Lane Clash · ZBZGames™ original. Real-time strategy on three lanes: spend energy on runners and guards, hold your lanes and break the bot's base. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const LIMIT = 120, KIND = [{ name: 'Runner', cost: 2, sp: .21, hp: 2, dmg: 1, hit: 1 }, { name: 'Guard', cost: 4, sp: .11, hp: 6, dmg: 2, hit: 2 }], COL = ['', '#56e0ff', '#ff5ea8'];
  let units = [], energy = 4, botEnergy = 3, base = [0, 12, 12], sel = 0, lane = 1, t = 0, over = false, botAt = 2, sent = 0, dealt = 0, hint = '', hintT = 0, shake = [0, 0, 0];
  const geo = () => { const W = w(), H = h(), top = 46, y0 = top + 30, y1 = H - 104; return { W, H, y0, y1, lx: [W * .2, W * .5, W * .8], lw: Math.min(W * .24, 120), by: H - 34, bx: [W * .3, W * .7], bw: Math.min(W * .36, 170) }; };
  const yOf = (q, g) => g.y1 + (g.y0 - g.y1) * q;
  function spawn(who, kind, ln) { units.push({ who, kind, lane: ln, q: who === 1 ? .03 : .97, hp: KIND[kind].hp, cd: 0, born: t }); }
  function deploy(ln) {
    if (over) return false; lane = ln; const k = KIND[sel];
    if (energy < k.cost) { hint = 'Not enough energy for a ' + k.name.toLowerCase(); hintT = 1.6; api.note(160, .06, .04); return false; }
    energy -= k.cost; spawn(1, sel, ln); sent++; api.note(sel ? 300 : 520, .06, .04); return true;
  }
  function bot() {
    const threat = [0, 1, 2].map(l => units.filter(u => u.lane === l && u.who === 1).reduce((s, u) => s + u.hp * (.4 + u.q), 0)), guard = [0, 1, 2].map(l => units.filter(u => u.lane === l && u.who === 2).reduce((s, u) => s + u.hp, 0));
    let worst = 0; for (let l = 1; l < 3; l++) if (threat[l] - guard[l] > threat[worst] - guard[worst]) worst = l;
    if (threat[worst] - guard[worst] > 1.5) { const k = threat[worst] > 4 && botEnergy >= 4 ? 1 : 0; if (botEnergy >= KIND[k].cost) { botEnergy -= KIND[k].cost; spawn(2, k, worst); } return; }
    if (botEnergy >= 6 || (botEnergy >= 4 && Math.random() < .5)) { let open = 0; for (let l = 1; l < 3; l++) if (threat[l] + Math.random() < threat[open] + Math.random()) open = l; const k = Math.random() < .45 ? 1 : 0; botEnergy -= KIND[k].cost; spawn(2, k, open); }
  }
  function finish(win, why) {
    over = true; const pts = win ? 50 + base[1] * 3 + Math.max(0, Math.floor((LIMIT - t) / 4)) : dealt * 2;
    api.score(pts); api.sfx(win ? 'win' : 'bad'); api.after(800, () => api.end(win ? `${why} Your base has ${base[1]} left.` : `${why} A guard in front with runners behind it is hard to stop.`));
  }
  api.tap((x, y) => { const g = geo(); if (y > g.by - 34) { const k = g.bx.findIndex(bx => Math.abs(x - bx) < g.bw / 2); if (k >= 0) { sel = k; api.sfx('tap'); } return; } if (y < g.y0 - 30) return; let best = 0; for (let l = 1; l < 3; l++) if (Math.abs(x - g.lx[l]) < Math.abs(x - g.lx[best])) best = l; deploy(best); });
  api.key((k, e) => {
    if (over) return;
    if (k === '1' || k === '2') { sel = +k - 1; api.sfx('tap'); } else if (k === 'ArrowLeft') { e.preventDefault(); lane = Math.max(0, lane - 1); } else if (k === 'ArrowRight') { e.preventDefault(); lane = Math.min(2, lane + 1); }
    else if (k === 'ArrowDown' || k === 'Tab') { e.preventDefault(); sel = 1 - sel; } else if (k === 'Enter' || k === ' ' || k === 'ArrowUp') { e.preventDefault(); deploy(lane); }
  });
  api.probe = () => { const g = geo(); return { energy, sel, lane, base: base.slice(), sent, dealt, over, t, cost: KIND.map(k => k.cost), lanes: g.lx.map(x => [x, (g.y0 + g.y1) / 2]), btns: g.bx.map(x => [x, g.by]), units: units.map(u => ({ who: u.who, kind: u.kind, lane: u.lane, q: u.q, hp: u.hp })) }; };
  api.loop(dt => {
    const g = geo(), { W, H } = g, dark = api.c.dark, hue = api.hue; hintT = Math.max(0, hintT - dt); for (let i = 1; i < 3; i++) shake[i] = Math.max(0, shake[i] - dt * 3);
    if (!over) {
      t += dt; energy = Math.min(10, energy + dt); botEnergy = Math.min(10, botEnergy + dt * (.85 + Math.min(.3, t / 300)));
      botAt -= dt; if (botAt <= 0) { botAt = api.rand(.5, 1.1); bot(); }
      for (const u of units) {
        const K = KIND[u.kind], dir = u.who === 1 ? 1 : -1; let foe = null, fd = 1e9;
        for (const v of units) if (v.who !== u.who && v.lane === u.lane && v.hp > 0) { const d = (v.q - u.q) * dir; if (d > -.02 && d < fd) { fd = d; foe = v; } }
        u.cd -= dt;
        if (foe && fd <= .06) { if (u.cd <= 0) { u.cd = .5; foe.hp -= K.dmg; foe.hurt = 1; if (foe.hp <= 0) { const y = yOf(foe.q, g); api.fx.burst(g.lx[foe.lane], y, COL[foe.who], 10, 140); api.note(u.who === 1 ? 660 : 220, .04, .03); } } }
        else { const mate = units.some(v => v !== u && v.who === u.who && v.lane === u.lane && v.hp > 0 && (v.q - u.q) * dir > 0 && (v.q - u.q) * dir < .055); if (!mate) u.q += K.sp * dir * dt; }
        // a unit that walks into the far base hits it once and is spent
        if (u.hp > 0 && (u.who === 1 ? u.q >= 1 : u.q <= 0)) { const tg = u.who === 1 ? 2 : 1; base[tg] = Math.max(0, base[tg] - K.hit); shake[tg] = 1; u.hp = 0; if (tg === 2) { dealt += K.hit; api.sfx('star'); api.fx.text(g.lx[u.lane], g.y0 + 10, '-' + K.hit, '#ffd23f', 22); } else { api.sfx('bad'); api.fx.shake(7); } }
        u.hurt = Math.max(0, (u.hurt || 0) - dt * 4);
      }
      units = units.filter(u => u.hp > 0);
      if (base[2] <= 0) finish(true, "The bot's base is down."); else if (base[1] <= 0) finish(false, 'Your base fell.');
      else if (t >= LIMIT) finish(base[1] > base[2], base[1] > base[2] ? 'Time is up and your base is stronger.' : base[1] === base[2] ? 'Time is up: a draw.' : "Time is up and the bot's base is stronger.");
    }
    api.bg(ctx, W, H);
    // the battlefield: a sunk arena floor lit pink from the bot's end and blue from yours, ruled with grid lines and a front line across the middle
    { const fy = g.y0 - 4, fh = g.y1 - g.y0 + 8, fg = ctx.createLinearGradient(0, fy, 0, fy + fh); fg.addColorStop(0, dark ? 'rgba(60,14,50,.7)' : 'rgba(255,225,240,.8)'); fg.addColorStop(.5, dark ? 'rgba(10,12,38,.7)' : 'rgba(250,251,255,.8)'); fg.addColorStop(1, dark ? 'rgba(8,40,62,.7)' : 'rgba(215,240,255,.8)');
      ctx.fillStyle = fg; api.rr(ctx, 6, fy, W - 12, fh, 18); ctx.fill(); ctx.strokeStyle = dark ? 'rgba(160,180,255,.22)' : 'rgba(60,70,140,.25)'; ctx.lineWidth = 1.5; api.rr(ctx, 6, fy, W - 12, fh, 18); ctx.stroke();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.045)' : 'rgba(40,50,120,.06)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < 12; i++) { const yy = g.y0 + (g.y1 - g.y0) * i / 12; ctx.moveTo(12, yy); ctx.lineTo(W - 12, yy); } for (let i = 1; i < 8; i++) { ctx.moveTo(6 + (W - 12) * i / 8, g.y0); ctx.lineTo(6 + (W - 12) * i / 8, g.y1); } ctx.stroke();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.22)' : 'rgba(40,50,120,.28)'; ctx.lineWidth = 1.5; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(12, (g.y0 + g.y1) / 2); ctx.lineTo(W - 12, (g.y0 + g.y1) / 2); ctx.stroke(); ctx.setLineDash([]); }
    // lanes
    g.lx.forEach((x, l) => { const gr = ctx.createLinearGradient(0, g.y0, 0, g.y1); gr.addColorStop(0, dark ? 'rgba(255,94,168,.16)' : 'rgba(255,94,168,.2)'); gr.addColorStop(.5, dark ? 'rgba(255,255,255,.04)' : 'rgba(40,50,120,.06)'); gr.addColorStop(1, dark ? 'rgba(86,224,255,.16)' : 'rgba(40,160,220,.22)'); ctx.fillStyle = gr; api.rr(ctx, x - g.lw / 2, g.y0, g.lw, g.y1 - g.y0, 16); ctx.fill();
      if (l === lane && !over) { ctx.strokeStyle = `rgba(255,210,63,${.5 + Math.sin(t * 5) * .2})`; ctx.lineWidth = 2; api.rr(ctx, x - g.lw / 2 + 1, g.y0 + 1, g.lw - 2, g.y1 - g.y0 - 2, 16); ctx.stroke(); }
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.1)' : 'rgba(40,50,120,.14)'; ctx.lineWidth = 2; ctx.setLineDash([3, 12]); ctx.lineDashOffset = -t * 20; ctx.beginPath(); ctx.moveTo(x, g.y1 - 8); ctx.lineTo(x, g.y0 + 8); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      // lit kerbs down both sides of the lane, pink at the bot's end and blue at yours
      { const kg = ctx.createLinearGradient(0, g.y0, 0, g.y1); kg.addColorStop(0, 'rgba(255,94,168,.75)'); kg.addColorStop(.5, 'rgba(160,170,230,.12)'); kg.addColorStop(1, 'rgba(86,224,255,.8)'); ctx.strokeStyle = kg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - g.lw / 2 + 1, g.y0 + 16); ctx.lineTo(x - g.lw / 2 + 1, g.y1 - 16); ctx.moveTo(x + g.lw / 2 - 1, g.y0 + 16); ctx.lineTo(x + g.lw / 2 - 1, g.y1 - 16); ctx.stroke(); }
      // a gun turret guards each end of the lane; it rocks when its base is hit
      for (const who of [2, 1]) { const ty = who === 2 ? g.y0 + 9 : g.y1 - 9, d = who === 2 ? 1 : -1, tx = x + Math.sin(t * 60) * shake[who] * 4, tr = Math.min(9, g.lw * .1); ctx.fillStyle = dark ? '#0d1030' : '#59628f'; ctx.beginPath(); ctx.arc(tx, ty, tr + 2.5, 0, 7); ctx.fill();
        ctx.fillStyle = COL[who]; ctx.shadowColor = COL[who]; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(tx, ty, tr, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = dark ? '#0d1030' : '#2b3160'; ctx.fillRect(tx - 2, ty + (d > 0 ? 0 : -tr - 5), 4, tr + 5); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(tx - tr * .3, ty - tr * .3, tr * .28, 0, 7); ctx.fill(); } });
    // bases
    for (const who of [2, 1]) { const y = who === 2 ? g.y0 - 26 : g.y1 + 6, ox = Math.sin(t * 60) * shake[who] * 5; ctx.fillStyle = dark ? '#161b48' : '#c9d1f5'; api.rr(ctx, 10 + ox, y, W - 20, 20, 10); ctx.fill(); const gr = ctx.createLinearGradient(10, 0, W - 10, 0); gr.addColorStop(0, COL[who]); gr.addColorStop(1, who === 1 ? '#2a7dff' : '#b03cff'); ctx.fillStyle = gr; ctx.shadowColor = COL[who]; ctx.shadowBlur = 10; if (base[who] > 0) { api.rr(ctx, 10 + ox, y, (W - 20) * base[who] / 12, 20, 10); ctx.fill(); } ctx.shadowBlur = 0;
      // the base wall: a shine along the top, a shaded foot, and a notch for every point of strength
      ctx.fillStyle = 'rgba(255,255,255,.2)'; api.rr(ctx, 14 + ox, y + 2, W - 28, 6, 3); ctx.fill(); ctx.fillStyle = 'rgba(0,0,30,.18)'; api.rr(ctx, 14 + ox, y + 14, W - 28, 5, 2.5); ctx.fill();
      ctx.fillStyle = dark ? 'rgba(0,0,30,.4)' : 'rgba(255,255,255,.55)'; for (let i = 1; i < 12; i++) ctx.fillRect(10 + ox + (W - 20) * i / 12 - .75, y + 2, 1.5, 16);
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.25)' : 'rgba(40,50,120,.35)'; ctx.lineWidth = 1.5; api.rr(ctx, 10 + ox, y, W - 20, 20, 10); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,30,.8)'; ctx.shadowBlur = 4; ctx.font = '700 14px Rajdhani,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((who === 1 ? 'Your base ' : 'Bot base ') + base[who], W / 2, y + 11); ctx.shadowBlur = 0; }
    // units
    for (const u of units.slice().sort((a, b) => b.q - a.q)) {
      const x = g.lx[u.lane] + (u.who === 1 ? -1 : 1) * g.lw * .12, y = yOf(u.q, g), r = Math.min(g.lw * .2, u.kind ? 17 : 12), c = COL[u.who], dir = u.who === 1 ? -1 : 1, pop = Math.min(1, (t - u.born) * 6);
      ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, r * .8, r * .9, r * .3, 0, 0, 7); ctx.fill();
      const gr = ctx.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r * 1.1); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.4, c); gr.addColorStop(1, u.who === 1 ? '#0b5f7d' : '#8a1d55'); ctx.fillStyle = u.hurt > 0 ? '#ffffff' : gr; ctx.shadowColor = c; ctx.shadowBlur = 10;
      ctx.beginPath(); if (u.kind) { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } } else { ctx.moveTo(0, dir * r * 1.2); ctx.lineTo(r * .9, -dir * r * .8); ctx.lineTo(0, -dir * r * .35); ctx.lineTo(-r * .9, -dir * r * .8); } ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      // a pale edge on every unit; the guard is a plated shield, the runner a dart with a canopy and a flickering engine
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
      if (u.kind) { ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * .74, Math.sin(a) * r * .74); } ctx.closePath(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-r * .5, dir * r * .62 - 1.5, r, 3); }
      else { const fl = r * (.24 + .08 * Math.sin(t * 30 + u.born * 9)); ctx.fillStyle = '#ffb347'; ctx.shadowColor = '#ff7a1a'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(0, -dir * (r * .55 + fl), fl, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#0b0e24'; ctx.beginPath(); ctx.ellipse(0, dir * r * .3, r * .22, r * .34, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-r * .07, dir * r * .42, r * .08, 0, 7); ctx.fill(); }
      if (u.kind) { ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < u.hp; i++) { ctx.fillStyle = i < u.hp ? '#0b0e24' : 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.arc(-r * .5 + (i % 3) * r * .5, -r * .25 + Math.floor(i / 3) * r * .5, r * .13, 0, 7); ctx.fill(); } }
      ctx.restore();
    }
    // energy and the two unit buttons
    const ey = g.y1 + 34, ew = W - 28; for (let i = 0; i < 10; i++) { const on = Math.max(0, Math.min(1, energy - i)), x = 14 + i * ew / 10; ctx.fillStyle = dark ? 'rgba(255,255,255,.1)' : 'rgba(40,50,120,.14)'; api.rr(ctx, x + 2, ey, ew / 10 - 4, 10, 4); ctx.fill(); if (on > 0) { ctx.fillStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = on >= 1 ? 8 : 0; api.rr(ctx, x + 2, ey, (ew / 10 - 4) * on, 10, 4); ctx.fill(); ctx.shadowBlur = 0;
      // a shine on each charged cell
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x + 5, ey + 2, Math.max(0, (ew / 10 - 10) * on), 2); } }
    KIND.forEach((K, k) => { const x = g.bx[k] - g.bw / 2, y = g.by - 22, ok = energy >= K.cost;
      // each button stands off the panel on a shadow and has a glossy top half
      ctx.fillStyle = 'rgba(0,0,30,.28)'; api.rr(ctx, x + 1, y + 4, g.bw, 44, 14); ctx.fill();
      ctx.fillStyle = k === sel ? (dark ? '#263080' : '#dfe6ff') : (dark ? '#141838' : '#eef1ff'); api.rr(ctx, x, y, g.bw, 44, 14); ctx.fill(); ctx.strokeStyle = k === sel ? '#ffd23f' : (dark ? 'rgba(255,255,255,.16)' : 'rgba(40,50,120,.2)'); ctx.lineWidth = k === sel ? 2.5 : 1.5; if (k === sel) { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 10; } api.rr(ctx, x, y, g.bw, 44, 14); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.6)'; api.rr(ctx, x + 3, y + 3, g.bw - 6, 19, 11); ctx.fill(); ctx.globalAlpha = ok ? 1 : .45; ctx.fillStyle = api.c.ink; ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(K.name, g.bx[k], g.by - 8); ctx.fillStyle = '#ffd23f'; ctx.font = '700 13px Rajdhani,sans-serif'; ctx.fillText('⚡ ' + K.cost + (k ? ' · strong, slow' : ' · quick, light'), g.bx[k], g.by + 10); ctx.globalAlpha = 1; });
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillStyle = hintT > 0 ? '#ff5470' : LIMIT - t < 15 ? '#ff5470' : api.c.ink; ctx.fillText(hintT > 0 ? hint : Math.max(0, Math.ceil(LIMIT - t)) + ' s', W / 2, 14);
    if (!sent && t < 8) { ctx.fillStyle = api.c.ink2; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.fillText('Tap a lane to send your unit up it', W / 2, (g.y0 + g.y1) / 2); }
  });
} });
