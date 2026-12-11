/* Horizon Drive · ZBZGames™ original. A third-person drive down a winding neon road: steer past the traffic, hold the bends and pick up energy cells. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const keys = {}, ZS = 10, PZ = 1.15, LANES = [-.62, 0, .62];
  let pos = 0, x = 0, lives = 3, cars = [], cells = [], t = 0, bonus = 0, pace = 1, head = 0, tilt = 0, hold = null, nextCar = 260, nextCell = 400, safe = 0, over = false, passed = 0;
  const curve = d => (Math.sin(d * .0021) * .75 + Math.sin(d * .00083 + 1.7) * .55 + Math.sin(d * .0052) * .2) * Math.max(0, Math.min(1, (d - 500) / 900));      // the first stretch is straight
  const speed = () => (150 + Math.min(190, t * 3.2)) * pace;
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
  api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { hold = null; for (const k in keys) keys[k] = false; });
  const px = e => e.clientX - api.stage.getBoundingClientRect().left;
  api.on(api.stage, 'pointerdown', e => { hold = px(e); });
  api.on(api.stage, 'pointermove', e => { if (hold !== null) hold = px(e); });
  api.on(window, 'pointerup', () => { hold = null; }); api.on(window, 'pointercancel', () => { hold = null; });
  api.probe = () => ({ x, lives, pace, safe, pz: PZ, curve: curve(pos), cars: cars.map(c => ({ z: (c.z - pos) / ZS, lane: c.lane })), cells: cells.map(c => ({ z: (c.z - pos) / ZS, lane: c.lane })) });
  // Speed: shapes with a glow are drawn once on a small canvas of their own and stamped from then on, and the gradients are kept
  // between frames. All of it is thrown away when the size, the pixel ratio or the theme changes. With no spare canvas they are drawn straight.
  const SP = new Map(), LQ = Math.log(1.15); let can = typeof document === 'object' && !!document.createElement, spKey = '', dp = 1, GR = null, cen = new Float32Array(1), band = new Uint8Array(1);
  function stamp(key, x0, y0, x1, y1, draw, ax, ay) {
    let sp = SP.get(key);
    if (!sp) { if (SP.size > 240) SP.clear(); const cv = document.createElement('canvas'), g = cv.getContext && cv.getContext('2d'); if (!g) { can = false; return null; }
      ax = ax || 0; ay = ay || 0; x0 = Math.floor((ax + x0 - 1) * dp) / dp - ax; y0 = Math.floor((ay + y0 - 1) * dp) / dp - ay;      // lands on whole pixels when put back at ax, ay
      cv.width = Math.max(1, Math.ceil((x1 + 1 - x0) * dp)); cv.height = Math.max(1, Math.ceil((y1 + 1 - y0) * dp)); g.setTransform(dp, 0, 0, dp, -x0 * dp, -y0 * dp); draw(g);
      sp = { cv, x: x0, y: y0, w: cv.width / dp, h: cv.height / dp }; SP.set(key, sp); }
    return sp;
  }
  const put = (sp, X, Y, f) => ctx.drawImage(sp.cv, X + sp.x * f, Y + sp.y * f, sp.w * f, sp.h * f);
  function car(g, cx, by, s, hue, mine, lean, part, fl) {      // part: 1 the ground shadow and tyres, 2 the exhaust flame, 4 the body
    g.save(); g.translate(cx, by); g.rotate(lean || 0);
    if (part & 1) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 2 * s, 40 * s, 7 * s, 0, 0, 7); g.fill();
      g.fillStyle = '#0b0d1c'; g.fillRect(-36 * s, -12 * s, 11 * s, 13 * s); g.fillRect(25 * s, -12 * s, 11 * s, 13 * s);
      // tyre shine, and on your own car a flickering exhaust and a rear wing
      g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-34 * s, -10 * s, 3 * s, 9 * s); g.fillRect(27 * s, -10 * s, 3 * s, 9 * s); }
    if (mine && part & 2) { g.fillStyle = '#ffb347'; g.shadowColor = '#ff7a1a'; g.shadowBlur = 12 * s; g.beginPath(); g.arc(-13 * s, -3 * s, fl * s, 0, 7); g.arc(13 * s, -3 * s, fl * s, 0, 7); g.fill(); g.shadowBlur = 0; }
    if (part & 4) {
      if (mine) { g.fillStyle = `hsl(${hue},70%,30%)`; g.fillRect(-18 * s, -52 * s, 3 * s, 8 * s); g.fillRect(15 * s, -52 * s, 3 * s, 8 * s); api.rr(g, -25 * s, -54 * s, 50 * s, 5 * s, 2 * s); g.fill(); }
      const bd = g.createLinearGradient(0, -34 * s, 0, 0); bd.addColorStop(0, `hsl(${hue},85%,${mine ? 66 : 58}%)`); bd.addColorStop(1, `hsl(${hue},75%,${mine ? 40 : 32}%)`);
      g.fillStyle = bd; if (mine) { g.shadowColor = `hsl(${hue},95%,60%)`; g.shadowBlur = 16 * s; }
      api.rr(g, -34 * s, -30 * s, 68 * s, 26 * s, 8 * s); g.fill(); g.shadowBlur = 0;
      // a gloss line along the boot, a dark bumper and wing mirrors
      g.fillStyle = 'rgba(255,255,255,.24)'; api.rr(g, -29 * s, -29 * s, 58 * s, 4 * s, 2 * s); g.fill();
      g.fillStyle = 'rgba(0,0,24,.38)'; api.rr(g, -34 * s, -11 * s, 68 * s, 7 * s, 3 * s); g.fill();
      g.fillStyle = `hsl(${hue},70%,${mine ? 46 : 38}%)`; api.rr(g, -30 * s, -37 * s, 7 * s, 5 * s, 2 * s); g.fill(); api.rr(g, 23 * s, -37 * s, 7 * s, 5 * s, 2 * s); g.fill();
      g.fillStyle = `hsl(${hue},70%,${mine ? 52 : 44}%)`; g.beginPath(); g.moveTo(-24 * s, -30 * s); g.lineTo(-17 * s, -46 * s); g.lineTo(17 * s, -46 * s); g.lineTo(24 * s, -30 * s); g.closePath(); g.fill();
      g.fillStyle = 'rgba(10,14,40,.85)'; g.beginPath(); g.moveTo(-19 * s, -31 * s); g.lineTo(-14 * s, -43 * s); g.lineTo(14 * s, -43 * s); g.lineTo(19 * s, -31 * s); g.closePath(); g.fill();
      // glare on the rear window
      g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(-10 * s, -42 * s); g.lineTo(-3 * s, -42 * s); g.lineTo(-9 * s, -32 * s); g.lineTo(-16 * s, -32 * s); g.closePath(); g.fill();
      g.fillStyle = '#ff3b5c'; g.shadowColor = '#ff3b5c'; g.shadowBlur = 10 * s; api.rr(g, -31 * s, -24 * s, 14 * s, 6 * s, 3 * s); g.fill(); api.rr(g, 17 * s, -24 * s, 14 * s, 6 * s, 3 * s); g.fill(); g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,.75)'; api.rr(g, -8 * s, -14 * s, 16 * s, 6 * s, 2 * s); g.fill();
    }
    g.restore();
  }
  function cell(g, cx, cy, r) { g.fillStyle = '#56e0ff'; g.shadowColor = '#56e0ff'; g.shadowBlur = 16; g.beginPath(); g.moveTo(cx, cy - r * 1.3); g.lineTo(cx + r * .8, cy); g.lineTo(cx, cy + r * 1.3); g.lineTo(cx - r * .8, cy); g.closePath(); g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx - r * .15, cy - r * .3, r * .22, 0, 7); g.fill(); }
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, HZ = Math.round(H * .4), n = H - HZ, half = Math.min(W * .52, n * 1.05), hue = api.hue;
    if (!over) {
      t += dt; pace = Math.min(1, pace + dt * .35); safe = Math.max(0, safe - dt);
      const v = speed(), cv = curve(pos);
      let steer = 0;
      if (keys.ArrowLeft || keys.a || keys.A) steer -= 1; if (keys.ArrowRight || keys.d || keys.D) steer += 1;
      if (hold !== null) steer += Math.max(-1, Math.min(1, (hold - W / 2) / (W * .22)));
      steer = Math.max(-1, Math.min(1, steer));
      x += steer * 1.9 * dt - cv * (v / 340) * .5 * dt; x = Math.max(-1.5, Math.min(1.5, x));
      tilt += (steer * .09 - tilt) * Math.min(1, dt * 9);
      const off = Math.abs(x) > 1.02; if (off) { pace = Math.max(.5, pace - dt * 1.4); if (Math.random() < dt * 14) api.fx.shake(3); }
      pos += v * dt; head += cv * v * dt * .0016;
      // traffic and energy cells ahead
      if (pos + 600 > nextCar) { cars.push({ z: nextCar + 600, lane: api.pick(LANES), v: .3, hue: api.pick([20, 50, 140, 200, 280, 330]) }); const vf = v / pace; nextCar += vf * .7 * Math.max(.8, 1.15 - t * .006) + api.rand(0, vf * .3); }      // one car to a row, all at one pace, so there is always a way past
      if (pos + 600 > nextCell) { cells.push({ z: nextCell + 600, lane: api.pick(LANES) }); nextCell += api.rand(140, 300); }
      for (const c of cars) c.z += v * c.v * dt;
      for (const c of cars) {
        const zr = (c.z - pos) / ZS;
        if (!c.seen && zr <= PZ + .16) c.seen = 1;   // judged once, as the car is reached, so no frame rate can skip it
        if (c.seen === 1 && (c.seen = 2) && Math.abs(c.lane - x) < .37 && safe <= 0) {
          c.hit = true; lives--; pace = .35; safe = 1.6; api.sfx('bad'); api.fx.shake(12); api.fx.burst(W / 2, H - 70, '#ff9f43', 24, 260);
          if (lives <= 0) { over = true; api.after(650, () => api.end(`You drove ${Math.round(pos / 10)} metres and passed ${passed} car${passed === 1 ? '' : 's'}. Ease off the edge on the bends.`)); }
        } else if (!c.hit && !c.past && zr < PZ - .2) { c.past = true; passed++; bonus += 2; api.note(660, .05, .03); }
      }
      for (const c of cells) if (!c.got && Math.abs((c.z - pos) / ZS - PZ) < .2 && Math.abs(c.lane - x) < .4) { c.got = true; bonus += 5; api.sfx('star'); api.fx.text(W / 2, H - 120, '+5', '#56e0ff', 22); }
      cars = cars.filter(c => !c.hit && c.z - pos > -ZS); cells = cells.filter(c => !c.got && c.z - pos > -ZS);
      api.score(Math.floor(pos / 20) + bonus);
    }
    // ---- what only changes with the size or the theme: built once, and the stamps are dropped with it ----
    { const m = typeof ctx.getTransform === 'function' && ctx.getTransform(); dp = m && m.a > 0 ? m.a : 1; }
    const key = W + '|' + H + '|' + dp + '|' + dark + '|' + hue, sr = Math.min(W, H) * .16, myY = HZ + n / PZ + 4, myS = half / 128 / PZ * 1.08;
    if (key !== spKey) {
      spKey = key; SP.clear(); const hb = (hue + 250) % 360, top = Math.max(HZ, myY - 40 * myS - n * .3);
      const sky = ctx.createLinearGradient(0, 0, 0, HZ);
      if (dark) { sky.addColorStop(0, '#050616'); sky.addColorStop(.6, `hsl(${hb},60%,18%)`); sky.addColorStop(1, `hsl(${(hue + 320) % 360},75%,38%)`); }
      else { sky.addColorStop(0, '#7fb6ff'); sky.addColorStop(.7, '#c9e3ff'); sky.addColorStop(1, '#ffe1c2'); }
      const sg = ctx.createLinearGradient(0, HZ - sr * 1.6, 0, HZ); sg.addColorStop(0, dark ? '#ffe36b' : '#fff3b0'); sg.addColorStop(1, dark ? '#ff4f9a' : '#ffb26b');
      const haze = ctx.createLinearGradient(0, HZ, 0, HZ + n * .3); haze.addColorStop(0, dark ? `hsla(${(hue + 320) % 360},75%,38%,.75)` : 'rgba(255,225,194,.8)'); haze.addColorStop(1, 'rgba(0,0,0,0)');
      const beam = ctx.createLinearGradient(0, myY - 40 * myS, 0, top); beam.addColorStop(0, dark ? 'rgba(255,240,190,.26)' : 'rgba(255,255,255,.2)'); beam.addColorStop(1, 'rgba(255,240,190,0)');
      // the lane lines were laid as rows that overlapped a little, which thinned their white: the same strength, worked out for this pixel ratio
      const ov = .6 * dp, cv = ov - Math.floor(ov), pt = 1 - (1 - .85 * cv) * (.15 + .85 * cv), la = dp > 1 ? ((dp - 1) * .85 + pt) / dp : pt;
      GR = { sky, sg, haze, beam, top, grass: dark ? [`hsl(${hb},45%,12%)`, `hsl(${hb},45%,9%)`] : ['#9bd995', '#8fd08a'], kerb: dark ? ['#ff5ea8', '#56e0ff'] : ['#ffffff', '#ff5470'], road: dark ? ['#1e2246', '#191c3a'] : ['#666e8c', '#5d6480'],
        line: dark ? `rgba(255,255,255,${la.toFixed(3)})` : '#fff', pine: [0, 1, 2].map(q => dark ? `hsl(${hb},50%,${20 + q * 5}%)` : `hsl(135,45%,${30 + q * 6}%)`) };
    }
    // ---- sky ----
    ctx.fillStyle = GR.sky; ctx.fillRect(0, 0, W, HZ + 1);
    // stars that twinkle at night, drifting clouds by day; both slide a little as the road turns
    if (dark) { ctx.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const stx = ((i * 137.5 - head * W * .12) % W + W) % W, sty = ((i * 53) % 100) / 100 * HZ * .72; ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * (1 + i % 3) + i)); ctx.fillRect(stx, sty, i % 7 ? 1.5 : 2.5, i % 7 ? 1.5 : 2.5); } ctx.globalAlpha = 1; }
    else { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) { const cw = W * (.1 + (i % 3) * .035), clx = ((i * W * .27 + t * (4 + i) - head * W * .18) % (W + cw * 4) + W + cw * 4) % (W + cw * 4) - cw * 2, cly = HZ * (.14 + (i * 37 % 40) / 100); ctx.beginPath(); ctx.ellipse(clx, cly, cw, cw * .2, 0, 0, 7); ctx.ellipse(clx - cw * .4, cly - cw * .12, cw * .45, cw * .2, 0, 0, 7); ctx.ellipse(clx + cw * .3, cly - cw * .16, cw * .5, cw * .24, 0, 0, 7); ctx.fill(); } }
    const sunX = W / 2 - head * W * .4 % (W * 2);
    // a wide soft halo behind the sun; it is clear beyond three sun widths, so only that much sky is painted
    { const hx = ((sunX % W) + W) % W, hy = HZ - sr * .55, hg = ctx.createRadialGradient(hx, hy, sr * .6, hx, hy, sr * 3), y0 = Math.max(0, hy - sr * 3); hg.addColorStop(0, dark ? 'rgba(255,120,170,.45)' : 'rgba(255,240,190,.75)'); hg.addColorStop(1, 'rgba(255,200,170,0)'); ctx.fillStyle = hg; ctx.fillRect(Math.max(0, hx - sr * 3), y0, Math.min(W, hx + sr * 3) - Math.max(0, hx - sr * 3), HZ + 1 - y0); }
    ctx.fillStyle = GR.sg; ctx.beginPath(); ctx.arc(((sunX % W) + W) % W, HZ - sr * .55, sr, 0, 7); ctx.fill();
    if (dark) { ctx.fillStyle = `hsl(${(hue + 320) % 360},75%,38%)`; for (let i = 0; i < 4; i++) ctx.fillRect(0, HZ - sr * (.12 + i * .22), W, 2 + i); }
    // far hills that slide as the road turns
    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = dark ? (layer ? '#141a44' : '#0c1030') : (layer ? '#8fa3d8' : '#a9b9e6'); ctx.beginPath(); ctx.moveTo(0, HZ + 1);
      const sh = head * W * (.25 + layer * .25), base = HZ - (layer ? 0 : 6);
      for (let sx = 0; sx <= W + 20; sx += 20) { const u = (sx + sh) * (layer ? .011 : .007); ctx.lineTo(sx, base - (Math.sin(u) * .5 + Math.sin(u * 2.3 + 1) * .3 + .9) * (layer ? 16 : 30)); }
      ctx.lineTo(W, HZ + 1); ctx.closePath(); ctx.fill();
    }
    // ---- the road: its centre is worked out for every screen line from the car to the horizon, then each stripe is painted as one shape ----
    if (cen.length !== n + 1) { cen = new Float32Array(n + 1); band = new Uint8Array(n + 1); }
    let ddx = 0, offx = 0; const k = 1.25 * W / (n * n);
    for (let i = n; i >= 1; i--) { const rel = i / n, d = pos + Math.min(70, 1 / rel) * ZS; ddx += curve(d) * k; offx += ddx; cen[i] = W / 2 + offx - x * half * rel; band[i] = Math.floor(d / 28) % 2 === 0 ? 1 : 0; }
    cen[0] = cen[1];
    // one stripe from screen line a up to line b: cm puts its middle across the road, wm is its half width, mn the least half width
    const strip = (a, b, cm, wm, mn) => { let i = a, hw = half * a / n, c = cen[a] + hw * cm, e = Math.max(mn, hw * wm); ctx.beginPath(); ctx.moveTo(c - e, HZ + a + .6);
      for (; i > b; i -= 8) { hw = half * i / n; ctx.lineTo(cen[i] + hw * cm - Math.max(mn, hw * wm), HZ + i - .2); }
      hw = half * b / n; c = cen[b] + hw * cm; e = Math.max(mn, hw * wm); ctx.lineTo(c - e, HZ + b - .2); ctx.lineTo(c - e, HZ + b - 1); ctx.lineTo(c + e, HZ + b - 1);
      for (i = b; i < a; i += 8) { hw = half * i / n; ctx.lineTo(cen[i] + hw * cm + Math.max(mn, hw * wm), HZ + i - .2); }
      hw = half * a / n; c = cen[a] + hw * cm; e = Math.max(mn, hw * wm); ctx.lineTo(c + e, HZ + a - .2); ctx.lineTo(c + e, HZ + a + .6); ctx.closePath(); ctx.fill(); };
    for (let a = n; a >= 1;) {
      const bd = band[a]; let b = a; while (b > 1 && band[b - 1] === bd) b--;
      ctx.fillStyle = GR.grass[bd]; ctx.fillRect(0, HZ + b - 1, W, a - b + 1.6);
      ctx.fillStyle = GR.kerb[bd]; strip(a, b, 0, 1.1, 0); ctx.fillStyle = GR.road[bd]; strip(a, b, 0, 1, 0);
      if (bd) { ctx.fillStyle = GR.line; strip(a, b, -.31, .0175, .5); strip(a, b, .31, .0175, .5); }
      a = b - 1;
    }
    ctx.fillStyle = GR.haze; ctx.fillRect(0, HZ, W, n * .3);
    // ---- things on the road, far to near ----
    const place = zr => { const rel = 1 / zr, i = Math.max(1, Math.min(n, Math.round(rel * n))); return { rel, y: HZ + rel * n, cx: cen[i] + (rel > 1 ? (cen[n] - W / 2 + x * half) * 0 : 0), hw: half * rel }; };
    const list = [];
    const first = Math.ceil(pos / 60) * 60; for (let d = first; d < pos + 620; d += 60) list.push({ k: 2, zr: (d - pos) / ZS, d }, { k: 3, zr: (d + 30 - pos) / ZS, d });
    cars.forEach(c => list.push({ k: 0, zr: (c.z - pos) / ZS, c })); cells.forEach(c => list.push({ k: 1, zr: (c.z - pos) / ZS, c }));
    list.sort((a, b) => b.zr - a.zr).forEach(o => {
      if (o.zr < .7 || o.zr > 62) return; const p = place(o.zr), a = Math.min(1, (62 - o.zr) / 14);
      ctx.globalAlpha = a;
      if (o.k === 2) { const col = (Math.floor(o.d / 60) % 2) ? '#56e0ff' : '#ffd23f', hh = p.hw * .55, r = Math.max(1.5, p.hw * .06), kq = Math.max(0, Math.ceil(Math.log(r / 1.5) / LQ - 1e-9)), rq = 1.5 * Math.pow(1.15, kq), e = rq + 16 / dp,
          sp = can && stamp('l' + col + kq, -e, -e, e, e, g => { g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 10; g.beginPath(); g.arc(0, 0, rq, 0, 7); g.fill(); });      // the lit lamp head, kept in a few sizes
        for (const sgn of [-1, 1]) { const bx = p.cx + sgn * p.hw * 1.32; ctx.fillStyle = dark ? '#2a2f66' : '#7a84b0'; ctx.fillRect(bx - Math.max(1, p.hw * .02), p.y - hh, Math.max(2, p.hw * .04), hh);
          if (sp) put(sp, bx, p.y - hh, r / rq); else { ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(bx, p.y - hh, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
        // a pool of light on the verge under each lamp
        ctx.fillStyle = dark ? 'rgba(140,220,255,.13)' : 'rgba(40,50,90,.12)'; ctx.beginPath(); ctx.ellipse(bx, p.y, p.hw * .22, Math.max(1, p.hw * .04), 0, 0, 7); ctx.fill(); } }
      // pines along the verge, two tones with a short trunk and a shadow
      else if (o.k === 3) { for (const sgn of [-1, 1]) { const k3 = Math.floor(o.d / 60) + (sgn > 0 ? 3 : 0), bx = p.cx + sgn * p.hw * (1.75 + (k3 % 3) * .3), th = p.hw * (.55 + (k3 % 4) * .1), tw = th * .42; if (bx < -tw || bx > W + tw) continue;
          ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(bx, p.y, tw * .8, Math.max(1, tw * .16), 0, 0, 7); ctx.fill();
          ctx.fillStyle = dark ? '#1b1540' : '#7a5a3c'; ctx.fillRect(bx - tw * .1, p.y - th * .25, tw * .2, th * .25);
          for (let q = 0; q < 3; q++) { const ty = p.y - th * (.2 + q * .24), ww = tw * (1 - q * .24); ctx.fillStyle = GR.pine[q]; ctx.beginPath(); ctx.moveTo(bx - ww, ty); ctx.lineTo(bx, ty - th * .36); ctx.lineTo(bx + ww, ty); ctx.closePath(); ctx.fill(); }
          if (dark) { ctx.strokeStyle = 'rgba(255,94,168,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx - tw * .52, p.y - th * .68); ctx.lineTo(bx, p.y - th * 1.04); ctx.lineTo(bx + tw * .52, p.y - th * .68); ctx.stroke(); } } }
      else if (o.k === 1) { const cx = p.cx + o.c.lane * p.hw, r = Math.max(2, p.hw * .13), cy = p.y - r * 1.6 + Math.sin(t * 5 + o.c.z) * r * .2, kq = Math.max(0, Math.ceil(Math.log(r / 2) / LQ - 1e-9)), rq = 2 * Math.pow(1.15, kq), e = 25 / dp,
          sp = can && stamp('e' + kq, -rq * .8 - e, -rq * 1.3 - e, rq * .8 + e, rq * 1.3 + e, g => cell(g, 0, 0, rq)); if (sp) put(sp, cx, cy, r / rq); else cell(ctx, cx, cy, r); }
      // traffic is kept as a picture in a few sizes; a car right beside you is too big to be worth keeping and is drawn straight
      else { const s = p.hw / 128, hu = o.c.hue, kq = Math.ceil(Math.log(s) / Math.log(1.5) - 1e-9), q = Math.pow(1.5, kq), e = 15 / dp,
          sp = can && 92 * q * dp <= 400 && stamp('c' + hu + '|' + kq, -(36 + e) * q, -Math.max(48, 25 + e) * q, (36 + e) * q, Math.max(10, e - 17) * q, g => car(g, 0, 0, q, hu, false, 0, 7, 0));
        if (sp) put(sp, p.cx + o.c.lane * p.hw, p.y, s / q); else car(ctx, p.cx + o.c.lane * p.hw, p.y, s, hu, false, 0, 7, 0); }
      ctx.globalAlpha = 1;
    });
    // ---- your car ----
    // headlights thrown up the road ahead of your car
    if (lives > 0) { ctx.fillStyle = GR.beam; ctx.beginPath(); ctx.moveTo(W / 2 - 28 * myS, myY - 40 * myS); ctx.lineTo(W / 2 + 28 * myS, myY - 40 * myS); ctx.lineTo(W / 2 + 60 * myS, GR.top); ctx.lineTo(W / 2 - 60 * myS, GR.top); ctx.closePath(); ctx.fill(); }
    // the body is one kept picture and the exhaust flame a few; the shadow and tyres go under them as before
    if (lives > 0 && !(safe > 0 && Math.floor(t * 14) % 2)) { const fq = Math.round(Math.sin(t * 40) * 4), e = 24 / dp, fe = 18 + 18 / dp,
        body = can && stamp('me', -(36 + e) * myS, -Math.max(56, 31 + e) * myS, (36 + e) * myS, Math.max(10, e - 3) * myS, g => car(g, 0, 0, myS, hue, true, 0, 4, 0), W / 2, myY),
        flame = body && stamp('f' + fq, -fe * myS, -(fe - 10) * myS, fe * myS, (fe - 16) * myS, g => car(g, 0, 0, myS, hue, true, 0, 2, 3 + fq * .3), W / 2, myY);
      if (flame) { car(ctx, W / 2, myY, myS, hue, true, tilt, 1, 0); ctx.save(); ctx.translate(W / 2, myY); ctx.rotate(tilt); ctx.drawImage(flame.cv, flame.x, flame.y, flame.w, flame.h); ctx.drawImage(body.cv, body.x, body.y, body.w, body.h); ctx.restore(); }
      else car(ctx, W / 2, myY, myS, hue, true, tilt, 7, 3 + Math.sin(t * 40) * 1.2); }
    // speed lines at the edges
    if (!over) { ctx.strokeStyle = dark ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const ph = (t * (2 + pace * 2) + i / 6) % 1, sgn = i % 2 ? 1 : -1, yy = HZ + n * (.2 + ph * .8); ctx.beginPath(); ctx.moveTo(W / 2 + sgn * W * (.3 + ph * .28), yy); ctx.lineTo(W / 2 + sgn * W * (.33 + ph * .32), yy + 22 * ph); ctx.stroke(); } }
    // ---- dashboard ----
    ctx.fillStyle = dark ? 'rgba(6,8,24,.6)' : 'rgba(255,255,255,.72)'; api.rr(ctx, 10, 10, 150, 46, 10); ctx.fill();
    // a lit rim round the dashboard
    ctx.strokeStyle = `hsla(${hue},90%,${dark ? 65 : 45}%,.6)`; ctx.lineWidth = 1.5; api.rr(ctx, 10, 10, 150, 46, 10); ctx.stroke();
    ctx.font = '700 22px Rajdhani,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = api.c.ink; ctx.fillText(Math.round(speed() * .62) + ' km/h', 20, 26);
    ctx.font = '700 14px Rajdhani,sans-serif'; ctx.fillStyle = api.c.ink2; ctx.fillText(Math.round(pos / 10) + ' m', 20, 45);
    ctx.textAlign = 'right'; ctx.font = '700 18px Rajdhani,sans-serif'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('♥'.repeat(Math.max(0, lives)), W - 14, 24);
    if (Math.abs(x) > 1.02 && !over) { ctx.textAlign = 'center'; ctx.fillStyle = '#ffd23f'; ctx.font = '700 18px Rajdhani,sans-serif'; ctx.fillText('Off the road: slowing down', W / 2, HZ + 26); }
  });
} });
