/* Key Vault · ZBZGames™ original. A maze of locked doors: find each coloured key, open its door and reach the way out. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const C = 7, R = 9, DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], KEYS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'], TINT = ['#ffd23f', '#56e0ff', '#ff5ea8'], NAME = ['gold', 'blue', 'pink'];
  let open = [], pos = 0, exit = 0, keys = [], doors = [], level = 0, left = 90, over = false, lock = 0, trail = [], prog = 0, queued = -1, t = 0, hint = '', hintT = 0, steps = 0;
  const step = (c, d) => { const x = c % C + DX[d], y = Math.floor(c / C) + DY[d]; return x < 0 || y < 0 || x >= C || y >= R ? -1 : y * C + x; };
  const doorAt = (a, b) => doors.findIndex(q => !q.open && ((q.a === a && q.b === b) || (q.a === b && q.b === a)));
  function reach(from, blockFrom) { const seen = new Int16Array(C * R).fill(-1), q = [from]; seen[from] = 0; for (let i = 0; i < q.length; i++) for (let d = 0; d < 4; d++) { if (!(open[q[i]] >> d & 1)) continue; const n = step(q[i], d), k = doors.findIndex(z => (z.a === q[i] && z.b === n) || (z.a === n && z.b === q[i])); if (seen[n] >= 0 || (k >= 0 && k >= blockFrom)) continue; seen[n] = seen[q[i]] + 1; q.push(n); } return seen; }
  function build() {
    open = Array(C * R).fill(0); const seenC = new Uint8Array(C * R), stack = [Math.floor(Math.random() * C * R)]; seenC[stack[0]] = 1;
    while (stack.length) { const c = stack[stack.length - 1], opts = [0, 1, 2, 3].filter(d => { const n = step(c, d); return n >= 0 && !seenC[n]; }); if (!opts.length) { stack.pop(); continue; } const d = api.pick(opts), n = step(c, d); open[c] |= 1 << d; open[n] |= 1 << ((d + 2) % 4); seenC[n] = 1; stack.push(n); }
    doors = []; keys = []; pos = Math.floor(Math.random() * C) + (R - 1) * C;
    const far = reach(pos, 99); exit = 0; for (let c = 0; c < C * R; c++) if (far[c] > far[exit]) exit = c;
    const path = [exit]; while (path[0] !== pos) { const c = path[0]; for (let d = 0; d < 4; d++) { const n = step(c, d); if ((open[c] >> d & 1) && far[n] === far[c] - 1) { path.unshift(n); break; } } }
    if (path.length < 12) return build();   // too short a way out to hold the doors
    const nd = Math.min(3, 1 + level), L = path.length - 1;
    for (let k = 0; k < nd; k++) { const e = Math.max(1, Math.min(L - 1, Math.floor(L * (k + 1) / (nd + 1)))); doors.push({ a: path[e], b: path[e + 1], open: false }); }
    for (let k = 0; k < nd; k++) {
      const now = reach(pos, k), before = k ? reach(pos, k - 1) : null, used = c => c === pos || keys.some(q => q.c === c);
      let cand = []; for (let c = 0; c < C * R; c++) if (now[c] >= 0 && !used(c) && (!before || before[c] < 0)) cand.push(c);
      if (!cand.length) for (let c = 0; c < C * R; c++) if (now[c] >= 0 && !used(c)) cand.push(c);
      const ends = cand.filter(c => [0, 1, 2, 3].filter(d => open[c] >> d & 1).length === 1 && !path.includes(c)); keys.push({ c: api.pick(ends.length ? ends : cand), got: false });
    }
    trail = []; prog = 0; queued = -1; lock = .35; steps = 0; hint = ''; hintT = 0;
  }
  build();
  // one press runs to the next junction, key, door or dead end
  function go(d) {
    if (over || lock > 0) return false; if (trail.length) { queued = d; return false; }
    const run = [pos]; let c = pos, dir = d;
    for (let n = 0; n < 40; n++) {
      if (!(open[c] >> dir & 1)) break; const nx = step(c, dir), k = doorAt(c, nx);
      if (k >= 0) { if (!keys[k].got) { if (run.length === 1) { hint = 'Find the ' + NAME[k] + ' key'; hintT = 1.6; } break; } doors[k].open = true; api.sfx('star'); api.fx.text(w() / 2, h() * .3, NAME[k][0].toUpperCase() + NAME[k].slice(1) + ' door open', TINT[k], 20); }
      c = nx; run.push(c); const kk = keys.findIndex(q => q.c === c && !q.got); if (kk >= 0) { keys[kk].got = true; api.sfx('pop'); break; }
      if (c === exit) break; const outs = [0, 1, 2, 3].filter(q => (open[c] >> q & 1) && q !== (dir + 2) % 4); if (outs.length !== 1) break; dir = outs[0];
    }
    if (run.length === 1) { api.note(160, .05, .03); return false; }
    pos = c; trail = run; prog = 0; steps += run.length - 1; api.note(420, .04, .03);
    if (pos === exit) { level++; const pts = 20 + Math.min(15, Math.floor(left / 8)); api.add(pts); api.sfx('win'); api.fx.text(w() / 2, h() / 2, 'Vault cleared! +' + pts, '#ffd23f', 24); left = Math.min(150, left + 35); lock = 1.3; api.after(1200, build); }
    return true;
  }
  const geo = () => { const W = w(), H = h(), top = 44, s = Math.min((W - 20) / C, (H - top - 16) / R); return { s, ox: (W - s * C) / 2, oy: top + (H - top - 10 - s * R) / 2 }; };
  const centre = c => { const g = geo(); return [g.ox + (c % C + .5) * g.s, g.oy + (Math.floor(c / C) + .5) * g.s]; };
  function here() { if (!trail.length) return centre(pos); const i = Math.min(trail.length - 2, Math.floor(prog)), f = Math.min(1, prog - i), [x0, y0] = centre(trail[i]), [x1, y1] = centre(trail[i + 1]); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]; }
  api.tap((x, y) => { const [px, py] = centre(pos), dx = x - px, dy = y - py; if (Math.hypot(dx, dy) < 6) return; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3)); });
  api.key((k, e) => { const d = KEYS.indexOf(k) >= 0 ? KEYS.indexOf(k) : ['d', 's', 'a', 'w'].indexOf(k.toLowerCase()); if (d >= 0) { e.preventDefault(); go(d); } });
  function plan() {
    // shortest list of single steps to the way out, picking up keys on the way
    const start = pos * 8 + keys.reduce((m, q, i) => m | (q.got ? 1 << i : 0), 0), prev = new Map([[start, null]]), q = [start];
    for (let i = 0; i < q.length; i++) { const s = q[i], c = s >> 3, m = s & 7; if (c === exit) { const out = []; let z = s; while (prev.get(z)) { out.unshift(prev.get(z)[1]); z = prev.get(z)[0]; } return out; }
      for (let d = 0; d < 4; d++) { if (!(open[c] >> d & 1)) continue; const n = step(c, d), k = doors.findIndex(z => (z.a === c && z.b === n) || (z.a === n && z.b === c)); if (k >= 0 && !doors[k].open && !(m >> k & 1)) continue; const kk = keys.findIndex(z => z.c === n), ns = n * 8 + (kk >= 0 ? m | 1 << kk : m); if (!prev.has(ns)) { prev.set(ns, [s, d]); q.push(ns); } } }
    return [];
  }
  api.probe = () => ({ pos, exit, C, R, level, steps, busy: lock > 0 || trail.length > 0, over, left, keys: keys.map(q => ({ ...q })), doors: doors.map(q => ({ ...q })), keyNames: KEYS, at: centre(pos), cell: geo().s, get plan() { return lock > 0 || over ? [] : plan(); } });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, g = geo(), s = g.s; t += dt; hintT = Math.max(0, hintT - dt);
    if (trail.length) { prog += dt * 15; if (prog >= trail.length - 1) { trail = []; if (queued >= 0) { const d = queued; queued = -1; go(d); } } }
    if (!over) { lock = Math.max(0, lock - dt); if (lock <= 0) left -= dt; if (left <= 0) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You cleared ${level} vault${level === 1 ? '' : 's'}. Keys hide in dead ends: check the side passages before the door.`)); } }
    api.bg(ctx, W, H);
    // the vault floor: a heavy steel plate with a lit rim, bolts in the corners and two-tone tiles with a worn top edge
    { const pg = ctx.createLinearGradient(g.ox, g.oy, g.ox + s * C, g.oy + s * R); pg.addColorStop(0, dark ? '#151b4a' : '#f6f8ff'); pg.addColorStop(1, dark ? '#070a1e' : '#c7cfee'); ctx.fillStyle = 'rgba(0,0,20,.3)'; api.rr(ctx, g.ox - 6, g.oy - 2, s * C + 12, s * R + 12, 14); ctx.fill();
      ctx.fillStyle = pg; api.rr(ctx, g.ox - 6, g.oy - 6, s * C + 12, s * R + 12, 14); ctx.fill(); ctx.strokeStyle = dark ? 'rgba(160,180,255,.3)' : 'rgba(60,70,140,.35)'; ctx.lineWidth = 1.5; api.rr(ctx, g.ox - 6, g.oy - 6, s * C + 12, s * R + 12, 14); ctx.stroke(); }
    for (let c = 0; c < C * R; c++) { const x = g.ox + (c % C) * s, y = g.oy + Math.floor(c / C) * s, alt = (c % C + Math.floor(c / C)) % 2; ctx.fillStyle = dark ? (alt ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.03)') : (alt ? 'rgba(40,50,120,.09)' : 'rgba(40,50,120,.04)'); api.rr(ctx, x + 3, y + 3, s - 6, s - 6, s * .18); ctx.fill(); ctx.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.7)'; ctx.fillRect(x + s * .22, y + 3.5, s * .56, 1); }
    ctx.fillStyle = dark ? 'rgba(190,200,255,.5)' : 'rgba(70,80,150,.5)'; for (const [bx, by] of [[g.ox - 1, g.oy - 1], [g.ox + s * C + 1, g.oy - 1], [g.ox - 1, g.oy + s * R + 1], [g.ox + s * C + 1, g.oy + s * R + 1]]) { ctx.beginPath(); ctx.arc(bx, by, 2, 0, 7); ctx.fill(); }
    // the way out
    { const [x, y] = centre(exit);
      // an open hatch under the rings: green light spilling out of a dark shaft
      const eg = ctx.createRadialGradient(x, y, s * .05, x, y, s * .46); eg.addColorStop(0, 'rgba(61,220,132,.55)'); eg.addColorStop(1, 'rgba(61,220,132,0)'); ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(x, y, s * .46, 0, 7); ctx.fill(); ctx.fillStyle = dark ? '#04140c' : '#0c3a22'; ctx.beginPath(); ctx.arc(x, y, s * .1, 0, 7); ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(61,220,132,${.9 - i * .25})`; ctx.lineWidth = 3; ctx.shadowColor = '#3ddc84'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(x, y, s * (.14 + i * .09), t * (2 + i) + i, t * (2 + i) + i + 4.4); ctx.stroke(); } ctx.shadowBlur = 0; }
    // walls
    ctx.strokeStyle = dark ? `hsl(${(hue + 210) % 360},85%,68%)` : `hsl(${(hue + 210) % 360},60%,38%)`; ctx.lineWidth = Math.max(2.5, s * .08); ctx.lineCap = 'round';
    // walls are raised bars: a shadow on the floor, the bar itself, then a bright line along its top
    const wallCol = ctx.strokeStyle, wallW = ctx.lineWidth;
    for (let pass = 0; pass < 3; pass++) {
    ctx.save(); if (pass === 0) { ctx.translate(1.5, 3); ctx.strokeStyle = 'rgba(0,0,20,.35)'; ctx.lineWidth = wallW + 1; } else if (pass === 1) { ctx.strokeStyle = wallCol; ctx.lineWidth = wallW; ctx.shadowColor = wallCol; ctx.shadowBlur = dark ? 7 : 0; } else { ctx.translate(-.5, -wallW * .22); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(1, wallW * .25); }
    ctx.beginPath();
    for (let c = 0; c < C * R; c++) { const x = g.ox + (c % C) * s, y = g.oy + Math.floor(c / C) * s; if (!(open[c] & 1)) { ctx.moveTo(x + s, y); ctx.lineTo(x + s, y + s); } if (!(open[c] & 2)) { ctx.moveTo(x, y + s); ctx.lineTo(x + s, y + s); } if (c % C === 0) { ctx.moveTo(x, y); ctx.lineTo(x, y + s); } if (c < C) { ctx.moveTo(x, y); ctx.lineTo(x + s, y); } }
    ctx.stroke(); ctx.restore(); }
    ctx.shadowBlur = 0;
    // doors and keys
    doors.forEach((d, k) => { if (d.open) return; const [x0, y0] = centre(d.a), [x1, y1] = centre(d.b), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, vert = y0 === y1; ctx.fillStyle = TINT[k]; ctx.shadowColor = TINT[k]; ctx.shadowBlur = 12; api.rr(ctx, mx - (vert ? s * .09 : s * .42), my - (vert ? s * .42 : s * .09), vert ? s * .18 : s * .84, vert ? s * .84 : s * .18, s * .08); ctx.fill(); ctx.shadowBlur = 0;
      // a barred gate: dark slots, a shine along one edge, and a round lock plate with a keyhole
      ctx.fillStyle = 'rgba(0,0,30,.3)'; for (const o of [-.28, -.15, .15, .28]) ctx.fillRect(mx + (vert ? -s * .09 : o * s - 1), my + (vert ? o * s - 1 : -s * .09), vert ? s * .18 : 2, vert ? 2 : s * .18);
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(mx - (vert ? s * .07 : s * .38), my - (vert ? s * .38 : s * .07), vert ? 1.5 : s * .76, vert ? s * .76 : 1.5);
      ctx.fillStyle = '#0b0e24'; ctx.beginPath(); ctx.arc(mx, my, s * .11, 0, 7); ctx.fill(); ctx.fillStyle = TINT[k]; ctx.beginPath(); ctx.arc(mx, my, s * .075, 0, 7); ctx.fill();
      ctx.fillStyle = '#0b0e24'; ctx.beginPath(); ctx.arc(mx, my - s * .015, s * .028, 0, 7); ctx.fill(); ctx.fillRect(mx - s * .012, my, s * .024, s * .05); });
    keys.forEach((q, k) => { if (q.got) return; const [x, y] = centre(q.c), b = Math.sin(t * 3 + k) * s * .04;
      // each key floats over its own shadow
      ctx.fillStyle = 'rgba(0,0,20,.3)'; ctx.beginPath(); ctx.ellipse(x + s * .04, y + s * .3, s * .2 - b, s * .05, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = TINT[k]; ctx.fillStyle = TINT[k]; ctx.shadowColor = TINT[k]; ctx.shadowBlur = 12; ctx.lineWidth = s * .09; ctx.beginPath(); ctx.arc(x - s * .12, y + b, s * .12, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y + b); ctx.lineTo(x + s * .26, y + b); ctx.moveTo(x + s * .2, y + b); ctx.lineTo(x + s * .2, y + b + s * .12); ctx.moveTo(x + s * .11, y + b); ctx.lineTo(x + s * .11, y + b + s * .08); ctx.stroke(); ctx.shadowBlur = 0;
      // a shine on the ring and a four-point sparkle that winks
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = s * .025; ctx.beginPath(); ctx.arc(x - s * .12, y + b, s * .12, 3.4, 4.6); ctx.stroke();
      const tw = Math.max(0, Math.sin(t * 2.4 + k * 2)) * s * .1; if (tw > .5) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + s * .22, y + b - s * .2 - tw); ctx.lineTo(x + s * .22 + tw * .25, y + b - s * .2 - tw * .25); ctx.lineTo(x + s * .22 + tw, y + b - s * .2); ctx.lineTo(x + s * .22 + tw * .25, y + b - s * .2 + tw * .25); ctx.lineTo(x + s * .22, y + b - s * .2 + tw); ctx.lineTo(x + s * .22 - tw * .25, y + b - s * .2 + tw * .25); ctx.lineTo(x + s * .22 - tw, y + b - s * .2); ctx.lineTo(x + s * .22 - tw * .25, y + b - s * .2 - tw * .25); ctx.closePath(); ctx.fill(); } });
    // you
    const [px, py] = here(), r = s * .26, gr = ctx.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, `hsl(${(hue + 230) % 360},95%,66%)`); gr.addColorStop(1, `hsl(${(hue + 230) % 360},85%,38%)`);
    // your shadow on the floor
    ctx.fillStyle = 'rgba(0,0,20,.32)'; ctx.beginPath(); ctx.ellipse(px + 1, py + r * .95, r * .85, r * .28, 0, 0, 7); ctx.fill();
    ctx.fillStyle = gr; ctx.shadowColor = `hsl(${(hue + 230) % 360},95%,62%)`; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    // a rim, and two eyes that look the way you are running and blink now and then
    { let ex = 0, ey = 0; if (trail.length > 1) { const i = Math.min(trail.length - 2, Math.floor(prog)), [ax, ay] = centre(trail[i]), [bx, by] = centre(trail[i + 1]); ex = Math.sign(bx - ax); ey = Math.sign(by - ay); }
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, r - .75, 0, 7); ctx.stroke();
      const blink = (t % 3.2) < .12 ? .15 : 1; for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(px + sd * r * .36 + ex * r * .12, py - r * .08 + ey * r * .12, r * .23, r * .27 * blink, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#0b0e24'; ctx.beginPath(); ctx.ellipse(px + sd * r * .36 + ex * r * .22, py - r * .08 + ey * r * .2, r * .11, r * .13 * blink, 0, 0, 7); ctx.fill(); } }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Vault ' + (level + 1), 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = hintT > 0 ? '#ff5470' : left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(hintT > 0 ? hint : Math.max(0, Math.ceil(left)) + ' s', W / 2, 20);
    keys.forEach((q, k) => { const x = W - 22 - (keys.length - 1 - k) * 24; ctx.globalAlpha = q.got ? 1 : .28; ctx.fillStyle = TINT[k]; ctx.beginPath(); ctx.arc(x, 20, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#0b0e24'; ctx.beginPath(); ctx.arc(x, 20, 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1; });
  });
} });
