/* Marble Tilt · ZBZGames™ original. Tilt the board to roll a glass marble through the maze: take the three stars, reach the cup, and stay out of the pits. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const keys = {};
  let map = [], C = 0, R = 0, px = 1.5, py = 1.5, vx = 0, vy = 0, tx = 0, ty = 0, goal = null, stars = [], pits = [], level = 0, hearts = 3, left = 70, over = false, lock = 0, drag = null, sink = 0, spin = 0, wide = null, hint = 0;
  function build() {
    const land = w() > h() * 1.15; if (wide === null) wide = land;
    const cw = wide ? 7 : 4, ch = wide ? 4 : 6; C = cw * 2 + 1; R = ch * 2 + 1;
    map = Array.from({ length: R }, () => Array(C).fill(1));
    const seen = new Set(['0,0']), st = [[0, 0]], dead = []; map[1][1] = 0;
    while (st.length) {
      const [x, y] = st[st.length - 1], opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cw && ny < ch && !seen.has(nx + ',' + ny));
      if (!opts.length) { st.pop(); continue; }
      const [nx, ny, dx, dy] = api.pick(opts); seen.add(nx + ',' + ny); map[y * 2 + 1 + dy][x * 2 + 1 + dx] = 0; map[ny * 2 + 1][nx * 2 + 1] = 0; st.push([nx, ny]);
    }
    // open a few extra doors so there is more than one way round
    for (let k = 0; k < 3 + level; k++) { const x = 1 + Math.floor(Math.random() * (C - 2)), y = 1 + Math.floor(Math.random() * (R - 2)); if (map[y][x] && ((x % 2 === 0 && y % 2 === 1) || (x % 2 === 1 && y % 2 === 0))) map[y][x] = 0; }
    const dist = Array.from({ length: R }, () => Array(C).fill(-1)), q = [[1, 1]]; dist[1][1] = 0; let far = [1, 1];
    while (q.length) { const [x, y] = q.shift(); if (dist[y][x] > dist[far[1]][far[0]]) far = [x, y]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (map[ny] && map[ny][nx] === 0 && dist[ny][nx] < 0) { dist[ny][nx] = dist[y][x] + 1; q.push([nx, ny]); } } }
    goal = { x: far[0] + .5, y: far[1] + .5 };
    const rooms = []; for (let y = 1; y < R; y += 2) for (let x = 1; x < C; x += 2) if (!(x === 1 && y === 1) && !(x === far[0] && y === far[1])) rooms.push([x, y]);
    rooms.sort(() => Math.random() - .5);
    for (const [x, y] of rooms) { const exits = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => map[y + dy][x + dx] === 0).length; if (exits === 1) dead.push([x, y]); }
    pits = dead.slice(0, Math.min(dead.length, 2 + Math.min(4, level))).map(([x, y]) => ({ x: x + .5, y: y + .5 }));
    const free = rooms.filter(([x, y]) => !pits.some(p => p.x === x + .5 && p.y === y + .5));
    stars = free.slice(0, 3).map(([x, y]) => ({ x: x + .5, y: y + .5 }));
    px = 1.5; py = 1.5; vx = vy = 0; lock = .5;
  }
  build();
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  api.on(api.stage, 'pointerdown', e => { drag = at(e); tx = ty = 0; });
  api.on(api.stage, 'pointermove', e => { if (!drag) return; const [x, y] = at(e), m = 70; tx = Math.max(-1, Math.min(1, (x - drag[0]) / m)); ty = Math.max(-1, Math.min(1, (y - drag[1]) / m)); });
  const up = () => { drag = null; tx = ty = 0; }; api.on(window, 'pointerup', up); api.on(window, 'pointercancel', up);
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
  api.on(window, 'keyup', e => { keys[e.key] = false; }); api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; up(); });
  api.probe = () => ({ px, py, vx, vy, map, C, R, goal, stars: stars.map(s => ({ x: s.x, y: s.y })), pits, level, hearts, over, lock: lock > 0 || sink > 0, left });
  const RAD = .3;
  function collide() {
    for (let y = Math.floor(py - 1); y <= Math.floor(py + 1); y++) for (let x = Math.floor(px - 1); x <= Math.floor(px + 1); x++) {
      if (map[y] && map[y][x] === 0) continue;
      const nx = Math.max(x, Math.min(x + 1, px)), ny = Math.max(y, Math.min(y + 1, py)), dx = px - nx, dy = py - ny, d = Math.hypot(dx, dy);
      if (d >= RAD) continue;
      if (d < 1e-6) { px = Math.floor(px) + .5; py = Math.floor(py) + .5; vx = vy = 0; continue; }
      const ux = dx / d, uy = dy / d; px = nx + ux * RAD; py = ny + uy * RAD; const vn = vx * ux + vy * uy; if (vn < 0) { if (vn < -2.2) api.note(200, .03, .02); vx -= 1.35 * vn * ux; vy -= 1.35 * vn * uy; }
    }
  }
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, top = 34, S = Math.min((W - 16) / C, (H - top - 12) / R), ox = (W - S * C) / 2, oy = top + (H - top - S * R) / 2;
    if (!over) {
      left -= dt; lock = Math.max(0, lock - dt); hint -= dt;
      const kx = (keys.ArrowRight || keys.d || keys.D ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.A ? 1 : 0), ky = (keys.ArrowDown || keys.s || keys.S ? 1 : 0) - (keys.ArrowUp || keys.w || keys.W ? 1 : 0);
      const ax = kx || tx, ay = ky || ty;
      if (sink > 0) { sink -= dt; if (sink <= 0) { px = 1.5; py = 1.5; vx = vy = 0; lock = .4; } }
      else if (lock <= 0) {
        const steps = 3, sd = dt / steps;
        for (let i = 0; i < steps; i++) { vx += ax * 15 * sd; vy += ay * 15 * sd; const f = Math.exp(-1.9 * sd); vx *= f; vy *= f; const sp = Math.hypot(vx, vy); if (sp > 6) { vx *= 6 / sp; vy *= 6 / sp; } px += vx * sd; py += vy * sd; collide(); }
        spin += Math.hypot(vx, vy) * dt * 3;
        stars = stars.filter(s => { if (Math.hypot(s.x - px, s.y - py) < .45) { api.add(5); api.sfx('star'); api.fx.burst(ox + s.x * S, oy + s.y * S, '#ffd23f', 12, 160); return false; } return true; });
        for (const p of pits) if (Math.hypot(p.x - px, p.y - py) < .3) { hearts--; sink = .7; px = p.x; py = p.y; vx = vy = 0; api.sfx('bad'); api.fx.shake(8); if (hearts <= 0) { over = true; api.after(700, () => api.end(`The marble fell in on board ${level + 1}. Ease off the tilt before a dead end: the pits wait there.`)); } break; }
        if (!over && sink <= 0 && Math.hypot(goal.x - px, goal.y - py) < .34) {
          if (stars.length) { if (hint <= 0) { hint = 1.3; api.fx.text(ox + goal.x * S, oy + goal.y * S - 18, stars.length + ' star' + (stars.length === 1 ? '' : 's') + ' to go', '#ffd23f', 15); } }
          else { level++; api.add(20 + Math.max(0, Math.floor(left / 4))); left = Math.min(99, left + 35); api.sfx('win'); api.fx.burst(ox + goal.x * S, oy + goal.y * S, '#3ddc84', 26, 240); build(); }
        }
      }
      if (left <= 0 && !over) { over = true; api.sfx('bad'); api.after(500, () => api.end(`Time ran out on board ${level + 1}. Take the stars on your way to the cup, not after.`)); }
    }
    api.bg(ctx, W, H);
    const tiltX = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0) || tx, tiltY = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0) || ty;
    ctx.save(); ctx.translate(tiltX * 4, tiltY * 4);
    // the tray
    ctx.fillStyle = 'rgba(0,0,0,.3)'; api.rr(ctx, ox - 4 - tiltX * 5, oy - 4 - tiltY * 5 + 8, S * C + 8, S * R + 8, S * .5); ctx.fill();
    const tray = ctx.createLinearGradient(ox, oy, ox + S * C, oy + S * R); tray.addColorStop(0, dark ? '#1a2050' : '#f4f6ff'); tray.addColorStop(1, dark ? '#10143a' : '#dfe5ff');
    ctx.fillStyle = tray; api.rr(ctx, ox - 4, oy - 4, S * C + 8, S * R + 8, S * .5); ctx.fill();
    for (const p of pits) { const g = ctx.createRadialGradient(ox + p.x * S, oy + p.y * S, 0, ox + p.x * S, oy + p.y * S, S * .4); g.addColorStop(0, '#000'); g.addColorStop(.75, dark ? '#05060f' : '#2a2f55'); g.addColorStop(1, 'rgba(255,84,112,.55)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox + p.x * S, oy + p.y * S, S * .4, 0, 7); ctx.fill(); }
    // the cup
    { const gx = ox + goal.x * S, gy = oy + goal.y * S, open = !stars.length; ctx.strokeStyle = open ? '#3ddc84' : api.c.ink2; ctx.lineWidth = Math.max(2, S * .09); ctx.shadowColor = '#3ddc84'; ctx.shadowBlur = open ? 16 : 0; ctx.beginPath(); ctx.arc(gx, gy, S * .36, 0, 7); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = open ? 'rgba(61,220,132,.3)' : 'rgba(128,128,160,.15)'; ctx.fill(); }
    for (const s of stars) { const sx = ox + s.x * S, sy = oy + s.y * S, r = S * .26; ctx.fillStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 10; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2 + left * .8, rr = k % 2 ? r * .45 : r; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; }
    // walls with a lit top and a shadow that follows the tilt
    for (let pass = 0; pass < 2; pass++) for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (map[y][x]) {
      const X = ox + x * S, Y = oy + y * S;
      if (!pass) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(X - tiltX * 4 + 2, Y - tiltY * 4 + 4, S + .5, S + .5); }
      else { ctx.fillStyle = `hsl(${(hue + (x + y) * 4) % 360},${dark ? 55 : 60}%,${dark ? 38 : 62}%)`; ctx.fillRect(X - .3, Y - .3, S + .6, S + .6); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(X - .3, Y - .3, S + .6, S * .22); }
    }
    // the marble
    const mx = ox + px * S, my = oy + py * S, sc = sink > 0 ? Math.max(.05, sink / .7) : 1, r = S * RAD * sc;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(mx + 2 - tiltX * 3, my + 4 - tiltY * 3, r, r * .85, 0, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(mx - r * .35, my - r * .4, r * .08, mx, my, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, `hsl(${(hue + 170) % 360},95%,70%)`); g.addColorStop(1, `hsl(${(hue + 170) % 360},85%,34%)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(1, r * .14); ctx.beginPath(); ctx.arc(mx, my, r * .62, spin, spin + 1.6); ctx.stroke();
    ctx.restore();
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Board ' + (level + 1), 14, 18);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 18);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('♥'.repeat(Math.max(0, hearts)), W - 14, 18);
  });
} });
