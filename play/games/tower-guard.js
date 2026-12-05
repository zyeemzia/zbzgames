/* Tower Guard · ZBZGames™ original. A strategy defence: build and upgrade towers beside the path and stop the waves of drones before they reach the core. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const PATH = [[-.04, .2], [.8, .2], [.8, .5], [.2, .5], [.2, .8], [1.04, .8]];
  const SPOTS = [[.25, .35], [.55, .35], [.93, .36], [.07, .65], [.42, .65], [.68, .65], [.5, .945], [.82, .945]].map(([x, y]) => ({ x, y, lvl: 0, cool: 0, aim: 0, flash: 0 }));
  const COST = [30, 45, 70], RATE = [.62, .46, .32], DMG = [1, 1.6, 2.4];
  let coins = 75, hearts = 5, wave = 0, toSpawn = 0, gap = 0, rest = 2.5, enemies = [], beams = [], t = 0, kills = 0, over = false, sel = -1;
  const top = 52;
  const P = (nx, ny, W, H) => [nx * W, top + ny * (H - top)];
  const segs = () => { const out = []; let total = 0; for (let i = 0; i < PATH.length - 1; i++) { const a = PATH[i], b = PATH[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); out.push({ a, b, len, at: total }); total += len; } out.total = total; return out; };
  const S = segs();
  const along = u => { const d = Math.max(0, Math.min(S.total, u * S.total)); for (const s of S) if (d <= s.at + s.len) { const f = (d - s.at) / s.len; return [s.a[0] + (s.b[0] - s.a[0]) * f, s.a[1] + (s.b[1] - s.a[1]) * f]; } return PATH[PATH.length - 1]; };
  function build(i) {
    const s = SPOTS[i]; if (!s || over) return;
    if (s.lvl >= 3) { api.note(200, .05, .03); return; }
    const c = COST[s.lvl]; if (coins < c) { api.sfx('bad'); const [x, y] = P(s.x, s.y, w(), h()); api.fx.text(x, y - 26, 'Need ' + c, '#ff5470', 18); return; }
    coins -= c; s.lvl++; s.flash = 1; api.sfx(s.lvl === 1 ? 'pop' : 'star'); const [x, y] = P(s.x, s.y, w(), h()); api.fx.burst(x, y, `hsl(${api.hue},90%,65%)`, 12, 120);
  }
  api.tap((x, y) => { const W = w(), H = h(), R = Math.max(26, Math.min(W, H) * .075); let best = -1, bd = R * 1.25; SPOTS.forEach((s, i) => { const [sx, sy] = P(s.x, s.y, W, H), d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = i; } }); if (best >= 0) { sel = -1; build(best); } });
  api.key((k, e) => {
    if (k >= '1' && k <= '8') { sel = +k - 1; build(sel); }
    else if (k === 'ArrowRight' || k === 'ArrowDown') { sel = (sel + 1) % SPOTS.length; e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { sel = (sel + SPOTS.length - 1) % SPOTS.length; e.preventDefault(); }
    else if ((k === 'Enter' || k === ' ') && sel >= 0) { e.preventDefault(); build(sel); }
  });
  api.probe = () => ({ coins, hearts, wave, kills, over, cost: COST, enemies: enemies.length, spots: SPOTS.map(s => { const [x, y] = P(s.x, s.y, w(), h()); return { x, y, lvl: s.lvl }; }) });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, U = Math.min(W, H - top), hue = api.hue; t += dt;
    if (!over) {
      // waves
      if (toSpawn > 0) { gap -= dt; if (gap <= 0) { toSpawn--; gap = Math.max(.42, .95 - wave * .03); const boss = wave % 5 === 0 && toSpawn === 0; const hp = (2 + wave * 1.25) * (boss ? 5 : 1); enemies.push({ u: 0, hp, max: hp, sp: (.085 + Math.min(.06, wave * .0035)) * (boss ? .7 : api.rand(.92, 1.1)), boss, wob: Math.random() * 7 }); } }
      else if (!enemies.length) { rest -= dt; if (rest <= 0) { if (wave > 0) { coins += 15; api.add(20); api.sfx('win'); api.fx.text(W / 2, top + 30, `Wave ${wave} cleared +20`, '#3ddc84', 22); } wave++; toSpawn = 5 + wave; gap = .4; rest = 3; } }
      for (const en of enemies) { en.u += en.sp * dt; if (en.u >= 1) { en.dead = true; hearts--; api.sfx('bad'); api.fx.shake(9); if (hearts <= 0) { over = true; api.after(700, () => api.end(`The core held for ${Math.max(0, wave - 1)} wave${wave - 1 === 1 ? '' : 's'} and you stopped ${kills} drone${kills === 1 ? '' : 's'}. Upgrade the towers the path passes twice.`)); } } }
      // towers
      for (const s of SPOTS) {
        s.flash = Math.max(0, s.flash - dt * 2); if (!s.lvl) continue; s.cool -= dt;
        const [sx, sy] = P(s.x, s.y, W, H), R = U * (.25 + s.lvl * .035); let tgt = null;
        for (const en of enemies) { if (en.dead) continue; const [ex, ey] = P(...along(en.u), W, H); if (Math.hypot(ex - sx, ey - sy) <= R && (!tgt || en.u > tgt.u)) { tgt = en; tgt.x = ex; tgt.y = ey; } }
        if (tgt) { s.aim = Math.atan2(tgt.y - sy, tgt.x - sx); if (s.cool <= 0) { s.cool = RATE[s.lvl - 1]; tgt.hp -= DMG[s.lvl - 1]; beams.push({ x1: sx, y1: sy, x2: tgt.x, y2: tgt.y, a: 1, lvl: s.lvl }); api.note(700 + s.lvl * 120, .03, .015); if (tgt.hp <= 0 && !tgt.dead) { tgt.dead = true; kills++; coins += tgt.boss ? 30 : 6; api.add(tgt.boss ? 10 : 2); api.fx.burst(tgt.x, tgt.y, tgt.boss ? '#ffd23f' : '#ff5ea8', tgt.boss ? 22 : 9, 140); api.sfx('pop'); } } }
      }
      enemies = enemies.filter(en => !en.dead);
    }
    beams.forEach(b => { b.a -= dt * 6; }); beams = beams.filter(b => b.a > 0);
    api.bg(ctx, W, H);
    // the path
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const trace = () => { ctx.beginPath(); PATH.forEach(([nx, ny], i) => { const [x, y] = P(nx, ny, W, H); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); };
    ctx.strokeStyle = dark ? `hsla(${hue},80%,60%,.22)` : `hsla(${hue},70%,45%,.25)`; ctx.lineWidth = U * .13; trace(); ctx.stroke();
    ctx.strokeStyle = dark ? '#141a44' : '#d5daf5'; ctx.lineWidth = U * .1; trace(); ctx.stroke();
    ctx.strokeStyle = dark ? `hsla(${hue},90%,70%,.55)` : `hsla(${hue},80%,40%,.5)`; ctx.lineWidth = 2; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -t * 30; trace(); ctx.stroke(); ctx.setLineDash([]);
    // the core at the end
    const [kx, ky] = P(.965, .8, W, H); ctx.fillStyle = '#56e0ff'; ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(kx, ky, U * .045 * (1 + Math.sin(t * 5) * .08), 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    // tower spots
    SPOTS.forEach((s, i) => {
      const [sx, sy] = P(s.x, s.y, W, H), r = Math.max(15, U * .05);
      if (sel === i) { ctx.strokeStyle = '#56e0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy, r + 8, 0, 7); ctx.stroke(); }
      if (!s.lvl) {
        const can = coins >= COST[0]; ctx.strokeStyle = can ? `hsla(${hue},90%,65%,${.6 + Math.sin(t * 4 + i) * .25})` : api.c.line; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = can ? api.c.ink : api.c.ink2; ctx.font = `700 ${Math.round(r * .9)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+', sx, sy + 1);
      } else {
        if (s.flash > 0) { ctx.strokeStyle = `hsla(${hue},90%,70%,${s.flash * .5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, U * (.25 + s.lvl * .035), 0, 7); ctx.stroke(); }
        ctx.fillStyle = dark ? '#1b2152' : '#c2c9f0'; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; ctx.lineTo(sx + Math.cos(a) * r * 1.1, sy + Math.sin(a) * r * 1.1); } ctx.closePath(); ctx.fill();
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `hsl(${(hue + s.lvl * 40) % 360},95%,80%)`); g.addColorStop(1, `hsl(${(hue + s.lvl * 40) % 360},80%,48%)`);
        ctx.fillStyle = g; ctx.shadowColor = `hsl(${(hue + s.lvl * 40) % 360},95%,60%)`; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(sx, sy, r * .72, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(s.aim); ctx.fillStyle = dark ? '#eef1ff' : '#12163a'; api.rr(ctx, 0, -r * .16, r * 1.15, r * .32, r * .12); ctx.fill(); ctx.restore();
        for (let k = 0; k < s.lvl; k++) { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(sx + (k - (s.lvl - 1) / 2) * r * .5, sy + r * 1.35, r * .14, 0, 7); ctx.fill(); }
        if (s.lvl < 3 && coins >= COST[s.lvl]) { ctx.fillStyle = '#3ddc84'; ctx.font = `700 ${Math.round(r * .8)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('▲', sx + r * 1.1, sy - r * 1.05); }
      }
    });
    // drones
    for (const en of enemies) {
      const [ex, ey0] = P(...along(en.u), W, H), ey = ey0 + Math.sin(t * 6 + en.wob) * 2, r = U * (en.boss ? .05 : .03);
      ctx.fillStyle = en.boss ? '#ffd23f' : '#ff5ea8'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(ex, ey, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#0d1130'; ctx.beginPath(); ctx.arc(ex, ey, r * .45, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + r * .12, ey - r * .12, r * .16, 0, 7); ctx.fill();
      ctx.strokeStyle = api.c.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex, ey, r + 4, -Math.PI / 2, Math.PI * 1.5); ctx.stroke();
      ctx.strokeStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(ex, ey, r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, en.hp / en.max)); ctx.stroke();
    }
    for (const b of beams) { ctx.strokeStyle = `hsla(${(hue + b.lvl * 40) % 360},95%,75%,${b.a})`; ctx.lineWidth = 1.5 + b.lvl; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke(); ctx.shadowBlur = 0; }
    // top bar
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd23f'; ctx.fillText('● ' + coins, 14, 18);
    ctx.fillStyle = api.c.ink2; ctx.font = '700 14px Rajdhani,sans-serif'; ctx.fillText(`Build ${COST[0]} · upgrade ${COST[1]}, ${COST[2]}`, 14, 39);
    ctx.textAlign = 'center'; ctx.font = '700 17px Rajdhani,sans-serif'; ctx.fillStyle = api.c.ink; ctx.fillText(wave ? 'Wave ' + wave : 'Get ready', W / 2, 18);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('♥'.repeat(Math.max(0, hearts)), W - 14, 18);
  });
} });
