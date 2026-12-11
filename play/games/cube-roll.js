/* Cube Roll · ZBZGames™ original. Roll a cube across floating tiles so that its one gold face lands flat on the gold tile. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const N = 6, DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], KEYS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
  // faces: 0 up, 1 down, 2 east (+x), 3 west, 4 south (+y), 5 north. TURN[d][f] is where face f goes after a roll in direction d
  const TURN = [[2, 3, 1, 0, 4, 5], [4, 5, 2, 3, 1, 0], [3, 2, 0, 1, 4, 5], [5, 4, 2, 3, 0, 1]], WHERE = ['on top', 'underneath', 'front right', 'back left', 'front left', 'back right'];
  let tile = [], pos = { x: 0, y: 0 }, face = 0, goal = { x: 0, y: 0 }, first = { x: 0, y: 0 }, level = 0, par = 0, moves = 0, left = 120, over = false, lock = 0, anim = null, t = 0, won = 0, memoKey = '', memo = [];
  function search(sx, sy, so) {
    const dist = new Int16Array(N * N * 6).fill(-1), prev = new Int16Array(N * N * 6).fill(-1), via = new Int8Array(N * N * 6), q = [(sy * N + sx) * 6 + so]; dist[q[0]] = 0;
    for (let hd = 0; hd < q.length; hd++) { const s = q[hd], o = s % 6, c = (s - o) / 6, x = c % N, y = (c - x) / N; for (let d = 0; d < 4; d++) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (nx < 0 || ny < 0 || nx >= N || ny >= N || !tile[ny * N + nx]) continue; const n = (ny * N + nx) * 6 + TURN[d][o]; if (dist[n] < 0) { dist[n] = dist[s] + 1; prev[n] = s; via[n] = d; q.push(n); } } }
    return { dist, prev, via };
  }
  function build() {
    const want = Math.min(14, 5 + level * 2);
    for (let tries = 0; ; tries++) {
      tile = Array.from({ length: N * N }, () => (Math.random() < (tries > 60 ? 1 : .8) ? 1 : 0));
      const s = Math.floor(Math.random() * N * N); if (!tile[s]) continue;
      const r = search(s % N, Math.floor(s / N), 0); let best = -1, bd = -1;
      for (let c = 0; c < N * N; c++) { const d = r.dist[c * 6 + 1]; if (c !== s && d >= 0 && (best < 0 || Math.abs(d - want) < Math.abs(bd - want) || (Math.abs(d - want) === Math.abs(bd - want) && Math.random() < .3))) { best = c; bd = d; } }
      if (best < 0 || bd < 4 || (bd !== want && tries < 25)) continue;
      pos = { x: s % N, y: Math.floor(s / N) }; face = 0; goal = { x: best % N, y: Math.floor(best / N) }; par = bd; break;
    }
    first = { ...pos }; moves = 0; lock = .35; anim = null; won = 0; memoKey = '';
  }
  build();
  function plan() {
    if (lock > 0 || over) return []; const k = pos.x + ',' + pos.y + ',' + face + ',' + level; if (k === memoKey) return memo;
    const r = search(pos.x, pos.y, face), out = []; let s = (goal.y * N + goal.x) * 6 + 1; if (r.dist[s] < 0) return []; while (r.prev[s] >= 0) { out.unshift(r.via[s]); s = r.prev[s]; } memoKey = k; memo = out; return out;
  }
  function roll(d) {
    if (over || lock > 0 || anim) return false; const nx = pos.x + DIRS[d][0], ny = pos.y + DIRS[d][1];
    if (nx < 0 || ny < 0 || nx >= N || ny >= N || !tile[ny * N + nx]) { api.note(160, .05, .03); return false; }
    anim = { fx: pos.x, fy: pos.y, a: 0 }; pos = { x: nx, y: ny }; face = TURN[d][face]; moves++; api.note(360 + face * 40, .05, .03);
    if (nx === goal.x && ny === goal.y && face === 1) { level++; const pts = 20 + Math.max(0, 15 - (moves - par)); api.add(pts); api.sfx('win'); const [gx, gy] = iso(nx, ny); api.fx.burst(gx, gy, '#ffd23f', 26, 240); api.fx.text(w() / 2, gy - 50, moves <= par ? 'Perfect! +' + pts : 'Stamped! +' + pts, '#ffd23f', 24); left = Math.min(180, left + 30); lock = 1.2; won = t; api.after(1100, build); }
    return true;
  }
  const geo = () => { const W = w(), H = h(), top = 44, tw = Math.min((W - 20) / N, (H - top - 110) / (N * .5 + .6)), th = tw / 2; return { tw, th, ox: W / 2, oy: top + 40 + (H - top - 90 - N * th) / 2 }; };
  function iso(x, y) { const g = geo(); return [g.ox + (x - y) * g.tw / 2, g.oy + (x + y) * g.th / 2 + g.th / 2]; }
  // tap the side of the cube you want it to roll toward
  api.tap((x, y) => { const [cx, cy] = iso(pos.x, pos.y), dx = x - cx, dy = y - (cy - geo().tw * .25); roll(dy > 0 ? (dx > 0 ? 0 : 1) : (dx > 0 ? 3 : 2)); });
  api.key((k, e) => { const d = KEYS.indexOf(k); if (d >= 0) { e.preventDefault(); roll(d); } else if ((k === 'r' || k === 'R') && !over && lock <= 0 && !anim) { pos = { ...first }; face = 0; moves = 0; api.sfx('tap'); } });
  api.probe = () => ({ pos: { ...pos }, face, goal: { ...goal }, level, par, moves, busy: lock > 0 || !!anim, over, left, keys: KEYS, get plan() { return plan(); }, tapFor(d) { const [cx, cy] = iso(pos.x, pos.y), g = geo(); return [cx + [1, -1, -1, 1][d] * g.tw * .6, cy - g.tw * .25 + [1, 1, -1, -1][d] * g.th * .9]; } });
  function diamond(cx, cy, a, b) { ctx.beginPath(); ctx.moveTo(cx, cy - b); ctx.lineTo(cx + a, cy); ctx.lineTo(cx, cy + b); ctx.lineTo(cx - a, cy); ctx.closePath(); }
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, { tw, th } = geo(); t += dt;
    if (anim) { anim.a += dt * 8; if (anim.a >= 1) anim = null; }
    if (!over) { lock = Math.max(0, lock - dt); if (lock <= 0) left -= dt; if (left <= 0) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You stamped ${level} tile${level === 1 ? '' : 's'}. Watch where the gold face goes with each roll: it only turns when you roll across it.`)); } }
    api.bg(ctx, W, H);
    // the sky the tiles float in: a night of stars and a moon, or a day of sun and drifting clouds
    const sk = ctx.createLinearGradient(0, 0, 0, H);
    if (dark) { sk.addColorStop(0, '#05071c'); sk.addColorStop(.6, `hsl(${(hue + 240) % 360},55%,15%)`); sk.addColorStop(1, `hsl(${(hue + 285) % 360},48%,21%)`); } else { sk.addColorStop(0, '#8cc6ff'); sk.addColorStop(.6, '#d6edff'); sk.addColorStop(1, '#fff2d2'); }
    ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
    if (dark) { ctx.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { ctx.globalAlpha = .18 + .5 * Math.abs(Math.sin(t * .7 + i * 1.9)); ctx.fillRect((i * 97.3) % W, 30 + (i * 53.9) % H, 1.6, 1.6); } ctx.globalAlpha = 1; }
    const mx = W * .84, my = H * .17, mr = Math.min(W, H) * .055, mh = ctx.createRadialGradient(mx, my, mr * .4, mx, my, mr * 4); mh.addColorStop(0, dark ? 'rgba(200,215,255,.4)' : 'rgba(255,246,190,.85)'); mh.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = mh; ctx.beginPath(); ctx.arc(mx, my, mr * 4, 0, 7); ctx.fill();
    const md = ctx.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); md.addColorStop(0, dark ? '#ffffff' : '#fffbe0'); md.addColorStop(1, dark ? '#bcc8ee' : '#ffd65a');
    ctx.fillStyle = md; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
    if (dark) { ctx.fillStyle = 'rgba(120,135,190,.45)'; [[-.3, -.2, .2], [.25, .2, .25], [-.1, .45, .14]].forEach(q => { ctx.beginPath(); ctx.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, 7); ctx.fill(); }); }
    for (let i = 0; i < 4; i++) {
      const cs = .7 + (i * 37 % 10) / 16, ccx = ((i * .31 * W + t * 7 * cs) % (W + 220)) - 110, ccy = H * (.2 + i * .19);
      ctx.fillStyle = dark ? 'rgba(170,185,255,.09)' : 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(ccx, ccy, 20 * cs, 0, 7); ctx.arc(ccx + 24 * cs, ccy - 10 * cs, 26 * cs, 0, 7); ctx.arc(ccx + 52 * cs, ccy, 20 * cs, 0, 7); ctx.arc(ccx + 26 * cs, ccy + 8 * cs, 22 * cs, 0, 7); ctx.fill();
    }
    // a soft light under the island of tiles
    const G = geo(), gcy = G.oy + N * th / 2 + th, ug = ctx.createRadialGradient(G.ox, gcy, 0, G.ox, gcy, tw * N * .62); ug.addColorStop(0, dark ? `hsla(${(hue + 30) % 360},90%,65%,.22)` : 'rgba(255,255,255,.55)'); ug.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ug; ctx.beginPath(); ctx.arc(G.ox, gcy, tw * N * .62, 0, 7); ctx.fill();
    // floating tiles, back to front
    for (let s = 0; s <= (N - 1) * 2; s++) for (let x = 0; x < N; x++) {
      const y = s - x; if (y < 0 || y >= N || !tile[y * N + x]) continue; const [cx, cy] = iso(x, y), a = tw / 2 - 2, b = th / 2 - 1, dp = tw * .16, isGoal = x === goal.x && y === goal.y, bob = Math.sin(t * 1.4 + x * .7 + y * .9) * 1.5, Y = cy + bob;
      // the rough rock hanging under each tile
      ctx.fillStyle = dark ? `hsl(${(hue + 30) % 360},35%,8%)` : `hsl(${(hue + 30) % 360},28%,42%)`; ctx.beginPath(); ctx.moveTo(cx - a * .82, Y + dp); ctx.lineTo(cx, Y + b + dp); ctx.lineTo(cx + a * .82, Y + dp); ctx.lineTo(cx + a * .2, Y + dp + tw * .28); ctx.lineTo(cx - a * .05, Y + dp + tw * .2); ctx.lineTo(cx - a * .3, Y + dp + tw * .26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dark ? `hsl(${(hue + 30) % 360},45%,16%)` : `hsl(${(hue + 30) % 360},40%,62%)`; ctx.beginPath(); ctx.moveTo(cx - a, Y); ctx.lineTo(cx, Y + b); ctx.lineTo(cx, Y + b + dp); ctx.lineTo(cx - a, Y + dp); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dark ? `hsl(${(hue + 30) % 360},45%,11%)` : `hsl(${(hue + 30) % 360},40%,52%)`; ctx.beginPath(); ctx.moveTo(cx + a, Y); ctx.lineTo(cx, Y + b); ctx.lineTo(cx, Y + b + dp); ctx.lineTo(cx + a, Y + dp); ctx.closePath(); ctx.fill();
      ctx.fillStyle = isGoal ? (dark ? '#5a4708' : '#ffe9a0') : (x + y) % 2 ? (dark ? `hsl(${(hue + 30) % 360},50%,27%)` : `hsl(${(hue + 30) % 360},60%,88%)`) : (dark ? `hsl(${(hue + 30) % 360},50%,23%)` : `hsl(${(hue + 30) % 360},60%,82%)`); diamond(cx, Y, a, b); ctx.fill();
      // a lit back edge, a shaded front edge and an inlaid panel give the slab its thickness
      ctx.lineWidth = 1.2; ctx.strokeStyle = dark ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(cx - a, Y); ctx.lineTo(cx, Y - b); ctx.lineTo(cx + a, Y); ctx.stroke();
      ctx.strokeStyle = dark ? 'rgba(0,0,0,.4)' : 'rgba(40,50,110,.22)'; ctx.beginPath(); ctx.moveTo(cx - a, Y); ctx.lineTo(cx, Y + b); ctx.lineTo(cx + a, Y); ctx.stroke();
      ctx.strokeStyle = isGoal ? 'rgba(255,210,63,.5)' : dark ? 'rgba(255,255,255,.07)' : 'rgba(40,50,110,.1)'; diamond(cx, Y, a * .84, b * .84); ctx.stroke();
      if (isGoal) { ctx.fillStyle = `rgba(255,210,63,${.22 + Math.sin(t * 4) * .1})`; diamond(cx, Y, a * .7, b * .7); ctx.fill(); }
      if (isGoal) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 10 + Math.sin(t * 4) * 5; diamond(cx, Y, a * .7, b * .7); ctx.stroke(); ctx.shadowBlur = 0; }
    }
    // the cube
    const k = anim ? Math.min(1, anim.a) : 1, px = anim ? anim.fx + (pos.x - anim.fx) * k : pos.x, py = anim ? anim.fy + (pos.y - anim.fy) * k : pos.y; let [cx, cy] = iso(px, py); cy -= Math.sin(k * Math.PI) * tw * .2 * (anim ? 1 : 0);
    const a = tw * .36, b = th * .36, hg = tw * .46, base = (hue + 150) % 360, col = (f, l) => (face === f ? `hsl(45,100%,${l + 12}%)` : `hsl(${base},75%,${l}%)`);
    // each face is shaded from a lit edge to a darker one
    const shade = (f, l, x0, y0, x1, y1) => { const q = ctx.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, col(f, l + 9)); q.addColorStop(1, col(f, l - 9)); return q; };
    const panel = (pts, s) => { const mx2 = (pts[0] + pts[2] + pts[4] + pts[6]) / 4, my2 = (pts[1] + pts[3] + pts[5] + pts[7]) / 4; ctx.beginPath(); for (let i = 0; i < 8; i += 2) ctx.lineTo(mx2 + (pts[i] - mx2) * s, my2 + (pts[i + 1] - my2) * s); ctx.closePath(); };
    ctx.fillStyle = 'rgba(0,0,0,.16)'; diamond(cx, cy + 4, a * 1.3, b * 1.3); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.28)'; diamond(cx, cy + 3, a * 1.1, b * 1.1); ctx.fill();
    if (face === 1) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(cx - a, cy); ctx.lineTo(cx, cy + b); ctx.lineTo(cx + a, cy); ctx.stroke(); ctx.shadowBlur = 0; }
    ctx.fillStyle = shade(4, 46, cx - a, cy - hg, cx, cy + b); ctx.beginPath(); ctx.moveTo(cx - a, cy - hg); ctx.lineTo(cx, cy + b - hg); ctx.lineTo(cx, cy + b); ctx.lineTo(cx - a, cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(2, 36, cx, cy - hg, cx + a, cy + b); ctx.beginPath(); ctx.moveTo(cx + a, cy - hg); ctx.lineTo(cx, cy + b - hg); ctx.lineTo(cx, cy + b); ctx.lineTo(cx + a, cy); ctx.closePath(); ctx.fill();
    // inset panels on the two side faces
    ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(0,0,0,.2)'; panel([cx - a, cy - hg, cx, cy + b - hg, cx, cy + b, cx - a, cy], .7); ctx.stroke(); panel([cx + a, cy - hg, cx, cy + b - hg, cx, cy + b, cx + a, cy], .7); ctx.stroke();
    ctx.fillStyle = shade(0, 60, cx, cy - hg - b, cx, cy - hg + b); if (face === 0) { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 14; } diamond(cx, cy - hg, a, b); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.3)'; diamond(cx, cy - hg, a * .5, b * .5); ctx.fill();
    // bright edges where the faces meet
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(cx - a, cy - hg); ctx.lineTo(cx, cy + b - hg); ctx.lineTo(cx + a, cy - hg); ctx.moveTo(cx, cy + b - hg); ctx.lineTo(cx, cy + b); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(cx - a, cy - hg); ctx.lineTo(cx, cy - hg - b); ctx.lineTo(cx + a, cy - hg); ctx.stroke(); ctx.lineJoin = 'miter';
    if (face === 3 || face === 5) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(cx, cy - hg - b); ctx.lineTo(cx + (face === 3 ? -a : a), cy - hg); ctx.stroke(); ctx.shadowBlur = 0; }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Tile ' + (level + 1), 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 20); ctx.textAlign = 'right'; ctx.fillStyle = api.c.ink2; ctx.fillText(`Rolls ${moves} · best ${par}`, W - 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = face === 1 ? '#ffd23f' : api.c.ink2; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.fillText(won ? 'Stamped!' : 'Gold face: ' + WHERE[face], W / 2, H - 18);
  });
} });
