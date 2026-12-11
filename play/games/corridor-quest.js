/* Corridor Quest · ZBZGames™ original. A first-person maze: walk the glowing corridors, pick up crystals and find the portal before the clock runs out. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const keys = {};
  let map = [], seen = [], N = 0, px = 1.5, py = 1.5, pa = 0, level = 0, timeLeft = 70, gems = [], goal = { x: 1.5, y: 1.5 }, lock = false, t = 0, found = 0, walk = 0, stick = null, flash = 0;
  const open = (x, y) => y >= 0 && x >= 0 && y < N && x < N && map[y][x] === 0;
  function build() {
    const cells = Math.min(4 + level, 9); N = cells * 2 + 1;
    map = Array.from({ length: N }, () => Array(N).fill(1));
    seen = Array.from({ length: N }, () => Array(N).fill(false));
    const st = [[0, 0]], done = new Set(['0,0']); map[1][1] = 0;
    while (st.length) {
      const [cx, cy] = st[st.length - 1];
      const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; return nx >= 0 && ny >= 0 && nx < cells && ny < cells && !done.has(nx + ',' + ny); });
      if (!opts.length) { st.pop(); continue; }
      const [dx, dy] = api.pick(opts), nx = cx + dx, ny = cy + dy;
      map[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = 0; map[ny * 2 + 1][nx * 2 + 1] = 0; done.add(nx + ',' + ny); st.push([nx, ny]);
    }
    // open a few extra doorways so there is more than one way round
    for (let i = 0; i < cells; i++) { const a = 2 + 2 * Math.floor(Math.random() * (cells - 1)), b = 1 + 2 * Math.floor(Math.random() * cells); if (Math.random() < .5) map[b][a] = 0; else map[a][b] = 0; }
    // the portal sits in the cell farthest from the start
    const dist = Array.from({ length: N }, () => Array(N).fill(-1)); dist[1][1] = 0; const q = [[1, 1]]; let far = [1, 1];
    while (q.length) { const [x, y] = q.shift(); if (dist[y][x] > dist[far[1]][far[0]] && x % 2 && y % 2) far = [x, y]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(x + dx, y + dy) && dist[y + dy][x + dx] < 0) { dist[y + dy][x + dx] = dist[y][x] + 1; q.push([x + dx, y + dy]); } }
    goal = { x: far[0] + .5, y: far[1] + .5 };
    gems = [];
    const spots = []; for (let y = 1; y < N; y += 2) for (let x = 1; x < N; x += 2) if ((x > 1 || y > 1) && (x !== far[0] || y !== far[1])) spots.push([x, y]);
    for (let i = 0; i < Math.min(spots.length, 3 + level); i++) { const k = Math.floor(Math.random() * spots.length), [x, y] = spots.splice(k, 1)[0]; gems.push({ x: x + .5, y: y + .5, got: false }); }
    px = 1.5; py = 1.5; pa = open(2, 1) ? 0 : Math.PI / 2; lock = false;
  }
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); });
  api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { stick = null; for (const k in keys) keys[k] = false; });
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  api.on(api.stage, 'pointerdown', e => { const [x, y] = at(e); stick = { x0: x, y0: y, x, y }; });
  api.on(api.stage, 'pointermove', e => { if (stick) { const [x, y] = at(e); stick.x = x; stick.y = y; } });
  api.on(window, 'pointerup', () => { stick = null; }); api.on(window, 'pointercancel', () => { stick = null; });
  api.probe = () => ({ px, py, pa, N, map, goal, level, lock, timeLeft, found, gems: gems.filter(g => !g.got).length });
  build();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Drawing helpers. Colour words are built once and kept, gradients are kept until the size, theme or level colour changes,
  // and the map is kept on a spare canvas (where there is one) until a new square is seen.
  const spare = () => { try { const c = document.createElement('canvas'), g = c.getContext('2d'); return g && g.drawImage ? { c, g } : null; } catch { return null; } };
  const M = spare(); let pal = '', wall = [], neon = [], fogs = [], gk = '', pool = null, vg = null, sk = '', sky = null, fl = null, cn = 0, cD = [], cT = [], cH = [], cK = null, cQ = null, cR = null, cF = null, seenV = 0, mk = '', mMap = null, mX = 0, mY = 0;
  function mini(q, ox, oy, ms, cs, dark, hue) {
    q.fillStyle = dark ? 'rgba(6,8,24,.72)' : 'rgba(255,255,255,.78)'; api.rr(q, ox - 6, oy - 6, ms + 12, ms + 12, 10); q.fill();
    // a thin glowing frame round the map
    q.strokeStyle = `hsla(${(hue + 150) % 360},90%,${dark ? 68 : 42}%,.7)`; q.lineWidth = 1.5; q.stroke();
    const cw = `hsl(${hue},55%,${dark ? 42 : 48}%)`, cf = dark ? 'rgba(255,255,255,.1)' : 'rgba(20,30,90,.08)';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (seen[y][x]) { q.fillStyle = map[y][x] ? cw : cf; q.fillRect(ox + x * cs, oy + y * cs, cs + .5, cs + .5); }
  }
  api.loop(dt => {
    const W = w(), H = h(); t += dt; flash = Math.max(0, flash - dt * 2.5);
    if (!lock) {
      timeLeft -= dt;
      let fwd = 0, turn = 0, side = 0;
      if (keys.ArrowUp || keys.w || keys.W) fwd += 1; if (keys.ArrowDown || keys.s || keys.S) fwd -= 1;
      if (keys.ArrowLeft || keys.a || keys.A) turn -= 1; if (keys.ArrowRight || keys.d || keys.D) turn += 1;
      if (keys.q || keys.Q) side -= 1; if (keys.e || keys.E) side += 1;
      if (stick) { fwd += clamp((stick.y0 - stick.y) / 46, -1, 1); turn += clamp((stick.x - stick.x0) / 52, -1, 1); }
      fwd = clamp(fwd, -1, 1); turn = clamp(turn, -1, 1);
      pa += turn * 2.5 * dt;
      const sp = 2.5 * dt, mx = (Math.cos(pa) * fwd - Math.sin(pa) * side) * sp, my = (Math.sin(pa) * fwd + Math.cos(pa) * side) * sp, R = .22;
      const free = (x, y) => open(Math.floor(x - R), Math.floor(y - R)) && open(Math.floor(x + R), Math.floor(y - R)) && open(Math.floor(x - R), Math.floor(y + R)) && open(Math.floor(x + R), Math.floor(y + R));
      if (free(px + mx, py)) px += mx; if (free(px, py + my)) py += my;
      if (fwd || side) walk += dt * 9;
      const cx = Math.floor(px), cy = Math.floor(py);
      for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (y >= 0 && x >= 0 && y < N && x < N && !seen[y][x]) { seen[y][x] = true; seenV++; }
      for (const g of gems) if (!g.got && Math.hypot(g.x - px, g.y - py) < .45) { g.got = true; found++; api.add(5); api.sfx('star'); flash = .5; api.fx.text(W / 2, H * .42, 'Crystal +5', '#56e0ff', 22); }
      if (Math.hypot(goal.x - px, goal.y - py) < .5) {
        lock = true; const pts = 30 + level * 10; api.add(pts); api.sfx('win'); api.fx.burst(W / 2, H / 2, '#3ddc84', 26); api.fx.text(W / 2, H * .4, 'Portal found! +' + pts, '#3ddc84', 24);
        api.after(1100, () => { level++; timeLeft += 22 + Math.min(4 + level, 9) * 5; build(); });
      } else if (timeLeft <= 0) { lock = true; api.end(`You cleared ${level} maze${level === 1 ? '' : 's'} and found ${found} crystal${found === 1 ? '' : 's'}. Watch the arrow: it points at the portal.`); return; }
    }
    // ---- the view ----
    const dark = api.c.dark, HZ = H / 2 + Math.sin(walk) * 3, hue = (api.hue + level * 37) % 360, h2 = (hue + 150) % 360;
    if (pal !== hue + '|' + dark) { pal = hue + '|' + dark; neon = []; fogs = []; wall = [0, 1, 2, 3, 4, 5].map(k => { const lum = (k > 2 ? 40 : 54) - (k % 3 === 2 ? 14 : k % 3 === 1 ? 7 : 0); return `hsl(${hue},${dark ? 62 : 55}%,${dark ? lum : lum + 16}%)`; }); }
    if (sk !== HZ + '|' + H + '|' + pal) {
      sk = HZ + '|' + H + '|' + pal;
      sky = ctx.createLinearGradient(0, 0, 0, HZ); sky.addColorStop(0, dark ? '#03040c' : '#9aa6e8'); sky.addColorStop(1, dark ? `hsl(${hue},60%,16%)` : `hsl(${hue},70%,86%)`);
      fl = ctx.createLinearGradient(0, HZ, 0, H); fl.addColorStop(0, dark ? `hsl(${hue},50%,10%)` : `hsl(${hue},40%,78%)`); fl.addColorStop(1, dark ? `hsl(${hue},45%,24%)` : `hsl(${hue},45%,58%)`);
    }
    if (gk !== W + '|' + H + '|' + pal) {
      gk = W + '|' + H + '|' + pal;
      pool = ctx.createRadialGradient(W / 2, H, 0, W / 2, H, Math.max(W, H) * .6); pool.addColorStop(0, dark ? `hsla(${h2},90%,70%,.22)` : 'rgba(255,255,255,.42)'); pool.addColorStop(1, 'rgba(255,255,255,0)');
      vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${dark ? .5 : .22})`);
    }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HZ + 1);
    ctx.fillStyle = fl; ctx.fillRect(0, HZ, W, H - HZ);
    // stars that turn with you at night, and a pool of lamp light on the floor ahead
    if (dark) { ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { ctx.globalAlpha = .25 + .5 * Math.abs(Math.sin(t * .8 + i * 1.3)); ctx.fillRect((((i * 131.7 - pa * W * .6) % W) + W) % W, (i * 29.3) % (HZ * .8), 1.6, 1.6); } ctx.globalAlpha = 1; }
    ctx.fillStyle = pool; ctx.fillRect(0, HZ, W, H - HZ);
    const dx = Math.cos(pa), dy = Math.sin(pa), plx = -dy * .7, ply = dx * .7, step = W > 900 ? 3 : 2, n = Math.ceil(W / step), zbuf = cD;
    if (cn < n) { cn = n; cK = new Uint8Array(n); cQ = new Uint16Array(n); cR = new Uint16Array(n); cF = new Uint8Array(n); }
    // first find what every strip of the screen sees, then paint the strips one coat at a time so the brush colour changes as seldom as it can
    for (let i = 0; i < n; i++) {
      const sx = i * step, cam = 2 * sx / W - 1, rx = dx + plx * cam, ry = dy + ply * cam;
      let mx = Math.floor(px), my = Math.floor(py);
      const ddx = Math.abs(1 / (rx || 1e-9)), ddy = Math.abs(1 / (ry || 1e-9)), sxs = rx < 0 ? -1 : 1, sys = ry < 0 ? -1 : 1;
      let sdx = (rx < 0 ? px - mx : mx + 1 - px) * ddx, sdy = (ry < 0 ? py - my : my + 1 - py) * ddy, side = 0, guard = 0;
      while (guard++ < 64) { if (sdx < sdy) { sdx += ddx; mx += sxs; side = 0; } else { sdy += ddy; my += sys; side = 1; } if (!open(mx, my)) break; }
      const d = Math.max(.05, side ? sdy - ddy : sdx - ddx), hgt = H / d * .82;
      let wx = side ? px + d * rx : py + d * ry; wx -= Math.floor(wx);
      // wall panels: darker joints at the edges and the middle of each block
      const f = 1 - 1 / (1 + d * d * .045);
      cD[i] = d; cH[i] = hgt; cT[i] = HZ - hgt / 2; cK[i] = (side ? 3 : 0) + (wx < .035 || wx > .965 ? 2 : Math.abs(wx - .5) < .018 ? 1 : 0);
      cQ[i] = Math.round(Math.sin(t * 2 + mx + my) * 128) + 128; cF[i] = f > .02 ? Math.max(1, Math.round(f * 255)) : 0;
    }
    // neighbouring strips of one height (to a quarter of a pixel) share a run and are painted as one wide strip
    cR[0] = 0; for (let i = 1, b = 0; i < n; i++) { if (Math.abs(cH[i] - cH[b]) >= .25) b = i; cR[i] = b; }
    let last = -1;
    for (let i = 0, j; i < n; i = j) { for (j = i + 1; j < n && cR[j] === cR[i] && cK[j] === cK[i]; j++); if (cK[i] !== last) ctx.fillStyle = wall[last = cK[i]]; ctx.fillRect(i * step, cT[i], (j - i) * step, cH[i]); }
    // a light cap, a shaded band under it and a sheen on the floor
    ctx.fillStyle = dark ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.28)'; for (let i = 0, j; i < n; i = j) { for (j = i + 1; j < n && cR[j] === cR[i]; j++); if (cH[i] > 26) ctx.fillRect(i * step, cT[i], (j - i) * step, cH[i] * .04); }
    ctx.fillStyle = dark ? 'rgba(0,0,0,.17)' : 'rgba(0,0,0,.07)'; for (let i = 0, j; i < n; i = j) { for (j = i + 1; j < n && cR[j] === cR[i]; j++); if (cH[i] > 26) ctx.fillRect(i * step, cT[i] + cH[i] * .04, (j - i) * step, cH[i] * .19); }
    ctx.fillStyle = `hsla(${h2},95%,70%,${dark ? .1 : .14})`; for (let i = 0, j; i < n; i = j) { for (j = i + 1; j < n && cR[j] === cR[i]; j++); if (cH[i] > 26) ctx.fillRect(i * step, cT[i] + cH[i], (j - i) * step, cH[i] * .1); }
    // the glowing line along the walls, a shadow at their foot, and the haze of distance
    last = -1;
    for (let i = 0, j; i < n; i = j) { for (j = i + 1; j < n && cR[j] === cR[i] && cQ[j] === cQ[i]; j++); if (cQ[i] !== last) { last = cQ[i]; ctx.fillStyle = neon[last] || (neon[last] = `hsla(${h2},95%,${68 + (last - 128) / 16}%,.9)`); } ctx.fillRect(i * step, HZ - cH[i] * .32, (j - i) * step, Math.max(1, cH[i] * .03)); }
    ctx.fillStyle = `rgba(0,0,0,${dark ? .28 : .16})`; for (let i = 0, j; i < n; i = j) { for (j = i + 1; j < n && cR[j] === cR[i]; j++); ctx.fillRect(i * step, cT[i] + cH[i] * .86, (j - i) * step, cH[i] * .14); }
    last = 0;
    for (let i = 0, j; i < n; i = j) { for (j = i + 1; j < n && cR[j] === cR[i] && cF[j] === cF[i]; j++); if (!cF[i]) continue; if (cF[i] !== last) { last = cF[i]; ctx.fillStyle = fogs[last] || (fogs[last] = `rgba(${dark ? '3,4,12' : '200,206,240'},${+(last / 255).toFixed(4)})`); } ctx.fillRect(i * step, cT[i] - 1, (j - i) * step, cH[i] + 2); }
    // crystals and the portal, far to near
    const inv = 1 / (plx * dy - dx * ply), things = gems.filter(g => !g.got).map(g => ({ x: g.x, y: g.y, k: 0 })).concat([{ x: goal.x, y: goal.y, k: 1 }]);
    things.forEach(o => { const ox = o.x - px, oy = o.y - py; o.tx = inv * (dy * ox - dx * oy); o.ty = inv * (-ply * ox + plx * oy); });
    things.sort((a, b) => b.ty - a.ty).forEach(o => {
      if (o.ty < .15) return;
      const sx = W / 2 * (1 + o.tx / o.ty), col = Math.floor(sx / step); if (sx < -80 || sx > W + 80) return;
      if (col >= 0 && col < n && zbuf[col] < o.ty - .1) return;
      const s = H / o.ty * .82, a = Math.min(1, 1.6 / (1 + o.ty * o.ty * .03));
      ctx.save(); ctx.globalAlpha = a;
      if (o.k) {
        // the portal: light spilled on the floor, a glowing oval, rings turning inside it and sparks round it
        const r = s * .3, pul = 1 + Math.sin(t * 4) * .06;
        ctx.fillStyle = 'rgba(125,255,176,.28)'; ctx.beginPath(); ctx.ellipse(sx, HZ + s * .5, r * 1.3, r * .2, 0, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(sx, HZ, 0, sx, HZ, r * 1.5); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#7dffb0'); g.addColorStop(1, 'rgba(61,220,132,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, HZ, r * .8 * pul, r * 1.5 * pul, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#eafff2'; ctx.lineWidth = Math.max(1.5, s * .02); ctx.beginPath(); ctx.ellipse(sx, HZ, r * .5, r * 1.1, 0, t * 2, t * 2 + 4.6); ctx.stroke();
        ctx.strokeStyle = 'rgba(125,255,176,.85)'; ctx.beginPath(); ctx.ellipse(sx, HZ, r * .28, r * .7, 0, -t * 3, -t * 3 + 3.4); ctx.stroke();
        ctx.strokeStyle = 'rgba(234,255,242,.5)'; ctx.beginPath(); ctx.ellipse(sx, HZ, r * .8 * pul, r * 1.5 * pul, 0, 0, 7); ctx.stroke();
        ctx.fillStyle = '#eafff2'; const q = Math.max(2, s * .012); for (let k = 0; k < 6; k++) ctx.fillRect(sx + Math.cos(t * 1.7 + k * 1.05) * r * .95 - q / 2, HZ + Math.sin(t * 1.1 + k * 2.2) * r * 1.5 - q / 2, q, q);
      } else {
        // a crystal: a shadow on the floor, light and dark facets, a bright edge and a twinkle
        const r = s * .09, y = HZ + s * .12 + Math.sin(t * 3 + o.x * 5) * s * .03;
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(sx, HZ + s * .46, r * 1.1, r * .28, 0, 0, 7); ctx.fill();
        ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 18; ctx.fillStyle = '#9af1ff'; ctx.beginPath(); ctx.moveTo(sx, y - r * 1.5); ctx.lineTo(sx + r, y); ctx.lineTo(sx, y + r * 1.5); ctx.lineTo(sx - r, y); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0; ctx.fillStyle = '#35b9e6'; ctx.beginPath(); ctx.moveTo(sx, y - r * 1.5); ctx.lineTo(sx + r, y); ctx.lineTo(sx, y + r * 1.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(sx, y - r * 1.5); ctx.lineTo(sx + r * .35, y); ctx.lineTo(sx, y + r * .4); ctx.lineTo(sx - r, y); ctx.closePath(); ctx.fill();
        const tw = Math.abs(Math.sin(t * 2.5 + o.x * 3)) * r * .6, gx = sx - r * .35, gy = y - r * .75;
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1, r * .08); ctx.beginPath(); ctx.moveTo(sx, y - r * 1.5); ctx.lineTo(sx + r, y); ctx.lineTo(sx, y + r * 1.5); ctx.lineTo(sx - r, y); ctx.closePath(); ctx.moveTo(gx - tw, gy); ctx.lineTo(gx + tw, gy); ctx.moveTo(gx, gy - tw); ctx.lineTo(gx, gy + tw); ctx.stroke();
      }
      ctx.restore();
    });
    if (flash > 0) { ctx.fillStyle = `rgba(86,224,255,${flash * .35})`; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    // the map of where you have been, with the portal signal
    const ms = Math.min(120, W * .3), cs = ms / N, ox = W - ms - 12, oy = 12;
    if (M) {
      const den = Math.min(window.devicePixelRatio || 1, 2), k = [W, den, pal, seenV].join();
      if (k !== mk || mMap !== map) { mk = k; mMap = map; mX = Math.floor((ox - 8) * den) / den; mY = Math.floor((oy - 8) * den) / den; M.c.width = M.c.height = Math.ceil((ms + 17) * den) + 1; M.g.setTransform(den, 0, 0, den, -mX * den, -mY * den); mini(M.g, ox, oy, ms, cs, dark, hue); }
      ctx.drawImage(M.c, mX, mY, M.c.width / den, M.c.height / den);
    } else mini(ctx, ox, oy, ms, cs, dark, hue);
    if (seen[Math.floor(goal.y)][Math.floor(goal.x)]) { ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(ox + goal.x * cs, oy + goal.y * cs, Math.max(2.5, cs * .45), 0, 7); ctx.fill(); }
    ctx.save(); ctx.translate(ox + px * cs, oy + py * cs); ctx.rotate(pa); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-4, -3.5); ctx.lineTo(-4, 3.5); ctx.closePath(); ctx.fill(); ctx.restore();
    // the signal arrow at the top points at the portal
    const rel = Math.atan2(goal.y - py, goal.x - px) - pa;
    ctx.save(); ctx.translate(W / 2, 30); ctx.fillStyle = dark ? 'rgba(6,8,24,.6)' : 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
    ctx.rotate(rel + Math.PI); ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(-6, -6); ctx.lineTo(0, -2); ctx.lineTo(6, -6); ctx.closePath(); ctx.fill(); ctx.restore();
    // clock and counts
    const bw = Math.min(150, W * .34), frac = clamp(timeLeft / 70, 0, 1);
    ctx.fillStyle = dark ? 'rgba(6,8,24,.6)' : 'rgba(255,255,255,.7)'; api.rr(ctx, 10, 10, bw + 8, 46, 10); ctx.fill();
    ctx.fillStyle = api.c.line; api.rr(ctx, 14, 16, bw, 9, 4.5); ctx.fill();
    ctx.fillStyle = timeLeft > 12 ? '#56e0ff' : '#ff5470'; api.rr(ctx, 14, 16, bw * frac, 9, 4.5); ctx.fill();
    ctx.font = '700 15px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink;
    ctx.fillText(`Maze ${level + 1}   ◆ ${found}   ${Math.max(0, Math.ceil(timeLeft))}s`, 14, 42);
    if (stick) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(stick.x0, stick.y0, 40, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(stick.x0 + clamp(stick.x - stick.x0, -40, 40), stick.y0 + clamp(stick.y - stick.y0, -40, 40), 16, 0, 7); ctx.fill(); }
  });
} });
