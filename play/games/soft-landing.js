/* Soft Landing · ZBZGames™ original. Fire the engine to slow your fall and set the craft down gently on the pad. Each pad is smaller and the pull is stronger. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const keys = {}, SHIPS = 3;
  let x = 0, y = 0, vx = 0, vy = 0, fuel = 1, level = 0, ships = SHIPS, landed = 0, pad = { x: 0, w: 0 }, hold = false, tx = 0, lock = true, t = 0, wind = 0, hills = [], flame = 0;
  const ground = () => h() - 56, LIMIT = 95, SIDE = 70;
  const grav = () => Math.min(250, 120 + level * 11);
  function setup(next) {
    const W = w();
    if (next) level++;
    pad.w = Math.max(54, Math.min(W * .34, 130) - level * 6); pad.x = api.rand(pad.w / 2 + 14, W - pad.w / 2 - 14);
    x = api.rand(W * .2, W * .8); y = 46; vx = api.rand(-30, 30) * Math.min(2, 1 + level * .12); vy = 20; fuel = 1; tx = x; hold = false;
    wind = level > 3 ? api.rand(-1, 1) * Math.min(38, level * 4) : 0;
    hills = Array.from({ length: 9 }, () => api.rand(6, 30));
    lock = false;
  }
  const point = e => { const r = api.stage.getBoundingClientRect(); tx = e.clientX - r.left; };
  api.on(api.stage, 'pointerdown', e => { hold = true; point(e); });
  api.on(api.stage, 'pointermove', e => { if (hold) point(e); });
  api.on(window, 'pointerup', () => { hold = false; }); api.on(window, 'pointercancel', () => { hold = false; });
  api.on(window, 'keydown', e => { keys[e.key] = true; }); api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { hold = false; for (const k in keys) keys[k] = false; });
  api.probe = () => ({ x, y, vx, vy, fuel, level, ships, landed, lock, pad: { x: pad.x, w: pad.w }, ground: ground(), limit: LIMIT, grav: grav() });
  function touch() {
    const onPad = Math.abs(x - pad.x) < pad.w / 2 - 6, soft = vy <= LIMIT && Math.abs(vx) <= SIDE;
    lock = true;
    if (onPad && soft) {
      const pts = 20 + Math.round(fuel * 20) + (vy <= LIMIT / 2 ? 10 : 0);
      landed++; api.add(pts); api.sfx('win'); api.fx.burst(x, ground(), '#3ddc84', 18); api.fx.text(x, ground() - 60, (vy <= LIMIT / 2 ? 'Feather soft! +' : 'Landed +') + pts, '#3ddc84', 22);
      api.after(1100, () => setup(true));
    } else {
      ships--; api.sfx('bad'); api.fx.shake(10); api.fx.burst(x, ground() - 6, '#ff9f43', 26, 260);
      api.fx.text(x, ground() - 60, onPad ? 'Too fast!' : 'Missed the pad', '#ff5470', 22);
      y = -999;
      if (ships <= 0) api.after(700, () => api.end(`${landed} soft landing${landed === 1 ? '' : 's'}. Slow right down before you touch the pad.`));
      else api.after(1100, () => setup(false));
    }
  }
  setup(false);
  api.loop(dt => {
    const W = w(), H = h(), G = ground();
    t += dt;
    const up = hold || keys[' '] || keys.ArrowUp || keys.w || keys.W, burn = !lock && up && fuel > 0;
    if (!lock) {
      let ax = wind;
      if (keys.ArrowLeft || keys.a || keys.A) ax -= 170;
      if (keys.ArrowRight || keys.d || keys.D) ax += 170;
      if (hold) ax += Math.max(-170, Math.min(170, (tx - x) * 3.2));
      vy += grav() * dt;
      if (burn) { vy -= grav() * 2.5 * dt; fuel = Math.max(0, fuel - dt * .24); if (Math.random() < .3) api.note(90, .05, .02); }
      vx += ax * dt; vx *= 1 - .25 * dt;
      x += vx * dt; y += vy * dt;
      if (x < 14) { x = 14; vx = Math.abs(vx) * .4; } if (x > W - 14) { x = W - 14; vx = -Math.abs(vx) * .4; }
      if (y < 16) { y = 16; vy = Math.max(0, vy); }
      if (y + 16 >= G) { y = G - 16; touch(); }
    }
    flame += ((burn ? 1 : 0) - flame) * Math.min(1, dt * 16);
    api.bg(ctx, W, H);
    const dk = api.c.dark;
    // open space over a small moon: a deep wash, twinkling stars, a ringed home planet and a far ridge
    { const sp = ctx.createLinearGradient(0, 0, 0, G); if (dk) { sp.addColorStop(0, 'rgba(4,5,22,.85)'); sp.addColorStop(1, 'rgba(40,30,95,.6)'); } else { sp.addColorStop(0, 'rgba(150,165,240,.45)'); sp.addColorStop(1, 'rgba(250,230,235,.6)'); }
      ctx.fillStyle = sp; ctx.fillRect(0, 0, W, G);
      ctx.fillStyle = dk ? '#ffffff' : '#5a64b0';
      for (let i = 0; i < 46; i++) { ctx.globalAlpha = (dk ? .3 : .12) + (dk ? .55 : .2) * Math.abs(Math.sin(t * 1.4 + i * 1.9)); const ss = 1 + (i % 3) * .6; ctx.fillRect((i * 149.7) % W, (i * 83.3) % (G - 40), ss, ss); } ctx.globalAlpha = 1;
      const mx = W * .7, my = H * .3, mr = Math.min(W, H) * .085, hl = ctx.createRadialGradient(mx, my, mr * .6, mx, my, mr * 2.6);
      hl.addColorStop(0, dk ? 'rgba(110,190,255,.3)' : 'rgba(255,255,255,.7)'); hl.addColorStop(1, 'rgba(110,190,255,0)'); ctx.fillStyle = hl; ctx.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
      ctx.strokeStyle = dk ? 'rgba(255,220,160,.5)' : 'rgba(200,150,90,.5)'; ctx.lineWidth = mr * .12; ctx.beginPath(); ctx.ellipse(mx, my, mr * 1.7, mr * .42, -.35, Math.PI, Math.PI * 2); ctx.stroke();
      const pg = ctx.createRadialGradient(mx - mr * .4, my - mr * .4, mr * .1, mx, my, mr); pg.addColorStop(0, dk ? '#9fe0ff' : '#d6f1ff'); pg.addColorStop(.6, dk ? '#3a78d8' : '#86b6f2'); pg.addColorStop(1, dk ? '#152a6e' : '#5a84d4'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.clip(); ctx.fillStyle = dk ? 'rgba(120,230,170,.45)' : 'rgba(150,225,180,.7)'; ctx.beginPath(); ctx.ellipse(mx - mr * .3, my - mr * .1, mr * .4, mr * .25, .5, 0, 7); ctx.ellipse(mx + mr * .4, my + mr * .4, mr * .35, mr * .2, -.4, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(mx - mr, my - mr * .55, mr * 2, mr * .1); ctx.fillRect(mx - mr, my + mr * .15, mr * 2, mr * .07); ctx.restore();
      ctx.beginPath(); ctx.ellipse(mx, my, mr * 1.7, mr * .42, -.35, 0, Math.PI); ctx.stroke();
      ctx.fillStyle = dk ? '#262c66' : '#d7dbf4'; ctx.beginPath(); ctx.moveTo(0, G); for (let i = 0; i <= 12; i++) ctx.lineTo(i * W / 12, G - 26 - (i % 2 ? 34 : 8) - ((i * 7) % 5) * 6); ctx.lineTo(W, G); ctx.closePath(); ctx.fill(); }
    // hills and the pad
    { const gg = ctx.createLinearGradient(0, G - 30, 0, H); gg.addColorStop(0, dk ? '#2b337a' : '#dfe3f8'); gg.addColorStop(1, dk ? '#10143a' : '#a9b1e0'); ctx.fillStyle = gg; } ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, G);
    hills.forEach((v, i) => { const hx = (i + .5) * W / hills.length, near = Math.abs(hx - pad.x) < pad.w / 2 + W / hills.length * .5; ctx.lineTo(hx, G - (near ? 0 : v)); });
    ctx.lineTo(W, G); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    { const gg = ctx.createLinearGradient(0, G - 30, 0, H); gg.addColorStop(0, dk ? '#2b337a' : '#dfe3f8'); gg.addColorStop(1, dk ? '#10143a' : '#a9b1e0'); ctx.fillStyle = gg; } ctx.fillRect(pad.x - pad.w / 2 - 8, G, pad.w + 16, H - G);
    // the surface: a sunlit rim along the skyline, craters and a few rocks
    ctx.strokeStyle = dk ? 'rgba(170,185,255,.6)' : 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, G);
    hills.forEach((v, i) => { const hx = (i + .5) * W / hills.length, near = Math.abs(hx - pad.x) < pad.w / 2 + W / hills.length * .5; ctx.lineTo(hx, G - (near ? 0 : v)); }); ctx.lineTo(W, G); ctx.stroke();
    hills.forEach((v, i) => { const cx = (i + .2 + (v % 1) * .6) * W / hills.length, cy = G + 16 + (v * 7 % 26), cr = 6 + v * .35;
      ctx.fillStyle = dk ? 'rgba(4,6,30,.45)' : 'rgba(70,80,150,.25)'; ctx.beginPath(); ctx.ellipse(cx, cy, cr, cr * .32, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = dk ? 'rgba(170,185,255,.35)' : 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(cx, cy, cr, cr * .32, 0, .2, Math.PI - .2); ctx.stroke();
      if (i % 2) { const rx = cx + cr * 1.8, ry = cy - 6; ctx.fillStyle = dk ? '#3a4290' : '#eef0fc'; ctx.beginPath(); ctx.moveTo(rx - 5, ry + 3); ctx.lineTo(rx - 2, ry - 3); ctx.lineTo(rx + 4, ry - 2); ctx.lineTo(rx + 6, ry + 3); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(0,0,40,.25)'; ctx.fillRect(rx - 5, ry + 3, 13, 1.5); } });
    // the pad's steel frame under the deck, with a soft guide beam rising from it
    { const px0 = pad.x - pad.w / 2, bm = ctx.createLinearGradient(0, G - 150, 0, G); bm.addColorStop(0, 'rgba(61,220,132,0)'); bm.addColorStop(1, `rgba(61,220,132,${.16 + .05 * Math.sin(t * 3)})`); ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(px0 + 4, G - 3); ctx.lineTo(px0 - 10, G - 150); ctx.lineTo(px0 + pad.w + 10, G - 150); ctx.lineTo(px0 + pad.w - 4, G - 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dk ? '#3b4290' : '#7d87c4'; api.rr(ctx, px0 + 3, G + 3, pad.w - 6, 7, 2); ctx.fill();
      ctx.strokeStyle = dk ? '#5d66bd' : '#6670b4'; ctx.lineWidth = 2; ctx.beginPath(); for (let bx = px0 + 8; bx < px0 + pad.w - 8; bx += 16) { ctx.moveTo(bx, G + 10); ctx.lineTo(bx + 8, G + 22); ctx.lineTo(Math.min(bx + 16, px0 + pad.w - 6), G + 10); } ctx.moveTo(px0 + 6, G + 22); ctx.lineTo(px0 + pad.w - 6, G + 22); ctx.stroke(); }
    ctx.fillStyle = '#3ddc84'; ctx.shadowColor = '#3ddc84'; ctx.shadowBlur = 14; api.rr(ctx, pad.x - pad.w / 2, G - 3, pad.w, 7, 3.5); ctx.fill(); ctx.shadowBlur = 0;
    // deck markings: a white shine and dark hazard stripes at both ends
    ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(ctx, pad.x - pad.w / 2 + 3, G - 2.5, pad.w - 6, 1.8, .9); ctx.fill();
    ctx.fillStyle = 'rgba(0,40,20,.5)'; for (let k = 0; k < 3; k++) { ctx.fillRect(pad.x - pad.w / 2 + 6 + k * 6, G, 3, 4); ctx.fillRect(pad.x + pad.w / 2 - 9 - k * 6, G, 3, 4); }
    for (let i = 0; i < 2; i++) { const lx = pad.x + (i ? 1 : -1) * (pad.w / 2 - 4); ctx.fillStyle = dk ? '#aab2e8' : '#4b5390'; ctx.fillRect(lx - 1, G - 8, 2, 6); if (Math.sin(t * 6 + i * 3) > 0) { ctx.fillStyle = 'rgba(255,210,63,.25)'; ctx.beginPath(); ctx.arc(lx, G - 8, 8, 0, 7); ctx.fill(); } }
    // dust blown off the ground when the engine burns close to it
    if (flame > .05 && y > -100 && G - y < 110) { const k = flame * (1 - (G - y - 16) / 94); ctx.fillStyle = dk ? `rgba(190,200,255,${.3 * k})` : `rgba(255,255,255,${.75 * k})`; for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * 13 * (1 + k) + Math.random() * 8 - 4; ctx.beginPath(); ctx.arc(x + dx, G - 2 - Math.random() * 8 * k, 4 + Math.abs(i - 2.5) * 2.2 * k + Math.random() * 3, 0, 7); ctx.fill(); } }
    for (let i = 0; i < 2; i++) { const lx = pad.x + (i ? 1 : -1) * (pad.w / 2 - 4); ctx.fillStyle = Math.sin(t * 6 + i * 3) > 0 ? '#ffd23f' : 'rgba(255,210,63,.3)'; ctx.beginPath(); ctx.arc(lx, G - 8, 3, 0, 7); ctx.fill(); }
    // the craft
    if (y > -100) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.max(-.35, Math.min(.35, vx / 400)));
      if (flame > .05) { const fl = (16 + Math.random() * 12) * flame; const fg = ctx.createLinearGradient(0, 12, 0, 12 + fl); fg.addColorStop(0, '#fff'); fg.addColorStop(.4, '#ffd23f'); fg.addColorStop(1, 'rgba(255,94,58,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(0, 12 + fl); ctx.lineTo(6, 12); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = api.c.ink2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-14, 16); ctx.moveTo(8, 8); ctx.lineTo(14, 16); ctx.moveTo(-17, 16); ctx.lineTo(-11, 16); ctx.moveTo(11, 16); ctx.lineTo(17, 16); ctx.stroke();
      const g = ctx.createLinearGradient(0, -16, 0, 12); g.addColorStop(0, `hsl(${api.hue},90%,80%)`); g.addColorStop(1, `hsl(${api.hue},80%,50%)`);
      ctx.fillStyle = g; ctx.shadowColor = `hsl(${api.hue},95%,60%)`; ctx.shadowBlur = 14; api.rr(ctx, -12, -14, 24, 26, 9); ctx.fill(); ctx.shadowBlur = 0;
      // craft detail: an engine bell, foot pads, a gold foil skirt, side thrusters, a glossy flank, an aerial with a blinking tip and a port-hole rim
      ctx.fillStyle = dk ? '#aab2e8' : '#4b5390'; ctx.beginPath(); ctx.moveTo(-4, 11); ctx.lineTo(4, 11); ctx.lineTo(6.5, 15); ctx.lineTo(-6.5, 15); ctx.closePath(); ctx.fill();
      api.rr(ctx, -18, 15, 8, 2.6, 1.3); ctx.fill(); api.rr(ctx, 10, 15, 8, 2.6, 1.3); ctx.fill();
      ctx.fillStyle = '#e2b95c'; api.rr(ctx, -12, 5, 24, 5, 2.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-9, 6, 7, 1.5);
      ctx.fillStyle = dk ? '#d5dbff' : '#39417e'; api.rr(ctx, -15.5, -5, 4, 7, 1.5); ctx.fill(); api.rr(ctx, 11.5, -5, 4, 7, 1.5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; api.rr(ctx, -9.5, -11, 3.5, 13, 1.75); ctx.fill(); ctx.fillStyle = 'rgba(0,0,50,.16)'; api.rr(ctx, 5, -12, 7, 22, 4); ctx.fill();
      ctx.strokeStyle = dk ? '#d5dbff' : '#39417e'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(5, -13.5); ctx.lineTo(8, -22); ctx.stroke();
      ctx.fillStyle = Math.sin(t * 7) > 0 ? '#ff5470' : 'rgba(255,84,112,.3)'; ctx.beginPath(); ctx.arc(8, -22.5, 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#f0f3ff'; ctx.beginPath(); ctx.arc(0, -3, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#0d1130'; ctx.beginPath(); ctx.arc(0, -3, 5.5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(86,224,255,.9)'; ctx.beginPath(); ctx.arc(-1.5, -4.5, 2, 0, 7); ctx.fill();
      ctx.restore();
    }
    // gauges: fuel, speed, ships
    const bw = Math.min(150, W * .36);
    ctx.fillStyle = api.c.line; api.rr(ctx, 14, 14, bw, 10, 5); ctx.fill();
    ctx.fillStyle = fuel > .25 ? '#56e0ff' : '#ff5470'; api.rr(ctx, 14, 14, Math.max(0, bw * fuel), 10, 5); ctx.fill();
    ctx.font = '700 14px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink2; ctx.fillText('Fuel', 14, 36);
    const fast = vy > LIMIT || Math.abs(vx) > SIDE;
    ctx.fillStyle = lock ? api.c.ink2 : fast ? '#ff5470' : '#3ddc84'; ctx.fillText(lock ? '' : fast ? 'Too fast  ' + Math.round(vy) : 'Safe speed  ' + Math.round(Math.max(0, vy)), 14, 54);
    ctx.textAlign = 'right'; ctx.fillStyle = api.c.ink2; ctx.fillText('Pad ' + (level + 1) + (wind ? (wind > 0 ? '   wind →' : '   ← wind') : ''), W - 14, 19);
    ctx.fillStyle = '#ff5ea8'; ctx.fillText('▲'.repeat(Math.max(0, ships)), W - 14, 38);
  });
} });
