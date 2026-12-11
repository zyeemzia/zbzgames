/* Ring Stop · ZBZGames™ original. A spark circles the ring. Stop it inside the glowing arc; the arc shrinks and the spark speeds up. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const LIMIT = 7;
  let a = -Math.PI / 2, dir = 1, speed = 2.1, zone = 1.2, half = .5, lives = 3, hits = 0, clock = LIMIT, flash = 0, t = 0;
  const diff = (x, y) => Math.atan2(Math.sin(x - y), Math.cos(x - y));
  function move() {
    let z; do { z = api.rand(0, Math.PI * 2); } while (Math.abs(diff(z, a)) < 1.3);
    zone = z; half = Math.max(.17, half * .94); speed = Math.min(5.2, speed + .16); clock = LIMIT;
  }
  function miss(why) {
    lives--; api.sfx('bad'); api.fx.shake(7); flash = -1;
    if (lives <= 0) { api.end(`${why} You stopped the spark ${hits} times.`); return; }
    clock = LIMIT;
  }
  function stop() {
    if (!api.alive) return;
    const off = Math.abs(diff(a, zone)), W = w(), H = h(), r = Math.min(W, H) * .33, x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r;
    if (off <= half) {
      const bull = off <= half * .3, pts = bull ? 3 : 1;
      hits++; api.add(pts); api.sfx(bull ? 'star' : 'point'); flash = 1;
      api.fx.burst(x, y, bull ? '#ffd23f' : '#56e0ff', bull ? 22 : 12); api.fx.text(x, y - 22, bull ? 'Bullseye +3' : '+1', bull ? '#ffd23f' : '#56e0ff', 22);
      dir = -dir; move();
    } else miss('Outside the arc.');
  }
  api.tap(stop);
  api.key((k, e) => { if ((k === ' ' || k === 'Enter') && !e.repeat) stop(); });
  api.probe = () => ({ off: Math.abs(diff(a, zone)), half, lives });
  api.loop(dt => {
    const W = w(), H = h(), cx = W / 2, cy = H / 2, r = Math.min(W, H) * .33;
    t += dt; a += dir * speed * dt; flash *= Math.pow(.02, dt);
    clock -= dt; if (clock <= 0) { miss('Too slow.'); if (!api.alive) return; }
    api.bg(ctx, W, H);
    // the track
    ctx.lineCap = 'round';
    const dk = api.c.dark;
    // a soft halo behind the dial, then a brushed metal bezel with a drop shadow
    { const hl = ctx.createRadialGradient(cx, cy, r * .6, cx, cy, r * 1.9); hl.addColorStop(0, dk ? 'rgba(120,110,255,.22)' : 'rgba(120,130,255,.25)'); hl.addColorStop(1, 'rgba(120,110,255,0)'); ctx.fillStyle = hl; ctx.fillRect(0, 0, W, H);
      const R = r + 30, bz = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      bz.addColorStop(0, dk ? '#8f97d8' : '#ffffff'); bz.addColorStop(.35, dk ? '#3a3f86' : '#b9c0ea'); bz.addColorStop(.65, dk ? '#23265c' : '#8d96cf'); bz.addColorStop(1, dk ? '#6a72bd' : '#e6e9fb');
      ctx.fillStyle = bz; ctx.shadowColor = 'rgba(0,0,30,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      // the dial face, darker at the rim, with a glass shine on top
      const fc = ctx.createRadialGradient(cx, cy - r * .3, r * .1, cx, cy, R - 7);
      fc.addColorStop(0, dk ? '#262b6b' : '#ffffff'); fc.addColorStop(.75, dk ? '#141840' : '#e9ecfb'); fc.addColorStop(1, dk ? '#0a0c26' : '#c3c9ee');
      ctx.fillStyle = fc; ctx.beginPath(); ctx.arc(cx, cy, R - 7, 0, 7); ctx.fill();
      ctx.strokeStyle = dk ? 'rgba(0,0,0,.5)' : 'rgba(40,50,120,.3)'; ctx.lineWidth = 1.5; ctx.stroke();
      // minute ticks inside the track and four screws on the bezel
      ctx.lineCap = 'butt'; ctx.strokeStyle = dk ? 'rgba(180,190,255,.35)' : 'rgba(40,50,120,.35)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i < 60; i++) { const ta = i * Math.PI / 30, r1 = r - 17, r0 = r1 - (i % 5 ? 5 : 11); ctx.moveTo(cx + Math.cos(ta) * r0, cy + Math.sin(ta) * r0); ctx.lineTo(cx + Math.cos(ta) * r1, cy + Math.sin(ta) * r1); }
      ctx.stroke();
      for (let i = 0; i < 4; i++) { const sa = Math.PI / 4 + i * Math.PI / 2, sx = cx + Math.cos(sa) * (R - 3.5), sy = cy + Math.sin(sa) * (R - 3.5); ctx.fillStyle = dk ? '#b9c0f5' : '#6a72bd'; ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, 7); ctx.fill(); }
      // the hub the counter sits on
      const hb = ctx.createRadialGradient(cx, cy - r * .2, 2, cx, cy, r * .56); hb.addColorStop(0, dk ? 'rgba(90,100,200,.35)' : 'rgba(255,255,255,.9)'); hb.addColorStop(1, dk ? 'rgba(10,12,40,.55)' : 'rgba(200,206,240,.6)');
      ctx.fillStyle = hb; ctx.beginPath(); ctx.arc(cx, cy, r * .56, 0, 7); ctx.fill(); }
    // the track: a sunk groove with a lit lower lip
    ctx.lineCap = 'round';
    ctx.strokeStyle = dk ? 'rgba(0,0,10,.6)' : 'rgba(60,70,140,.3)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = dk ? 'rgba(150,160,255,.2)' : 'rgba(255,255,255,.75)'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = dk ? 'rgba(190,200,255,.25)' : 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy + 1, r + 12, .15, Math.PI - .15); ctx.stroke();
    // the arc to hit, with its bullseye
    ctx.strokeStyle = flash < -.05 ? '#ff5470' : '#3ddc84'; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 18; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(cx, cy, r, zone - half, zone + half); ctx.stroke();
    ctx.strokeStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(cx, cy, r, zone - half * .3, zone + half * .3); ctx.stroke();
    ctx.shadowBlur = 0;
    // a glassy highlight along the arc and a pulsing marker at its centre
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r + 6, zone - half * .85, zone + half * .85); ctx.stroke();
    { const pu = .5 + .5 * Math.sin(t * 6), mx = cx + Math.cos(zone) * (r + 20), my = cy + Math.sin(zone) * (r + 20); ctx.fillStyle = '#ffd23f'; ctx.globalAlpha = .55 + pu * .45; ctx.beginPath(); ctx.arc(mx, my, 3 + pu, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    // time left for this arc
    ctx.strokeStyle = clock < 2 ? '#ff5470' : (api.c.dark ? 'rgba(255,255,255,.5)' : 'rgba(40,50,120,.45)'); ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r * .62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, clock / LIMIT)); ctx.stroke();
    // the spark and its tail
    for (let i = 8; i >= 0; i--) {
      const aa = a - dir * i * .05 * speed / 2.1, x = cx + Math.cos(aa) * r, y = cy + Math.sin(aa) * r;
      ctx.fillStyle = i ? `rgba(167,139,250,${.5 - i * .05})` : (api.c.dark ? '#fff' : '#2b2f6b');
      if (!i) { ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = 22; }
      ctx.beginPath(); ctx.arc(x, y, i ? 9 - i * .7 : 12, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      // the spark's hot core and four flickering rays
      if (!i) { const sg = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, 12); sg.addColorStop(0, '#ffffff'); sg.addColorStop(.55, dk ? '#d9ccff' : '#8f7cf0'); sg.addColorStop(1, dk ? '#a78bfa' : '#2b2f6b'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
        ctx.strokeStyle = dk ? 'rgba(255,255,255,.8)' : 'rgba(167,139,250,.9)'; ctx.lineWidth = 2; ctx.beginPath();
        for (let q = 0; q < 4; q++) { const ra = t * 3 + q * Math.PI / 2, rl = 17 + Math.sin(t * 14 + q * 2) * 4; ctx.moveTo(x + Math.cos(ra) * 13, y + Math.sin(ra) * 13); ctx.lineTo(x + Math.cos(ra) * rl, y + Math.sin(ra) * rl); }
        ctx.stroke(); }
    }
    // hearts and count in the middle
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = api.c.ink; ctx.font = `700 ${Math.round(r * .36 * (1 + Math.max(0, flash) * .25))}px Rajdhani,sans-serif`; ctx.fillText(hits, cx, cy - 6);
    ctx.font = '18px serif';
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < lives ? 1 : .22; ctx.fillText('❤️', cx + (i - 1) * 24, cy + r * .3); }
    ctx.globalAlpha = 1; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  });
} });
