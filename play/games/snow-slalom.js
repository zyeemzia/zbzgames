/* Snow Slalom · ZBZGames™ original. Third-person downhill: carve between the flag gates as the slope gets faster. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let x = 0, vx = 0, target = null, gates = [], trees = [], lives = 3, passed = 0, streak = 0, speed = .55, t = 0, over = false, nextZ = .28, lastG = 0, lean = 0, spray = [], flash = 0;
  const keys = {};
  function addGate(z) { const gx = Math.max(-.8, Math.min(.8, lastG + api.rand(-.75, .75))); lastG = gx; gates.push({ z, gx, hw: Math.max(.2, .3 - passed * .002), side: gates.length % 2, done: false }); }
  for (let i = 0; i < 2; i++) addGate(1.1 + i * .42);   // a clear second of slope before the first gate
  for (let i = 0; i < 14; i++) trees.push({ z: Math.random() * 1.6, x: (Math.random() < .5 ? -1 : 1) * api.rand(1.25, 2.4), s: api.rand(.8, 1.3) });
  const proj = (wx, z, W, H) => { const s = 1 / (1 + z * 5.5), cam = x * .55; return { x: W / 2 + (wx - cam) * W * .44 * s, y: H * .3 + (H * .82 - H * .3) * s, s }; };
  const at = e => { const r = api.stage.getBoundingClientRect(); return (e.clientX - r.left) / Math.max(1, r.width); };
  api.on(api.stage, 'pointerdown', e => { target = (at(e) - .5) * 2.3; });
  api.on(api.stage, 'pointermove', e => { if (target !== null || e.pointerType === 'mouse') target = (at(e) - .5) * 2.3; });
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow')) { e.preventDefault(); target = null; } });
  api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; });
  api.probe = () => ({ x, lives, passed, over, speed, gates: gates.filter(g => !g.done).map(g => ({ z: g.z, gx: g.gx, hw: g.hw })), aimFor: gx => (gx / 2.3 + .5) * w() });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, HZ = H * .3; t += dt; flash = Math.max(0, flash - dt * 3);
    if (!over) {
      speed = Math.min(1.1, .55 + passed * .012);
      const kd = (keys.ArrowRight || keys.d || keys.D ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.A ? 1 : 0);
      let want = kd * 2.4; if (!kd && target !== null) want = Math.max(-2.4, Math.min(2.4, (target - x) * 9));
      vx += (want - vx) * Math.min(1, dt * 10); x = Math.max(-1.1, Math.min(1.1, x + vx * dt)); lean += (vx * .16 - lean) * Math.min(1, dt * 8);
      for (const g of gates) {
        const z0 = g.z; g.z -= speed * dt;
        // judged once, as the gate reaches the skier
        if (!g.done && z0 > 0 && g.z <= 0) { g.done = true; const p = proj(x, 0, W, H);
          if (Math.abs(x - g.gx) <= g.hw) { passed++; streak++; const pts = streak % 5 === 0 ? 3 : 1; api.add(pts); api.note(520 + (streak % 8) * 40, .06, .04); if (pts > 1) { api.sfx('star'); api.fx.text(p.x, p.y - 60, streak + ' gates! +3', '#ffd23f', 22); } }
          else { lives--; streak = 0; flash = 1; api.sfx('bad'); api.fx.shake(8); api.fx.text(p.x, p.y - 60, 'Missed gate', '#ff5470', 20); if (lives <= 0) { over = true; api.after(600, () => api.end(`You cleared ${passed} gate${passed === 1 ? '' : 's'}. Start your turn early: aim for the next gate as soon as you pass one.`)); } } }
      }
      gates = gates.filter(g => g.z > -.12); nextZ -= speed * dt; if (nextZ <= 0) { addGate(1.7); nextZ = Math.max(.38, .46 - passed * .0015); }
      for (const tr of trees) { tr.z -= speed * dt; if (tr.z < -.1) { tr.z += 1.7; tr.x = (Math.random() < .5 ? -1 : 1) * api.rand(1.25, 2.4); } }
      if (Math.abs(vx) > .8 && Math.random() < dt * 40) { const p = proj(x, 0, W, H); spray.push({ x: p.x - Math.sign(vx) * 10, y: p.y + 4, vx: -Math.sign(vx) * api.rand(30, 120), vy: -api.rand(20, 90), a: 1 }); }
    }
    // sky, peaks, slope
    const sky = ctx.createLinearGradient(0, 0, 0, HZ); sky.addColorStop(0, dark ? '#070b24' : '#6fb2ff'); sky.addColorStop(1, dark ? `hsl(${(hue + 210) % 360},55%,26%)` : '#dff0ff'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HZ + 1);
    if (dark) for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,255,255,${.25 + ((i * 37) % 10) / 20})`; ctx.fillRect((i * 173) % W, (i * 97) % (HZ * .8), 1.5, 1.5); }
    // a low winter sun (a moon at night) with a wide halo, and thin drifting cloud
    { const mx = W * .8, my = HZ * .45, mr = Math.min(W, H) * .06, hl = ctx.createRadialGradient(mx, my, mr * .5, mx, my, mr * 4.5);
      hl.addColorStop(0, dark ? 'rgba(200,215,255,.35)' : 'rgba(255,250,210,.9)'); hl.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = hl; ctx.fillRect(0, 0, W, HZ + 1);
      const mg = ctx.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, dark ? '#c9d2f5' : '#fff0a8'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
      ctx.fillStyle = dark ? 'rgba(170,185,255,.1)' : 'rgba(255,255,255,.7)';
      for (let i = 0; i < 4; i++) { const span = W + 300, cx = ((i * 233 + t * (4 + i * 2)) % span) - 150, cy = HZ * (.2 + ((i * 31) % 40) / 100), cs = 14 + (i * 9) % 12; ctx.beginPath(); ctx.ellipse(cx, cy, cs * 3, cs * .6, 0, 0, 7); ctx.ellipse(cx + cs * 1.4, cy - cs * .35, cs * 1.6, cs * .5, 0, 0, 7); ctx.fill(); } }
    for (let layer = 0; layer < 2; layer++) { ctx.fillStyle = layer ? (dark ? '#2a3368' : '#b9cdf2') : (dark ? '#1a2150' : '#9db8ec'); ctx.beginPath(); ctx.moveTo(0, HZ + 1); for (let i = 0; i <= 8; i++) { const px = i / 8 * W - x * (8 + layer * 10), ph = (i % 2 ? .1 : .2 + ((i * 7 + layer * 3) % 5) * .02) * H * (layer ? .6 : 1); ctx.lineTo(px, HZ - ph); } ctx.lineTo(W, HZ + 1); ctx.closePath(); ctx.fill(); }
    // snow caps on the high peaks, lit on one side
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i <= 8; i += 2) { const k = layer ? .6 : 1, px = i / 8 * W - x * (8 + layer * 10), ph = (.2 + ((i * 7 + layer * 3) % 5) * .02) * H * k, dh = (ph - .1 * H * k) * .42, dx = W / 8 * .42;
      ctx.fillStyle = dark ? '#c5cff5' : '#ffffff'; ctx.beginPath(); ctx.moveTo(px, HZ - ph); ctx.lineTo(px + dx, HZ - ph + dh); ctx.lineTo(px + dx * .45, HZ - ph + dh * .8); ctx.lineTo(px + dx * .1, HZ - ph + dh * 1.15); ctx.lineTo(px - dx * .4, HZ - ph + dh * .75); ctx.lineTo(px - dx, HZ - ph + dh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(40,60,150,.2)'; ctx.beginPath(); ctx.moveTo(px, HZ - ph); ctx.lineTo(px + dx * .1, HZ - ph + dh * 1.15); ctx.lineTo(px - dx * .4, HZ - ph + dh * .75); ctx.lineTo(px - dx, HZ - ph + dh); ctx.closePath(); ctx.fill(); }
    const sn = ctx.createLinearGradient(0, HZ, 0, H); sn.addColorStop(0, dark ? '#8f9bd0' : '#e9f2ff'); sn.addColorStop(1, dark ? '#d5dcf5' : '#ffffff'); ctx.fillStyle = sn; ctx.fillRect(0, HZ, W, H - HZ);
    // the piste: blue shade towards both edges, a mist line under the peaks, and a bright groomed strip down the middle
    { const sd = ctx.createLinearGradient(0, 0, W, 0); sd.addColorStop(0, dark ? 'rgba(30,45,120,.4)' : 'rgba(110,150,230,.3)'); sd.addColorStop(.3, 'rgba(110,150,230,0)'); sd.addColorStop(.7, 'rgba(110,150,230,0)'); sd.addColorStop(1, dark ? 'rgba(30,45,120,.4)' : 'rgba(110,150,230,.3)'); ctx.fillStyle = sd; ctx.fillRect(0, HZ, W, H - HZ);
      const mi = ctx.createLinearGradient(0, HZ, 0, HZ + (H - HZ) * .22); mi.addColorStop(0, dark ? 'rgba(60,80,170,.55)' : 'rgba(170,200,250,.6)'); mi.addColorStop(1, 'rgba(170,200,250,0)'); ctx.fillStyle = mi; ctx.fillRect(0, HZ, W, (H - HZ) * .22);
      const a = proj(0, 1.7, W, H), b = proj(-1.15, -.1, W, H), c = proj(1.15, -.1, W, H); ctx.fillStyle = dark ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(a.x - 6, a.y); ctx.lineTo(a.x + 6, a.y); ctx.lineTo(c.x, c.y); ctx.lineTo(b.x, b.y); ctx.closePath(); ctx.fill(); }
    // ski tracks rushing past
    ctx.strokeStyle = dark ? 'rgba(60,80,160,.22)' : 'rgba(90,130,220,.2)'; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) { const z = ((i / 10 - (t * speed * .6) % .1) + 1) % 1 * 1.6; for (const sx of [-1.6, -.8, 0, .8, 1.6]) { const a = proj(sx, z, W, H), b = proj(sx, z + .05, W, H); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
    // trees and gates, far to near
    const things = trees.map(tr => ({ z: tr.z, tr })).concat(gates.map(g => ({ z: g.z, g }))).filter(o => o.z > -.1 && o.z < 1.7).sort((a, b) => b.z - a.z);
    for (const o of things) {
      if (o.tr) { const p = proj(o.tr.x, o.z, W, H), s = p.s * H * .16 * o.tr.s; ctx.globalAlpha = Math.min(1, (1.7 - o.z) * 3); /* the tree's long shadow on the snow */ ctx.fillStyle = 'rgba(40,60,150,.22)'; ctx.beginPath(); ctx.ellipse(p.x - s * .28, p.y + s * .03, s * .5, s * .08, 0, 0, 7); ctx.fill(); ctx.fillStyle = dark ? '#3a2a22' : '#6b4a33'; ctx.fillRect(p.x - s * .06, p.y - s * .2, s * .12, s * .22); for (let k = 0; k < 3; k++) { ctx.fillStyle = dark ? `hsl(150,45%,${18 + k * 5}%)` : `hsl(150,45%,${28 + k * 6}%)`; ctx.beginPath(); ctx.moveTo(p.x, p.y - s * (1.05 - k * .08)); ctx.lineTo(p.x + s * (.22 + k * .1), p.y - s * (.55 - k * .2)); ctx.lineTo(p.x - s * (.22 + k * .1), p.y - s * (.55 - k * .2)); ctx.closePath(); ctx.fill();
          /* snow lying on each tier of branches */ ctx.fillStyle = dark ? 'rgba(215,224,255,.8)' : '#ffffff'; ctx.beginPath(); ctx.moveTo(p.x, p.y - s * (1.05 - k * .08)); ctx.lineTo(p.x + s * (.22 + k * .1) * .55, p.y - s * (1.05 - k * .08) + s * (.5 + k * .12) * .55); ctx.lineTo(p.x + s * .03, p.y - s * (.86 - k * .1)); ctx.lineTo(p.x - s * (.22 + k * .1) * .4, p.y - s * (1.05 - k * .08) + s * (.5 + k * .12) * .4); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1; continue; }
      const g = o.g, col = g.side ? '#ff5470' : '#3aa0ff', L = proj(g.gx - g.hw, g.z, W, H), R = proj(g.gx + g.hw, g.z, W, H), ph = L.s * H * .2; ctx.globalAlpha = Math.min(1, (1.7 - g.z) * 3) * (g.done ? .45 : 1);
      for (const P of [L, R]) { ctx.strokeStyle = dark ? '#e8ecff' : '#30407a'; ctx.lineWidth = Math.max(2, P.s * 6); ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x, P.y - ph); ctx.stroke(); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 8; const dir = P === L ? 1 : -1, wv = Math.sin(t * 9 + g.z * 20) * ph * .05; ctx.beginPath(); ctx.moveTo(P.x, P.y - ph); ctx.lineTo(P.x + dir * ph * .42, P.y - ph * .82 + wv); ctx.lineTo(P.x, P.y - ph * .64); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        /* pole detail: a shadow and a snow mound at the foot, colour bands, a cap, and a fold of light on the flag */ ctx.fillStyle = 'rgba(40,60,150,.25)'; ctx.beginPath(); ctx.ellipse(P.x - ph * .16, P.y + ph * .01, ph * .2, ph * .035, 0, 0, 7); ctx.fill(); ctx.fillStyle = dark ? '#e3e9ff' : '#ffffff'; ctx.beginPath(); ctx.ellipse(P.x, P.y, ph * .09, ph * .035, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = col; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(P.x, P.y - ph * .2); ctx.lineTo(P.x, P.y - ph * .3); ctx.moveTo(P.x, P.y - ph * .45); ctx.lineTo(P.x, P.y - ph * .55); ctx.stroke(); ctx.lineCap = 'round';
        ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(P.x, P.y - ph, Math.max(1.5, P.s * 5), 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.moveTo(P.x, P.y - ph); ctx.lineTo(P.x + dir * ph * .42, P.y - ph * .82 + wv); ctx.lineTo(P.x, P.y - ph * .88); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = col; ctx.globalAlpha *= .35; ctx.lineWidth = Math.max(1, L.s * 3); ctx.setLineDash([6 * L.s + 2, 6 * L.s + 2]); ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.lineTo(R.x, R.y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // snow spray
    for (const s of spray) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; s.a -= dt * 2.4; ctx.fillStyle = `rgba(255,255,255,${Math.max(0, s.a)})`; ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, 7); ctx.fill(); } spray = spray.filter(s => s.a > 0);
    // the skier, seen from behind
    const p = proj(x, 0, W, H), u = Math.min(W, H) * .075;
    // two fresh ski tracks left behind, and snow drifting down in front of everything far away
    ctx.strokeStyle = dark ? 'rgba(60,80,160,.4)' : 'rgba(90,130,220,.38)'; ctx.lineWidth = u * .12; ctx.lineCap = 'round'; ctx.beginPath();
    for (const sd of [-1, 1]) { ctx.moveTo(p.x + sd * u * .33, p.y + u * .3); ctx.quadraticCurveTo(p.x + sd * u * .4 - vx * u * .25, p.y + (H - p.y) * .5, p.x + sd * u * .55 - vx * u * .9, H + 4); } ctx.stroke();
    ctx.fillStyle = dark ? 'rgba(230,236,255,.7)' : 'rgba(255,255,255,.95)';
    for (let i = 0; i < 36; i++) { const fs2 = 1 + (i % 3), fy = ((i * 71.3 + t * (40 + fs2 * 30) * (.6 + speed)) % (H + 20)) - 10, fx = (((i * 127.1 + Math.sin(t * .8 + i) * 14 - x * 30 * fs2) % W) + W) % W; ctx.fillRect(fx, fy, fs2, fs2); }
    ctx.save(); ctx.translate(p.x, p.y); ctx.fillStyle = 'rgba(40,60,140,.25)'; ctx.beginPath(); ctx.ellipse(0, u * .25, u * .95, u * .22, 0, 0, 7); ctx.fill(); ctx.rotate(lean);
    // the skis: bright tails behind the boots, tips ahead
    ctx.strokeStyle = `hsl(${(hue + 180) % 360},90%,55%)`; ctx.lineCap = 'round'; ctx.lineWidth = u * .15; ctx.beginPath(); ctx.moveTo(-u * .36, u * .48); ctx.lineTo(-u * .3, -u * .12); ctx.moveTo(u * .36, u * .48); ctx.lineTo(u * .3, -u * .12); ctx.stroke();
    ctx.strokeStyle = dark ? '#1b2050' : '#27306a'; ctx.lineCap = 'round'; ctx.lineWidth = u * .16; ctx.beginPath(); ctx.moveTo(-u * .32, u * .3); ctx.lineTo(-u * .36, -u * .5); ctx.moveTo(u * .32, u * .3); ctx.lineTo(u * .36, -u * .5); ctx.stroke();
    ctx.fillStyle = '#22285c'; api.rr(ctx, -u * .42, -u * .55, u * .34, u * .7, u * .12); ctx.fill(); api.rr(ctx, u * .08, -u * .55, u * .34, u * .7, u * .12); ctx.fill();
    const jg = ctx.createLinearGradient(-u * .5, 0, u * .5, 0); jg.addColorStop(0, `hsl(${hue},85%,45%)`); jg.addColorStop(.5, `hsl(${hue},95%,62%)`); jg.addColorStop(1, `hsl(${hue},85%,40%)`); ctx.fillStyle = jg; api.rr(ctx, -u * .5, -u * 1.45, u, u * 1.02, u * .3); ctx.fill();
    ctx.fillStyle = '#ffd23f'; api.rr(ctx, -u * .3, -u * 1.2, u * .6, u * .16, u * .06); ctx.fill();
    ctx.fillStyle = dark ? '#e8ecff' : '#f6f8ff'; ctx.beginPath(); ctx.arc(0, -u * 1.72, u * .34, 0, 7); ctx.fill(); ctx.fillStyle = `hsl(${(hue + 180) % 360},90%,55%)`; ctx.beginPath(); ctx.arc(0, -u * 1.72, u * .34, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();
    // skier detail: boots, knee pads, sleeves and gloves, a back seam, a helmet shine, a goggle strap and a bobble
    ctx.fillStyle = '#0f1338'; api.rr(ctx, -u * .46, u * .12, u * .3, u * .24, u * .08); ctx.fill(); api.rr(ctx, u * .16, u * .12, u * .3, u * .24, u * .08); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.14)'; api.rr(ctx, -u * .4, -u * .5, u * .1, u * .55, u * .05); ctx.fill(); api.rr(ctx, u * .1, -u * .5, u * .1, u * .55, u * .05); ctx.fill();
    ctx.strokeStyle = `hsl(${hue},85%,40%)`; ctx.lineWidth = u * .22; ctx.beginPath(); ctx.moveTo(-u * .44, -u * 1.25); ctx.lineTo(-u * .62, -u * .78); ctx.moveTo(u * .44, -u * 1.25); ctx.lineTo(u * .62, -u * .78); ctx.stroke();
    ctx.fillStyle = '#12163a'; ctx.beginPath(); ctx.arc(-u * .64, -u * .72, u * .13, 0, 7); ctx.arc(u * .64, -u * .72, u * .13, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,40,.25)'; ctx.lineWidth = u * .04; ctx.beginPath(); ctx.moveTo(0, -u * 1.02); ctx.lineTo(0, -u * .5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.3)'; api.rr(ctx, -u * .4, -u * 1.38, u * .14, u * .7, u * .07); ctx.fill();
    ctx.strokeStyle = '#12163a'; ctx.lineWidth = u * .09; ctx.beginPath(); ctx.arc(0, -u * 1.72, u * .34, .15, Math.PI - .15); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-u * .13, -u * 1.92, u * .1, u * .05, -.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -u * 2.08, u * .1, 0, 7); ctx.fill();
    ctx.strokeStyle = dark ? '#aab2d8' : '#4b5380'; ctx.lineWidth = u * .06; ctx.beginPath(); ctx.moveTo(-u * .5, -u * 1.1); ctx.lineTo(-u * .95, u * .1); ctx.moveTo(u * .5, -u * 1.1); ctx.lineTo(u * .95, u * .1); ctx.stroke();
    /* baskets at the pole tips */ ctx.beginPath(); ctx.ellipse(-u * .93, u * .04, u * .1, u * .04, 0, 0, 7); ctx.moveTo(u * 1.03, u * .04); ctx.ellipse(u * .93, u * .04, u * .1, u * .04, 0, 0, 7); ctx.stroke(); ctx.restore();
    if (flash > 0) { ctx.fillStyle = `rgba(255,84,112,${flash * .25})`; ctx.fillRect(0, 0, W, H); }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = dark ? '#fff' : '#12163a'; ctx.fillText('♥'.repeat(Math.max(0, lives)), 14, 20);
    ctx.textAlign = 'center'; ctx.fillText(passed + ' gates', W / 2, 20); ctx.textAlign = 'right'; ctx.fillText(Math.round(speed * 80) + ' km/h', W - 14, 20);
    if (t < 5 && !passed) { ctx.textAlign = 'center'; ctx.fillStyle = '#27306a'; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.fillText('Slide your finger, or use ← →', W / 2, H - 14); }
  });
} });
