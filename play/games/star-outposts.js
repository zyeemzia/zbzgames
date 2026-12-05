/* Star Outposts · ZBZGames™ original. Real-time strategy in miniature: your outposts build ships, you send half a fleet at a time, and the last colour on the map wins. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const LIMIT = 150, COL = ['#8f98c7', '#56e0ff', '#ff5ea8'];
  let nodes = [], fleets = [], sel = -1, kb = -1, t = 0, over = false, botAt = 3, sent = 0, taken = 0;
  // a fair map: every outpost has a twin on the far side
  (function build() {
    const half = [{ x: .16, y: .84, o: 1, n: 12, r: 1.15 }];
    for (let tries = 0; half.length < 5 && tries < 400; tries++) { const p = { x: api.rand(.1, .9), y: api.rand(.12, .88), o: 0, n: Math.round(api.rand(3, 10)), r: api.rand(.8, 1.1) }; if (p.x + p.y < 1.02 - .08 && half.every(q => Math.hypot(q.x - p.x, q.y - p.y) > .23) && half.every(q => Math.hypot(1 - q.x - p.x, 1 - q.y - p.y) > .23)) half.push(p); }
    half.forEach(p => { nodes.push({ ...p, grow: 0 }); nodes.push({ x: 1 - p.x, y: 1 - p.y, o: p.o === 1 ? 2 : 0, n: p.n, r: p.r, grow: 0 }); });
    nodes.push({ x: .5, y: .5, o: 0, n: 14, r: 1.25, grow: 0 });
  })();
  const area = () => { const W = w(), H = h(), top = 40; return { x0: 10, y0: top, W: W - 20, H: H - top - 10, U: Math.min(W, H) }; };
  const pos = n => { const a = area(); return [a.x0 + n.x * a.W, a.y0 + n.y * a.H]; }, rad = n => Math.max(17, area().U * .048) * n.r;
  function send(from, to, who) {
    const a = nodes[from]; if (from === to || a.o !== who || a.n < 2) return false; const k = Math.floor(a.n / 2); a.n -= k; const [x0, y0] = pos(a), [x1, y1] = pos(nodes[to]);
    fleets.push({ who, k, to, x: a.x, y: a.y, d: Math.hypot(x1 - x0, y1 - y0) }); if (who === 1) { sent++; api.note(520, .05, .04); } return true;
  }
  function land(f) {
    const n = nodes[f.to]; if (n.o === f.who) { n.n += f.k; return; }
    n.n -= f.k; if (n.n < 0) { n.o = f.who; n.n = -n.n; const [x, y] = pos(n); api.fx.burst(x, y, COL[f.who], 18, 200); if (f.who === 1) { taken++; api.sfx('star'); } else api.note(180, .1, .05); }
  }
  function pick(i) {
    if (over) return; const n = nodes[i];
    if (sel >= 0 && i !== sel) { send(sel, i, 1); if (nodes[sel].n < 2) sel = -1; return; }
    if (sel === i) { sel = -1; return; }
    if (n.o === 1) { sel = i; api.sfx('tap'); }
  }
  api.tap((x, y) => { kb = -1; let best = -1, bd = 1e9; nodes.forEach((n, i) => { const [nx, ny] = pos(n), d = Math.hypot(nx - x, ny - y); if (d < rad(n) + 16 && d < bd) { bd = d; best = i; } }); if (best >= 0) pick(best); else sel = -1; });
  api.key((k, e) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[k];
    if (d) { e.preventDefault(); if (kb < 0) { kb = nodes.findIndex(n => n.o === 1); if (kb < 0) kb = 0; return; } const [cx, cy] = pos(nodes[kb]); let best = -1, bs = 1e9; nodes.forEach((n, i) => { if (i === kb) return; const [x, y] = pos(n), vx = x - cx, vy = y - cy, along = vx * d[0] + vy * d[1], side = Math.abs(vx * d[1] - vy * d[0]); if (along > 4 && along + side * 2 < bs) { bs = along + side * 2; best = i; } }); if (best >= 0) kb = best; }
    else if ((k === 'Enter' || k === ' ') && kb >= 0) { e.preventDefault(); pick(kb); }
  });
  function bot() {
    const mine = nodes.map((n, i) => ({ n, i })).filter(q => q.n.o === 2 && q.n.n >= 6).sort((a, b) => b.n.n - a.n.n); if (!mine.length) return;
    const src = mine[0], [sx, sy] = pos(src.n), incoming = i => fleets.filter(f => f.to === i && f.who === 2).reduce((s, f) => s + f.k, 0);
    const targets = nodes.map((n, i) => ({ n, i })).filter(q => q.n.o !== 2).map(q => { const [x, y] = pos(q.n), d = Math.hypot(x - sx, y - sy) / area().U; return { ...q, cost: q.n.n - incoming(q.i) + d * 9 + (q.n.o === 1 ? d * 6 : 0) }; }).sort((a, b) => a.cost - b.cost);
    const tg = targets.find(q => Math.floor(src.n.n / 2) > q.n.n - incoming(q.i) + 1) || (src.n.n > 26 ? targets[0] : null);
    if (tg) send(src.i, tg.i, 2);
  }
  function finish(win, why) {
    over = true; const mine = nodes.filter(n => n.o === 1).length, theirs = nodes.filter(n => n.o === 2).length, pts = win ? 50 + mine * 5 + Math.max(0, Math.floor((LIMIT - t) / 3)) : mine * 3;
    api.score(pts); api.sfx(win ? 'win' : 'bad'); api.after(800, () => api.end(win ? `${why} You hold ${mine} outpost${mine === 1 ? '' : 's'}.` : `${why} You held ${mine} to the bot's ${theirs}. Take the small grey outposts early: more outposts build more ships.`));
  }
  api.probe = () => ({ nodes: nodes.map(n => { const [x, y] = pos(n); return { x, y, o: n.o, n: Math.floor(n.n) }; }), sel, over, t, sent, taken });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, a = area();
    if (!over) {
      t += dt;
      for (const n of nodes) if (n.o) { n.grow += dt * n.r; if (n.grow >= 1.1) { n.grow -= 1.1; if (n.n < 40) n.n++; } }
      for (const f of fleets) { const [x1, y1] = pos(nodes[f.to]), cx = a.x0 + f.x * a.W, cy = a.y0 + f.y * a.H, d = Math.hypot(x1 - cx, y1 - cy), st = a.U * .21 * dt; if (d <= st + rad(nodes[f.to]) * .5) { f.done = true; land(f); } else { f.x += (x1 - cx) / d * st / a.W; f.y += (y1 - cy) / d * st / a.H; } }
      fleets = fleets.filter(f => !f.done);
      botAt -= dt; if (botAt <= 0) { botAt = Math.max(1.1, 2.6 - t * .012); bot(); }
      if (sel >= 0 && nodes[sel].o !== 1) sel = -1;
      const mine = nodes.some(n => n.o === 1) || fleets.some(f => f.who === 1), theirs = nodes.some(n => n.o === 2) || fleets.some(f => f.who === 2);
      if (!theirs) finish(true, 'The map is yours.'); else if (!mine) finish(false, 'Your last outpost fell.');
      else if (t >= LIMIT) { const m = nodes.filter(n => n.o === 1).length, b2 = nodes.filter(n => n.o === 2).length; finish(m > b2, m > b2 ? 'Time is up and you lead.' : 'Time is up.'); }
    }
    api.bg(ctx, W, H);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = dark ? `rgba(255,255,255,${.12 + (i % 5) * .06})` : 'rgba(60,80,170,.14)'; ctx.fillRect((i * 197) % W, (i * 131) % H, 1.6, 1.6); }
    if (sel >= 0) { const [sx, sy] = pos(nodes[sel]); nodes.forEach((n, i) => { if (i === sel) return; const [x, y] = pos(n); ctx.strokeStyle = n.o === 1 ? 'rgba(86,224,255,.16)' : 'rgba(255,210,63,.16)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 7]); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x, y); ctx.stroke(); }); ctx.setLineDash([]); }
    for (const f of fleets) { const cx = a.x0 + f.x * a.W, cy = a.y0 + f.y * a.H, [x1, y1] = pos(nodes[f.to]), q = Math.atan2(y1 - cy, x1 - cx), s = Math.min(11, 5 + f.k * .4); ctx.save(); ctx.translate(cx, cy); ctx.rotate(q); ctx.fillStyle = COL[f.who]; ctx.shadowColor = COL[f.who]; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * .7, s * .6); ctx.lineTo(-s * .3, 0); ctx.lineTo(-s * .7, -s * .6); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.shadowBlur = 0; ctx.font = '700 12px Rajdhani,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = api.c.ink; ctx.fillText(f.k, cx, cy - s - 7); }
    nodes.forEach((n, i) => {
      const [x, y] = pos(n), r = rad(n), c = COL[n.o], g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, c); g.addColorStop(1, n.o === 1 ? '#0b5f7d' : n.o === 2 ? '#8a1d55' : '#3d4470');
      if (n.o) { ctx.strokeStyle = c; ctx.globalAlpha = .3; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 5 + Math.sin(t * 3 + i) * 2, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.fillStyle = g; ctx.shadowColor = c; ctx.shadowBlur = n.o ? 16 : 4; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      if (i === sel) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 6, 0, 7); ctx.stroke(); }
      if (i === kb) { ctx.strokeStyle = api.c.ink; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(x, y, r + 11, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      ctx.font = `700 ${Math.round(r * .82)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#0b0e24'; ctx.fillText(Math.floor(n.n), x, y + 1);
    });
    const mine = nodes.filter(n => n.o === 1).length, theirs = nodes.filter(n => n.o === 2).length;
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = COL[1]; ctx.fillText('You ' + mine, 14, 20); ctx.textAlign = 'right'; ctx.fillStyle = COL[2]; ctx.fillText('Bot ' + theirs, W - 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = LIMIT - t < 15 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(LIMIT - t)) + ' s', W / 2, 20);
    if (t < 6 && !sent) { ctx.fillStyle = api.c.ink2; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.fillText('Tap your blue outpost, then a target', W / 2, H - 16); }
  });
} });
