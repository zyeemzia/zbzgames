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
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, U = Math.min(W, H), cx = W / 2, cy = H / 2; t += dt; if (!over) tphase += dt * (1 + shot * .08);
    const kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); if (kx || ky) { ax = Math.max(-.6, Math.min(.6, ax + kx * .35 * dt)); ay = Math.max(-.6, Math.min(.5, ay + ky * .35 * dt)); }
    pull += ((aiming ? 1 : 0) - pull) * Math.min(1, dt * 8);
    if (flight) { flight.k += dt * 2.4 / Math.sqrt(dist); if (flight.k >= 1) land(); }
    // sky, hills and the field
    const hz = cy + U * .08, sky = ctx.createLinearGradient(0, 0, 0, hz); if (dark) { sky.addColorStop(0, '#060818'); sky.addColorStop(1, `hsl(${(hue + 200) % 360},55%,24%)`); } else { sky.addColorStop(0, '#69b7ff'); sky.addColorStop(1, '#e3f3ff'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz);
    for (let layer = 0; layer < 2; layer++) { ctx.fillStyle = dark ? (layer ? '#14213a' : '#0e1830') : (layer ? '#7fc79a' : '#a3d9b5'); ctx.beginPath(); ctx.moveTo(0, hz); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, hz - (Math.sin(x * (layer ? .011 : .007) + layer * 2) * .5 + .7) * U * (layer ? .035 : .07)); ctx.lineTo(W, hz); ctx.closePath(); ctx.fill(); }
    const grass = ctx.createLinearGradient(0, hz, 0, H); grass.addColorStop(0, dark ? '#123524' : '#6fcf8a'); grass.addColorStop(1, dark ? '#0a1f16' : '#3fa864'); ctx.fillStyle = grass; ctx.fillRect(0, hz, W, H - hz);
    for (let i = 1; i < 9; i++) { const y = hz + (H - hz) * (i / 9) ** 2; ctx.fillStyle = dark ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.14)'; ctx.fillRect(0, y, W, 2 + i); }
    // the target on its stand
    const tg = target(), X = cx + tg.x * U, Y = cy + tg.y * U, R = tg.r * U;
    ctx.fillStyle = dark ? '#3a2f24' : '#8a6b4a'; ctx.fillRect(X - R * .07, Y, R * .14, hz - Y + R * .5 + (H - hz) * .05 / dist); ctx.beginPath(); ctx.moveTo(X - R * .7, hz + R * .55); ctx.lineTo(X, Y + R * .3); ctx.lineTo(X + R * .7, hz + R * .55); ctx.lineWidth = Math.max(2, R * .08); ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
    ['#f4f6ff', '#f4f6ff', '#12163a', '#12163a', '#3aa0ff', '#3aa0ff', '#ff5470', '#ff5470', '#ffd23f', '#ffd23f'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X, Y, R * (1 - i / 10), 0, 7); ctx.fill(); });
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 10; i += 2) { ctx.beginPath(); ctx.arc(X, Y, R * (1 - i / 10), 0, 7); ctx.stroke(); }
    for (const s of stuck) { const px = X + s.x * U, py = Y + s.y * U; ctx.strokeStyle = '#5b3b1a'; ctx.lineWidth = Math.max(1.5, R * .03); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + R * .1, py + R * .22); ctx.stroke(); ctx.fillStyle = '#ff5ea8'; ctx.beginPath(); ctx.arc(px + R * .1, py + R * .22, Math.max(2, R * .04), 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(px, py, Math.max(1.5, R * .025), 0, 7); ctx.fill(); }
    // the arrow in flight shrinks toward where it will land
    if (flight) { const k = flight.k, e = 1 - (1 - k) * (1 - k), px = cx + (flight.fx + (flight.x - flight.fx) * e) * U, py = cy + (flight.fy + (flight.y - flight.fy) * e) * U - Math.sin(k * Math.PI) * U * .05 * dist + (1 - k) * U * .3, s = (1 - k * .86) * U * .1; ctx.strokeStyle = '#e8d2a0'; ctx.lineWidth = Math.max(1.5, s * .08); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + s); ctx.stroke(); ctx.fillStyle = '#ff5ea8'; ctx.beginPath(); ctx.moveTo(px - s * .14, py + s); ctx.lineTo(px, py + s * .7); ctx.lineTo(px + s * .14, py + s); ctx.closePath(); ctx.fill(); }
    // the sight
    if (!flight && !over) { const sxp = cx + (ax + Math.sin(t * 1.7) * .012) * U, syp = cy + (ay + Math.cos(t * 2.3) * .012) * U, r = U * (.035 - pull * .012); ctx.strokeStyle = aiming ? '#ffd23f' : (dark ? 'rgba(255,255,255,.9)' : 'rgba(18,22,58,.85)'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sxp, syp, r, 0, 7); ctx.moveTo(sxp - r * 1.7, syp); ctx.lineTo(sxp - r * .5, syp); ctx.moveTo(sxp + r * .5, syp); ctx.lineTo(sxp + r * 1.7, syp); ctx.moveTo(sxp, syp - r * 1.7); ctx.lineTo(sxp, syp - r * .5); ctx.moveTo(sxp, syp + r * .5); ctx.lineTo(sxp, syp + r * 1.7); ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(sxp, syp, 2, 0, 7); ctx.fill(); }
    // the bow at the bottom of the view
    ctx.save(); ctx.translate(cx + ax * U * .25, H + U * .1 + pull * U * .03); ctx.strokeStyle = dark ? '#c08a4a' : '#8a5a22'; ctx.lineWidth = U * .022; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, U * .1, U * .34, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; const bxl = Math.cos(Math.PI * 1.18) * U * .34, byl = U * .1 + Math.sin(Math.PI * 1.18) * U * .34; ctx.beginPath(); ctx.moveTo(bxl, byl); ctx.lineTo(0, byl + pull * U * .09); ctx.lineTo(-bxl, byl); ctx.stroke(); ctx.restore();
    // wind, distance and arrows left
    ctx.font = '700 16px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText(Math.round(dist * 20) + ' m', 14, 20);
    ctx.fillText('Arrows ' + '➶'.repeat(Math.max(0, SHOTS - shot)), 14, 42);
    ctx.textAlign = 'right'; ctx.fillText(wind ? 'Wind ' + Math.abs(wind) : 'No wind', W - 14, 20);
    if (wind) { const fx = W - 50, fy = 44, dir = Math.sign(wind), len = 10 + Math.abs(wind) * 5; ctx.strokeStyle = '#56e0ff'; ctx.fillStyle = '#56e0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx - dir * len / 2, fy); ctx.lineTo(fx + dir * len / 2, fy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(fx + dir * (len / 2 + 8), fy); ctx.lineTo(fx + dir * len / 2, fy - 6); ctx.lineTo(fx + dir * len / 2, fy + 6); ctx.closePath(); ctx.fill(); }
    if (last && !flight) { ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink2; ctx.fillText(last, W / 2, 20); }
    if (shot === 0 && !flight && !aiming) { ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink2; ctx.font = '700 18px Rajdhani,sans-serif'; ctx.fillText('Press, aim and let go', W / 2, H * .8); }
  });
} });
