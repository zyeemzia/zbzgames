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
    // the base floor: a plated grid, a few circuit runs with solder points, and a pool of light in the middle
    { const gs = Math.max(26, U * .09), ink = dark ? 'rgba(150,165,255,' : 'rgba(50,60,140,';
      const fg = ctx.createRadialGradient(W / 2, top + (H - top) / 2, U * .1, W / 2, top + (H - top) / 2, Math.max(W, H) * .75); fg.addColorStop(0, dark ? `hsla(${hue},70%,45%,.2)` : 'rgba(255,255,255,.6)'); fg.addColorStop(1, dark ? 'rgba(0,0,15,.45)' : 'rgba(120,135,215,.22)'); ctx.fillStyle = fg; ctx.fillRect(0, top - 6, W, H - top + 6);
      ctx.strokeStyle = ink + '.07)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = gs / 2; x < W; x += gs) { ctx.moveTo(x, top); ctx.lineTo(x, H); } for (let y = top + gs / 2; y < H; y += gs) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
      ctx.fillStyle = ink + '.12)'; for (let x = gs / 2, i = 0; x < W; x += gs, i++) for (let y = top + gs / 2, j = 0; y < H; y += gs, j++) if ((i * 3 + j * 5) % 4 === 0) ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      ctx.strokeStyle = ink + '.16)'; ctx.lineWidth = 1.5; ctx.lineJoin = 'miter'; ctx.beginPath();
      [[.03, .34, .12, .34, .12, .42], [.36, .06, .36, .1, .6, .1], [.9, .58, .97, .58, .97, .68], [.32, .9, .32, .96, .1, .96], [.62, .3, .7, .3, .7, .4], [.3, .7, .3, .62, .36, .62]].forEach(q => { for (let k = 0; k < 6; k += 2) { const [x, y] = P(q[k], q[k + 1], W, H); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } }); ctx.stroke();
      ctx.fillStyle = ink + '.3)'; [[.03, .34], [.12, .42], [.36, .06], [.6, .1], [.9, .58], [.97, .68], [.32, .9], [.1, .96], [.62, .3], [.7, .4], [.3, .7], [.36, .62]].forEach(q => { const [x, y] = P(q[0], q[1], W, H); ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); }); }
    // the path
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const trace = () => { ctx.beginPath(); PATH.forEach(([nx, ny], i) => { const [x, y] = P(nx, ny, W, H); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); };
    ctx.strokeStyle = dark ? `hsla(${hue},80%,60%,.22)` : `hsla(${hue},70%,45%,.25)`; ctx.lineWidth = U * .13; trace(); ctx.stroke();
    // a lit kerb on both sides of the road, then the road bed with a soft sheen down the middle
    ctx.strokeStyle = dark ? `hsla(${hue},90%,68%,.6)` : `hsla(${hue},75%,45%,.55)`; ctx.lineWidth = U * .1 + 3; trace(); ctx.stroke();
    ctx.strokeStyle = dark ? '#141a44' : '#d5daf5'; ctx.lineWidth = U * .1; trace(); ctx.stroke();
    ctx.strokeStyle = dark ? 'rgba(150,165,255,.07)' : 'rgba(255,255,255,.55)'; ctx.lineWidth = U * .055; trace(); ctx.stroke();
    ctx.strokeStyle = dark ? `hsla(${hue},90%,70%,.55)` : `hsla(${hue},80%,40%,.5)`; ctx.lineWidth = 2; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -t * 30; trace(); ctx.stroke(); ctx.setLineDash([]);
    // the core at the end
    // the gate the drones come through: a glowing ring at the start of the road
    { const [px0, py0] = P(0, .2, W, H), pr = U * .07; ctx.strokeStyle = '#ff5ea8'; ctx.shadowColor = '#ff5ea8'; ctx.shadowBlur = 14; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px0 + 3, py0, pr * .45, pr, 0, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = `rgba(255,94,168,${.18 + .1 * Math.sin(t * 4)})`; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(px0 + 3, py0, pr * .22 * (1 + .3 * Math.sin(t * 3)), pr * .6, 0, 0, 7); ctx.stroke(); }
    // the core is a small reactor: a plated base, two rings that turn, and the bright heart
    { const [bx0, by0] = P(.965, .8, W, H), cr = U * .045; ctx.fillStyle = dark ? '#1b2152' : '#c2c9f0'; ctx.beginPath(); for (let k = 0; k < 6; k++) { const q = k * Math.PI / 3; ctx.lineTo(bx0 + Math.cos(q) * cr * 1.75, by0 + Math.sin(q) * cr * 1.75); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(86,224,255,.45)'; ctx.lineWidth = 1.5; ctx.lineCap = 'butt'; ctx.stroke();
      ctx.strokeStyle = 'rgba(86,224,255,.8)'; ctx.lineWidth = 2; for (let k = 0; k < 2; k++) { const q = t * (k ? -1.6 : 1.1); ctx.beginPath(); ctx.arc(bx0, by0, cr * (1.32 + k * .22), q, q + 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(bx0, by0, cr * (1.32 + k * .22), q + Math.PI, q + Math.PI + 1.9); ctx.stroke(); } ctx.lineCap = 'round'; }
    const [kx, ky] = P(.965, .8, W, H); ctx.fillStyle = '#56e0ff'; ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(kx, ky, U * .045 * (1 + Math.sin(t * 5) * .08), 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(kx - U * .012, ky - U * .014, U * .016, 0, 7); ctx.fill();
    // tower spots
    SPOTS.forEach((s, i) => {
      const [sx, sy] = P(s.x, s.y, W, H), r = Math.max(15, U * .05);
      if (sel === i) { ctx.strokeStyle = '#56e0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy, r + 8, 0, 7); ctx.stroke(); }
      if (!s.lvl) {
        // an empty build pad: a dark plate with four corner studs
        ctx.fillStyle = dark ? 'rgba(20,26,70,.75)' : 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill(); ctx.fillStyle = dark ? 'rgba(150,165,255,.3)' : 'rgba(50,60,140,.3)'; for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + Math.PI / 4; ctx.beginPath(); ctx.arc(sx + Math.cos(q) * r * 1.3, sy + Math.sin(q) * r * 1.3, 2, 0, 7); ctx.fill(); }
        const can = coins >= COST[0]; ctx.strokeStyle = can ? `hsla(${hue},90%,65%,${.6 + Math.sin(t * 4 + i) * .25})` : api.c.line; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = can ? api.c.ink : api.c.ink2; ctx.font = `700 ${Math.round(r * .9)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+', sx, sy + 1);
      } else {
        if (s.flash > 0) { ctx.strokeStyle = `hsla(${hue},90%,70%,${s.flash * .5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, U * (.25 + s.lvl * .035), 0, 7); ctx.stroke(); }
        ctx.fillStyle = dark ? '#1b2152' : '#c2c9f0'; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; ctx.lineTo(sx + Math.cos(a) * r * 1.1, sy + Math.sin(a) * r * 1.1); } ctx.closePath();
        // the tower's plate throws a shadow and has a bevelled edge and a bolt in each corner
        ctx.shadowColor = 'rgba(0,0,20,.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 4; ctx.fill(); ctx.shadowOffsetY = 0; ctx.shadowBlur = 0;
        ctx.strokeStyle = dark ? 'rgba(170,185,255,.5)' : 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = dark ? 'rgba(170,185,255,.55)' : 'rgba(50,60,140,.45)'; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r * .9, sy + Math.sin(a) * r * .9, 1.6, 0, 7); ctx.fill(); }
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `hsl(${(hue + s.lvl * 40) % 360},95%,80%)`); g.addColorStop(1, `hsl(${(hue + s.lvl * 40) % 360},80%,48%)`);
        ctx.fillStyle = g; ctx.shadowColor = `hsl(${(hue + s.lvl * 40) % 360},95%,60%)`; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(sx, sy, r * .72, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        // a dark rim and a shine on the dome
        ctx.strokeStyle = 'rgba(0,0,40,.35)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(sx - r * .25, sy - r * .32, r * .22, r * .12, -.6, 0, 7); ctx.fill();
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(s.aim); ctx.fillStyle = dark ? '#eef1ff' : '#12163a'; api.rr(ctx, 0, -r * .16, r * 1.15, r * .32, r * .12); ctx.fill();
        // the gun: a coloured muzzle, a breech block, side rails on better towers, and a flash as it fires
        ctx.fillStyle = `hsl(${(hue + s.lvl * 40) % 360},95%,62%)`; ctx.fillRect(r * .98, -r * .2, r * .2, r * .4);
        ctx.fillStyle = dark ? '#aab4ff' : '#2b2f6b'; api.rr(ctx, -r * .3, -r * .26, r * .6, r * .52, r * .14); ctx.fill();
        if (s.lvl > 1) { ctx.fillStyle = dark ? '#eef1ff' : '#12163a'; ctx.fillRect(r * .2, -r * .34, r * .6, r * .1); ctx.fillRect(r * .2, r * .24, r * .6, r * .1); }
        if (s.lvl > 2) { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, r * .14, 0, 7); ctx.fill(); }
        if (s.cool > RATE[s.lvl - 1] - .07) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(r * 1.3, 0, r * .26, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
        ctx.restore();
        for (let k = 0; k < s.lvl; k++) { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(sx + (k - (s.lvl - 1) / 2) * r * .5, sy + r * 1.35, r * .14, 0, 7); ctx.fill(); }
        if (s.lvl < 3 && coins >= COST[s.lvl]) { ctx.fillStyle = '#3ddc84'; ctx.font = `700 ${Math.round(r * .8)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('▲', sx + r * 1.1, sy - r * 1.05); }
      }
    });
    // drones
    for (const en of enemies) {
      const [ex, ey0] = P(...along(en.u), W, H), ey = ey0 + Math.sin(t * 6 + en.wob) * 2, r = U * (en.boss ? .05 : .03);
      // a drone is a flying machine: a shadow on the road, four spinning rotors on arms, then the body
      ctx.fillStyle = 'rgba(0,0,20,.28)'; ctx.beginPath(); ctx.ellipse(ex + 2, ey0 + r * 1.25, r * .9, r * .32, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = en.boss ? '#b8860b' : '#a3285f'; ctx.lineWidth = Math.max(1.5, r * .22); ctx.beginPath(); for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + Math.PI / 4; ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(q) * r * 1.2, ey + Math.sin(q) * r * 1.2); } ctx.stroke();
      for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + Math.PI / 4, rx = ex + Math.cos(q) * r * 1.2, ry = ey + Math.sin(q) * r * 1.2, sp = t * 22 + k + en.wob; ctx.fillStyle = dark ? 'rgba(255,255,255,.18)' : 'rgba(40,50,120,.18)'; ctx.beginPath(); ctx.arc(rx, ry, r * .5, 0, 7); ctx.fill(); ctx.strokeStyle = dark ? 'rgba(255,255,255,.7)' : 'rgba(20,26,70,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(rx - Math.cos(sp) * r * .48, ry - Math.sin(sp) * r * .48); ctx.lineTo(rx + Math.cos(sp) * r * .48, ry + Math.sin(sp) * r * .48); ctx.stroke(); }
      ctx.fillStyle = en.boss ? '#ffd23f' : '#ff5ea8'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(ex, ey, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#0d1130'; ctx.beginPath(); ctx.arc(ex, ey, r * .45, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + r * .12, ey - r * .12, r * .16, 0, 7); ctx.fill();
      // a red glow in the eye, a shine on the shell, and a rim
      ctx.fillStyle = 'rgba(255,84,112,.85)'; ctx.beginPath(); ctx.arc(ex, ey, r * .2 * (1 + .25 * Math.sin(t * 9 + en.wob)), 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,40,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ex, ey, r, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = Math.max(1.2, r * .14); ctx.beginPath(); ctx.arc(ex, ey, r * .74, 3.5, 4.6); ctx.stroke();
      ctx.strokeStyle = api.c.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex, ey, r + 4, -Math.PI / 2, Math.PI * 1.5); ctx.stroke();
      ctx.strokeStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(ex, ey, r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, en.hp / en.max)); ctx.stroke();
    }
    for (const b of beams) { ctx.strokeStyle = `hsla(${(hue + b.lvl * 40) % 360},95%,75%,${b.a})`; ctx.lineWidth = 1.5 + b.lvl; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke(); ctx.shadowBlur = 0;
      // a white-hot core in the beam and a spark where it lands
      ctx.strokeStyle = `rgba(255,255,255,${b.a * .9})`; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${b.a})`; ctx.beginPath(); ctx.arc(b.x2, b.y2, 2 + b.lvl + (1 - b.a) * 5, 0, 7); ctx.fill(); }
    // top bar
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd23f'; ctx.fillText('● ' + coins, 14, 18);
    ctx.fillStyle = api.c.ink2; ctx.font = '700 14px Rajdhani,sans-serif'; ctx.fillText(`Build ${COST[0]} · upgrade ${COST[1]}, ${COST[2]}`, 14, 39);
    ctx.textAlign = 'center'; ctx.font = '700 17px Rajdhani,sans-serif'; ctx.fillStyle = api.c.ink; ctx.fillText(wave ? 'Wave ' + wave : 'Get ready', W / 2, 18);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('♥'.repeat(Math.max(0, hearts)), W - 14, 18);
  });
} });
