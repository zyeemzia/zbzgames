/* Frost Slide · ZBZGames™ original. An ice maze: the cube slides until something stops it. Plan the slides and reach the glowing gate in as few moves as you can. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
  let N = 7, grid = [], p = { x: 0, y: 0 }, vis = { x: 0, y: 0 }, goal = { x: 0, y: 0 }, par = 0, moves = 0, left = 0, level = 0, hearts = 3, anim = null, lock = false, t = 0, trail = [], queue = null, solved = 0, down = null;
  const rock = (x, y) => x < 0 || y < 0 || x >= N || y >= N || grid[y][x] === 1;
  const slide = (x, y, dx, dy) => { while (!rock(x + dx, y + dy)) { x += dx; y += dy; if (x === goal.x && y === goal.y) break; } return [x, y]; };
  function solve(sx, sy) {
    const dist = new Map([[sx + ',' + sy, 0]]), q = [[sx, sy]];
    while (q.length) { const [x, y] = q.shift(), d = dist.get(x + ',' + y); if (x === goal.x && y === goal.y) return d; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [nx, ny] = slide(x, y, dx, dy), k = nx + ',' + ny; if (!dist.has(k)) { dist.set(k, d + 1); q.push([nx, ny]); } } }
    return -1;
  }
  function build() {
    N = Math.min(10, 7 + Math.floor(level / 2)); const want = Math.min(9, 3 + Math.floor(level / 2));
    for (let tries = 0; tries < 400; tries++) {
      grid = Array.from({ length: N }, () => Array.from({ length: N }, () => Math.random() < .17 ? 1 : 0));
      const free = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!grid[y][x]) free.push([x, y]);
      const a = api.pick(free), b = api.pick(free); if (a === b || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 4) continue;
      goal = { x: b[0], y: b[1] }; const d = solve(a[0], a[1]);
      if (d >= Math.max(3, want - (tries > 200 ? 2 : 0)) && d <= want + 2) { p = { x: a[0], y: a[1] }; par = d; break; }
    }
    vis = { x: p.x, y: p.y }; moves = 0; left = par + 4; anim = null; trail = []; lock = false; queue = null;
  }
  function go(dx, dy) {
    if (lock) return; if (anim) { queue = [dx, dy]; return; }
    const [nx, ny] = slide(p.x, p.y, dx, dy); if (nx === p.x && ny === p.y) { api.note(160, .05, .03); return; }
    const len = Math.abs(nx - p.x) + Math.abs(ny - p.y);
    anim = { fx: p.x, fy: p.y, tx: nx, ty: ny, u: 0, dur: .07 + len * .035 }; p = { x: nx, y: ny }; moves++; left--; api.note(520 + len * 40, .07, .04);
  }
  function land() {
    const W = w(), H = h(), g = geo(W, H), cx = g.ox + (p.x + .5) * g.cs, cy = g.oy + (p.y + .5) * g.cs;
    if (p.x === goal.x && p.y === goal.y) {
      lock = true; solved++; const pts = 20 + Math.max(0, par + 4 - moves) * 4 + (moves <= par ? 10 : 0);
      api.add(pts); api.sfx('win'); api.fx.burst(cx, cy, '#3ddc84', 22); api.fx.text(cx, cy - 30, (moves <= par ? 'Perfect! +' : 'Gate! +') + pts, '#3ddc84', 22);
      api.after(1000, () => { level++; build(); });
    } else if (left <= 0) {
      lock = true; hearts--; api.sfx('bad'); api.fx.shake(8); api.fx.text(cx, cy - 30, 'Out of moves', '#ff5470', 22);
      if (hearts <= 0) api.after(800, () => api.end(`You opened ${solved} gate${solved === 1 ? '' : 's'}. Look for a rock that will stop you beside the gate.`));
      else api.after(900, build);
    } else { api.fx.burst(cx, cy, '#9af1ff', 6, 90); if (queue) { const q = queue; queue = null; go(q[0], q[1]); } }
  }
  const geo = (W, H) => { const top = 58, cs = Math.floor(Math.min((W - 20) / N, (H - top - 14) / N)); return { cs, ox: (W - cs * N) / 2, oy: top + (H - top - 14 - cs * N) / 2 }; };
  api.key((k, e) => { const d = DIRS[k] || DIRS[k.toLowerCase()]; if (d) { e.preventDefault(); go(d[0], d[1]); } else if (k === 'r' || k === 'R') retry(); });
  function retry() { if (lock || anim) return; hearts--; api.sfx('bad'); if (hearts <= 0) { lock = true; api.end(`You opened ${solved} gate${solved === 1 ? '' : 's'}. Look for a rock that will stop you beside the gate.`); } else build(); }
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  api.on(api.stage, 'pointerdown', e => { down = at(e); });
  api.on(window, 'pointerup', e => {
    if (!down) return; const [x, y] = at(e), dx = x - down[0], dy = y - down[1]; const start = down; down = null;
    if (Math.hypot(dx, dy) > 22) { if (Math.abs(dx) > Math.abs(dy)) go(Math.sign(dx), 0); else go(0, Math.sign(dy)); return; }
    // a tap: slide toward the tapped side of the cube
    const g = geo(w(), h()), cx = g.ox + (p.x + .5) * g.cs, cy = g.oy + (p.y + .5) * g.cs, ax = start[0] - cx, ay = start[1] - cy;
    if (Math.hypot(ax, ay) < g.cs * .3) return; if (Math.abs(ax) > Math.abs(ay)) go(Math.sign(ax), 0); else go(0, Math.sign(ay));
  });
  api.on(window, 'pointercancel', () => { down = null; });
  api.probe = () => ({ N, grid, p, goal, par, left, moves, level, hearts, lock, moving: !!anim, solved });
  build();
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark; t += dt;
    if (anim) { anim.u += dt / anim.dur; const u = Math.min(1, anim.u), e2 = 1 - (1 - u) * (1 - u); vis.x = anim.fx + (anim.tx - anim.fx) * e2; vis.y = anim.fy + (anim.ty - anim.fy) * e2; trail.push({ x: vis.x, y: vis.y, a: 1 }); if (u >= 1) { anim = null; vis = { x: p.x, y: p.y }; land(); } }
    trail.forEach(s => { s.a -= dt * 3; }); trail = trail.filter(s => s.a > 0);
    api.bg(ctx, W, H);
    const { cs, ox, oy } = geo(W, H);
    // the ice sheet
    const ice = ctx.createLinearGradient(ox, oy, ox + cs * N, oy + cs * N); ice.addColorStop(0, dark ? '#10244a' : '#dff3ff'); ice.addColorStop(1, dark ? '#0a1838' : '#bfe4fb');
    ctx.fillStyle = ice; ctx.shadowColor = dark ? 'rgba(86,224,255,.35)' : 'rgba(40,90,160,.3)'; ctx.shadowBlur = 24; api.rr(ctx, ox - 6, oy - 6, cs * N + 12, cs * N + 12, 16); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = dark ? 'rgba(160,220,255,.09)' : 'rgba(40,110,170,.12)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < N; i++) { ctx.moveTo(ox + i * cs, oy); ctx.lineTo(ox + i * cs, oy + N * cs); ctx.moveTo(ox, oy + i * cs); ctx.lineTo(ox + N * cs, oy + i * cs); } ctx.stroke();
    ctx.strokeStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < N * 2; i++) { const sx = ox + ((i * 97) % (N * cs)), sy = oy + ((i * 61) % (N * cs)); ctx.moveTo(sx, sy); ctx.lineTo(Math.min(ox + N * cs, sx + cs * .35), Math.max(oy, sy - cs * .2)); } ctx.stroke();
    // rocks
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (grid[y][x]) {
      const rx = ox + x * cs, ry = oy + y * cs, g = ctx.createLinearGradient(rx, ry, rx, ry + cs); g.addColorStop(0, dark ? '#5b6aa8' : '#7f8fc4'); g.addColorStop(1, dark ? '#2a335f' : '#4b5990');
      ctx.fillStyle = 'rgba(0,0,0,.25)'; api.rr(ctx, rx + cs * .1, ry + cs * .16, cs * .84, cs * .82, cs * .22); ctx.fill();
      ctx.fillStyle = g; api.rr(ctx, rx + cs * .07, ry + cs * .06, cs * .86, cs * .84, cs * .24); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; api.rr(ctx, rx + cs * .14, ry + cs * .08, cs * .72, cs * .22, cs * .11); ctx.fill();
    }
    // the gate
    const gx = ox + (goal.x + .5) * cs, gy = oy + (goal.y + .5) * cs, pul = 1 + Math.sin(t * 4) * .08;
    const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, cs * .6 * pul); gg.addColorStop(0, '#fff'); gg.addColorStop(.4, '#7dffb0'); gg.addColorStop(1, 'rgba(61,220,132,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, gy, cs * .6 * pul, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3ddc84'; ctx.lineWidth = Math.max(2, cs * .07); ctx.beginPath(); ctx.arc(gx, gy, cs * .3, t * 2, t * 2 + 4.8); ctx.stroke();
    // slide trail and the cube
    trail.forEach(s => { ctx.fillStyle = `hsla(${api.hue},90%,70%,${s.a * .25})`; api.rr(ctx, ox + (s.x + .2) * cs, oy + (s.y + .2) * cs, cs * .6, cs * .6, cs * .16); ctx.fill(); });
    const px = ox + (vis.x + .5) * cs, py = oy + (vis.y + .5) * cs, r = cs * .36;
    const cg = ctx.createLinearGradient(px - r, py - r, px + r, py + r); cg.addColorStop(0, `hsl(${api.hue},95%,82%)`); cg.addColorStop(1, `hsl(${api.hue},85%,52%)`);
    ctx.shadowColor = `hsl(${api.hue},95%,62%)`; ctx.shadowBlur = 18; ctx.fillStyle = cg; api.rr(ctx, px - r, py - r, r * 2, r * 2, r * .42); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.7)'; api.rr(ctx, px - r * .7, py - r * .75, r * .9, r * .35, r * .17); ctx.fill();
    ctx.fillStyle = '#0d1130'; ctx.beginPath(); ctx.arc(px - r * .32, py + r * .05, r * .13, 0, 7); ctx.arc(px + r * .32, py + r * .05, r * .13, 0, 7); ctx.fill();
    // moves, hearts, level
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText(`Gate ${level + 1}`, 14, 20);
    ctx.fillStyle = left <= 2 ? '#ff5470' : api.c.ink2; ctx.fillText(`Moves left ${Math.max(0, left)}   ·   best path ${par}`, 14, 42);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('♥'.repeat(Math.max(0, hearts)), W - 14, 20);
  });
} });
