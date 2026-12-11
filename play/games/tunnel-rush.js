/* Tunnel Rush · ZBZGames™ original. A first-person dive down an eight-sided tunnel: spin round the walls and slip through the open side of every gate. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const SIDES = 8, SEG = Math.PI * 2 / SIDES, PZ = .75, FAR = 15, ROT = 3.3, keys = {};
  let a = SEG / 2, pos = 0, t = 0, gates = [], next = 8, lastOpen = 0, shields = 3, passed = 0, streak = 0, over = false, flash = 0, good = 0, hold = 0, lean = 0;
  const speed = () => 4.2 + Math.min(4.6, t * .07);
  const norm = x => ((x % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.preventDefault(); });
  api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; hold = 0; });
  const side = e => { const r = api.stage.getBoundingClientRect(); return e.clientX - r.left < r.width / 2 ? -1 : 1; };
  api.on(api.stage, 'pointerdown', e => { hold = side(e); });
  api.on(api.stage, 'pointermove', e => { if (hold) hold = side(e); });
  api.on(window, 'pointerup', () => { hold = 0; }); api.on(window, 'pointercancel', () => { hold = 0; });
  api.probe = () => ({ a: norm(a), seg: SEG, sides: SIDES, shields, over, passed, gates: gates.filter(g => !g.done).map(g => ({ z: g.z - pos, blocked: g.blocked.slice() })) });
  function spawn() {
    const v = speed(), gap = Math.max(4.6, 7.5 - t * .03), reach = Math.max(1, Math.min(4, Math.floor(ROT * (gap / v) * .6 / SEG)));
    const width = t < 14 ? 3 : t < 40 ? 2 : (Math.random() < .5 ? 2 : 1);
    lastOpen = (lastOpen + Math.round(api.rand(-reach, reach)) + SIDES * 4) % SIDES;
    const blocked = Array(SIDES).fill(true); for (let k = 0; k < width; k++) blocked[(lastOpen + k) % SIDES] = false;
    gates.push({ z: next, blocked, hue: (gates.length * 37) % 360 }); next += gap;
  }
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, U = Math.min(W, H) * .52; flash = Math.max(0, flash - dt * 3); good = Math.max(0, good - dt * 3);
    if (!over) {
      t += dt; pos += speed() * dt;
      const dir = (keys.ArrowRight || keys.d || keys.D ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.A ? 1 : 0) || hold;
      a -= dir * ROT * dt; lean += (dir - lean) * Math.min(1, dt * 9);
      while (pos + FAR > next) spawn();
      for (const g of gates) if (!g.done && g.z - pos <= PZ) {
        g.done = true; const k = Math.floor(norm(a) / SEG) % SIDES;
        if (g.blocked[k]) { shields--; streak = 0; flash = 1; g.hit = true; api.sfx('bad'); api.fx.shake(12); if (shields <= 0) { over = true; api.after(650, () => api.end(`You slipped through ${passed} gate${passed === 1 ? '' : 's'}. Start turning as soon as you see where the gap is.`)); break; } }
        else { passed++; streak++; const pts = 2 + Math.min(6, Math.floor(streak / 4)); api.add(pts); good = 1; api.note(440 + Math.min(12, streak) * 35, .06, .04); }
      }
      gates = gates.filter(g => g.z - pos > -.4);
    }
    ctx.fillStyle = dark ? '#03040c' : '#eef2ff'; ctx.fillRect(0, 0, W, H);
    const cx = W / 2 + Math.sin(t * .7) * U * .04, cy = H / 2 + Math.cos(t * .9) * U * .03, rad = z => U / Math.max(.32, z), ang = k => k * SEG - a + Math.PI / 2;
    const pt = (k, z) => { const r = rad(z), q = ang(k); return [cx + Math.cos(q) * r, cy + Math.sin(q) * r]; };
    // walls, far to near
    const off = pos % 1;
    for (let i = FAR; i >= 0; i--) {
      const z1 = i - off + 1.35, z0 = Math.max(.3, z1 - 1); if (z1 <= .31) continue; const fade = Math.max(0, 1 - z0 / FAR), band = Math.floor(pos + i) % 2 === 0;
      for (let k = 0; k < SIDES; k++) {
        const [x0, y0] = pt(k, z0), [x1, y1] = pt(k + 1, z0), [x2, y2] = pt(k + 1, z1), [x3, y3] = pt(k, z1), odd = (k + (band ? 1 : 0)) % 2;
        ctx.fillStyle = dark ? `hsl(${(hue + k * 9) % 360},${odd ? 62 : 55}%,${(odd ? 8 : 12) + fade * 15}%)` : `hsl(${(hue + k * 9) % 360},${odd ? 70 : 62}%,${(odd ? 90 : 84) - fade * 22}%)`;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = dark ? `hsla(${hue},95%,68%,${fade * .55})` : `hsla(${hue},80%,45%,${fade * .45})`; ctx.lineWidth = 1 + fade * 1.5; ctx.beginPath(); for (let k = 0; k <= SIDES; k++) { const [x, y] = pt(k, z0); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    }
    // the light at the far end, and running lights that race along every edge of the tunnel
    { const er = rad(3.2), eg = ctx.createRadialGradient(cx, cy, 0, cx, cy, er); eg.addColorStop(0, dark ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,1)'); eg.addColorStop(.25, dark ? `hsla(${hue},95%,72%,.5)` : `hsla(${hue},90%,80%,.7)`); eg.addColorStop(1, `hsla(${hue},95%,72%,0)`); ctx.fillStyle = eg; ctx.fillRect(cx - er, cy - er, er * 2, er * 2);
      ctx.strokeStyle = dark ? `hsla(${(hue + 180) % 360},95%,78%,.75)` : `hsla(${(hue + 180) % 360},85%,42%,.6)`; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
      for (let k = 0; k < SIDES; k++) for (let j = 0; j < 5; j++) { const z = ((j * 3 + k * 1.1 - pos * 1.6) % 15 + 15) % 15 + .5, [xa, ya] = pt(k, z), [xb, yb] = pt(k, z + .35 + z * .05); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); }
      ctx.stroke(); ctx.lineCap = 'butt'; }
    // gates, far to near
    gates.slice().sort((p, q) => q.z - p.z).forEach(g => {
      const z = g.z - pos; if (z < .34 || z > FAR) return; const r = rad(z), fade = Math.min(1, (FAR - z) / 3);
      ctx.globalAlpha = fade * (g.done ? .35 : .92);
      for (let k = 0; k < SIDES; k++) if (g.blocked[k]) {
        const q0 = ang(k), q1 = ang(k + 1), ri = r * .16;
        ctx.fillStyle = g.hit ? '#ff5470' : `hsl(${(hue + 150 + g.hue * .2) % 360},88%,${dark ? 58 : 52}%)`;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(q0) * r, cy + Math.sin(q0) * r); ctx.lineTo(cx + Math.cos(q1) * r, cy + Math.sin(q1) * r); ctx.lineTo(cx + Math.cos(q1) * ri, cy + Math.sin(q1) * ri); ctx.lineTo(cx + Math.cos(q0) * ri, cy + Math.sin(q0) * ri); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, r * .012); ctx.stroke();
        // each gate panel has a raised inner plate and a dark warning bar across it
        const qa = q0 + SEG * .12, qb = q1 - SEG * .12; ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.moveTo(cx + Math.cos(qa) * r * .9, cy + Math.sin(qa) * r * .9); ctx.lineTo(cx + Math.cos(qb) * r * .9, cy + Math.sin(qb) * r * .9); ctx.lineTo(cx + Math.cos(qb) * r * .3, cy + Math.sin(qb) * r * .3); ctx.lineTo(cx + Math.cos(qa) * r * .3, cy + Math.sin(qa) * r * .3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,40,.3)'; ctx.beginPath(); ctx.moveTo(cx + Math.cos(qa) * r * .7, cy + Math.sin(qa) * r * .7); ctx.lineTo(cx + Math.cos(qb) * r * .7, cy + Math.sin(qb) * r * .7); ctx.lineTo(cx + Math.cos(qb) * r * .58, cy + Math.sin(qb) * r * .58); ctx.lineTo(cx + Math.cos(qa) * r * .58, cy + Math.sin(qa) * r * .58); ctx.closePath(); ctx.fill();
      } else if (!g.done && z < 9) { const q = ang(k + .5); ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(cx + Math.cos(q) * r * .9, cy + Math.sin(q) * r * .9, Math.max(1.5, r * .035), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    });
    // the edges of the view fall into shadow, which gives the tunnel its depth
    { const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .32, W / 2, H / 2, Math.max(W, H) * .72); vg.addColorStop(0, dark ? 'rgba(0,0,12,0)' : 'rgba(40,50,130,0)'); vg.addColorStop(1, dark ? 'rgba(0,0,12,.6)' : 'rgba(40,50,130,.22)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
    // the ship rides the floor
    const sy = Math.min(H - 34, cy + U * .98), s = Math.max(.8, U / 260);
    ctx.save(); ctx.translate(W / 2, sy); ctx.rotate(lean * .28); ctx.scale(s, s);
    ctx.fillStyle = `rgba(86,224,255,${.25 + good * .4})`; ctx.beginPath(); ctx.ellipse(0, 12, 34, 9, 0, 0, 7); ctx.fill();
    const g2 = ctx.createLinearGradient(0, -26, 0, 14); g2.addColorStop(0, '#ffffff'); g2.addColorStop(.4, `hsl(${hue},92%,70%)`); g2.addColorStop(1, `hsl(${hue},80%,38%)`);
    ctx.fillStyle = g2; ctx.shadowColor = `hsl(${hue},95%,65%)`; ctx.shadowBlur = 16; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(26, 12); ctx.lineTo(0, 4); ctx.lineTo(-26, 12); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    // hull details: a shaded port side, a spine, a glass canopy, wing-tip lamps and twin engine pods
    ctx.fillStyle = 'rgba(0,0,50,.2)'; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(-26, 12); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(26, 12); ctx.moveTo(0, -27); ctx.lineTo(0, 4); ctx.stroke();
    ctx.fillStyle = '#12163a'; ctx.beginPath(); ctx.ellipse(0, -9, 4.2, 8.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(140,225,255,.85)'; ctx.beginPath(); ctx.ellipse(-1.2, -11.5, 1.5, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = dark ? '#eef1ff' : '#2b2f6b'; api.rr(ctx, -15, 4.5, 7, 7, 2); ctx.fill(); api.rr(ctx, 8, 4.5, 7, 7, 2); ctx.fill();
    ctx.fillStyle = `rgba(86,224,255,${.6 + .4 * Math.sin(t * 20)})`; ctx.beginPath(); ctx.ellipse(-11.5, 13, 2.6, 4 + good * 4, 0, 0, 7); ctx.ellipse(11.5, 13, 2.6, 4 + good * 4, 0, 0, 7); ctx.fill();
    const bl = Math.sin(t * 6) > 0; ctx.fillStyle = bl ? '#ff5470' : 'rgba(255,84,112,.35)'; ctx.beginPath(); ctx.arc(-24, 11, 1.8, 0, 7); ctx.fill(); ctx.fillStyle = bl ? 'rgba(61,220,132,.35)' : '#3ddc84'; ctx.beginPath(); ctx.arc(24, 11, 1.8, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-7, 8); ctx.lineTo(0, 16 + Math.random() * 8); ctx.lineTo(7, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
    if (flash > 0) { ctx.fillStyle = `rgba(255,84,112,${flash * .3})`; ctx.fillRect(0, 0, W, H); }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Gates ' + passed, 14, 20);
    ctx.textAlign = 'right'; ctx.fillStyle = '#56e0ff'; ctx.fillText('◆'.repeat(Math.max(0, shields)), W - 14, 20);
  });
} });
