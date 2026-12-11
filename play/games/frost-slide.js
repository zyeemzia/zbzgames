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
    // a polar sky: northern lights at night, pale haze by day, and snowy hills along the bottom
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, dark ? '#040a22' : '#bfe2fb'); sky.addColorStop(.6, dark ? '#0b2148' : '#e6f5ff'); sky.addColorStop(1, dark ? '#123560' : '#ffffff'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    if (dark) {
      ctx.fillStyle = '#fff'; for (let i = 0; i < 36; i++) { ctx.globalAlpha = .2 + .5 * Math.abs(Math.sin(t * .8 + i * 1.7)); ctx.fillRect((i * 97.3) % W, (i * 53.9) % H, 1.5, 1.5); } ctx.globalAlpha = 1;
      ctx.lineCap = 'round'; [['rgba(61,220,132,.13)', .16, 0], ['rgba(86,224,255,.1)', .3, 2], ['rgba(170,120,255,.09)', .45, 4]].forEach(q => { ctx.strokeStyle = q[0]; ctx.lineWidth = H * .09; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 20) ctx.lineTo(x, H * q[1] + Math.sin(x * .008 + t * .35 + q[2]) * H * .05 + Math.sin(x * .021 - t * .2 + q[2]) * H * .02); ctx.stroke(); }); ctx.lineCap = 'butt';
    }
    const drift = (base, amp, k, ph, colr) => { ctx.fillStyle = colr; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 14; x += 14) ctx.lineTo(x, H - base - amp * (Math.sin(x * k + ph) + .5 * Math.sin(x * k * 2.3 + ph * 2))); ctx.lineTo(W, H); ctx.fill(); };
    drift(H * .1, H * .03, .007, 1, dark ? '#1b3f6e' : '#d3ebfb'); drift(H * .045, H * .02, .011, 3, dark ? '#2a5a8e' : '#f4fbff');
    // the snow bank that rings the ice
    ctx.fillStyle = 'rgba(0,0,0,.2)'; api.rr(ctx, ox - 14, oy - 8, cs * N + 28, cs * N + 30, 24); ctx.fill();
    ctx.fillStyle = dark ? '#8fb4dc' : '#ffffff'; api.rr(ctx, ox - 15, oy - 15, cs * N + 30, cs * N + 30, 24); ctx.fill();
    ctx.fillStyle = dark ? '#c4dcf5' : '#e3f1fb'; for (let i = 0; i < N * 2; i++) { const u = (i + .5) / (N * 2) * cs * N; ctx.beginPath(); ctx.arc(ox + u, oy - 11, 5 + (i * 7) % 4, 0, 7); ctx.arc(ox + u, oy + cs * N + 11, 5 + (i * 5) % 4, 0, 7); ctx.arc(ox - 11, oy + u, 5 + (i * 3) % 4, 0, 7); ctx.arc(ox + cs * N + 11, oy + u, 5 + (i * 11) % 4, 0, 7); ctx.fill(); }
    // the ice sheet
    const ice = ctx.createLinearGradient(ox, oy, ox + cs * N, oy + cs * N); ice.addColorStop(0, dark ? '#10244a' : '#dff3ff'); ice.addColorStop(1, dark ? '#0a1838' : '#bfe4fb');
    ctx.fillStyle = ice; ctx.shadowColor = dark ? 'rgba(86,224,255,.35)' : 'rgba(40,90,160,.3)'; ctx.shadowBlur = 24; api.rr(ctx, ox - 6, oy - 6, cs * N + 12, cs * N + 12, 16); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = dark ? 'rgba(160,220,255,.09)' : 'rgba(40,110,170,.12)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < N; i++) { ctx.moveTo(ox + i * cs, oy); ctx.lineTo(ox + i * cs, oy + N * cs); ctx.moveTo(ox, oy + i * cs); ctx.lineTo(ox + N * cs, oy + i * cs); } ctx.stroke();
    ctx.strokeStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < N * 2; i++) { const sx = ox + ((i * 97) % (N * cs)), sy = oy + ((i * 61) % (N * cs)); ctx.moveTo(sx, sy); ctx.lineTo(Math.min(ox + N * cs, sx + cs * .35), Math.max(oy, sy - cs * .2)); } ctx.stroke();
    // a broad sheen that drifts across the ice, a few hairline cracks and glinting frost
    ctx.save(); api.rr(ctx, ox - 6, oy - 6, cs * N + 12, cs * N + 12, 16); ctx.clip();
    const shx = ox + ((t * .06) % 1.6 - .3) * cs * N; ctx.fillStyle = dark ? 'rgba(180,225,255,.06)' : 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.moveTo(shx, oy - 6); ctx.lineTo(shx + cs * 1.4, oy - 6); ctx.lineTo(shx + cs * 1.4 - cs * N * .4, oy + cs * N + 6); ctx.lineTo(shx - cs * N * .4, oy + cs * N + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dark ? 'rgba(190,230,255,.16)' : 'rgba(60,130,190,.22)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 5; i++) { let kx = ox + ((i * 211 + 40) % (N * cs)), ky = oy + ((i * 139 + 25) % (N * cs)); ctx.moveTo(kx, ky); for (let k = 0; k < 4; k++) { kx += Math.cos(i * 2.1 + k * 1.3) * cs * .32; ky += Math.sin(i * 1.7 + k * .9) * cs * .32; ctx.lineTo(kx, ky); } } ctx.stroke();
    ctx.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { const tw = Math.max(0, Math.sin(t * 2 + i * 2.4)); ctx.globalAlpha = tw * (dark ? .7 : .9); const fx = ox + ((i * 173 + 30) % (N * cs)), fy = oy + ((i * 229 + 60) % (N * cs)); ctx.fillRect(fx - 2.5 * tw, fy - .6, 5 * tw, 1.2); ctx.fillRect(fx - .6, fy - 2.5 * tw, 1.2, 5 * tw); } ctx.globalAlpha = 1;
    ctx.restore();
    // rocks
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (grid[y][x]) {
      const rx = ox + x * cs, ry = oy + y * cs, g = ctx.createLinearGradient(rx, ry, rx, ry + cs); g.addColorStop(0, dark ? '#5b6aa8' : '#7f8fc4'); g.addColorStop(1, dark ? '#2a335f' : '#4b5990');
      // a craggy boulder with a shadow on the ice, facets and a cap of snow
      const sd = x * 7 + y * 13, bx = rx + cs / 2, by = ry + cs * .52, boulder = () => { ctx.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, rr = cs * (.4 + .05 * Math.sin(sd * 1.7 + k * 2.3)); ctx.lineTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr * .92); } ctx.closePath(); };
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(bx + cs * .04, ry + cs * .9, cs * .42, cs * .1, 0, 0, 7); ctx.fill();
      ctx.fillStyle = g; boulder(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.moveTo(bx + cs * .05, by - cs * .1); ctx.lineTo(bx + cs * .5, by - cs * .3); ctx.lineTo(bx + cs * .5, by + cs * .5); ctx.lineTo(bx - cs * .1, by + cs * .5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx + cs * .05, by - cs * .1); ctx.lineTo(bx - cs * .1, by + cs * .5); ctx.moveTo(bx + cs * .05, by - cs * .1); ctx.lineTo(bx - cs * .4, by + cs * .05); ctx.stroke();
      ctx.fillStyle = dark ? '#e4f1ff' : '#ffffff'; ctx.beginPath(); ctx.ellipse(bx - cs * .12, by - cs * .36, cs * .26, cs * .16, 0, 0, 7); ctx.ellipse(bx + cs * .14, by - cs * .38, cs * .24, cs * .14, 0, 0, 7); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = dark ? 'rgba(10,18,50,.6)' : 'rgba(40,50,100,.45)'; ctx.lineWidth = 1.2; boulder(); ctx.stroke();
    }
    // the gate
    const gx = ox + (goal.x + .5) * cs, gy = oy + (goal.y + .5) * cs, pul = 1 + Math.sin(t * 4) * .08;
    // slow rays turning inside the gate's glow
    ctx.strokeStyle = 'rgba(125,255,176,.35)'; ctx.lineWidth = Math.max(1.5, cs * .04); ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = -t * .7 + k * Math.PI / 4; ctx.moveTo(gx + Math.cos(a) * cs * .36, gy + Math.sin(a) * cs * .36); ctx.lineTo(gx + Math.cos(a) * cs * .46 * pul, gy + Math.sin(a) * cs * .46 * pul); } ctx.stroke(); ctx.lineCap = 'butt';
    const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, cs * .6 * pul); gg.addColorStop(0, '#fff'); gg.addColorStop(.4, '#7dffb0'); gg.addColorStop(1, 'rgba(61,220,132,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, gy, cs * .6 * pul, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3ddc84'; ctx.lineWidth = Math.max(2, cs * .07); ctx.beginPath(); ctx.arc(gx, gy, cs * .3, t * 2, t * 2 + 4.8); ctx.stroke();
    // slide trail and the cube
    trail.forEach(s => { ctx.fillStyle = `hsla(${api.hue},90%,70%,${s.a * .25})`; api.rr(ctx, ox + (s.x + .2) * cs, oy + (s.y + .2) * cs, cs * .6, cs * .6, cs * .16); ctx.fill(); });
    const px = ox + (vis.x + .5) * cs, py = oy + (vis.y + .5) * cs, r = cs * .36;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(px + r * .1, py + r * 1.02, r * .95, r * .22, 0, 0, 7); ctx.fill();
    const cg = ctx.createLinearGradient(px - r, py - r, px + r, py + r); cg.addColorStop(0, `hsl(${api.hue},95%,82%)`); cg.addColorStop(1, `hsl(${api.hue},85%,52%)`);
    ctx.shadowColor = `hsl(${api.hue},95%,62%)`; ctx.shadowBlur = 18; ctx.fillStyle = cg; api.rr(ctx, px - r, py - r, r * 2, r * 2, r * .42); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.7)'; api.rr(ctx, px - r * .7, py - r * .75, r * .9, r * .35, r * .17); ctx.fill();
    // a darker lower edge and a bright rim, then a face: eyes that blink and look where it slides, cheeks and a smile
    ctx.save(); api.rr(ctx, px - r, py - r, r * 2, r * 2, r * .42); ctx.clip(); ctx.fillStyle = 'rgba(0,0,40,.18)'; ctx.fillRect(px - r, py + r * .62, r * 2, r * .4); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; api.rr(ctx, px - r + 1, py - r + 1, r * 2 - 2, r * 2 - 2, r * .4); ctx.stroke();
    const blink = (t % 3.4) > 3.25 ? .15 : 1, lx = anim ? Math.sign(anim.tx - anim.fx) * r * .1 : 0, ly = anim ? Math.sign(anim.ty - anim.fy) * r * .08 : 0;
    ctx.fillStyle = '#0d1130'; ctx.beginPath(); ctx.ellipse(px - r * .32 + lx, py + r * .05 + ly, r * .13, r * .15 * blink, 0, 0, 7); ctx.ellipse(px + r * .32 + lx, py + r * .05 + ly, r * .13, r * .15 * blink, 0, 0, 7); ctx.fill();
    if (blink === 1) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - r * .36 + lx, py + ly, r * .045, 0, 7); ctx.arc(px + r * .28 + lx, py + ly, r * .045, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,120,160,.45)'; ctx.beginPath(); ctx.arc(px - r * .56, py + r * .34, r * .11, 0, 7); ctx.arc(px + r * .56, py + r * .34, r * .11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#0d1130'; ctx.lineWidth = Math.max(1.2, r * .07); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(px + lx, py + r * .26 + ly, r * .2, .35, Math.PI - .35); ctx.stroke(); ctx.lineCap = 'butt';
    // snow falling over the whole scene
    ctx.fillStyle = dark ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.95)'; for (let i = 0; i < 34; i++) { const sy = (i * 71.3 + t * (22 + (i % 5) * 9)) % (H + 10) - 5, sx = (i * 137.5 + Math.sin(t * .8 + i) * 14) % W; ctx.beginPath(); ctx.arc(sx, sy, 1 + (i % 3) * .7, 0, 7); ctx.fill(); }
    // moves, hearts, level
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText(`Gate ${level + 1}`, 14, 20);
    ctx.fillStyle = left <= 2 ? '#ff5470' : api.c.ink2; ctx.fillText(`Moves left ${Math.max(0, left)}   ·   best path ${par}`, 14, 42);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('♥'.repeat(Math.max(0, hearts)), W - 14, 20);
  });
} });
