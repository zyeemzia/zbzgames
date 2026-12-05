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
    // water shimmer
    for (let i = 0; i < 26; i++) { ctx.fillStyle = dark ? 'rgba(120,180,255,.07)' : 'rgba(40,90,200,.08)'; const x = (i * 157) % W, y = 44 + (i * 89) % Math.max(1, H - 60); ctx.fillRect(x + Math.sin(t + i) * 6, y, 18, 2); }
    ctx.lineCap = 'round';
    segs.forEach((s, i) => {
      const [x0, y0] = at(isles[s.a]), [x1, y1] = at(isles[s.b]);
      if (!s.n) { ctx.strokeStyle = i === cur ? api.c.ink2 : (dark ? 'rgba(255,255,255,.1)' : 'rgba(30,40,110,.13)'); ctx.lineWidth = 2; ctx.setLineDash([2, 8]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); return; }
      const col = done ? '#ffd23f' : `hsl(40,90%,${dark ? 64 : 44}%)`; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.lineWidth = Math.max(3, g.c * .09);
      for (let k = 0; k < s.n; k++) { const o = (s.n === 1 ? 0 : (k ? 1 : -1)) * g.c * .1; ctx.beginPath(); ctx.moveTo(x0 + (s.v ? o : 0), y0 + (s.v ? 0 : o)); ctx.lineTo(x1 + (s.v ? o : 0), y1 + (s.v ? 0 : o)); ctx.stroke(); }
      ctx.shadowBlur = 0; if (i === cur) { const [mx, my] = mid(s); ctx.strokeStyle = api.c.ink; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(mx, my, g.c * .22, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    });
    isles.forEach((p, i) => {
      const [x, y] = at(p), r = g.c * .34, n = have(i), col = n === p.need ? '#3ddc84' : n > p.need ? '#ff5470' : `hsl(205,85%,${dark ? 62 : 52}%)`, gr = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, col); gr.addColorStop(1, dark ? '#10143a' : '#33408a'); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + r * .75, r * .95, r * .4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = gr; ctx.shadowColor = col; ctx.shadowBlur = n === p.need ? 14 : 5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#0b0e24'; ctx.font = `700 ${Math.round(r * 1.05)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.need, x, y + 1);
    });
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Map ' + (level + 1), 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 20);
    const open = isles.filter((p, i) => have(i) !== p.need).length; ctx.textAlign = 'right'; ctx.fillStyle = open ? api.c.ink2 : '#3ddc84'; ctx.fillText(open ? open + ' to finish' : 'All set', W - 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = hint ? '#ff5470' : api.c.ink2; ctx.font = '700 15px Rajdhani,sans-serif'; ctx.fillText(hint || 'Tap between two islands: one bridge, two, none', W / 2, H - 14);
  });
} });
