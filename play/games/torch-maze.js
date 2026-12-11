/* Torch Maze · ZBZGames™ original. A dark maze lit only by your torch: gather the three keys, dodge the shade and reach the door before the flame burns out. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const keys = {}, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let N = 0, map = [], p = { x: 1, y: 1 }, vis = { x: 1, y: 1 }, mv = null, items = [], goal = { x: 1, y: 1 }, shade = { x: 1, y: 1, vx: 1, vy: 1, cool: 0 }, torch = 1, hearts = 3, level = 0, lock = false, t = 0, got = 0, hold = null, safe = 0, doors = 0;
  const open = (x, y) => x >= 0 && y >= 0 && x < N && y < N && map[y][x] === 0;
  function flood(sx, sy) { const d = Array.from({ length: N }, () => Array(N).fill(-1)); d[sy][sx] = 0; const q = [[sx, sy]]; while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of DIRS) if (open(x + dx, y + dy) && d[y + dy][x + dx] < 0) { d[y + dy][x + dx] = d[y][x] + 1; q.push([x + dx, y + dy]); } } return d; }
  function build() {
    const cells = Math.min(5 + level, 9); N = cells * 2 + 1; map = Array.from({ length: N }, () => Array(N).fill(1));
    const st = [[0, 0]], done = new Set(['0,0']); map[1][1] = 0;
    while (st.length) { const [cx, cy] = st[st.length - 1]; const opts = DIRS.filter(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; return nx >= 0 && ny >= 0 && nx < cells && ny < cells && !done.has(nx + ',' + ny); }); if (!opts.length) { st.pop(); continue; } const [dx, dy] = api.pick(opts); map[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = 0; map[(cy + dy) * 2 + 1][(cx + dx) * 2 + 1] = 0; done.add((cx + dx) + ',' + (cy + dy)); st.push([cx + dx, cy + dy]); }
    for (let i = 0; i < cells * 2; i++) { const a = 2 + 2 * Math.floor(Math.random() * (cells - 1)), b = 1 + 2 * Math.floor(Math.random() * cells); if (Math.random() < .5) map[b][a] = 0; else map[a][b] = 0; }
    const d = flood(1, 1); let far = [1, 1]; const spots = [];
    for (let y = 1; y < N; y += 2) for (let x = 1; x < N; x += 2) { if (d[y][x] > d[far[1]][far[0]]) far = [x, y]; if (d[y][x] > 3) spots.push([x, y]); }
    goal = { x: far[0], y: far[1] }; items = [];
    const take = () => { for (let g = 0; g < 50; g++) { const k = Math.floor(Math.random() * spots.length), [x, y] = spots[k]; if ((x !== far[0] || y !== far[1]) && !items.some(o => o.x === x && o.y === y)) return [x, y]; } return spots[0]; };
    for (let i = 0; i < 3; i++) { const [x, y] = take(); items.push({ x, y, k: 'key', got: false }); }
    for (let i = 0; i < 3 + Math.floor(level / 2); i++) { const [x, y] = take(); items.push({ x, y, k: 'spark', got: false }); }
    p = { x: 1, y: 1 }; vis = { x: 1, y: 1 }; mv = null; shade = { x: far[0], y: far[1], vx: far[0], vy: far[1], cool: 2.5 }; torch = 1; lock = false; safe = 1.5;
  }
  const keysLeft = () => items.filter(o => o.k === 'key' && !o.got).length;
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
  api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { hold = null; for (const k in keys) keys[k] = false; });
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  api.on(api.stage, 'pointerdown', e => { hold = at(e); }); api.on(api.stage, 'pointermove', e => { if (hold) hold = at(e); });
  api.on(window, 'pointerup', () => { hold = null; }); api.on(window, 'pointercancel', () => { hold = null; });
  const geo = (W, H) => { const top = 50, cs = Math.min((W - 12) / N, (H - top - 10) / N); return { cs, ox: (W - cs * N) / 2, oy: top + (H - top - 10 - cs * N) / 2 }; };
  function wanted(W, H) {
    const out = [];
    if (keys.ArrowLeft || keys.a || keys.A) out.push([-1, 0]); if (keys.ArrowRight || keys.d || keys.D) out.push([1, 0]); if (keys.ArrowUp || keys.w || keys.W) out.push([0, -1]); if (keys.ArrowDown || keys.s || keys.S) out.push([0, 1]);
    if (hold) { const g = geo(W, H), ax = hold[0] - (g.ox + (vis.x + .5) * g.cs), ay = hold[1] - (g.oy + (vis.y + .5) * g.cs); if (Math.hypot(ax, ay) > g.cs * .45) { const a = [Math.sign(ax), 0], b = [0, Math.sign(ay)]; if (Math.abs(ax) > Math.abs(ay)) { out.push(a); if (ay) out.push(b); } else { out.push(b); if (ax) out.push(a); } } }
    return out;
  }
  function arrive(W, H) {
    const g = geo(W, H), cx = g.ox + (p.x + .5) * g.cs, cy = g.oy + (p.y + .5) * g.cs;
    for (const o of items) if (!o.got && o.x === p.x && o.y === p.y) {
      o.got = true;
      if (o.k === 'key') { got++; api.add(5); api.sfx('star'); api.fx.text(cx, cy - 22, keysLeft() ? 'Key! ' + keysLeft() + ' to go' : 'The door is open!', '#ffd23f', 20); api.fx.burst(cx, cy, '#ffd23f', 12); }
      else { torch = Math.min(1, torch + .38); api.add(2); api.sfx('point'); api.fx.burst(cx, cy, '#ff9f43', 10); }
    }
    if (p.x === goal.x && p.y === goal.y && !keysLeft()) {
      lock = true; doors++; const pts = 30 + level * 10 + Math.round(torch * 20); api.add(pts); api.sfx('win'); api.fx.burst(cx, cy, '#3ddc84', 24); api.fx.text(cx, cy - 26, 'Out! +' + pts, '#3ddc84', 22);
      api.after(1100, () => { level++; build(); });
    }
  }
  const finish = why => { lock = true; api.end(`${why} You opened ${doors} door${doors === 1 ? '' : 's'} and found ${got} key${got === 1 ? '' : 's'}. Sparks feed the torch.`); };
  api.probe = () => ({ N, map, p, goal, items: items.map(o => ({ ...o })), keysLeft: keysLeft(), shade: { x: shade.x, y: shade.y }, torch, hearts, level, lock, moving: !!mv });
  build();
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark; t += dt; safe = Math.max(0, safe - dt);
    if (!lock) {
      torch -= dt / (58 - Math.min(18, level * 2)); if (torch <= 0) { finish('The torch burned out.'); return; }
      if (mv) { mv.u += dt / .115; if (mv.u >= 1) { vis = { x: p.x, y: p.y }; mv = null; arrive(W, H); } else { vis.x = mv.fx + (p.x - mv.fx) * mv.u; vis.y = mv.fy + (p.y - mv.fy) * mv.u; } }
      if (!mv && !lock) for (const [dx, dy] of wanted(W, H)) if (open(p.x + dx, p.y + dy)) { mv = { fx: p.x, fy: p.y, u: 0 }; p = { x: p.x + dx, y: p.y + dy }; if ((p.x + p.y) % 2) api.note(210, .02, .012); break; }
      // the shade follows the shortest way to you
      shade.cool -= dt; shade.vx += (shade.x - shade.vx) * Math.min(1, dt * 9); shade.vy += (shade.y - shade.vy) * Math.min(1, dt * 9);
      if (shade.cool <= 0) { shade.cool = Math.max(.17, .3 - level * .012); const d = flood(p.x, p.y); let best = null; for (const [dx, dy] of DIRS) { const nx = shade.x + dx, ny = shade.y + dy; if (open(nx, ny) && d[ny][nx] >= 0 && (!best || d[ny][nx] < best.d)) best = { x: nx, y: ny, d: d[ny][nx] }; } if (best) { shade.x = best.x; shade.y = best.y; } }
      if (safe <= 0 && Math.hypot(shade.vx - vis.x, shade.vy - vis.y) < .7) {
        hearts--; api.sfx('bad'); api.fx.shake(10); safe = 2.2; torch = Math.max(.2, torch - .1);
        if (hearts <= 0) { finish('The shade caught you.'); return; }
        p = { x: 1, y: 1 }; vis = { x: 1, y: 1 }; mv = null; shade.x = goal.x; shade.y = goal.y; shade.cool = 2;
      }
    }
    api.bg(ctx, W, H);
    const { cs, ox, oy } = geo(W, H), hue = (api.hue + level * 31) % 360;
    ctx.fillStyle = dark ? '#0a0d22' : '#e9ecfb'; api.rr(ctx, ox - 4, oy - 4, cs * N + 8, cs * N + 8, 10); ctx.fill();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (map[y][x]) { ctx.fillStyle = `hsl(${hue},${dark ? 55 : 45}%,${dark ? 30 + ((x * 7 + y * 13) % 5) * 2 : 52 + ((x * 7 + y * 13) % 5) * 2}%)`; ctx.fillRect(ox + x * cs - .3, oy + y * cs - .3, cs + .6, cs + .6); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(ox + x * cs, oy + y * cs, cs, Math.max(1, cs * .14)); }
    // stonework near the torch only (the rest is in the dark): floor slabs with grout and a shadow under
    // each wall, brick courses on the walls, and here and there a tuft of moss
    { const fl = dark ? 'rgba(150,165,255,' : 'rgba(40,50,120,', reach = 2.6 + 2.9 * torch, x0 = Math.max(0, Math.floor(vis.x - reach)), x1 = Math.min(N - 1, Math.ceil(vis.x + reach)), y0 = Math.max(0, Math.floor(vis.y - reach)), y1 = Math.min(N - 1, Math.ceil(vis.y + reach));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X0 = ox + x * cs, Y0 = oy + y * cs, odd = (x + y) % 2;
        if (!map[y][x]) { if (odd) { ctx.fillStyle = fl + '.05)'; ctx.fillRect(X0, Y0, cs, cs); } ctx.fillStyle = fl + '.11)'; ctx.fillRect(X0, Y0, cs, 1); ctx.fillRect(X0, Y0, 1, cs);
          if ((x * 5 + y * 11) % 7 === 0) { ctx.fillStyle = fl + '.16)'; ctx.fillRect(X0 + cs * .58, Y0 + cs * .62, cs * .16, cs * .08); ctx.fillRect(X0 + cs * .3, Y0 + cs * .3, cs * .08, cs * .06); }
          if (y > 0 && map[y - 1][x]) { ctx.fillStyle = 'rgba(0,0,20,.3)'; ctx.fillRect(X0, Y0, cs, cs * .2); } }
        else { ctx.fillStyle = 'rgba(0,0,20,.24)'; ctx.fillRect(X0, Y0 + cs * .5, cs, 1.2); ctx.fillRect(X0 + cs * (odd ? .3 : .66), Y0 + cs * .14, 1.2, cs * .36); ctx.fillRect(X0 + cs * (odd ? .72 : .24), Y0 + cs * .5, 1.2, cs * .5); ctx.fillRect(X0, Y0 + cs - 1.5, cs, 1.5);
          if ((x * 3 + y * 5) % 6 === 0) { ctx.fillStyle = 'rgba(80,200,120,.4)'; ctx.beginPath(); ctx.arc(X0 + cs * .25, Y0 + cs * .95, cs * .13, Math.PI, 0); ctx.arc(X0 + cs * .5, Y0 + cs * .97, cs * .1, Math.PI, 0); ctx.fill(); } } } }
    // the door
    const gx = ox + (goal.x + .5) * cs, gy = oy + (goal.y + .5) * cs, isOpen = !keysLeft();
    ctx.fillStyle = isOpen ? '#3ddc84' : (dark ? '#4a5080' : '#8088b8'); if (isOpen) { ctx.shadowColor = '#3ddc84'; ctx.shadowBlur = 16; } api.rr(ctx, gx - cs * .34, gy - cs * .4, cs * .68, cs * .8, cs * .3); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = isOpen ? '#eafff2' : '#ffd23f'; ctx.beginPath(); ctx.arc(gx + cs * .12, gy + cs * .04, cs * .07, 0, 7); ctx.fill();
    // door details: a stone frame, plank lines, two hinges, and light spilling out when it is open
    ctx.strokeStyle = isOpen ? 'rgba(234,255,242,.85)' : (dark ? '#262b55' : '#555d92'); ctx.lineWidth = Math.max(1.5, cs * .07); api.rr(ctx, gx - cs * .34, gy - cs * .4, cs * .68, cs * .8, cs * .3); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,30,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx - cs * .12, gy - cs * .33); ctx.lineTo(gx - cs * .12, gy + cs * .36); ctx.moveTo(gx + cs * .02, gy - cs * .37); ctx.lineTo(gx + cs * .02, gy + cs * .36); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,30,.4)'; ctx.fillRect(gx - cs * .3, gy - cs * .16, cs * .13, cs * .05); ctx.fillRect(gx - cs * .3, gy + cs * .18, cs * .13, cs * .05);
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.arc(gx, gy - cs * .12, cs * .22, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
    if (isOpen) { ctx.fillStyle = `rgba(61,220,132,${.16 + .08 * Math.sin(t * 5)})`; ctx.beginPath(); ctx.arc(gx, gy, cs * .85, 0, 7); ctx.fill(); }
    for (const o of items) if (!o.got) {
      const ix = ox + (o.x + .5) * cs, iy = oy + (o.y + .5) * cs + Math.sin(t * 4 + o.x) * cs * .06;
      if (o.k === 'key') { ctx.strokeStyle = '#ffd23f'; ctx.fillStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 10; ctx.lineWidth = Math.max(2, cs * .1); ctx.beginPath(); ctx.arc(ix - cs * .12, iy, cs * .13, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + cs * .28, iy); ctx.moveTo(ix + cs * .2, iy); ctx.lineTo(ix + cs * .2, iy + cs * .13); ctx.moveTo(ix + cs * .28, iy); ctx.lineTo(ix + cs * .28, iy + cs * .1); ctx.stroke(); ctx.shadowBlur = 0;
        // a glint on the key's ring
        ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(ix - cs * .17, iy - cs * .08, Math.max(1, cs * .04), 0, 7); ctx.fill(); }
      else { ctx.fillStyle = '#ff9f43'; ctx.shadowColor = '#ff9f43'; ctx.shadowBlur = 12; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + t, r = k % 2 ? cs * .08 : cs * .2; ctx.lineTo(ix + Math.cos(a) * r, iy + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        // a white-hot heart in each spark
        ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(ix, iy, cs * .07, 0, 7); ctx.fill(); }
    }
    // the explorer
    const px = ox + (vis.x + .5) * cs, py = oy + (vis.y + .5) * cs, r = cs * .36;
    if (!(safe > 0 && Math.floor(t * 12) % 2)) {
      // a shadow under the explorer
      ctx.fillStyle = 'rgba(0,0,20,.3)'; ctx.beginPath(); ctx.ellipse(px, py + r * .85, r * .8, r * .25, 0, 0, 7); ctx.fill();
      const cg = ctx.createRadialGradient(px - r * .3, py - r * .3, 0, px, py, r); cg.addColorStop(0, `hsl(${api.hue},95%,85%)`); cg.addColorStop(1, `hsl(${api.hue},85%,52%)`); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.fillStyle = '#0d1130'; ctx.beginPath(); ctx.arc(px - r * .32, py - r * .05, r * .14, 0, 7); ctx.arc(px + r * .32, py - r * .05, r * .14, 0, 7); ctx.fill();
      // a hood, a shine in the eyes, a rim of light, and the torch in hand with a flame as big as the fuel left
      ctx.fillStyle = `hsl(${api.hue},70%,34%)`; ctx.beginPath(); ctx.arc(px, py, r, Math.PI * 1.1, Math.PI * 1.9); ctx.quadraticCurveTo(px, py - r * .5, px - r * .95, py - r * .31); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px - r * .28, py - r * .1, r * .05, 0, 7); ctx.arc(px + r * .36, py - r * .1, r * .05, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,120,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(px, py, r - .6, -.9, .7); ctx.stroke();
      const tx = px + r * 1.02, ty = py - r * .25, fs = r * (.35 + .4 * torch) * (1 + Math.sin(t * 17) * .1);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = Math.max(2, r * .2); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px + r * .7, py + r * .55); ctx.lineTo(tx, ty); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#ff9f43'; ctx.shadowColor = '#ff9f43'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(tx - fs * .55, ty); ctx.quadraticCurveTo(tx - fs * .7, ty - fs * .8, tx + Math.sin(t * 13) * fs * .2, ty - fs * 1.7); ctx.quadraticCurveTo(tx + fs * .7, ty - fs * .8, tx + fs * .55, ty); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.ellipse(tx, ty - fs * .45, fs * .25, fs * .45, 0, 0, 7); ctx.fill(); }
    // darkness with a hole of torchlight
    const R = cs * (1.5 + 2.9 * torch) * (1 + Math.sin(t * 9) * .02), dk = ctx.createRadialGradient(px, py, R * .45, px, py, R);
    const night = dark ? '2,3,10' : '24,28,60'; dk.addColorStop(0, `rgba(${night},0)`); dk.addColorStop(1, `rgba(${night},${dark ? .97 : .93})`);
    ctx.fillStyle = dk; ctx.fillRect(ox - 6, oy - 6, cs * N + 12, cs * N + 12);
    const warm = ctx.createRadialGradient(px, py, 0, px, py, R * .7); warm.addColorStop(0, 'rgba(255,170,70,.16)'); warm.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = warm; ctx.fillRect(px - R, py - R, R * 2, R * 2);
    // glints you can see in the dark: keys, the open door, the shade's eyes
    for (const o of items) if (!o.got && o.k === 'key') { ctx.fillStyle = `rgba(255,210,63,${.25 + Math.sin(t * 3 + o.y) * .2})`; ctx.beginPath(); ctx.arc(ox + (o.x + .5) * cs, oy + (o.y + .5) * cs, cs * .09, 0, 7); ctx.fill(); }
    if (isOpen) { ctx.strokeStyle = `rgba(61,220,132,${.45 + Math.sin(t * 5) * .3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx, gy, cs * .5, 0, 7); ctx.stroke(); }
    const sx = ox + (shade.vx + .5) * cs, sy = oy + (shade.vy + .5) * cs;
    // a cold haze around the shade
    ctx.fillStyle = `rgba(120,70,255,${.1 + .06 * Math.sin(t * 4)})`; ctx.beginPath(); ctx.arc(sx, sy, cs * (.62 + .05 * Math.sin(t * 4)), 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(120,70,255,.5)'; ctx.beginPath(); ctx.arc(sx, sy, cs * .38, Math.PI, 0); ctx.lineTo(sx + cs * .38, sy + cs * .36); for (let k = 0; k < 4; k++) ctx.lineTo(sx + cs * .38 - (k + .5) * cs * .19, sy + cs * (k % 2 ? .36 : .24)); ctx.lineTo(sx - cs * .38, sy + cs * .36); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(200,175,255,.45)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#ff5ea8'; ctx.shadowColor = '#ff5ea8'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(sx - cs * .13, sy - cs * .04, cs * .07, 0, 7); ctx.arc(sx + cs * .13, sy - cs * .04, cs * .07, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    // torch gauge, keys, hearts
    const bw = Math.min(140, W * .32); ctx.fillStyle = api.c.line; api.rr(ctx, 14, 14, bw, 10, 5); ctx.fill();
    ctx.fillStyle = torch > .25 ? '#ff9f43' : '#ff5470'; api.rr(ctx, 14, 14, bw * Math.max(0, torch), 10, 5); ctx.fill();
    // a gloss on the gauge and a small flame riding its end
    ctx.fillStyle = 'rgba(255,255,255,.35)'; api.rr(ctx, 16, 15.5, Math.max(0, bw * Math.max(0, torch) - 4), 3, 1.5); ctx.fill();
    { const fx0 = 14 + bw * Math.max(0, torch), fk = 1 + Math.sin(t * 15) * .12; ctx.fillStyle = torch > .25 ? '#ffd23f' : '#ff9f43'; ctx.beginPath(); ctx.moveTo(fx0 - 4, 20); ctx.quadraticCurveTo(fx0 - 6, 13, fx0, 19 - 12 * fk); ctx.quadraticCurveTo(fx0 + 6, 13, fx0 + 4, 20); ctx.closePath(); ctx.fill(); }
    ctx.font = '700 15px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink2; ctx.fillText(`Torch   ·   keys ${3 - keysLeft()}/3   ·   maze ${level + 1}`, 14, 36);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.font = '700 17px Rajdhani,sans-serif'; ctx.fillText('♥'.repeat(Math.max(0, hearts)), W - 14, 20);
  });
} });
