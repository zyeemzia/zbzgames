/* Sky Runner · ZBZGames™ original. A third-person run along a bridge in the clouds: change lanes round the pillars, jump the light bars and collect the rings. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const ZS = 10, PZ = 1.25, LX = [-.6, 0, .6];
  let pos = 0, lane = 1, x = 0, jump = 0, vy = 0, hearts = 3, t = 0, things = [], next = 220, bonus = 0, safe = 0, over = false, run = 0, down = null, rings = 0;
  const speed = () => 130 + Math.min(150, t * 2.6);
  const hop = () => { if (!over && jump <= 0.001) { vy = 2.9; jump = .001; api.note(520, .08, .04); } };
  const shift = d => { if (over) return; const n = Math.max(0, Math.min(2, lane + d)); if (n !== lane) { lane = n; api.note(380, .04, .03); } };
  api.key((k, e) => { if (k === 'ArrowLeft' || k === 'a' || k === 'A') { shift(-1); e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { shift(1); e.preventDefault(); } else if (k === 'ArrowUp' || k === ' ' || k === 'w' || k === 'W') { hop(); e.preventDefault(); } });
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  api.on(api.stage, 'pointerdown', e => { down = at(e); });
  api.on(window, 'pointerup', e => {
    if (!down) return; const [ex, ey] = at(e), dx = ex - down[0], dy = ey - down[1], W = w(); const s = down; down = null;
    if (Math.hypot(dx, dy) > 24) { if (Math.abs(dx) > Math.abs(dy)) shift(Math.sign(dx)); else if (dy < 0) hop(); return; }
    if (s[0] < W * .33) shift(-1); else if (s[0] > W * .67) shift(1); else hop();
  });
  api.on(window, 'pointercancel', () => { down = null; });
  api.probe = () => ({ lane, jump, hearts, over, pz: PZ, safe, v: speed() / ZS, rings, things: things.map(o => ({ k: o.k, lane: o.lane, z: (o.z - pos) / ZS })) });
  function spawn() {
    const z = next + 640, r = Math.random(), gap = speed() * Math.max(.62, 1 - t * .004);
    if (r < .3) things.push({ k: 'bar', lane: -1, z });
    else if (r < .75) { const a = Math.floor(Math.random() * 3); things.push({ k: 'block', lane: a, z }); if (Math.random() < .45 && t > 10) things.push({ k: 'block', lane: (a + 1 + Math.floor(Math.random() * 2)) % 3, z }); }
    const free = [0, 1, 2].filter(l => !things.some(o => o.z === z && o.k === 'block' && o.lane === l));
    if (Math.random() < .7) { const l = api.pick(free); for (let i = 0; i < 3; i++) things.push({ k: 'ring', lane: l, z: z + gap * .3 + i * 22 }); }
    next += gap + api.rand(0, gap * .35);
  }
  function runner(cx, by, s, lean) {
    const sw = Math.sin(run), hue = api.hue;
    ctx.save(); ctx.translate(cx, by);
    ctx.fillStyle = `rgba(0,0,0,${.3 - jump * .15})`; ctx.beginPath(); ctx.ellipse(0, 3 * s, (22 - jump * 8) * s, (6 - jump * 2) * s, 0, 0, 7); ctx.fill();
    ctx.translate(0, -jump * 70 * s); ctx.rotate(lean);
    ctx.strokeStyle = '#1b2152'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    const air = jump > .02;
    ctx.beginPath(); ctx.moveTo(-7 * s, -22 * s); ctx.lineTo(-9 * s, (air ? -10 : -4 - sw * 8) * s); ctx.moveTo(7 * s, -22 * s); ctx.lineTo(9 * s, (air ? -12 : -4 + sw * 8) * s); ctx.stroke();
    const g = ctx.createLinearGradient(0, -62 * s, 0, -20 * s); g.addColorStop(0, `hsl(${hue},92%,74%)`); g.addColorStop(1, `hsl(${hue},80%,46%)`);
    ctx.fillStyle = g; ctx.shadowColor = `hsl(${hue},95%,62%)`; ctx.shadowBlur = 14 * s; api.rr(ctx, -15 * s, -60 * s, 30 * s, 40 * s, 11 * s); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.4)'; api.rr(ctx, -9 * s, -54 * s, 18 * s, 10 * s, 5 * s); ctx.fill();
    ctx.strokeStyle = `hsl(${hue},80%,46%)`; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(-16 * s, -50 * s); ctx.lineTo(-23 * s, (-36 + sw * 9) * s); ctx.moveTo(16 * s, -50 * s); ctx.lineTo(23 * s, (-36 - sw * 9) * s); ctx.stroke();
    ctx.fillStyle = `hsl(${hue},90%,82%)`; ctx.beginPath(); ctx.arc(0, -72 * s, 13 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -86 * s, 3.5 * s, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(0, -84 * s); ctx.lineTo(0, -78 * s); ctx.stroke();
    ctx.restore();
  }
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, HZ = Math.round(H * .36), n = H - HZ, half = Math.min(W * .5, n * .95), hue = api.hue;
    if (!over) {
      t += dt; safe = Math.max(0, safe - dt); const v = speed(); pos += v * dt; run += dt * (9 + v * .03);
      x += (LX[lane] - x) * Math.min(1, dt * 14);
      if (jump > 0) { jump += vy * dt; vy -= 8.2 * dt; if (jump <= 0) { jump = 0; vy = 0; } }
      while (pos + 640 > next) spawn();
      for (const o of things) {
        const zr = (o.z - pos) / ZS; if (o.seen || zr > PZ + .1) continue; o.seen = true;
        if (o.k === 'ring') { if (o.lane === lane) { o.done = true; rings++; bonus += 3; api.note(780 + (rings % 6) * 50, .06, .04); } continue; }
        const hit = o.k === 'bar' ? jump < .32 : o.lane === lane && jump < .9;
        if (hit && safe <= 0) { o.done = true; hearts--; safe = 1.5; api.sfx('bad'); api.fx.shake(11); api.fx.burst(W / 2 + x * half / PZ, H - 80, '#ff9f43', 20, 220); if (hearts <= 0) { over = true; api.after(650, () => api.end(`You ran ${Math.round(pos / 10)} metres and took ${rings} ring${rings === 1 ? '' : 's'}. Jump the low bars and step round the pillars.`)); } }
        else if (!hit && o.k === 'bar') { o.cleared = true; bonus += 2; }
      }
      things = things.filter(o => !(o.done && o.k === 'ring') && o.z - pos > -ZS);
      api.score(Math.floor(pos / 20) + bonus);
    }
    // sky and clouds
    const sky = ctx.createLinearGradient(0, 0, 0, H); if (dark) { sky.addColorStop(0, '#050718'); sky.addColorStop(.45, `hsl(${(hue + 45) % 360},60%,22%)`); sky.addColorStop(1, `hsl(${(hue + 15) % 360},55%,12%)`); } else { sky.addColorStop(0, '#6fb1ff'); sky.addColorStop(.5, '#cfe8ff'); sky.addColorStop(1, '#eaf6ff'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { const cx = ((i * 211 + t * (6 + i * 2)) % (W + 240)) - 120, cy = H * (.08 + ((i * 37) % 60) / 100), r = 26 + (i * 13) % 30; ctx.fillStyle = dark ? 'rgba(160,170,255,.08)' : 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(cx, cy, r * 2.2, r * .7, 0, 0, 7); ctx.ellipse(cx + r, cy - r * .3, r * 1.3, r * .6, 0, 0, 7); ctx.fill(); }
    // the bridge, line by line
    for (let i = n; i >= 1; i--) {
      const rel = i / n, z = Math.min(64, 1 / rel), d = pos + z * ZS, y = HZ + i, hw = half * rel, cx = W / 2, band = Math.floor(d / 24) % 2 === 0;
      ctx.fillStyle = band ? (dark ? '#56e0ff' : '#ff5ea8') : (dark ? '#a78bfa' : '#ffffff'); ctx.fillRect(cx - hw * 1.06, y - 1, hw * 2.12, 1.7);
      ctx.fillStyle = dark ? (band ? '#161a3e' : '#1b2050') : (band ? '#dfe5ff' : '#eef1ff'); ctx.fillRect(cx - hw, y - 1, hw * 2, 1.7);
      ctx.fillStyle = dark ? 'rgba(160,170,255,.35)' : 'rgba(60,80,170,.3)'; const lw = Math.max(1, hw * .025); ctx.fillRect(cx - hw * .3 - lw / 2, y - 1, lw, 1.7); ctx.fillRect(cx + hw * .3 - lw / 2, y - 1, lw, 1.7);
    }
    const haze = ctx.createLinearGradient(0, HZ - 2, 0, HZ + n * .28); haze.addColorStop(0, dark ? `hsl(${(hue + 45) % 360},60%,22%)` : '#d9ecff'); haze.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = haze; ctx.fillRect(0, HZ - 2, W, n * .28);
    // pillars, bars and rings, far to near
    things.slice().sort((a, b) => b.z - a.z).forEach(o => {
      const zr = (o.z - pos) / ZS; if (zr < .75 || zr > 60) return; const rel = 1 / zr, y = HZ + rel * n, hw = half * rel; ctx.globalAlpha = Math.min(1, (60 - zr) / 12);
      if (o.k === 'ring') { const cx = W / 2 + LX[o.lane] * hw, r = hw * .13; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = Math.max(1.5, r * .35); ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.ellipse(cx, y - r * 2.4, r * Math.abs(Math.cos(t * 3 + o.z)) + 1, r, 0, 0, 7); ctx.stroke(); ctx.shadowBlur = 0; }
      else if (o.k === 'bar') { const bh = hw * .16; ctx.fillStyle = o.cleared ? 'rgba(61,220,132,.8)' : '#ff5ea8'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16; api.rr(ctx, W / 2 - hw, y - bh * 1.9, hw * 2, bh, bh / 2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = dark ? '#2a2f66' : '#8a94c4'; ctx.fillRect(W / 2 - hw - hw * .05, y - bh * 2.2, hw * .07, bh * 2.2); ctx.fillRect(W / 2 + hw - hw * .02, y - bh * 2.2, hw * .07, bh * 2.2); }
      else { const cx = W / 2 + LX[o.lane] * hw, bw = hw * .5, bh = hw * 1.15; const g = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0); g.addColorStop(0, dark ? '#3b4290' : '#7f8bd0'); g.addColorStop(.5, dark ? '#6a74d8' : '#aab4f0'); g.addColorStop(1, dark ? '#262b66' : '#5c68b0'); ctx.fillStyle = g; api.rr(ctx, cx - bw / 2, y - bh, bw, bh, bw * .18); ctx.fill(); ctx.fillStyle = '#ff5470'; ctx.shadowColor = '#ff5470'; ctx.shadowBlur = 12; api.rr(ctx, cx - bw * .32, y - bh * .82, bw * .64, bh * .09, bh * .04); ctx.fill(); api.rr(ctx, cx - bw * .32, y - bh * .6, bw * .64, bh * .09, bh * .04); ctx.fill(); ctx.shadowBlur = 0; }
      ctx.globalAlpha = 1;
    });
    if (hearts > 0 && !(safe > 0 && Math.floor(t * 14) % 2)) runner(W / 2 + x * half / PZ, HZ + n / PZ, half / 150, (LX[lane] - x) * .35);
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText(Math.round(pos / 10) + ' m', 14, 20);
    ctx.fillStyle = '#c99a00'; ctx.fillText('◯ ' + rings, 14, 42); ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('♥'.repeat(Math.max(0, hearts)), W - 14, 20);
  });
} });
