/* Hoop Shot · ZBZGames™ original. First-person free throws: drag up for power, sideways for aim, and drop twelve balls through the ring. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const BALLS = 12, T = .95;
  let balls = BALLS, made = 0, streak = 0, state = 'aim', drag = null, cur = null, fly = null, rest = 0, dist = 1, sway = 0, t = 0, over = false, kAim = 0, charge = -1, net = 0, msg = '';
  const U = () => Math.min(w(), h());
  const hoop = () => { const W = w(), H = h(), s = 1 / dist, mv = made >= 3 ? Math.sin(sway) * W * Math.min(.26, .1 + made * .02) : 0; return { x: W / 2 + mv, y: H * .3 + (dist - 1) * H * .12, s, rim: U() * .1 * s }; };
  const from = () => [w() / 2, h() * .86];
  const need = () => { const hp = hoop(); return { dx: (hp.x - w() / 2) / 1.6, pw: .6 + (dist - .8) * .75 }; };
  function shoot(dx, pw) {
    if (over || state !== 'aim' || pw < .15) return false; const hp = hoop(), nd = need(), landX = w() / 2 + dx * 1.6, ex = Math.abs(landX - hp.x) / (hp.rim * .62), ep = Math.abs(pw - nd.pw) / .07, good = ex <= 1 && ep <= 1;
    fly = { q: 0, x1: landX, y1: good ? hp.y : pw < nd.pw ? hp.y + Math.min(.5, (nd.pw - pw)) * h() * .9 : hp.y - Math.min(.4, pw - nd.pw) * h() * .5, good, swish: good && ex <= .4 && ep <= .4, hp, spin: 0, out: 0 };
    state = 'fly'; balls--; kAim = 0; charge = -1; api.note(300, .07, .05); return true;
  }
  function land() {
    const f = fly; state = 'rest'; rest = .75;
    if (f.good) { made++; streak++; const pts = (f.swish ? 3 : 2) + (streak >= 3 ? 1 : 0); api.add(pts); api.sfx(f.swish ? 'star' : 'pop'); net = 1; msg = ''; api.fx.burst(f.hp.x, f.hp.y, '#ffd23f', 14, 160); api.fx.text(f.hp.x, f.hp.y - 46, (f.swish ? 'Swish! +' : 'In! +') + pts, '#ffd23f', 24); }
    else { streak = 0; api.note(180, .08, .05); const nd = need(), dp = (f.y1 > f.hp.y) ? 'A little harder' : (f.y1 < f.hp.y ? 'A little softer' : (f.x1 < f.hp.x ? 'Aim right a touch' : 'Aim left a touch')); msg = dp; void nd; }
  }
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const pull = () => (drag && cur ? { dx: cur[0] - drag[0], pw: Math.max(0, Math.min(1.1, (drag[1] - cur[1]) / (h() * .32))) } : null);
  api.on(api.stage, 'pointerdown', e => { if (over || state !== 'aim') return; drag = at(e); cur = drag; });
  api.on(window, 'pointermove', e => { if (drag) cur = at(e); });
  api.on(window, 'pointerup', () => { if (!drag) return; const p = pull(); drag = cur = null; if (p) shoot(p.dx, p.pw); });
  api.on(window, 'pointercancel', () => { drag = cur = null; });
  const keys = {};
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); if (e.key === ' ' && !e.repeat && state === 'aim' && !over) charge = 0; });
  api.on(window, 'keyup', e => { keys[e.key] = false; if (e.key === ' ' && charge >= 0) { const pw = 1 - Math.abs(1 - charge % 2); charge = -1; shoot(kAim, pw); } });
  api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; charge = -1; });
  api.probe = () => { const nd = need(), [x0, y0] = from(); return { state, balls, made, over, dist, hoop: hoop(), need: nd, dragFor: { x0, y0, x1: x0 + nd.dx, y1: y0 - nd.pw * h() * .32 } }; };
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, u = U(); t += dt; net = Math.max(0, net - dt * 2);
    if (!over) {
      if (state !== 'fly') sway += dt * (1 + made * .06);
      if (state === 'aim') { const kd = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); kAim = Math.max(-W * .3, Math.min(W * .3, kAim + kd * W * .35 * dt)); if (charge >= 0) charge += dt * 1.1; }
      if (state === 'fly') { fly.q += dt / T; fly.spin += dt * 9; if (fly.q >= 1) { fly.q = 1; land(); } }   // judged once, as the ball comes down on the ring
      else if (state === 'rest') { rest -= dt; if (fly) fly.out += dt; if (rest <= 0) { fly = null; if (balls <= 0) { over = true; api.after(300, () => api.end(`${made} of ${BALLS} went in. The yellow band on the power bar is the sweet spot: let go inside it.`)); } else { state = 'aim'; dist = api.rand(.8, 1.2); } } }
    }
    // hall, floor, crowd lights
    const wall = ctx.createLinearGradient(0, 0, 0, H * .62); wall.addColorStop(0, dark ? '#070a22' : '#aecdff'); wall.addColorStop(1, dark ? `hsl(${(hue + 230) % 360},55%,22%)` : '#e4efff'); ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H * .62);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = `hsla(${(i * 53) % 360},75%,${dark ? 60 : 72}%,${.25 + ((i * 17) % 10) / 30})`; ctx.fillRect((i * 131) % W, H * .46 + ((i * 71) % 100) / 100 * H * .13, 3, 3); }
    const fl = ctx.createLinearGradient(0, H * .62, 0, H); fl.addColorStop(0, dark ? '#6a4320' : '#e0a868'); fl.addColorStop(1, dark ? '#9a6530' : '#f3c98f'); ctx.fillStyle = fl; ctx.fillRect(0, H * .62, W, H * .38);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * .3, H * .62); ctx.lineTo(W * .08, H); ctx.moveTo(W * .7, H * .62); ctx.lineTo(W * .92, H); ctx.stroke(); ctx.beginPath(); ctx.ellipse(W / 2, H * .9, W * .3, H * .06, 0, Math.PI, 0); ctx.stroke();
    // backboard, ring and net
    const hp = state === 'aim' ? hoop() : (fly ? fly.hp : hoop()), s = hp.s, bw = u * .34 * s, bh = u * .22 * s, rimW = hp.rim;
    ctx.strokeStyle = dark ? '#8f98c7' : '#4b5380'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(hp.x, hp.y + bh * .2); ctx.lineTo(hp.x, H * .62); ctx.stroke();
    ctx.fillStyle = dark ? 'rgba(220,230,255,.92)' : '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10; api.rr(ctx, hp.x - bw / 2, hp.y - bh * .95, bw, bh, 6 * s); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#ff5470'; ctx.lineWidth = 3 * s; ctx.strokeRect(hp.x - bw * .2, hp.y - bh * .55, bw * .4, bh * .42);
    const drawRim = front => { ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 5 * s; ctx.shadowColor = '#ff7a1a'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.ellipse(hp.x, hp.y, rimW, rimW * .3, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0; };
    const drawNet = () => { ctx.strokeStyle = dark ? 'rgba(255,255,255,.75)' : 'rgba(60,70,130,.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6, x0 = hp.x - rimW + a * rimW * 2, x1 = hp.x - rimW * .55 + a * rimW * 1.1 + Math.sin(t * 22 + i) * 3 * net; ctx.moveTo(x0, hp.y + Math.sin(a * Math.PI) * rimW * .3); ctx.lineTo(x1, hp.y + rimW * (1.1 + net * .25)); } ctx.stroke(); };
    drawRim(false);
    const ballAt = () => { const f = fly, [x0, y0] = from(), q = f.q, r0 = u * .09, r1 = u * .09 * f.hp.s * .5; let x = x0 + (f.x1 - x0) * q, y = y0 + (f.y1 - y0) * q - Math.sin(q * Math.PI) * H * .3, r = r0 + (r1 - r0) * q; if (state === 'rest') { if (f.good) y += f.out * H * .45; else { y += f.out * f.out * H * 1.3 - f.out * H * .12; x += (f.x1 >= f.hp.x ? 1 : -1) * f.out * W * .2; } } return { x, y, r }; };
    const drawBall = (x, y, r, spin) => { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffd9a8'); g.addColorStop(.5, '#ff8a2a'); g.addColorStop(1, '#a3470c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(60,20,0,.7)'; ctx.lineWidth = Math.max(1, r * .06); ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke(); ctx.beginPath(); ctx.arc(-r * 1.1, 0, r, -.9, .9); ctx.stroke(); ctx.beginPath(); ctx.arc(r * 1.1, 0, r, Math.PI - .9, Math.PI + .9); ctx.stroke(); ctx.restore(); };
    const behind = fly && (state === 'rest' && fly.good);
    if (fly && behind) { const b = ballAt(); drawBall(b.x, b.y, b.r, fly.spin); }
    drawNet(); drawRim(true);
    if (fly && !behind) { const b = ballAt(); drawBall(b.x, b.y, b.r, fly.spin); }
    // aiming: the ball in your hands, the pull line and the power bar
    if (state === 'aim' && !over) {
      const [bx, by] = from(), p = pull() || (charge >= 0 ? { dx: kAim, pw: 1 - Math.abs(1 - charge % 2) } : { dx: kAim, pw: 0 }), nd = need();
      if (p.pw > 0 || p.dx) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.setLineDash([5, 7]); ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + p.dx * .8, by - H * .5, W / 2 + p.dx * 1.6, hp.y); ctx.stroke(); ctx.setLineDash([]); }
      drawBall(bx + p.dx * .15, by - p.pw * u * .22, u * .09, 0);
      const mx = W - 26, my = H * .5, mh = H * .34; ctx.fillStyle = dark ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.7)'; api.rr(ctx, mx - 8, my, 16, mh, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,210,63,.85)'; ctx.fillRect(mx - 8, my + mh * (1 - (nd.pw + .07) / 1.1), 16, mh * .14 / 1.1); const fh = mh * Math.min(1, p.pw / 1.1); ctx.fillStyle = Math.abs(p.pw - nd.pw) <= .07 ? '#3ddc84' : '#56e0ff'; api.rr(ctx, mx - 4, my + mh - fh, 8, Math.max(2, fh), 4); ctx.fill();
      ctx.fillStyle = api.c.ink; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(drag ? 'Let go to shoot' : msg || 'Drag up from the ball and let go', W / 2, H - 14);
    }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = dark ? '#fff' : '#12163a'; ctx.fillText('Balls ' + balls, 14, 20); ctx.textAlign = 'center'; ctx.fillText(made + ' in', W / 2, 20); ctx.textAlign = 'right'; ctx.fillText(streak >= 2 ? streak + ' in a row' : Math.round(dist * 5) + ' m', W - 14, 20);
  });
} });
