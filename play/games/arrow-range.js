/* Arrow Range · ZBZGames™ original. First-person archery: aim, allow for the wind and the drop, and loose ten arrows at a target that keeps moving back. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const SHOTS = 10, keys = {};
  let ax = 0, ay = 0, shot = 0, wind = 0, dist = 1, tx = 0, tphase = 0, flight = null, stuck = [], over = false, t = 0, total = 0, last = '', pull = 0, aiming = false, lastPts = -1;
  // where things are, in units of the smaller screen side, centred on the middle of the view
  const target = () => ({ x: tx + (shot >= 4 ? Math.sin(tphase) * Math.min(.16, .07 + shot * .012) : 0), y: -.06, r: .2 / dist });
  const drift = () => ({ x: wind * .018 * dist, y: .035 * dist * dist });      // the wind pushes sideways and the arrow sinks with distance
  function setup() { dist = 1 + shot * .16; wind = shot < 1 ? 0 : Math.round(api.rand(-5, 5)); tx = shot < 2 ? 0 : api.rand(-.12, .12); stuck = []; }
  setup();
  function loose() {
    if (over || flight || shot >= SHOTS) return; const d = drift(), sway = { x: Math.sin(t * 1.7) * .012, y: Math.cos(t * 2.3) * .012 };
    flight = { x: ax + d.x + sway.x, y: ay + d.y + sway.y, k: 0, fx: ax, fy: ay }; pull = 0; aiming = false; api.note(300, .12, .05);
  }
  function land() {
    const tg = target(), d = Math.hypot(flight.x - tg.x, flight.y - tg.y), pts = d > tg.r ? 0 : Math.max(1, 10 - Math.floor(d / tg.r * 10));
    total += pts; lastPts = pts; api.score(total); last = pts === 10 ? 'Bullseye!' : pts ? pts + ' points' : 'Missed'; const W = w(), H = h(), U = Math.min(W, H);
    if (pts) { stuck.push({ x: flight.x - tg.x, y: flight.y - tg.y }); api.sfx(pts >= 9 ? 'star' : 'point'); api.fx.burst(W / 2 + flight.x * U, H / 2 + flight.y * U, pts >= 9 ? '#ffd23f' : '#56e0ff', 12 + pts, 160); } else api.sfx('bad');
    api.fx.text(W / 2 + flight.x * U, H / 2 + flight.y * U - 24, pts ? '+' + pts : 'miss', pts >= 9 ? '#ffd23f' : pts ? '#56e0ff' : '#ff5470', 22);
    flight = null; shot++;
    if (shot >= SHOTS) { over = true; api.after(900, () => api.end(`${total} points from ${SHOTS} arrows. Aim into the wind, and a little high when the target is far.`)); } else api.after(650, setup);
  }
  const at = e => { const r = api.stage.getBoundingClientRect(), U = Math.min(r.width, r.height); return [(e.clientX - r.left - r.width / 2) / U, (e.clientY - r.top - r.height / 2) / U]; };
  const aim = e => { const [x, y] = at(e); ax = Math.max(-.6, Math.min(.6, x)); ay = Math.max(-.6, Math.min(.5, y - (e.pointerType === 'mouse' ? 0 : .12))); };      // a finger aims a little above itself so it does not hide the target
  api.on(api.stage, 'pointerdown', e => { if (over || flight) return; aiming = true; aim(e); });
  api.on(api.stage, 'pointermove', e => { if (aiming || e.pointerType === 'mouse') aim(e); });
  api.on(window, 'pointerup', () => { if (aiming) loose(); }); api.on(window, 'pointercancel', () => { aiming = false; pull = 0; });
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); loose(); } });
  api.on(window, 'keyup', e => { keys[e.key] = false; }); api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; });
  api.probe = () => ({ ax, ay, shot, wind, dist, target: target(), drift: drift(), flying: !!flight, over, total, lastPts });
  let cl = 0;      // how far the clouds have drifted (drawing only)
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, U = Math.min(W, H), cx = W / 2, cy = H / 2; t += dt; if (!over) tphase += dt * (1 + shot * .08);
    const kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); if (kx || ky) { ax = Math.max(-.6, Math.min(.6, ax + kx * .35 * dt)); ay = Math.max(-.6, Math.min(.5, ay + ky * .35 * dt)); }
    pull += ((aiming ? 1 : 0) - pull) * Math.min(1, dt * 8);
    if (flight) { flight.k += dt * 2.4 / Math.sqrt(dist); if (flight.k >= 1) land(); }
    // sky with stars, a sun or moon, and clouds that drift with the wind
    const hz = cy + U * .08, sky = ctx.createLinearGradient(0, 0, 0, hz); if (dark) { sky.addColorStop(0, '#060818'); sky.addColorStop(1, `hsl(${(hue + 200) % 360},55%,24%)`); } else { sky.addColorStop(0, '#69b7ff'); sky.addColorStop(1, '#e3f3ff'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz); cl += dt * (5 + wind * 2.5);
    if (dark) { ctx.fillStyle = '#fff'; for (let i = 0; i < 36; i++) { ctx.globalAlpha = .2 + .6 * Math.abs(Math.sin(t * .7 + i * 1.9)); ctx.fillRect((i * 89.7) % W, (i * 47.3) % (hz * .85), 1.6, 1.6); } ctx.globalAlpha = 1; }
    const sux = W * .8, suy = hz * .34, sur = U * .05, halo = ctx.createRadialGradient(sux, suy, sur * .4, sux, suy, sur * 4.5); halo.addColorStop(0, dark ? 'rgba(210,222,255,.45)' : 'rgba(255,246,190,.9)'); halo.addColorStop(1, 'rgba(255,246,190,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, W, hz);
    const disc = ctx.createRadialGradient(sux - sur * .3, suy - sur * .3, sur * .1, sux, suy, sur); disc.addColorStop(0, dark ? '#ffffff' : '#fffbe0'); disc.addColorStop(1, dark ? '#c9d4f5' : '#ffd23f');
    ctx.fillStyle = disc; ctx.beginPath(); ctx.arc(sux, suy, sur, 0, 7); ctx.fill();
    ctx.fillStyle = dark ? 'rgba(200,212,255,.16)' : 'rgba(255,255,255,.88)';
    for (let i = 0; i < 3; i++) { const q = U * .04 * (.8 + i * .3), span = W + q * 8, x = (((i * .37 + .1) * W + cl * (1 + i * .3)) % span + span) % span - q * 4, y = hz * (.2 + i * .2); ctx.beginPath(); ctx.arc(x, y, q, 0, 7); ctx.arc(x + q * 1.1, y - q * .5, q * 1.25, 0, 7); ctx.arc(x + q * 2.4, y, q, 0, 7); ctx.arc(x + q * 1.2, y + q * .3, q * 1.1, 0, 7); ctx.fill(); }
    for (let layer = 0; layer < 2; layer++) { ctx.fillStyle = dark ? (layer ? '#14213a' : '#0e1830') : (layer ? '#7fc79a' : '#a3d9b5'); ctx.beginPath(); ctx.moveTo(0, hz); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, hz - (Math.sin(x * (layer ? .011 : .007) + layer * 2) * .5 + .7) * U * (layer ? .035 : .07)); ctx.lineTo(W, hz); ctx.closePath(); ctx.fill(); }
    // a line of trees where the field ends
    ctx.fillStyle = dark ? '#0b1a22' : '#4d9c6c'; ctx.beginPath(); for (let x = -10; x < W + 20; x += 22) { const r = 6 + (x * 7.3 % 9 + 9) % 9; ctx.moveTo(x + r, hz - r * .5); ctx.arc(x, hz - r * .5, r, 0, 7); } ctx.fill();
    const grass = ctx.createLinearGradient(0, hz, 0, H); grass.addColorStop(0, dark ? '#123524' : '#6fcf8a'); grass.addColorStop(1, dark ? '#0a1f16' : '#3fa864'); ctx.fillStyle = grass; ctx.fillRect(0, hz, W, H - hz);
    // mown stripes running away to the horizon, and haze where the field meets the trees
    ctx.fillStyle = dark ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.13)'; for (let i = -7; i < 7; i += 2) { ctx.beginPath(); ctx.moveTo(cx + i * W * .012, hz); ctx.lineTo(cx + (i + 1) * W * .012, hz); ctx.lineTo(cx + (i + 1) * W * .3, H); ctx.lineTo(cx + i * W * .3, H); ctx.closePath(); ctx.fill(); }
    const haze = ctx.createLinearGradient(0, hz, 0, hz + (H - hz) * .35); haze.addColorStop(0, dark ? 'rgba(120,150,255,.16)' : 'rgba(255,255,255,.45)'); haze.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = haze; ctx.fillRect(0, hz, W, (H - hz) * .35);
    // the target on its stand, with a shadow on the grass and a wind pennant beside it
    const tg = target(), X = cx + tg.x * U, Y = cy + tg.y * U, R = tg.r * U;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(X + R * .15, hz + R * .55, R * .95, R * .13, 0, 0, 7); ctx.fill();
    const fpx = X + R * 1.45, fpy = Y - R * .9, wdir = Math.sign(wind), wl = R * (.25 + Math.abs(wind) * .07);
    ctx.strokeStyle = dark ? '#8a93b8' : '#5b6477'; ctx.lineWidth = Math.max(1.5, R * .04); ctx.beginPath(); ctx.moveTo(fpx, hz + R * .5); ctx.lineTo(fpx, fpy); ctx.stroke();
    ctx.fillStyle = '#ff7a3d'; ctx.beginPath(); ctx.moveTo(fpx, fpy); if (wdir) { const fl = Math.sin(t * 7) * R * .05; ctx.quadraticCurveTo(fpx + wdir * wl * .5, fpy + R * .06 + fl, fpx + wdir * wl, fpy + R * .14 - fl); ctx.lineTo(fpx, fpy + R * .28); } else { ctx.lineTo(fpx + R * .1, fpy + R * .34 + Math.sin(t * 2) * R * .02); ctx.lineTo(fpx, fpy + R * .3); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark ? '#3a2f24' : '#8a6b4a'; ctx.fillRect(X - R * .07, Y, R * .14, hz - Y + R * .5 + (H - hz) * .05 / dist); ctx.beginPath(); ctx.moveTo(X - R * .7, hz + R * .55); ctx.lineTo(X, Y + R * .3); ctx.lineTo(X + R * .7, hz + R * .55); ctx.lineWidth = Math.max(2, R * .08); ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = Math.max(1, R * .025); ctx.beginPath(); ctx.moveTo(X - R * .7, hz + R * .55); ctx.lineTo(X, Y + R * .3); ctx.stroke();
    ['#f4f6ff', '#f4f6ff', '#12163a', '#12163a', '#3aa0ff', '#3aa0ff', '#ff5470', '#ff5470', '#ffd23f', '#ffd23f'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X, Y, R * (1 - i / 10), 0, 7); ctx.fill(); });
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 10; i += 2) { ctx.beginPath(); ctx.arc(X, Y, R * (1 - i / 10), 0, 7); ctx.stroke(); }
    // light and shade across the face, and a straw rim
    const sh = ctx.createRadialGradient(X - R * .35, Y - R * .4, R * .05, X, Y, R); sh.addColorStop(0, 'rgba(255,255,255,.3)'); sh.addColorStop(.55, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.25)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill();
    ctx.strokeStyle = dark ? '#6b5332' : '#b98f52'; ctx.lineWidth = Math.max(1.5, R * .05); ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.stroke();
    // arrows left in the target: shadow, shaft, feathers and nock
    for (const s of stuck) { const px = X + s.x * U, py = Y + s.y * U, ex = px + R * .1, ey = py + R * .22; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = Math.max(1.5, R * .03); ctx.beginPath(); ctx.moveTo(px + R * .02, py + R * .03); ctx.lineTo(ex + R * .08, ey + R * .05); ctx.stroke(); ctx.strokeStyle = '#c9a25e'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke(); ctx.lineCap = 'butt'; ctx.strokeStyle = '#ff5ea8'; ctx.lineWidth = Math.max(3, R * .08); ctx.beginPath(); ctx.moveTo(px + R * .065, py + R * .143); ctx.lineTo(ex, ey); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, Math.max(1.5, R * .03), 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(px, py, Math.max(1.5, R * .025), 0, 7); ctx.fill(); }
    // the arrow in flight shrinks toward where it will land
    if (flight) { const k = flight.k, e = 1 - (1 - k) * (1 - k), px = cx + (flight.fx + (flight.x - flight.fx) * e) * U, py = cy + (flight.fy + (flight.y - flight.fy) * e) * U - Math.sin(k * Math.PI) * U * .05 * dist + (1 - k) * U * .3, s = (1 - k * .86) * U * .1; ctx.strokeStyle = '#e8d2a0'; ctx.lineWidth = Math.max(1.5, s * .08); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + s); ctx.stroke(); ctx.fillStyle = '#ff5ea8'; ctx.beginPath(); ctx.moveTo(px - s * .14, py + s); ctx.lineTo(px, py + s * .7); ctx.lineTo(px + s * .14, py + s); ctx.closePath(); ctx.fill();
      // a steel head, a second feather and a light edge on the shaft
      ctx.fillStyle = '#cfd6e6'; ctx.beginPath(); ctx.moveTo(px, py - s * .03); ctx.lineTo(px - s * .07, py + s * .13); ctx.lineTo(px + s * .07, py + s * .13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px - s * .05, py + s); ctx.lineTo(px, py + s * .82); ctx.lineTo(px + s * .05, py + s); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(1, s * .02); ctx.beginPath(); ctx.moveTo(px - s * .02, py + s * .13); ctx.lineTo(px - s * .02, py + s * .7); ctx.stroke(); }
    // the sight
    if (!flight && !over) { const sxp = cx + (ax + Math.sin(t * 1.7) * .012) * U, syp = cy + (ay + Math.cos(t * 2.3) * .012) * U, r = U * (.035 - pull * .012); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 4; ctx.strokeStyle = aiming ? '#ffd23f' : (dark ? 'rgba(255,255,255,.9)' : 'rgba(18,22,58,.85)'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sxp, syp, r, 0, 7); ctx.moveTo(sxp - r * 1.7, syp); ctx.lineTo(sxp - r * .5, syp); ctx.moveTo(sxp + r * .5, syp); ctx.lineTo(sxp + r * 1.7, syp); ctx.moveTo(sxp, syp - r * 1.7); ctx.lineTo(sxp, syp - r * .5); ctx.moveTo(sxp, syp + r * .5); ctx.lineTo(sxp, syp + r * 1.7); ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(sxp, syp, 2, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
    // the bow at the bottom of the view: shaded limbs, a wrapped grip, and the arrow on the string while you aim
    ctx.save(); ctx.translate(cx + ax * U * .25, H + U * .1 + pull * U * .03); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = U * .03; ctx.beginPath(); ctx.arc(0, U * .108, U * .34, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.strokeStyle = dark ? '#c08a4a' : '#8a5a22'; ctx.lineWidth = U * .022; ctx.beginPath(); ctx.arc(0, U * .1, U * .34, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.strokeStyle = dark ? '#f0c98a' : '#d49a55'; ctx.lineWidth = U * .005; ctx.beginPath(); ctx.arc(0, U * .1, U * .345, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.strokeStyle = '#2b2233'; ctx.lineWidth = U * .03; ctx.beginPath(); ctx.arc(0, U * .1, U * .34, Math.PI * 1.46, Math.PI * 1.54); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { const a = Math.PI * (1.468 + i * .016); ctx.beginPath(); ctx.moveTo(Math.cos(a) * U * .326, U * .1 + Math.sin(a) * U * .326); ctx.lineTo(Math.cos(a + .012) * U * .354, U * .1 + Math.sin(a + .012) * U * .354); ctx.stroke(); }
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; const bxl = Math.cos(Math.PI * 1.18) * U * .34, byl = U * .1 + Math.sin(Math.PI * 1.18) * U * .34; ctx.beginPath(); ctx.moveTo(bxl, byl); ctx.lineTo(0, byl + pull * U * .09); ctx.lineTo(-bxl, byl); ctx.stroke();
    if (pull > .03) { const ay0 = byl + pull * U * .09, ay1 = -U * .31 + pull * U * .09; ctx.globalAlpha = Math.min(1, pull * 1.5); ctx.strokeStyle = '#e8d2a0'; ctx.lineWidth = U * .008; ctx.beginPath(); ctx.moveTo(0, ay0); ctx.lineTo(0, ay1); ctx.stroke(); ctx.fillStyle = '#cfd6e6'; ctx.beginPath(); ctx.moveTo(0, ay1 - U * .035); ctx.lineTo(-U * .012, ay1); ctx.lineTo(U * .012, ay1); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    // wind, distance and arrows left
    ctx.font = '700 16px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText(Math.round(dist * 20) + ' m', 14, 20);
    ctx.fillText('Arrows ' + '➶'.repeat(Math.max(0, SHOTS - shot)), 14, 42);
    ctx.textAlign = 'right'; ctx.fillText(wind ? 'Wind ' + Math.abs(wind) : 'No wind', W - 14, 20);
    if (wind) { const fx = W - 50, fy = 44, dir = Math.sign(wind), len = 10 + Math.abs(wind) * 5; ctx.strokeStyle = '#56e0ff'; ctx.fillStyle = '#56e0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx - dir * len / 2, fy); ctx.lineTo(fx + dir * len / 2, fy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(fx + dir * (len / 2 + 8), fy); ctx.lineTo(fx + dir * len / 2, fy - 6); ctx.lineTo(fx + dir * len / 2, fy + 6); ctx.closePath(); ctx.fill(); }
    if (last && !flight) { ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink2; ctx.fillText(last, W / 2, 20); }
    if (shot === 0 && !flight && !aiming) { ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink2; ctx.font = '700 18px Rajdhani,sans-serif'; ctx.fillText('Press, aim and let go', W / 2, H * .8); }
  });
} });
