/* Knot Not · ZBZGames™ original. A web of glowing threads is tangled. Drag the knots until no two threads cross. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let nodes = [], edges = [], sol = [], level = 0, left = 120, over = false, lock = 0, drag = -1, pick = -1, t = 0, bad = new Set(), moves = 0, solvedAt = 0;
  const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b) && o(a, b, c) !== 0 && o(a, b, d) !== 0 && o(c, d, a) !== 0 && o(c, d, b) !== 0; };
  function tangles(pts) { const out = new Set(); for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) { const [a, b] = edges[i], [c, d] = edges[j]; if (a === c || a === d || b === c || b === d) continue; if (cross(pts[a], pts[b], pts[c], pts[d])) { out.add(i); out.add(j); } } return out; }
  function build() {
    const n = Math.min(13, 6 + level);
    for (let round = 0; ; round++) {
      // points that can be joined without a crossing: this layout is the proof that an answer exists
      sol = []; for (let tries = 0; sol.length < n && tries < 2000; tries++) { const p = { x: api.rand(.08, .92), y: api.rand(.08, .92) }; if (sol.every(q => Math.hypot(q.x - p.x, q.y - p.y) > .2)) sol.push(p); }
      if (sol.length < n) continue;
      const pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j, Math.hypot(sol[i].x - sol[j].x, sol[i].y - sol[j].y)]); pairs.sort((a, b) => a[2] - b[2]);
      edges = []; const deg = Array(n).fill(0), max = Math.round(n * 1.7);
      for (const [i, j] of pairs) { if (edges.length >= max) break; if (deg[i] >= 4 || deg[j] >= 4) continue; if (edges.every(([a, b]) => a === i || a === j || b === i || b === j || !cross(sol[i], sol[j], sol[a], sol[b])) && sol.every((p, k) => k === i || k === j || Math.abs((sol[j].x - sol[i].x) * (sol[i].y - p.y) - (sol[i].x - p.x) * (sol[j].y - sol[i].y)) / Math.max(.001, pairs.find(q => q[0] === i && q[1] === j)[2]) > .035 || (p.x - sol[i].x) * (sol[j].x - sol[i].x) + (p.y - sol[i].y) * (sol[j].y - sol[i].y) < 0 || (p.x - sol[j].x) * (sol[i].x - sol[j].x) + (p.y - sol[j].y) * (sol[i].y - sol[j].y) < 0)) { edges.push([i, j]); deg[i]++; deg[j]++; } }
      if (deg.some(d => d < (round > 150 ? 1 : 2))) continue;
      // scramble the knots round a ring until the threads really are tangled
      let ok = false; for (let k = 0; k < 30 && !ok; k++) { const order = [...Array(n).keys()].sort(() => Math.random() - .5); nodes = order.map((_, i) => { const a = order.indexOf(i) / n * Math.PI * 2 + .3; return { x: .5 + Math.cos(a) * .38, y: .5 + Math.sin(a) * .38 }; }); ok = tangles(nodes).size >= Math.min(edges.length, 6); }
      if (ok) break;
    }
    bad = tangles(nodes); drag = -1; pick = -1; moves = 0; lock = .4; solvedAt = 0;
  }
  build();
  const area = () => { const W = w(), H = h(), top = 40; return { x0: 14, y0: top, W: W - 28, H: H - top - 14 }; };
  const px = p => { const a = area(); return [a.x0 + p.x * a.W, a.y0 + p.y * a.H]; };
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const place = (i, x, y) => { const a = area(); nodes[i].x = Math.max(.03, Math.min(.97, (x - a.x0) / a.W)); nodes[i].y = Math.max(.03, Math.min(.97, (y - a.y0) / a.H)); bad = tangles(nodes); };
  function check() {
    if (bad.size || lock > 0 || over) return; level++; const pts = 25 + nodes.length; api.add(pts); api.sfx('win'); api.fx.text(w() / 2, h() / 2, 'Untangled! +' + pts, '#ffd23f', 24); left = Math.min(180, left + 30); lock = 1.2; solvedAt = t; api.after(1100, build);
  }
  api.on(api.stage, 'pointerdown', e => { if (over || lock > 0) return; const [x, y] = at(e); let best = -1, bd = 34; nodes.forEach((n, i) => { const [nx, ny] = px(n), d = Math.hypot(nx - x, ny - y); if (d < bd) { bd = d; best = i; } }); drag = best; if (best >= 0) { pick = best; api.note(440, .04, .03); } });
  api.on(window, 'pointermove', e => { if (drag < 0) return; const [x, y] = at(e); place(drag, x, y); });
  const up = () => { if (drag < 0) return; drag = -1; moves++; api.note(bad.size ? 300 : 620, .05, .03); check(); };
  api.on(window, 'pointerup', up); api.on(window, 'pointercancel', up);
  api.key((k, e) => {
    if (over || lock > 0) return; const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[k];
    if (k === 'n' || k === 'N' || k === 'Tab') { e.preventDefault(); pick = (pick + (e.shiftKey ? nodes.length - 1 : 1) + (pick < 0 ? 0 : 0)) % nodes.length; if (pick < 0) pick = 0; }
    else if (d && pick >= 0) { e.preventDefault(); const [x, y] = px(nodes[pick]); place(pick, x + d[0] * 14, y + d[1] * 14); check(); }
  });
  api.probe = () => ({ nodes: nodes.map(n => px(n)), sol: sol.map(n => px(n)), edges, crossings: bad.size, level, busy: lock > 0, over, left });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue; t += dt;
    if (!over) { lock = Math.max(0, lock - dt); if (lock <= 0) left -= dt; if (left <= 0) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You untangled ${level} web${level === 1 ? '' : 's'}. Pull the busiest knot out to the edge first.`)); } }
    api.bg(ctx, W, H); const done = solvedAt && t - solvedAt < 1.2;
    // a night garden: a soft pool of light, the faint rings and spokes of an old web, and a spider on its line
    { const ar = area(), cx = ar.x0 + ar.W / 2, cy = ar.y0 + ar.H / 2, R0 = Math.min(ar.W, ar.H) / 2, RM = Math.max(ar.W, ar.H) * .72, vg = ctx.createRadialGradient(cx, cy, R0 * .1, cx, cy, RM);
      vg.addColorStop(0, dark ? `hsla(${(hue + 200) % 360},70%,30%,.45)` : 'rgba(255,255,255,.75)'); vg.addColorStop(1, dark ? 'rgba(0,0,20,.35)' : `hsla(${(hue + 200) % 360},60%,70%,.25)`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = dark ? 'rgba(220,230,255,.07)' : 'rgba(40,50,120,.09)'; ctx.lineWidth = 1; ctx.beginPath();
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + .13; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * RM, cy + Math.sin(a) * RM); }
      for (let q = 1; q <= 5; q++) { const rr = RM * q / 5; for (let k = 0; k < 12; k++) { const a0 = k * Math.PI / 6 + .13, a1 = a0 + Math.PI / 6, am = a0 + Math.PI / 12; ctx.moveTo(cx + Math.cos(a0) * rr, cy + Math.sin(a0) * rr); ctx.quadraticCurveTo(cx + Math.cos(am) * rr * .86, cy + Math.sin(am) * rr * .86, cx + Math.cos(a1) * rr, cy + Math.sin(a1) * rr); } }
      ctx.stroke();
      const spx = W * .27 + Math.sin(t * .9) * 5, spy = 46 + Math.sin(t * .6) * 12, sc = dark ? 'rgba(225,230,255,.5)' : 'rgba(40,45,100,.55)'; ctx.strokeStyle = sc; ctx.fillStyle = sc; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W * .27, 0); ctx.lineTo(spx, spy); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.beginPath(); for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) { const ly = spy - 3 + k * 2.4, kn = Math.sin(t * 5 + k) * 1; ctx.moveTo(spx, ly); ctx.lineTo(spx + sd * 6, ly - 3 + kn); ctx.lineTo(spx + sd * 9, ly + 2 + k); } ctx.stroke();
      ctx.beginPath(); ctx.arc(spx, spy, 4.5, 0, 7); ctx.arc(spx, spy - 5, 2.6, 0, 7); ctx.fill(); }
    ctx.lineCap = 'round';
    edges.forEach(([a, b], i) => { const [x0, y0] = px(nodes[a]), [x1, y1] = px(nodes[b]), isBad = bad.has(i); ctx.strokeStyle = done ? '#ffd23f' : isBad ? '#ff5470' : '#3ddc84'; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = isBad ? 4 : 12; ctx.globalAlpha = isBad ? .8 : 1; ctx.lineWidth = isBad ? 2.5 : 3.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      // silk has a pale core, and a clear thread carries two beads of dew that glint in turn
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      if (!isBad) for (const f of [.34, .66]) { const dx = x0 + (x1 - x0) * f, dy = y0 + (y1 - y0) * f, gl = .5 + .5 * Math.sin(t * 2.5 + i * 1.3 + f * 9); ctx.fillStyle = done ? '#fff3b0' : '#d9ffe9'; ctx.beginPath(); ctx.arc(dx, dy, 2.2 + gl * .8, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${.4 + gl * .6})`; ctx.beginPath(); ctx.arc(dx - .7, dy - .7, 1, 0, 7); ctx.fill(); } });
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    nodes.forEach((n, i) => { const [x, y] = px(n), r = i === drag ? 17 : 13, g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
      // each knot is a glass bead: a shadow below (further off while lifted), then a rim and a glint on top
      ctx.fillStyle = 'rgba(0,0,20,.3)'; ctx.beginPath(); ctx.ellipse(x + 1, y + r * (i === drag ? 1.25 : .85), r * .85, r * .3, 0, 0, 7); ctx.fill(); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, `hsl(${(hue + i * 24) % 360},92%,68%)`); g.addColorStop(1, `hsl(${(hue + i * 24) % 360},80%,36%)`); ctx.fillStyle = g; ctx.shadowColor = `hsl(${(hue + i * 24) % 360},95%,62%)`; ctx.shadowBlur = i === drag ? 20 : 8; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r - .75, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,30,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r * .5, .5, 2.2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(x - r * .36, y - r * .44, r * .24, r * .13, -.6, 0, 7); ctx.fill();
      if (i === pick && drag < 0) { ctx.strokeStyle = api.c.ink; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(x, y, r + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]); } });
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Web ' + (level + 1), 14, 18);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 18); ctx.textAlign = 'right'; ctx.fillStyle = bad.size ? '#ff5470' : '#3ddc84'; ctx.fillText(bad.size ? bad.size + ' tangled' : 'All clear', W - 14, 18);
  });
} });
