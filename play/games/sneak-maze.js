/* Sneak Maze · ZBZGames™ original. Slip past the patrol lights, lift the three gems and get out without being seen. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const C = 7, R = 9, BEAT = .5, DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], KEYS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
  let wall = [], pos = 0, start = 0, exit = 0, gems = [], guards = [], level = 0, lives = 3, left = 100, over = false, lock = 0, beatT = 0, t = 0, moved = 0, from = 0, slide = 1, flash = 0, cool = 0;
  // Speed: the frame, floor and walls only change with the level, the size or the theme, so they are painted once on a canvas of their own
  // and laid down in one go each frame; glows are kept the same way. With no spare canvas all of it is drawn straight, as it always was.
  const SP = new Map(); let can = typeof document === 'object' && !!document.createElement, layKey = '', dp = 1, gen = 0, cone = null, coneS = 0;
  function stamp(key, x0, y0, x1, y1, draw, ax, ay) {
    let sp = SP.get(key);
    if (!sp) { const cv = document.createElement('canvas'), k = cv.getContext && cv.getContext('2d'); if (!k) { can = false; return null; }
      ax = ax || 0; ay = ay || 0; x0 = Math.floor((ax + x0 - 1) * dp) / dp - ax; y0 = Math.floor((ay + y0 - 1) * dp) / dp - ay;      // lands on whole pixels when put back at ax, ay
      cv.width = Math.max(1, Math.ceil((x1 + 1 - x0) * dp)); cv.height = Math.max(1, Math.ceil((y1 + 1 - y0) * dp)); k.setTransform(dp, 0, 0, dp, -x0 * dp, -y0 * dp); draw(k);
      sp = { cv, x: x0, y: y0, w: cv.width / dp, h: cv.height / dp }; SP.set(key, sp); }
    return sp;
  }
  // lays the kept glow of a shape under the place it is about to be drawn; says no when the shape must cast its own
  const glow = (key, e, x, y, draw, still) => { const sp = can && stamp(key, -e, -e, e, e, draw, still ? x : 0, still ? y : 0); if (sp) ctx.drawImage(sp.cv, x + sp.x, y + sp.y, sp.w, sp.h); return !!sp; };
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
    pos = from = start; slide = 1; lock = .4; beatT = 0; gen++;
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
  // one floor square without its tint: checkered marble with a bevel, and the shade of a block above it
  function tile(ctx, c, x, y, s, dark) {
    ctx.fillStyle = (c % C + Math.floor(c / C)) % 2 ? (dark ? '#1b2050' : '#e6e9f8') : (dark ? '#151a42' : '#f7f8fe'); ctx.fillRect(x + .5, y + .5, s - 1, s - 1);
    ctx.fillStyle = dark ? 'rgba(160,170,255,.09)' : 'rgba(255,255,255,.9)'; ctx.fillRect(x + .5, y + .5, s - 1, 1.5); ctx.fillStyle = dark ? 'rgba(0,0,0,.3)' : 'rgba(40,50,120,.12)'; ctx.fillRect(x + .5, y + s - 2, s - 1, 1.5);
    if (wall[c - C] && c >= C) { ctx.fillStyle = 'rgba(0,0,30,.22)'; ctx.fillRect(x + .5, y + .5, s - 1, s * .16); }
  }
  function board(ctx, g, dark, hue) {
    const s = g.s, wh = (hue + 220) % 360, w0 = dark ? `hsl(${wh},45%,34%)` : `hsl(${wh},40%,62%)`, w1 = dark ? `hsl(${wh},45%,20%)` : `hsl(${wh},40%,48%)`;
    ctx.fillStyle = dark ? 'rgba(8,10,30,.75)' : 'rgba(255,255,255,.65)'; api.rr(ctx, g.ox - 6, g.oy - 6, s * C + 12, s * R + 12, 14); ctx.fill();
    // the gallery: a heavy frame with a drop shadow round a polished floor
    { const fr = ctx.createLinearGradient(g.ox, g.oy, g.ox + s * C, g.oy + s * R); fr.addColorStop(0, dark ? '#4a5196' : '#c9cff0'); fr.addColorStop(.5, dark ? '#23285e' : '#8e97cc'); fr.addColorStop(1, dark ? '#3a4084' : '#b4bbe6');
      ctx.fillStyle = fr; ctx.shadowColor = 'rgba(0,0,30,.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; api.rr(ctx, g.ox - 9, g.oy - 9, s * C + 18, s * R + 18, 16); ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = dark ? '#0d1030' : '#f4f5fd'; api.rr(ctx, g.ox - 3, g.oy - 3, s * C + 6, s * R + 6, 9); ctx.fill(); }
    for (let c = 0; c < C * R; c++) {
      const x = g.ox + (c % C) * s, y = g.oy + Math.floor(c / C) * s;
      if (wall[c]) { const gr = ctx.createLinearGradient(x, y, x, y + s); gr.addColorStop(0, w0); gr.addColorStop(1, w1); ctx.fillStyle = gr; api.rr(ctx, x + 2, y + 2, s - 4, s - 4, s * .2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.12)'; api.rr(ctx, x + 5, y + 4, s - 10, s * .2, s * .1); ctx.fill();
        // a raised block: dark front face below, a lighter top, then a show case, a crate or a plain plinth
        ctx.fillStyle = 'rgba(0,0,30,.35)'; api.rr(ctx, x + 2, y + s * .78, s - 4, s * .22 - 2, s * .1); ctx.fill();
        ctx.strokeStyle = dark ? 'rgba(190,200,255,.3)' : 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2; api.rr(ctx, x + s * .12, y + s * .1, s * .76, s * .6, s * .1); ctx.stroke();
        if (c % 3 === 0) { ctx.fillStyle = dark ? 'rgba(86,224,255,.16)' : 'rgba(255,255,255,.45)'; api.rr(ctx, x + s * .18, y + s * .16, s * .64, s * .48, s * .07); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + s * .26, y + s * .5); ctx.lineTo(x + s * .46, y + s * .24); ctx.moveTo(x + s * .4, y + s * .54); ctx.lineTo(x + s * .52, y + s * .38); ctx.stroke(); ctx.fillStyle = `hsl(${(c * 47) % 360},70%,65%)`; ctx.beginPath(); ctx.arc(x + s * .62, y + s * .44, s * .08, 0, 7); ctx.fill(); }
        else if (c % 3 === 1) { ctx.strokeStyle = 'rgba(0,0,30,.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + s * .12, y + s * .1); ctx.lineTo(x + s * .88, y + s * .7); ctx.moveTo(x + s * .88, y + s * .1); ctx.lineTo(x + s * .12, y + s * .7); ctx.stroke(); }
        else { ctx.fillStyle = dark ? 'rgba(190,200,255,.35)' : 'rgba(255,255,255,.75)'; for (const q of [[.2, .18], [.8, .18], [.2, .62], [.8, .62]]) { ctx.beginPath(); ctx.arc(x + s * q[0], y + s * q[1], s * .03, 0, 7); ctx.fill(); } }
        continue; }
      tile(ctx, c, x, y, s, dark); ctx.fillStyle = dark ? 'rgba(255,255,255,.04)' : 'rgba(40,50,120,.06)'; api.rr(ctx, x + 2, y + 2, s - 4, s - 4, s * .18); ctx.fill();
    }
  }
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, g = geo(), s = g.s; t += dt; flash = Math.max(0, flash - dt * 3); slide = Math.min(1, slide + dt * 11); cool = Math.max(0, cool - dt);
    if (!over) {
      lock = Math.max(0, lock - dt);
      if (lock <= 0) { left -= dt; beatT += dt; while (beatT >= BEAT) { beatT -= BEAT; for (const gd of guards) [gd.i, gd.dir] = advance(gd, gd.i, gd.dir); look(); } }
      if (left <= 0 && !over) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You cleared ${level} floor${level === 1 ? '' : 's'}. Wait beside a patrol's path and cross just after it turns away.`)); }
    }
    api.bg(ctx, W, H);
    { const m = typeof ctx.getTransform === 'function' && ctx.getTransform(); dp = m && m.a > 0 ? m.a : 1; }
    const key = W + '|' + H + '|' + dp + '|' + dark + '|' + hue + '|' + gen; if (key !== layKey) { layKey = key; SP.clear(); }
    { const e = 42 / dp + 9, lay = can && stamp('lay', g.ox - e, g.oy - e, g.ox + s * C + e, g.oy + s * R + e, k => board(k, g, dark, hue)); if (lay) ctx.drawImage(lay.cv, lay.x, lay.y, lay.w, lay.h); else board(ctx, g, dark, hue); }
    // only the squares a patrol lights, or is about to, are painted afresh over the kept floor
    const lit = danger(0), soon = danger(1), hot = `rgba(255,84,112,${.42 + Math.sin(t * 8) * .08})`;
    const tint = (c, col) => { const x = g.ox + (c % C) * s, y = g.oy + Math.floor(c / C) * s; tile(ctx, c, x, y, s, dark); ctx.fillStyle = col; api.rr(ctx, x + 2, y + 2, s - 4, s - 4, s * .18); ctx.fill(); };
    for (const c of soon) if (!lit.has(c)) tint(c, 'rgba(255,210,63,.16)'); for (const c of lit) tint(c, hot);
    // the way out: shut until every gem is lifted
    { const [x, y] = centre(exit), openNow = gems.every(q => q.got), col = openNow ? '#3ddc84' : (dark ? '#59608f' : '#8b93c4'); /* the door itself: a steel leaf with a sill, bright light spilling in once it is open */ ctx.fillStyle = openNow ? (dark ? '#0f3a2a' : '#dcf9e8') : (dark ? '#141838' : '#eceefa'); api.rr(ctx, x - s * .3, y - s * .34, s * .6, s * .68, s * .12); ctx.fill();
      if (openNow) { const dg = ctx.createRadialGradient(x, y, s * .05, x, y, s * .6); dg.addColorStop(0, `rgba(61,220,132,${.4 + .15 * Math.sin(t * 4)})`); dg.addColorStop(1, 'rgba(61,220,132,0)'); ctx.fillStyle = dg; ctx.fillRect(x - s * .5, y - s * .5, s, s); }
      else { ctx.fillStyle = col; ctx.globalAlpha = .5; for (const q of [-.22, .22]) { ctx.beginPath(); ctx.arc(x + s * q, y - s * .26, s * .025, 0, 7); ctx.arc(x + s * q, y + s * .26, s * .025, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
      if (openNow && !glow('door', s * .34 + 2 + 19 / dp, x, y, k => { k.strokeStyle = col; k.lineWidth = 3; k.shadowColor = col; k.shadowBlur = 12; api.rr(k, -s * .3, -s * .34, s * .6, s * .68, s * .12); k.stroke(); }, true)) { ctx.shadowColor = col; ctx.shadowBlur = 12; } ctx.strokeStyle = col; ctx.lineWidth = 3; api.rr(ctx, x - s * .3, y - s * .34, s * .6, s * .68, s * .12); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.font = `700 ${Math.round(s * .26)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(openNow ? 'OUT' : '🔒', x, y + 1); }
    gems.forEach((q, k) => { if (q.got) return; const [x, y] = centre(q.c), r = s * .2, b = Math.sin(t * 3 + k * 2) * s * .04;
      /* a velvet cushion and a pool of light under each gem */ ctx.fillStyle = 'rgba(255,210,63,.14)'; ctx.beginPath(); ctx.arc(x, y, s * .42, 0, 7); ctx.fill(); ctx.fillStyle = dark ? '#5a2350' : '#b0457f'; ctx.beginPath(); ctx.ellipse(x, y + s * .28, s * .24, s * .08, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(0,0,30,.3)'; ctx.beginPath(); ctx.ellipse(x, y + s * .27, s * .13 - b, s * .04, 0, 0, 7); ctx.fill();
      if (!glow('gem', r + 19 / dp, x, y + b, k => { k.fillStyle = '#ffd23f'; k.shadowColor = '#ffd23f'; k.shadowBlur = 12; k.beginPath(); k.moveTo(0, -r); k.lineTo(r * .8, 0); k.lineTo(0, r); k.lineTo(-r * .8, 0); k.closePath(); k.fill(); })) { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12; } ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x, y - r + b); ctx.lineTo(x + r * .8, y + b); ctx.lineTo(x, y + r + b); ctx.lineTo(x - r * .8, y + b); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(x, y - r + b); ctx.lineTo(x + r * .3, y + b); ctx.lineTo(x - r * .3, y + b); ctx.closePath(); ctx.fill();
      /* cut facets, a darker lower half and a twinkle */ ctx.fillStyle = 'rgba(190,110,0,.35)'; ctx.beginPath(); ctx.moveTo(x + r * .8, y + b); ctx.lineTo(x, y + r + b); ctx.lineTo(x + r * .3, y + b); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(140,80,0,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - r * .8, y + b); ctx.lineTo(x + r * .8, y + b); ctx.moveTo(x - r * .3, y + b); ctx.lineTo(x, y + r + b); ctx.lineTo(x + r * .3, y + b); ctx.stroke();
      { const tw = Math.max(0, Math.sin(t * 2.5 + k * 2.1)) * r * .5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + r * .45 - tw, y - r * .55 + b); ctx.lineTo(x + r * .45 + tw, y - r * .55 + b); ctx.moveTo(x + r * .45, y - r * .55 + b - tw); ctx.lineTo(x + r * .45, y - r * .55 + b + tw); ctx.stroke(); } });
    // patrols, gliding between beats
    for (const gd of guards) {
      const [ni] = advance(gd, gd.i, gd.dir), f = lock > 0 ? 0 : Math.max(0, beatT / BEAT - .6) / .4, [x0, y0] = centre(gd.cells[gd.i]), [x1, y1] = centre(gd.cells[ni]), x = x0 + (x1 - x0) * f * .5, y = y0 + (y1 - y0) * f * .5, r = s * .27, ang = gd.axis ? (gd.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (gd.dir > 0 ? 0 : Math.PI);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (coneS !== s) { coneS = s; cone = ctx.createLinearGradient(0, 0, s * 2.3, 0); cone.addColorStop(0, 'rgba(255,120,120,.4)'); cone.addColorStop(1, 'rgba(255,120,120,0)'); } ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 2.3, -s * .42); ctx.lineTo(s * 2.3, s * .42); ctx.closePath(); ctx.fill();
      /* the patrol robot: a floor shadow and two rubber tracks under its body */ ctx.fillStyle = 'rgba(0,0,30,.3)'; ctx.beginPath(); ctx.arc(-r * .1, r * .15, r * 1.15, 0, 7); ctx.fill(); ctx.fillStyle = dark ? '#0c0f2c' : '#2b3266'; api.rr(ctx, -r * .9, -r * 1.22, r * 1.8, r * .4, r * .2); ctx.fill(); api.rr(ctx, -r * .9, r * .82, r * 1.8, r * .4, r * .2); ctx.fill();
      if (!glow('bot', r + 16 / dp, 0, 0, k => { k.fillStyle = dark ? '#2a3170' : '#5d68a8'; k.shadowColor = '#ff5470'; k.shadowBlur = 10; api.rr(k, -r, -r, r * 2, r * 2, r * .5); k.fill(); })) { ctx.shadowColor = '#ff5470'; ctx.shadowBlur = 10; } ctx.fillStyle = dark ? '#2a3170' : '#5d68a8'; api.rr(ctx, -r, -r, r * 2, r * 2, r * .5); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#ff5470'; ctx.beginPath(); ctx.arc(r * .35, 0, r * .36, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * .45, -r * .08, r * .13, 0, 7); ctx.fill();
      /* robot detail: a lit shell edge, a lens ring, a back panel with a blinking lamp and a lamp housing in front */ ctx.strokeStyle = dark ? 'rgba(170,180,255,.55)' : 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; api.rr(ctx, -r * .88, -r * .88, r * 1.76, r * 1.76, r * .42); ctx.stroke();
      ctx.strokeStyle = dark ? '#0c0f2c' : '#2b3266'; ctx.lineWidth = Math.max(1.5, r * .12); ctx.beginPath(); ctx.arc(r * .35, 0, r * .42, 0, 7); ctx.stroke();
      ctx.fillStyle = dark ? '#151a48' : '#434c8e'; api.rr(ctx, -r * .78, -r * .5, r * .5, r, r * .15); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.globalAlpha = .5 + .5 * Math.sin(t * 6 + gd.cells[0]); ctx.beginPath(); ctx.arc(-r * .53, -r * .22, r * .1, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(-r * .53, r * .22, r * .1, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd9d9'; api.rr(ctx, r * .92, -r * .28, r * .16, r * .56, r * .08); ctx.fill(); ctx.restore();
    }
    // you
    const [fx, fy] = centre(from), [tx, ty] = centre(pos), px = fx + (tx - fx) * slide, py = fy + (ty - fy) * slide, r = s * .25, gr = ctx.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, `hsl(${hue},95%,66%)`); gr.addColorStop(1, `hsl(${hue},85%,38%)`);
    // your shadow on the floor
    ctx.fillStyle = 'rgba(0,0,30,.28)'; ctx.beginPath(); ctx.ellipse(px, py + r * .95, r * .85, r * .28, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = lock > 0 && !over ? .5 + Math.sin(t * 20) * .3 : 1; if (!glow('you', r + 19 / dp, px, py, k => { const kg = k.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); kg.addColorStop(0, '#ffffff'); kg.addColorStop(.45, `hsl(${hue},95%,66%)`); kg.addColorStop(1, `hsl(${hue},85%,38%)`); k.fillStyle = kg; k.shadowColor = `hsl(${hue},95%,62%)`; k.shadowBlur = 12; k.beginPath(); k.arc(0, 0, r, 0, 7); k.fill(); })) { ctx.shadowColor = `hsl(${hue},95%,62%)`; ctx.shadowBlur = 12; } ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    // the sneak: a dark cap, a mask with two eyes that look the way you last moved and blink, and a little loot bag
    { const lx = Math.sign(tx - fx) * r * .12, ly = Math.sign(ty - fy) * r * .1, bl = Math.sin(t * 1.7) > .97 ? .15 : 1;
      ctx.fillStyle = '#12163a'; ctx.beginPath(); ctx.arc(px, py, r, Math.PI * 1.08, Math.PI * 1.92); ctx.closePath(); ctx.fill();
      api.rr(ctx, px - r * .92, py - r * .3, r * 1.84, r * .5, r * .25); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(px - r * .36 + lx, py - r * .05 + ly, r * .17, r * .17 * bl, 0, 0, 7); ctx.ellipse(px + r * .36 + lx, py - r * .05 + ly, r * .17, r * .17 * bl, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#12163a'; ctx.beginPath(); ctx.arc(px - r * .36 + lx * 1.6, py - r * .05 + ly * 1.6, r * .07 * bl, 0, 7); ctx.arc(px + r * .36 + lx * 1.6, py - r * .05 + ly * 1.6, r * .07 * bl, 0, 7); ctx.fill();
      ctx.strokeStyle = `hsl(${hue},85%,30%)`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke();
      const got = gems.filter(q => q.got).length; if (got) { ctx.fillStyle = dark ? '#8a6a3a' : '#a37c44'; ctx.beginPath(); ctx.arc(px + r * .85, py + r * .6, r * (.3 + got * .06), 0, 7); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(px + r * .85, py + r * .32 - got * r * .05, r * .1, 0, 7); ctx.fill(); } }
    ctx.globalAlpha = 1;
    if (flash > 0) { ctx.fillStyle = `rgba(255,84,112,${flash * .28})`; ctx.fillRect(0, 0, W, H); }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Floor ' + (level + 1) + '  ' + '♥'.repeat(Math.max(0, lives)), 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 20); ctx.textAlign = 'right'; ctx.fillStyle = '#ffd23f'; ctx.fillText('◆ ' + gems.filter(q => q.got).length + ' / 3', W - 14, 20);
  });
} });
