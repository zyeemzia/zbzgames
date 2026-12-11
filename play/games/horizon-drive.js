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
  function car(cx, by, s, hue, mine, lean) {
    ctx.save(); ctx.translate(cx, by); ctx.rotate(lean || 0);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 2 * s, 40 * s, 7 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#0b0d1c'; ctx.fillRect(-36 * s, -12 * s, 11 * s, 13 * s); ctx.fillRect(25 * s, -12 * s, 11 * s, 13 * s);
    // tyre shine, and on your own car a flickering exhaust and a rear wing
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(-34 * s, -10 * s, 3 * s, 9 * s); ctx.fillRect(27 * s, -10 * s, 3 * s, 9 * s);
    if (mine) { const fl = 3 + Math.sin(t * 40) * 1.2; ctx.fillStyle = '#ffb347'; ctx.shadowColor = '#ff7a1a'; ctx.shadowBlur = 12 * s; ctx.beginPath(); ctx.arc(-13 * s, -3 * s, fl * s, 0, 7); ctx.arc(13 * s, -3 * s, fl * s, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = `hsl(${hue},70%,30%)`; ctx.fillRect(-18 * s, -52 * s, 3 * s, 8 * s); ctx.fillRect(15 * s, -52 * s, 3 * s, 8 * s); api.rr(ctx, -25 * s, -54 * s, 50 * s, 5 * s, 2 * s); ctx.fill(); }
    const g = ctx.createLinearGradient(0, -34 * s, 0, 0); g.addColorStop(0, `hsl(${hue},85%,${mine ? 66 : 58}%)`); g.addColorStop(1, `hsl(${hue},75%,${mine ? 40 : 32}%)`);
    ctx.fillStyle = g; if (mine) { ctx.shadowColor = `hsl(${hue},95%,60%)`; ctx.shadowBlur = 16 * s; }
    api.rr(ctx, -34 * s, -30 * s, 68 * s, 26 * s, 8 * s); ctx.fill(); ctx.shadowBlur = 0;
    // a gloss line along the boot, a dark bumper and wing mirrors
    ctx.fillStyle = 'rgba(255,255,255,.24)'; api.rr(ctx, -29 * s, -29 * s, 58 * s, 4 * s, 2 * s); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,24,.38)'; api.rr(ctx, -34 * s, -11 * s, 68 * s, 7 * s, 3 * s); ctx.fill();
    ctx.fillStyle = `hsl(${hue},70%,${mine ? 46 : 38}%)`; api.rr(ctx, -30 * s, -37 * s, 7 * s, 5 * s, 2 * s); ctx.fill(); api.rr(ctx, 23 * s, -37 * s, 7 * s, 5 * s, 2 * s); ctx.fill();
    ctx.fillStyle = `hsl(${hue},70%,${mine ? 52 : 44}%)`; ctx.beginPath(); ctx.moveTo(-24 * s, -30 * s); ctx.lineTo(-17 * s, -46 * s); ctx.lineTo(17 * s, -46 * s); ctx.lineTo(24 * s, -30 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(10,14,40,.85)'; ctx.beginPath(); ctx.moveTo(-19 * s, -31 * s); ctx.lineTo(-14 * s, -43 * s); ctx.lineTo(14 * s, -43 * s); ctx.lineTo(19 * s, -31 * s); ctx.closePath(); ctx.fill();
    // glare on the rear window
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.moveTo(-10 * s, -42 * s); ctx.lineTo(-3 * s, -42 * s); ctx.lineTo(-9 * s, -32 * s); ctx.lineTo(-16 * s, -32 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff3b5c'; ctx.shadowColor = '#ff3b5c'; ctx.shadowBlur = 10 * s; api.rr(ctx, -31 * s, -24 * s, 14 * s, 6 * s, 3 * s); ctx.fill(); api.rr(ctx, 17 * s, -24 * s, 14 * s, 6 * s, 3 * s); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.75)'; api.rr(ctx, -8 * s, -14 * s, 16 * s, 6 * s, 2 * s); ctx.fill();
    ctx.restore();
  }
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
    // ---- sky ----
    const sky = ctx.createLinearGradient(0, 0, 0, HZ);
    if (dark) { sky.addColorStop(0, '#050616'); sky.addColorStop(.6, `hsl(${(hue + 250) % 360},60%,18%)`); sky.addColorStop(1, `hsl(${(hue + 320) % 360},75%,38%)`); }
    else { sky.addColorStop(0, '#7fb6ff'); sky.addColorStop(.7, '#c9e3ff'); sky.addColorStop(1, '#ffe1c2'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HZ + 1);
    // stars that twinkle at night, drifting clouds by day; both slide a little as the road turns
    if (dark) { ctx.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const stx = ((i * 137.5 - head * W * .12) % W + W) % W, sty = ((i * 53) % 100) / 100 * HZ * .72; ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * (1 + i % 3) + i)); ctx.fillRect(stx, sty, i % 7 ? 1.5 : 2.5, i % 7 ? 1.5 : 2.5); } ctx.globalAlpha = 1; }
    else { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) { const cw = W * (.1 + (i % 3) * .035), clx = ((i * W * .27 + t * (4 + i) - head * W * .18) % (W + cw * 4) + W + cw * 4) % (W + cw * 4) - cw * 2, cly = HZ * (.14 + (i * 37 % 40) / 100); ctx.beginPath(); ctx.ellipse(clx, cly, cw, cw * .2, 0, 0, 7); ctx.ellipse(clx - cw * .4, cly - cw * .12, cw * .45, cw * .2, 0, 0, 7); ctx.ellipse(clx + cw * .3, cly - cw * .16, cw * .5, cw * .24, 0, 0, 7); ctx.fill(); } }
    const sunX = W / 2 - head * W * .4 % (W * 2), sr = Math.min(W, H) * .16;
    const sg = ctx.createLinearGradient(0, HZ - sr * 1.6, 0, HZ); sg.addColorStop(0, dark ? '#ffe36b' : '#fff3b0'); sg.addColorStop(1, dark ? '#ff4f9a' : '#ffb26b');
    // a wide soft halo behind the sun
    { const hx = ((sunX % W) + W) % W, hy = HZ - sr * .55, hg = ctx.createRadialGradient(hx, hy, sr * .6, hx, hy, sr * 3); hg.addColorStop(0, dark ? 'rgba(255,120,170,.45)' : 'rgba(255,240,190,.75)'); hg.addColorStop(1, 'rgba(255,200,170,0)'); ctx.fillStyle = hg; ctx.fillRect(0, 0, W, HZ + 1); }
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(((sunX % W) + W) % W, HZ - sr * .55, sr, 0, 7); ctx.fill();
    if (dark) { ctx.fillStyle = `hsl(${(hue + 320) % 360},75%,38%)`; for (let i = 0; i < 4; i++) ctx.fillRect(0, HZ - sr * (.12 + i * .22), W, 2 + i); }
    // far hills that slide as the road turns
    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = dark ? (layer ? '#141a44' : '#0c1030') : (layer ? '#8fa3d8' : '#a9b9e6'); ctx.beginPath(); ctx.moveTo(0, HZ + 1);
      const sh = head * W * (.25 + layer * .25), base = HZ - (layer ? 0 : 6);
      for (let sx = 0; sx <= W + 20; sx += 20) { const u = (sx + sh) * (layer ? .011 : .007); ctx.lineTo(sx, base - (Math.sin(u) * .5 + Math.sin(u * 2.3 + 1) * .3 + .9) * (layer ? 16 : 30)); }
      ctx.lineTo(W, HZ + 1); ctx.closePath(); ctx.fill();
    }
    // ---- the road, one screen line at a time from the car to the horizon ----
    const cen = new Float32Array(n + 1); let ddx = 0, offx = 0; const k = 1.25 * W / (n * n);
    for (let i = n; i >= 1; i--) {
      const rel = i / n, z = Math.min(70, 1 / rel), d = pos + z * ZS, y = HZ + i;
      ddx += curve(d) * k; offx += ddx;
      const cx = W / 2 + offx - x * half * rel; cen[i] = cx;
      const hw = half * rel, band = Math.floor(d / 28) % 2 === 0;
      ctx.fillStyle = dark ? (band ? `hsl(${(hue + 250) % 360},45%,9%)` : `hsl(${(hue + 250) % 360},45%,12%)`) : (band ? '#8fd08a' : '#9bd995'); ctx.fillRect(0, y - 1, W, 1.6);
      ctx.fillStyle = band ? (dark ? '#56e0ff' : '#ff5470') : (dark ? '#ff5ea8' : '#ffffff'); ctx.fillRect(cx - hw * 1.1, y - 1, hw * 2.2, 1.6);
      ctx.fillStyle = dark ? (band ? '#191c3a' : '#1e2246') : (band ? '#5d6480' : '#666e8c'); ctx.fillRect(cx - hw, y - 1, hw * 2, 1.6);
      if (band) { ctx.fillStyle = dark ? 'rgba(255,255,255,.85)' : '#fff'; const lw = Math.max(1, hw * .035); ctx.fillRect(cx - hw * .31 - lw / 2, y - 1, lw, 1.6); ctx.fillRect(cx + hw * .31 - lw / 2, y - 1, lw, 1.6); }
    }
    cen[0] = cen[1];
    const haze = ctx.createLinearGradient(0, HZ, 0, HZ + n * .3); haze.addColorStop(0, dark ? `hsla(${(hue + 320) % 360},75%,38%,.75)` : 'rgba(255,225,194,.8)'); haze.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = haze; ctx.fillRect(0, HZ, W, n * .3);
    // ---- things on the road, far to near ----
    const place = zr => { const rel = 1 / zr, i = Math.max(1, Math.min(n, Math.round(rel * n))); return { rel, y: HZ + rel * n, cx: cen[i] + (rel > 1 ? (cen[n] - W / 2 + x * half) * 0 : 0), hw: half * rel }; };
    const list = [];
    const first = Math.ceil(pos / 60) * 60; for (let d = first; d < pos + 620; d += 60) list.push({ k: 2, zr: (d - pos) / ZS, d }, { k: 3, zr: (d + 30 - pos) / ZS, d });
    cars.forEach(c => list.push({ k: 0, zr: (c.z - pos) / ZS, c })); cells.forEach(c => list.push({ k: 1, zr: (c.z - pos) / ZS, c }));
    list.sort((a, b) => b.zr - a.zr).forEach(o => {
      if (o.zr < .7 || o.zr > 62) return; const p = place(o.zr), a = Math.min(1, (62 - o.zr) / 14);
      ctx.globalAlpha = a;
      if (o.k === 2) { for (const sgn of [-1, 1]) { const bx = p.cx + sgn * p.hw * 1.32, hh = p.hw * .55; ctx.fillStyle = dark ? '#2a2f66' : '#7a84b0'; ctx.fillRect(bx - Math.max(1, p.hw * .02), p.y - hh, Math.max(2, p.hw * .04), hh); ctx.fillStyle = (Math.floor(o.d / 60) % 2) ? '#56e0ff' : '#ffd23f'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(bx, p.y - hh, Math.max(1.5, p.hw * .06), 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        // a pool of light on the verge under each lamp
        ctx.fillStyle = dark ? 'rgba(140,220,255,.13)' : 'rgba(40,50,90,.12)'; ctx.beginPath(); ctx.ellipse(bx, p.y, p.hw * .22, Math.max(1, p.hw * .04), 0, 0, 7); ctx.fill(); } }
      // pines along the verge, two tones with a short trunk and a shadow
      else if (o.k === 3) { for (const sgn of [-1, 1]) { const k3 = Math.floor(o.d / 60) + (sgn > 0 ? 3 : 0), bx = p.cx + sgn * p.hw * (1.75 + (k3 % 3) * .3), th = p.hw * (.55 + (k3 % 4) * .1), tw = th * .42; if (bx < -tw || bx > W + tw) continue;
          ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(bx, p.y, tw * .8, Math.max(1, tw * .16), 0, 0, 7); ctx.fill();
          ctx.fillStyle = dark ? '#1b1540' : '#7a5a3c'; ctx.fillRect(bx - tw * .1, p.y - th * .25, tw * .2, th * .25);
          for (let q = 0; q < 3; q++) { const ty = p.y - th * (.2 + q * .24), ww = tw * (1 - q * .24); ctx.fillStyle = dark ? `hsl(${(hue + 250) % 360},50%,${20 + q * 5}%)` : `hsl(135,45%,${30 + q * 6}%)`; ctx.beginPath(); ctx.moveTo(bx - ww, ty); ctx.lineTo(bx, ty - th * .36); ctx.lineTo(bx + ww, ty); ctx.closePath(); ctx.fill(); }
          if (dark) { ctx.strokeStyle = 'rgba(255,94,168,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx - tw * .52, p.y - th * .68); ctx.lineTo(bx, p.y - th * 1.04); ctx.lineTo(bx + tw * .52, p.y - th * .68); ctx.stroke(); } } }
      else if (o.k === 1) { const cx = p.cx + o.c.lane * p.hw, r = Math.max(2, p.hw * .13), cy = p.y - r * 1.6 + Math.sin(t * 5 + o.c.z) * r * .2; ctx.fillStyle = '#56e0ff'; ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.3); ctx.lineTo(cx + r * .8, cy); ctx.lineTo(cx, cy + r * 1.3); ctx.lineTo(cx - r * .8, cy); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - r * .15, cy - r * .3, r * .22, 0, 7); ctx.fill(); }
      else car(p.cx + o.c.lane * p.hw, p.y, p.hw / 128, o.c.hue, false, 0);
      ctx.globalAlpha = 1;
    });
    // ---- your car ----
    // headlights thrown up the road ahead of your car
    if (lives > 0) { const cy = HZ + n / PZ + 4, cs = half / 128 / PZ * 1.08, top = Math.max(HZ, cy - 40 * cs - n * .3), bg = ctx.createLinearGradient(0, cy - 40 * cs, 0, top); bg.addColorStop(0, dark ? 'rgba(255,240,190,.26)' : 'rgba(255,255,255,.2)'); bg.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(W / 2 - 28 * cs, cy - 40 * cs); ctx.lineTo(W / 2 + 28 * cs, cy - 40 * cs); ctx.lineTo(W / 2 + 60 * cs, top); ctx.lineTo(W / 2 - 60 * cs, top); ctx.closePath(); ctx.fill(); }
    if (lives > 0 && !(safe > 0 && Math.floor(t * 14) % 2)) car(W / 2, HZ + n / PZ + 4, half / 128 / PZ * 1.08, hue, true, tilt);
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
