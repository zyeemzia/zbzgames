/* Paint Roll · ZBZGames™ original. A paint ball slides until it meets a wall and colours every square it crosses. Paint the whole maze. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const DIRS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1], d: [1, 0], a: [-1, 0], s: [0, 1], w: [0, -1] };
  let C = 7, R = 9, grid = [], paint = [], p = { x: 0, y: 0 }, fx = 0, fy = 0, move = null, queue = null, level = 0, left = 90, over = false, lock = 0, moves = 0, todo = 0, t = 0, flash = 0;
  const floor = (x, y) => x >= 0 && y >= 0 && x < C && y < R && grid[y][x] === 0;
  const slide = (x, y, dx, dy) => { while (floor(x + dx, y + dy)) { x += dx; y += dy; } return [x, y]; };
  function fair(sx, sy) {
    // every stop the ball can reach, and whether it can always get back to the start: then no move can spoil the board
    const key = (x, y) => y * C + x, seen = new Set([key(sx, sy)]), q = [[sx, sy]], covered = new Set([key(sx, sy)]), back = new Map();
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [nx, ny] = slide(x, y, dx, dy); if (nx === x && ny === y) continue; for (let cx = x, cy = y; ; cx += dx, cy += dy) { covered.add(key(cx, cy)); if (cx === nx && cy === ny) break; } if (!back.has(key(nx, ny))) back.set(key(nx, ny), []); back.get(key(nx, ny)).push(key(x, y)); if (!seen.has(key(nx, ny))) { seen.add(key(nx, ny)); q.push([nx, ny]); } } }
    let cells = 0; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (grid[y][x] === 0) { cells++; if (!covered.has(key(x, y))) return 0; }
    const home = new Set([key(sx, sy)]), q2 = [key(sx, sy)]; while (q2.length) { const k = q2.shift(); for (const j of back.get(k) || []) if (!home.has(j)) { home.add(j); q2.push(j); } }
    for (const k of seen) if (!home.has(k)) return 0;
    return cells;
  }
  function build() {
    const wide = w() > h() * 1.15; C = wide ? 10 : 7; R = wide ? 7 : 9; const want = Math.min(C * R * .62, 18 + level * 4);
    for (let tries = 0; ; tries++) {
      grid = Array.from({ length: R }, () => Array(C).fill(1)); let x = Math.floor(Math.random() * C), y = Math.floor(Math.random() * R); const sx = x, sy = y; grid[y][x] = 0;
      for (let k = 0; k < 10 + level * 2 + Math.floor(Math.random() * 6); k++) { const [dx, dy] = api.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), len = 1 + Math.floor(Math.random() * 5); for (let i = 0; i < len; i++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= R) break; x = nx; y = ny; grid[y][x] = 0; } }
      const n = fair(sx, sy); if (n >= want || (tries > 300 && n >= 10) || (tries > 3000 && n >= 3)) { p = { x: sx, y: sy }; todo = n - 1; break; }
    }
    paint = grid.map(r => r.map(() => 0)); paint[p.y][p.x] = 1; fx = p.x; fy = p.y; move = null; queue = null; moves = 0; lock = .35;
  }
  build();
  function go(dx, dy) { if (over || lock > 0) return; if (move) { queue = [dx, dy]; return; } const [nx, ny] = slide(p.x, p.y, dx, dy); if (nx === p.x && ny === p.y) { api.note(160, .04, .03); return; } move = { dx, dy, tx: nx, ty: ny }; moves++; api.note(330, .05, .03); }
  api.key((k, e) => { const d = DIRS[k]; if (d) { e.preventDefault(); go(d[0], d[1]); } });
  let down = null;
  api.on(api.stage, 'pointerdown', e => { down = [e.clientX, e.clientY]; });
  api.on(window, 'pointerup', e => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = null; if (Math.hypot(dx, dy) < 16) return; if (Math.abs(dx) > Math.abs(dy)) go(Math.sign(dx), 0); else go(0, Math.sign(dy)); });
  api.on(window, 'pointercancel', () => { down = null; });
  api.probe = () => ({ C, R, grid, paint, p: { x: p.x, y: p.y }, moving: !!move || lock > 0, level, left, todo, over });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, top = 36, S = Math.min((W - 20) / C, (H - top - 14) / R), ox = (W - S * C) / 2, oy = top + (H - top - S * R) / 2; t += dt; flash = Math.max(0, flash - dt * 2);
    if (!over) {
      lock = Math.max(0, lock - dt); if (lock <= 0) left -= dt;
      if (move) {
        const sp = 24 * dt; let rem = sp;
        while (rem > 0 && move) { const ddx = move.tx - fx, ddy = move.ty - fy, d = Math.abs(ddx) + Math.abs(ddy), stp = Math.min(rem, d); fx += Math.sign(ddx) * stp; fy += Math.sign(ddy) * stp; rem -= stp; const cx = Math.round(fx), cy = Math.round(fy); if (!paint[cy][cx]) { paint[cy][cx] = t; todo--; api.note(500 + (todo % 9) * 35, .03, .02); } if (d - stp < 1e-6) { p.x = move.tx; p.y = move.ty; fx = p.x; fy = p.y; move = null; api.fx.shake(2); } }
        if (!move) {
          if (todo <= 0) { level++; const pts = 20 + Math.max(0, Math.floor(left / 5)); api.add(pts); api.sfx('win'); api.fx.text(W / 2, oy + S * R / 2, 'Painted! +' + pts, '#ffd23f', 24); left = Math.min(120, left + 25); flash = 1; lock = 1; queue = null; api.after(850, build); }
          else if (queue) { const q = queue; queue = null; go(q[0], q[1]); }
        }
      }
      if (left <= 0 && !over) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You painted ${level} maze${level === 1 ? '' : 's'}. Follow the long walls first and leave the short corners for last.`)); }
    }
    api.bg(ctx, W, H);
    // the tray: a framed box with a shadow beneath and a lit top edge
    const bw = S * C, bh = S * R;
    ctx.fillStyle = 'rgba(0,0,0,.32)'; api.rr(ctx, ox - 9, oy - 2, bw + 18, bh + 17, S * .34); ctx.fill();
    const fr = ctx.createLinearGradient(0, oy - 9, 0, oy + bh + 9); fr.addColorStop(0, dark ? '#343c86' : '#ffffff'); fr.addColorStop(1, dark ? '#14183f' : '#aab5e6');
    ctx.fillStyle = fr; api.rr(ctx, ox - 9, oy - 9, bw + 18, bh + 18, S * .34); ctx.fill();
    ctx.fillStyle = dark ? '#0b0e26' : '#c9d1f5'; api.rr(ctx, ox - 6, oy - 6, S * C + 12, S * R + 12, S * .3); ctx.fill();
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
      const X = ox + x * S, Y = oy + y * S, g = S * .06, lip = S * .08;
      // a wall: a raised block with a darker front face
      if (grid[y][x]) { ctx.fillStyle = dark ? '#0d1029' : '#6b78bd'; api.rr(ctx, X + g / 2, Y + g / 2, S - g, S - g, S * .2); ctx.fill(); ctx.fillStyle = dark ? '#1a1f4a' : '#96a2df'; api.rr(ctx, X + g / 2, Y + g / 2, S - g, S - g - lip, S * .2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.1)'; api.rr(ctx, X + g / 2, Y + g / 2, S - g, S * .3, S * .2); ctx.fill(); continue; }
      const at = paint[y][x];
      // wet paint: a thick glossy coat with a darker lower edge and a streak of light
      if (at) {
        const age = Math.min(1, (t - at) * 5), th = (hue + (x + y) * 9) % 360, lt = (dark ? 58 : 62) + flash * 20, k = at === 1 ? 1 : .6 + age * .4, sz = (S - g) * k, x0 = X + S / 2 - sz / 2, y0 = Y + S / 2 - sz / 2;
        ctx.fillStyle = `hsl(${th},80%,${lt - 17}%)`; api.rr(ctx, x0, y0, sz, sz, S * .2); ctx.fill();
        ctx.fillStyle = `hsl(${th},${85 + flash * 10}%,${lt}%)`; ctx.shadowColor = `hsl(${th},95%,60%)`; ctx.shadowBlur = at === 1 ? 0 : (1 - age) * 18; api.rr(ctx, x0, y0, sz, sz - lip * k, S * .2); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,.3)'; api.rr(ctx, x0 + sz * .14, y0 + sz * .12, sz * .42, sz * .12, sz * .06); ctx.fill();
      }
      // a bare tile waiting for paint
      else { ctx.fillStyle = dark ? '#2a3078' : '#cfd6f3'; api.rr(ctx, X + g / 2, Y + g / 2, S - g, S - g, S * .2); ctx.fill(); ctx.fillStyle = dark ? '#3a429c' : '#f4f6ff'; api.rr(ctx, X + g / 2, Y + g / 2, S - g, S - g - lip * .6, S * .2); ctx.fill(); ctx.fillStyle = dark ? 'rgba(255,255,255,.12)' : 'rgba(40,50,120,.14)'; ctx.beginPath(); ctx.arc(X + S / 2, Y + S / 2, S * .07, 0, 7); ctx.fill(); }
    }
    // the paint ball: it stretches as it slides, carries a band of the maze's colour that turns as it rolls, and shines
    const bx = ox + (fx + .5) * S, by = oy + (fy + .5) * S, r = S * .34, g = ctx.createRadialGradient(bx - r * .35, by - r * .4, r * .08, bx, by, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#ffe680'); g.addColorStop(1, '#f0a020');
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(bx + 2, by + r * .5, r * .9, r * .5, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(bx, by); if (move) ctx.scale(1 + .14 * Math.abs(move.dx), 1 + .14 * Math.abs(move.dy)); ctx.translate(-bx, -by);
    ctx.fillStyle = g; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(140,70,0,.55)'; ctx.lineWidth = Math.max(1, r * .07); ctx.stroke();
    { const a = (fx + fy) * 2.2; ctx.strokeStyle = `hsla(${hue},90%,58%,.9)`; ctx.lineWidth = Math.max(2, r * .2); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(bx, by, r * .58, a, a + 1.7); ctx.stroke(); ctx.beginPath(); ctx.arc(bx, by, r * .58, a + 3.14, a + 4.84); ctx.stroke(); ctx.lineCap = 'butt'; }
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(bx - r * .36, by - r * .42, r * .22, r * .13, -.6, 0, 7); ctx.fill();
    ctx.restore();
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Maze ' + (level + 1), 14, 18);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 18); ctx.textAlign = 'right'; ctx.fillStyle = api.c.ink2; ctx.fillText(Math.max(0, todo) + ' to paint', W - 14, 18);
  });
} });
