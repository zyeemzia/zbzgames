/* Island Links · ZBZGames™ original. Each island says how many bridges it wants. Join them all, with no bridge crossing another. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const N = 7;
  let isles = [], segs = [], level = 0, left = 150, over = false, lock = 0, cur = -1, t = 0, hint = '', solvedAt = 0;
  function build() {
    const want = Math.min(11, 5 + level);
    for (let round = 0; ; round++) {
      const occ = Array(N * N).fill(0), list = [{ x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }], links = []; occ[list[0].y * N + list[0].x] = 1;
      for (let tries = 0; list.length < want && tries < 400; tries++) {
        const a = Math.floor(Math.random() * list.length), [dx, dy] = api.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), len = 2 + Math.floor(Math.random() * 3), A = list[a], tx = A.x + dx * len, ty = A.y + dy * len;
        if (tx < 0 || ty < 0 || tx >= N || ty >= N || occ[ty * N + tx]) continue; let clear = true; for (let k = 1; k < len; k++) if (occ[(A.y + dy * k) * N + A.x + dx * k]) clear = false; if (!clear) continue;
        // a new island may not sit right beside another one: the bridge between them would have no room
        if (list.some(q => Math.abs(q.x - tx) + Math.abs(q.y - ty) === 1)) continue;
        for (let k = 1; k < len; k++) occ[(A.y + dy * k) * N + A.x + dx * k] = 2; occ[ty * N + tx] = 1; list.push({ x: tx, y: ty }); links.push([a, list.length - 1, Math.random() < .4 ? 2 : 1]);
      }
      if (list.length < want) continue;
      isles = list.map(p => ({ ...p, need: 0 })); segs = [];
      // every pair of islands that face each other with nothing but water between
      isles.forEach((A, i) => { for (const [dx, dy] of [[1, 0], [0, 1]]) for (let k = 1; ; k++) { const x = A.x + dx * k, y = A.y + dy * k; if (x >= N || y >= N) break; const j = isles.findIndex(q => q.x === x && q.y === y); if (j >= 0) { if (k > 1) segs.push({ a: i, b: j, n: 0, want: 0, v: !!dy }); break; } } });
      let ok = true; for (const [a, b, n] of links) { const s = segs.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)); if (!s) { ok = false; break; } s.want = n; isles[a].need += n; isles[b].need += n; }
      if (ok && isles.every(p => p.need <= 8)) break;
    }
    lock = .4; cur = -1; hint = ''; solvedAt = 0;
  }
  build();
  const geo = () => { const W = w(), H = h(), top = 44, c = Math.min((W - 16) / N, (H - top - 40) / N); return { c, ox: (W - c * N) / 2 + c / 2, oy: top + (H - top - 30 - c * N) / 2 + c / 2 }; };
  const at = p => { const g = geo(); return [g.ox + p.x * g.c, g.oy + p.y * g.c]; };
  const mid = s => { const [x0, y0] = at(isles[s.a]), [x1, y1] = at(isles[s.b]); return [(x0 + x1) / 2, (y0 + y1) / 2]; };
  const have = i => segs.reduce((n, s) => n + (s.a === i || s.b === i ? s.n : 0), 0);
  // would a bridge on s cross a bridge that is already there?
  function crosses(s) { const A = isles[s.a], B = isles[s.b]; return segs.some(q => { if (q === s || !q.n || q.v === s.v) return false; const C = isles[q.a], D = isles[q.b]; return s.v ? (C.y > A.y && C.y < B.y && A.x > C.x && A.x < D.x) : (C.x > A.x && C.x < B.x && A.y > C.y && A.y < D.y); }); }
  function joined() { const seen = new Set([0]), q = [0]; while (q.length) { const i = q.pop(); for (const s of segs) if (s.n && (s.a === i || s.b === i)) { const j = s.a === i ? s.b : s.a; if (!seen.has(j)) { seen.add(j); q.push(j); } } } return seen.size === isles.length; }
  function press(i) {
    if (over || lock > 0 || i < 0) return; const s = segs[i]; cur = i;
    if (!s.n && crosses(s)) { hint = 'Bridges may not cross'; api.note(160, .06, .04); return; }
    s.n = (s.n + 1) % 3; hint = ''; api.note(360 + s.n * 110, .05, .03);
    if (isles.every((p, k) => have(k) === p.need)) {
      if (!joined()) { hint = 'Join every island into one group'; return; }
      level++; const pts = 20 + isles.length; api.add(pts); api.sfx('win'); api.fx.text(w() / 2, h() / 2, 'All joined! +' + pts, '#ffd23f', 24); left = Math.min(240, left + 40); lock = 1.2; solvedAt = t; api.after(1100, build);
    }
  }
  api.tap((x, y) => { let best = -1, bd = 1e9; const g = geo(); segs.forEach((s, i) => { const [x0, y0] = at(isles[s.a]), [x1, y1] = at(isles[s.b]), d = s.v ? (y > y0 + g.c * .3 && y < y1 - g.c * .3 ? Math.abs(x - x0) : 1e9) : (x > x0 + g.c * .3 && x < x1 - g.c * .3 ? Math.abs(y - y0) : 1e9); if (d < g.c * .45 && d < bd) { bd = d; best = i; } }); press(best); });
  api.key((k, e) => {
    if (over || lock > 0) return;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'n' || k === 'N') { e.preventDefault(); cur = (cur + 1) % segs.length; }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); cur = (cur + segs.length - 1) % segs.length; if (cur < 0) cur = 0; }
    else if ((k === 'Enter' || k === ' ') && cur >= 0) { e.preventDefault(); press(cur); }
  });
  api.probe = () => ({ isles: isles.map((p, i) => ({ need: p.need, have: have(i) })), segs: segs.map(s => { const [x0, y0] = at(isles[s.a]), g = geo(); return { n: s.n, want: s.want, at: [x0 + (s.v ? 0 : g.c * .5), y0 + (s.v ? g.c * .5 : 0)] }; }), cur, level, busy: lock > 0, over, left });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, g = geo(); t += dt;
    if (!over) { lock = Math.max(0, lock - dt); if (lock <= 0) left -= dt; if (left <= 0) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You joined ${level} map${level === 1 ? '' : 's'}. Start with the islands that have only one way to get their bridges.`)); } }
    api.bg(ctx, W, H); const done = solvedAt && t - solvedAt < 1.2;
    // the sea: deep water, lighter at the top, with rolling swell lines
    { const sea = ctx.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, dark ? '#0b2a5a' : '#cdeeff'); sea.addColorStop(1, dark ? '#061233' : '#7cc6ee'); ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H); }
    ctx.strokeStyle = dark ? 'rgba(150,200,255,.16)' : 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i < 30; i++) { const x = (i * 157) % W + Math.sin(t * .8 + i) * 8, y = 44 + (i * 89) % Math.max(1, H - 60), ww = 14 + (i % 3) * 6; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + ww / 2, y - 3 - Math.sin(t * 1.5 + i), x + ww, y); }
    ctx.stroke();
    // pale shallows round every island
    isles.forEach(p => { const [x, y] = at(p), sr = g.c * .68, sg = ctx.createRadialGradient(x, y, g.c * .3, x, y, sr); sg.addColorStop(0, dark ? 'rgba(70,200,210,.32)' : 'rgba(120,235,220,.75)'); sg.addColorStop(1, 'rgba(90,220,220,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, sr, 0, 7); ctx.fill(); });
    // two small sailing boats drift across, each with a short wake
    for (let i = 0; i < 2; i++) { const dir = i ? 1 : -1, span = W + 80, bx = ((i * W * .55 + dir * t * 7) % span + span) % span - 40, by = 44 + (H - 90) * (i ? .78 : .16) + Math.sin(t * 1.3 + i * 2) * 2, bs = Math.max(7, g.c * .16);
      ctx.strokeStyle = dark ? 'rgba(200,230,255,.25)' : 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx - dir * bs, by + bs * .35); ctx.lineTo(bx - dir * bs * 2.6, by + bs * .35); ctx.stroke();
      ctx.fillStyle = dark ? '#c9a06a' : '#8a5a2b'; ctx.beginPath(); ctx.moveTo(bx - bs, by); ctx.lineTo(bx + bs, by); ctx.lineTo(bx + bs * .6, by + bs * .45); ctx.lineTo(bx - bs * .6, by + bs * .45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dark ? '#e8eeff' : '#ffffff'; ctx.beginPath(); ctx.moveTo(bx, by - bs * 1.5); ctx.lineTo(bx + dir * bs * .85, by - bs * .12); ctx.lineTo(bx, by - bs * .12); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ff5470'; ctx.beginPath(); ctx.moveTo(bx, by - bs * 1.2); ctx.lineTo(bx - dir * bs * .5, by - bs * .12); ctx.lineTo(bx, by - bs * .12); ctx.closePath(); ctx.fill(); }
    ctx.lineCap = 'round';
    segs.forEach((s, i) => {
      const [x0, y0] = at(isles[s.a]), [x1, y1] = at(isles[s.b]);
      if (!s.n) { ctx.strokeStyle = i === cur ? api.c.ink2 : (dark ? 'rgba(255,255,255,.1)' : 'rgba(30,40,110,.13)'); ctx.lineWidth = 2; ctx.setLineDash([2, 8]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); return; }
      const col = done ? '#ffd23f' : `hsl(40,90%,${dark ? 64 : 44}%)`; ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, g.c * .09); const bw = ctx.lineWidth;
      // each bridge is a wooden walkway: a shadow on the water, dark rails, the lit deck, then the gaps between planks
      for (let k = 0; k < s.n; k++) { const o = (s.n === 1 ? 0 : (k ? 1 : -1)) * g.c * .1, ax = x0 + (s.v ? o : 0), ay = y0 + (s.v ? 0 : o), bx = x1 + (s.v ? o : 0), by = y1 + (s.v ? 0 : o);
        ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(0,10,40,.3)'; ctx.lineWidth = bw + 2; ctx.beginPath(); ctx.moveTo(ax + 2, ay + 4); ctx.lineTo(bx + 2, by + 4); ctx.stroke();
        ctx.strokeStyle = done ? '#8a6a00' : '#5a3410'; ctx.lineWidth = bw + 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = done ? 12 : 5; ctx.lineWidth = bw; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(70,35,0,.5)'; ctx.setLineDash([1.5, Math.max(4, g.c * .09)]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax - (s.v ? bw * .3 : 0), ay - (s.v ? 0 : bw * .3)); ctx.lineTo(bx - (s.v ? bw * .3 : 0), by - (s.v ? 0 : bw * .3)); ctx.stroke(); ctx.lineCap = 'round'; }
      ctx.shadowBlur = 0; if (i === cur) { const [mx, my] = mid(s); ctx.strokeStyle = api.c.ink; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(mx, my, g.c * .22, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    });
    isles.forEach((p, i) => {
      const [x, y] = at(p), r = g.c * .34, n = have(i), col = n === p.need ? '#3ddc84' : n > p.need ? '#ff5470' : `hsl(205,85%,${dark ? 62 : 52}%)`, gr = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, col); gr.addColorStop(1, dark ? '#10143a' : '#33408a');
      // surf breaking round a sandy beach, with a swaying palm or a pair of rocks on it
      ctx.strokeStyle = `rgba(255,255,255,${.45 + .25 * Math.sin(t * 2 + i)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * (1.3 + .04 * Math.sin(t * 2 + i)), 0, 7); ctx.stroke();
      { const sd = ctx.createRadialGradient(x, y, r * .8, x, y, r * 1.24); sd.addColorStop(0, dark ? '#d9c489' : '#fff0c4'); sd.addColorStop(1, dark ? '#a8905a' : '#e6c98a'); ctx.fillStyle = sd; ctx.beginPath(); ctx.arc(x, y, r * 1.24, 0, 7); ctx.fill(); }
      if (i % 2) { ctx.fillStyle = dark ? '#5b6480' : '#7d8598'; ctx.beginPath(); ctx.arc(x - r * .98, y + r * .5, r * .16, 0, 7); ctx.arc(x - r * .78, y + r * .78, r * .11, 0, 7); ctx.fill(); }
      else { const sw = Math.sin(t * 1.5 + i) * r * .06, tx = x + r * 1.18 + sw, ty = y - r * 1.2; ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = Math.max(2, r * .11); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + r * .92, y - r * .6); ctx.quadraticCurveTo(x + r * 1.02, y - r * .95, tx, ty); ctx.stroke();
        ctx.strokeStyle = dark ? '#3fbf74' : '#229a55'; ctx.lineWidth = Math.max(2, r * .1); ctx.beginPath(); for (let q = 0; q < 5; q++) { const a = -2.9 + q * .68; ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * r * .3, ty + Math.sin(a) * r * .3 - r * .12, tx + Math.cos(a) * r * .46 + sw, ty + Math.sin(a) * r * .36 + r * .08); } ctx.stroke(); }
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + r * .75, r * .95, r * .4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = gr; ctx.shadowColor = col; ctx.shadowBlur = n === p.need ? 14 : 5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      // a light rim on the marker
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r - 1, 0, 7); ctx.stroke();
      ctx.fillStyle = '#0b0e24'; ctx.font = `700 ${Math.round(r * 1.05)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.need, x, y + 1);
    });
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Map ' + (level + 1), 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 20);
    const open = isles.filter((p, i) => have(i) !== p.need).length; ctx.textAlign = 'right'; ctx.fillStyle = open ? api.c.ink2 : '#3ddc84'; ctx.fillText(open ? open + ' to finish' : 'All set', W - 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = hint ? '#ff5470' : api.c.ink2; ctx.font = '700 15px Rajdhani,sans-serif'; ctx.fillText(hint || 'Tap between two islands: one bridge, two, none', W / 2, H - 14);
  });
} });
