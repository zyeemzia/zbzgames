/* Neon Lanes · ZBZGames™ original. Switch between three lanes and dodge the oncoming traffic. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let lane = 1, x = null, cars = [], spawn = .5, speed = 260, dist = 0, coins = [], t = 0;
  const move = d => { const n = Math.max(0, Math.min(2, lane + d)); if (n !== lane) { lane = n; api.sfx('tap'); } };
  api.key(k => { if (k === 'ArrowLeft' || k === 'a' || k === 'A') move(-1); if (k === 'ArrowRight' || k === 'd' || k === 'D') move(1); });
  api.tap(px => move(px < w() / 2 ? -1 : 1));
  // a car seen from above: wheels, shaded body, bonnet lines, glass, lights
  function car(cx, cy, cw, ch, hue, mine) {
    const L = cx - cw / 2, T = cy - ch / 2, front = mine ? -1 : 1;      // traffic drives down the screen
    ctx.fillStyle = 'rgba(0,0,0,.35)'; api.rr(ctx, L + 3, T + 6, cw, ch, cw * .3); ctx.fill();
    ctx.fillStyle = '#0b0d16'; [[-1, -.3], [1, -.3], [-1, .3], [1, .3]].forEach(q => { api.rr(ctx, cx + q[0] * cw * .5 - cw * .07, cy + q[1] * ch - ch * .11, cw * .14, ch * .22, 3); ctx.fill(); });
    const g = ctx.createLinearGradient(L, 0, L + cw, 0);
    g.addColorStop(0, `hsl(${hue},85%,34%)`); g.addColorStop(.28, `hsl(${hue},92%,${mine ? 66 : 58}%)`); g.addColorStop(.72, `hsl(${hue},92%,${mine ? 62 : 54}%)`); g.addColorStop(1, `hsl(${hue + 12},85%,30%)`);
    ctx.fillStyle = g; api.rr(ctx, L, T, cw, ch, cw * .3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.2; api.rr(ctx, L + 1, T + 1, cw - 2, ch - 2, cw * .3); ctx.stroke();
    // bonnet crease
    ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.moveTo(cx - cw * .2, cy + front * ch * .46); ctx.lineTo(cx - cw * .14, cy + front * ch * .2); ctx.moveTo(cx + cw * .2, cy + front * ch * .46); ctx.lineTo(cx + cw * .14, cy + front * ch * .2); ctx.stroke();
    // cabin: windscreen, roof, rear glass
    const glass = ctx.createLinearGradient(0, cy - ch * .2, 0, cy + ch * .2); glass.addColorStop(0, '#9fdcff'); glass.addColorStop(1, '#16213f');
    ctx.fillStyle = '#0a1024'; api.rr(ctx, cx - cw * .36, cy - ch * .2, cw * .72, ch * .44, 7); ctx.fill();
    ctx.fillStyle = glass; ctx.beginPath(); ctx.moveTo(cx - cw * .33, cy + front * ch * .2); ctx.lineTo(cx + cw * .33, cy + front * ch * .2); ctx.lineTo(cx + cw * .27, cy + front * ch * .07); ctx.lineTo(cx - cw * .27, cy + front * ch * .07); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(cx - cw * .3, cy - front * ch * .22); ctx.lineTo(cx + cw * .3, cy - front * ch * .22); ctx.lineTo(cx + cw * .26, cy - front * ch * .13); ctx.lineTo(cx - cw * .26, cy - front * ch * .13); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = `hsl(${hue},88%,${mine ? 58 : 50}%)`; api.rr(ctx, cx - cw * .27, cy - ch * .12 + (front > 0 ? -ch * .02 : ch * .02), cw * .54, ch * .2, 5); ctx.fill();
    // lights: white at the front, red at the back
    const fy = cy + front * (ch / 2 - 4), ry = cy - front * (ch / 2 - 3);
    ctx.fillStyle = '#fffbe0'; ctx.shadowColor = '#fff3a8'; ctx.shadowBlur = 10; [-1, 1].forEach(k => { api.rr(ctx, cx + k * cw * .3 - cw * .1, fy - 3, cw * .2, 6, 3); ctx.fill(); });
    ctx.fillStyle = '#ff3b4e'; ctx.shadowColor = '#ff3b4e'; [-1, 1].forEach(k => { api.rr(ctx, cx + k * cw * .31 - cw * .09, ry - 2, cw * .18, 4, 2); ctx.fill(); });
    ctx.shadowBlur = 0;
  }
  const blocks = Array.from({ length: 14 }, (_, i) => ({ y: i * 130 + Math.random() * 50, hgt: 70 + Math.random() * 60, hue: api.pick([188, 320, 265, 45]), side: i % 2, k: Math.random() }));
  api.loop(dt => {
    const W = w(), H = h(), lw = Math.min(W, 520) / 3, ox = (W - lw * 3) / 2, py = H - 90;
    const tx = ox + lw * lane + lw / 2;
    t += dt;
    x = x === null ? tx : x + (tx - x) * Math.min(1, dt * 14);
    speed = Math.min(720, speed + dt * 9); dist += speed * dt;
    spawn -= dt;
    if (spawn <= 0) {
      const free = [0, 1, 2].sort(() => Math.random() - .5);
      const n = Math.random() < .3 + Math.min(.4, speed / 2000) ? 2 : 1;
      free.slice(0, n).forEach(l => cars.push({ l, y: -80, hue: api.pick([340, 20, 280, 45]) }));
      const c = free[n]; if (c !== undefined && Math.random() < .6) coins.push({ l: c, y: -60 });
      spawn = Math.max(.42, 1.1 - speed / 1100);
    }
    api.bg(ctx, W, H);
    // the city beside the road: lit roofs sliding past
    if (ox > 26) for (const bk of blocks) {
      const yy = ((bk.y + dist * .9) % (H + 260)) - 200, bw2 = Math.min(ox - 18, 90) * (.6 + bk.k * .4), bx2 = bk.side ? ox + lw * 3 + 14 : ox - 14 - bw2;
      ctx.fillStyle = api.c.dark ? '#141a44' : '#c5cbec'; api.rr(ctx, bx2, yy, bw2, bk.hgt, 6); ctx.fill();
      ctx.fillStyle = `hsla(${bk.hue},95%,65%,${api.c.dark ? .75 : .5})`;
      for (let r = 0; r < Math.floor(bk.hgt / 16); r++) for (let c2 = 0; c2 < Math.floor(bw2 / 14); c2++) if ((r * 7 + c2 * 3 + Math.floor(bk.k * 9)) % 3) ctx.fillRect(bx2 + 5 + c2 * 14, yy + 6 + r * 16, 6, 7);
    }
    const road = ctx.createLinearGradient(ox, 0, ox + lw * 3, 0);
    if (api.c.dark) { road.addColorStop(0, '#0a0c22'); road.addColorStop(.5, '#151939'); road.addColorStop(1, '#0a0c22'); } else { road.addColorStop(0, '#b9bfdc'); road.addColorStop(.5, '#d7dbf0'); road.addColorStop(1, '#b9bfdc'); }
    ctx.fillStyle = road; ctx.fillRect(ox, 0, lw * 3, H);
    // asphalt grain that moves with the road
    ctx.fillStyle = api.c.dark ? 'rgba(255,255,255,.05)' : 'rgba(20,30,90,.06)';
    for (let i = 0; i < 70; i++) ctx.fillRect(ox + ((i * 73.1) % (lw * 3)), ((i * 131.7 + dist) % (H + 20)) - 10, 2, 5);
    // glowing kerbs and moving lane marks
    ctx.fillStyle = '#ff5ea8'; ctx.shadowColor = '#ff5ea8'; ctx.shadowBlur = 16; ctx.fillRect(ox - 5, 0, 5, H); ctx.fillRect(ox + lw * 3, 0, 5, H); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let y = (dist % 60) - 60; y < H; y += 60) { ctx.fillRect(ox - 5, y, 5, 26); ctx.fillRect(ox + lw * 3, y, 5, 26); }
    ctx.strokeStyle = api.c.dark ? 'rgba(86,224,255,.7)' : 'rgba(37,99,235,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.setLineDash([28, 26]); ctx.lineDashOffset = -dist % 54;
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(ox + lw * i, 0); ctx.lineTo(ox + lw * i, H); ctx.stroke(); }
    ctx.setLineDash([]); ctx.lineCap = 'butt';
    for (const c of coins) {
      c.y += speed * dt;
      const cx = ox + lw * c.l + lw / 2, sq = Math.abs(Math.cos(t * 5));
      ctx.fillStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.ellipse(cx, c.y, 3 + 9 * sq, 12, 0, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      if (!c.got && Math.abs(c.y - py) < 34 && Math.abs(cx - x) < lw * .4) { c.got = true; api.add(5); api.sfx('point'); api.fx.burst(cx, c.y, '#ffd23f', 12); api.fx.text(cx, c.y - 20, '+5', '#ffd23f', 20); }
    }
    coins = coins.filter(c => !c.got && c.y < H + 40);
    for (const c of cars) {
      c.y += speed * dt;
      const cx = ox + lw * c.l + lw / 2, cw = lw * .56;
      car(cx, c.y, cw, 78, c.hue, false);
      if (!c.passed && c.y - 34 > py + 30) { c.passed = true; api.add(1); }
      if (Math.abs(c.y - py) < 60 && Math.abs(cx - x) < (cw + lw * .5) / 2) { api.fx.burst(x, py - 20, '#ff5470', 30, 280); api.fx.shake(10); api.end('Crashed into traffic.'); return; }
    }
    cars = cars.filter(c => c.y < H + 80);
    const pw = lw * .5;
    // headlight beams ahead of your car
    const beam = ctx.createLinearGradient(0, py - 40, 0, py - 190); beam.addColorStop(0, 'rgba(255,246,190,.34)'); beam.addColorStop(1, 'rgba(255,246,190,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(x - pw * .42, py - 34); ctx.lineTo(x + pw * .42, py - 34); ctx.lineTo(x + pw * .95, py - 190); ctx.lineTo(x - pw * .95, py - 190); ctx.closePath(); ctx.fill();
    ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 22; car(x, py, pw * 1.08, 76, 188, true); ctx.shadowBlur = 0;
    ctx.fillStyle = api.c.ink2; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(Math.round(speed / 4) + ' km/h', Math.max(12, ox + 10), H - 14);
  });
} });
