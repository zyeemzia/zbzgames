/* Sneak Maze · ZBZGames™ original. Slip past the patrol lights, lift the three gems and get out without being seen. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const C = 7, R = 9, BEAT = .5, DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], KEYS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
  let wall = [], pos = 0, start = 0, exit = 0, gems = [], guards = [], level = 0, lives = 3, left = 100, over = false, lock = 0, beatT = 0, t = 0, moved = 0, from = 0, slide = 1, flash = 0, cool = 0;
  const step = (c, d) => { const x = c % C + DX[d], y = Math.floor(c / C) + DY[d]; return x < 0 || y < 0 || x >= C || y >= R || wall[y * C + x] ? -1 : y * C + x; };
  function flood(a) { const seen = new Int16Array(C * R).fill(-1), q = [a]; seen[a] = 0; for (let i = 0; i < q.length; i++) for (let d = 0; d < 4; d++) { const n = step(q[i], d); if (n >= 0 && seen[n] < 0) { seen[n] = seen[q[i]] + 1; q.push(n); } } return seen; }
  // the squares a guard lights: its own and the two ahead, stopped by walls
  function sees(g, i, dir) { const out = [g.cells[i]]; let c = g.cells[i]; const d = g.axis ? (dir > 0 ? 1 : 3) : (dir > 0 ? 0 : 2); for (let k = 0; k < 2; k++) { c = step(c, d); if (c < 0) break; out.push(c); } return out; }
  function advance(g, i, dir) { if (i + dir < 0 || i + dir >= g.cells.length) dir = -dir; return [i + dir, dir]; }
  function danger(k) { const out = new Set(); for (const g of guards) { let i = g.i, dir = g.dir; for (let n = 0; n < k; n++) [i, dir] = advance(g, i, dir); sees(g, i, dir).forEach(c => out.add(c)); } return out; }
  function build() {
    for (let round = 0; ; round++) {
      wall = Array.from({ length: C * R }, () => (Math.random() < .2 ? 1 : 0)); start = (R - 1) * C; exit = C - 1; wall[start] = wall[exit] = wall[start + 1] = wall[start - C] = 0;
      const seen = flood(start), free = []; for (let c = 0; c < C * R; c++) if (!wall[c]) { if (seen[c] < 0) wall[c] = 1; else free.push(c); }
      if (seen[exit] < 0 || free.length < 36) continue;
      guards = []; const want = 2 + Math.min(2, level);
      for (let tries = 0; guards.length < want && tries < 200; tries++) {
        const c0 = api.pick(free), axis = Math.random() < .5 ? 1 : 0, cells = [c0]; let c = c0;
        for (let k = 0; k < 5; k++) { c = step(c, axis ? 1 : 0); if (c < 0) break; cells.push(c); } c = c0; for (let k = 0; k < 5 && cells.length < 6; k++) { c = step(c, axis ? 3 : 2); if (c < 0) break; cells.unshift(c); }
        if (cells.length < 3 || cells.some(q => seen[q] < 4 || q === exit || guards.some(g => g.cells.includes(q)))) continue;
        guards.push({ cells, axis, i: Math.floor(Math.random() * cells.length), dir: Math.random() < .5 ? 1 : -1 });
      }
      if (guards.length < want) continue;
      gems = []; for (let tries = 0; gems.length < 3 && tries < 300; tries++) { const c = api.pick(free); if (seen[c] >= 4 && c !== exit && !gems.some(q => q.c === c || Math.abs(q.c % C - c % C) + Math.abs(Math.floor(q.c / C) - Math.floor(c / C)) < 3)) gems.push({ c, got: false }); }
      if (gems.length === 3) break;
    }
    pos = from = start; slide = 1; lock = .4; beatT = 0;
  }
  build();
  function caught() { lives--; flash = 1; api.sfx('bad'); api.fx.shake(9); const [x, y] = centre(pos); api.fx.text(x, y - 30, 'Spotted!', '#ff5470', 22); pos = from = start; slide = 1; lock = .8; if (lives <= 0) { over = true; api.after(600, () => api.end(`You cleared ${level} floor${level === 1 ? '' : 's'}. Wait beside a patrol's path and cross just after it turns away.`)); } }
  const look = () => { if (!over && lock <= 0 && danger(0).has(pos)) caught(); };
  function go(d) {
    if (over || lock > 0 || cool > 0) return false; const n = step(pos, d); if (n < 0) { api.note(160, .04, .03); return false; }
    from = pos; pos = n; slide = 0; cool = .09; moved++; api.note(440, .03, .02);
    const gm = gems.find(q => q.c === pos && !q.got); if (gm) { gm.got = true; api.add(5); api.sfx('star'); const [x, y] = centre(pos); api.fx.burst(x, y, '#ffd23f', 12, 160); }
    look(); if (over || pos !== n) return true;
    if (pos === exit && gems.every(q => q.got)) { level++; const pts = 15 + lives * 3; api.add(pts); api.sfx('win'); api.fx.text(w() / 2, h() / 2, 'Out clean! +' + pts, '#ffd23f', 24); left = Math.min(160, left + 30); lock = 1.3; api.after(1200, build); }
    return true;
  }
  const geo = () => { const W = w(), H = h(), top = 44, s = Math.min((W - 20) / C, (H - top - 16) / R); return { s, ox: (W - s * C) / 2, oy: top + (H - top - 10 - s * R) / 2 }; };
  function centre(c) { const g = geo(); return [g.ox + (c % C + .5) * g.s, g.oy + (Math.floor(c / C) + .5) * g.s]; }
  api.tap((x, y) => { const [px, py] = centre(pos), dx = x - px, dy = y - py; if (Math.hypot(dx, dy) < 6) return; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3)); });
  api.key((k, e) => { const d = KEYS.indexOf(k) >= 0 ? KEYS.indexOf(k) : ['d', 's', 'a', 'w'].indexOf(k.toLowerCase()); if (d >= 0) { e.preventDefault(); go(d); } });
  api.probe = () => ({ C, R, pos, start, exit, level, lives, moved, busy: lock > 0 || cool > 0, over, left, wall: wall.slice(), gems: gems.map(q => ({ ...q })), keyNames: KEYS, beatLeft: BEAT - beatT, at: centre(pos), cell: geo().s, danger: k => [...danger(k)] });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, g = geo(), s = g.s; t += dt; flash = Math.max(0, flash - dt * 3); slide = Math.min(1, slide + dt * 11); cool = Math.max(0, cool - dt);
    if (!over) {
      lock = Math.max(0, lock - dt);
      if (lock <= 0) { left -= dt; beatT += dt; while (beatT >= BEAT) { beatT -= BEAT; for (const gd of guards) [gd.i, gd.dir] = advance(gd, gd.i, gd.dir); look(); } }
      if (left <= 0 && !over) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You cleared ${level} floor${level === 1 ? '' : 's'}. Wait beside a patrol's path and cross just after it turns away.`)); }
    }
    api.bg(ctx, W, H);
    ctx.fillStyle = dark ? 'rgba(8,10,30,.75)' : 'rgba(255,255,255,.65)'; api.rr(ctx, g.ox - 6, g.oy - 6, s * C + 12, s * R + 12, 14); ctx.fill();
    const lit = danger(0), soon = danger(1);
    for (let c = 0; c < C * R; c++) {
      const x = g.ox + (c % C) * s, y = g.oy + Math.floor(c / C) * s;
      if (wall[c]) { const gr = ctx.createLinearGradient(x, y, x, y + s); gr.addColorStop(0, dark ? `hsl(${(hue + 220) % 360},45%,34%)` : `hsl(${(hue + 220) % 360},40%,62%)`); gr.addColorStop(1, dark ? `hsl(${(hue + 220) % 360},45%,20%)` : `hsl(${(hue + 220) % 360},40%,48%)`); ctx.fillStyle = gr; api.rr(ctx, x + 2, y + 2, s - 4, s - 4, s * .2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.12)'; api.rr(ctx, x + 5, y + 4, s - 10, s * .2, s * .1); ctx.fill(); continue; }
      ctx.fillStyle = lit.has(c) ? `rgba(255,84,112,${.42 + Math.sin(t * 8) * .08})` : soon.has(c) ? 'rgba(255,210,63,.16)' : (dark ? 'rgba(255,255,255,.04)' : 'rgba(40,50,120,.06)'); api.rr(ctx, x + 2, y + 2, s - 4, s - 4, s * .18); ctx.fill();
    }
    // the way out: shut until every gem is lifted
    { const [x, y] = centre(exit), openNow = gems.every(q => q.got), col = openNow ? '#3ddc84' : (dark ? '#59608f' : '#8b93c4'); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = openNow ? 12 : 0; api.rr(ctx, x - s * .3, y - s * .34, s * .6, s * .68, s * .12); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.font = `700 ${Math.round(s * .26)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(openNow ? 'OUT' : '🔒', x, y + 1); }
    gems.forEach((q, k) => { if (q.got) return; const [x, y] = centre(q.c), r = s * .2, b = Math.sin(t * 3 + k * 2) * s * .04; ctx.fillStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(x, y - r + b); ctx.lineTo(x + r * .8, y + b); ctx.lineTo(x, y + r + b); ctx.lineTo(x - r * .8, y + b); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(x, y - r + b); ctx.lineTo(x + r * .3, y + b); ctx.lineTo(x - r * .3, y + b); ctx.closePath(); ctx.fill(); });
    // patrols, gliding between beats
    for (const gd of guards) {
      const [ni] = advance(gd, gd.i, gd.dir), f = lock > 0 ? 0 : Math.max(0, beatT / BEAT - .6) / .4, [x0, y0] = centre(gd.cells[gd.i]), [x1, y1] = centre(gd.cells[ni]), x = x0 + (x1 - x0) * f * .5, y = y0 + (y1 - y0) * f * .5, r = s * .27, ang = gd.axis ? (gd.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (gd.dir > 0 ? 0 : Math.PI);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const cone = ctx.createLinearGradient(0, 0, s * 2.3, 0); cone.addColorStop(0, 'rgba(255,120,120,.4)'); cone.addColorStop(1, 'rgba(255,120,120,0)'); ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 2.3, -s * .42); ctx.lineTo(s * 2.3, s * .42); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dark ? '#2a3170' : '#5d68a8'; ctx.shadowColor = '#ff5470'; ctx.shadowBlur = 10; api.rr(ctx, -r, -r, r * 2, r * 2, r * .5); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#ff5470'; ctx.beginPath(); ctx.arc(r * .35, 0, r * .36, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * .45, -r * .08, r * .13, 0, 7); ctx.fill(); ctx.restore();
    }
    // you
    const [fx, fy] = centre(from), [tx, ty] = centre(pos), px = fx + (tx - fx) * slide, py = fy + (ty - fy) * slide, r = s * .25, gr = ctx.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, `hsl(${hue},95%,66%)`); gr.addColorStop(1, `hsl(${hue},85%,38%)`);
    ctx.globalAlpha = lock > 0 && !over ? .5 + Math.sin(t * 20) * .3 : 1; ctx.fillStyle = gr; ctx.shadowColor = `hsl(${hue},95%,62%)`; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    if (flash > 0) { ctx.fillStyle = `rgba(255,84,112,${flash * .28})`; ctx.fillRect(0, 0, W, H); }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Floor ' + (level + 1) + '  ' + '♥'.repeat(Math.max(0, lives)), 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 20); ctx.textAlign = 'right'; ctx.fillStyle = '#ffd23f'; ctx.fillText('◆ ' + gems.filter(q => q.got).length + ' / 3', W - 14, 20);
  });
} });
