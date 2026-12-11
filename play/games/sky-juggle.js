/* Sky Juggle · ZBZGames™ original. Keep the ball in the air: tap it before it drops. Every tap counts, and it gets livelier as you go. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let x = w() / 2, y = h() * .3, vx = 0, vy = 0, kicks = 0, spin = 0, t = 0, squash = 0, started = false;
  const rad = () => Math.max(26, 44 - kicks * .35), grav = () => Math.min(1500, 820 + kicks * 14);
  function kick(dx) {
    started = true; kicks++; vy = -Math.min(760, 560 + kicks * 4); vx = Math.max(-330, Math.min(330, vx * .3 + dx)); squash = 1;
    api.add(1); api.note(392 + (kicks % 8) * 44, .12, .07); api.fx.burst(x, y + rad() * .6, `hsl(${(api.hue + kicks * 23) % 360},95%,68%)`, 8, 150);
    if (kicks % 10 === 0) { api.add(5); api.sfx('star'); api.fx.text(x, Math.max(30, y - rad() - 16), kicks + ' taps! +5', '#ffd23f', 22); }
  }
  api.tap((px, py) => { if (Math.hypot(px - x, py - y) <= rad() + 22) kick((x - px) * 7.5); else if (started) api.note(180, .05, .03); });
  api.key((k, e) => {
    if (e.repeat || (started && y < h() * .38)) return;      // the keys only reach a ball that has come down
    if (k === ' ' || k === 'ArrowUp') kick(api.rand(-40, 40)); else if (k === 'ArrowLeft') kick(-170); else if (k === 'ArrowRight') kick(170);
  });
  api.probe = () => ({ x, y, vx, vy, r: rad(), kicks, started });
  api.loop(dt => {
    const W = w(), H = h(), r = rad(), col = (api.hue + kicks * 23) % 360;
    t += dt; squash = Math.max(0, squash - dt * 4);
    if (started) { vy += grav() * dt; x += vx * dt; y += vy * dt; spin += vx * dt / r; }
    else y = H * .3 + Math.sin(t * 2.4) * 8;
    if (x < r) { x = r; vx = Math.abs(vx) * .9; api.note(300, .05, .03); }
    if (x > W - r) { x = W - r; vx = -Math.abs(vx) * .9; api.note(300, .05, .03); }
    if (y < r && vy < 0) { y = r; vy = Math.abs(vy) * .5; }
    api.bg(ctx, W, H);
    const dk = api.c.dark, GY = H - 26;
    // a seaside evening (or noon): sky wash, low sun or moon, its path on the sea, far headlands
    { const sk = ctx.createLinearGradient(0, 0, 0, GY);
      if (dk) { sk.addColorStop(0, 'rgba(10,12,48,.85)'); sk.addColorStop(.7, 'rgba(70,40,120,.7)'); sk.addColorStop(1, 'rgba(230,110,110,.6)'); }
      else { sk.addColorStop(0, 'rgba(110,175,255,.6)'); sk.addColorStop(.7, 'rgba(205,232,255,.55)'); sk.addColorStop(1, 'rgba(255,236,200,.75)'); }
      ctx.fillStyle = sk; ctx.fillRect(0, 0, W, GY);
      const SY = H * .74, mx = W * .22, my = H * .58, mr = Math.min(W, H) * .09, hl = ctx.createRadialGradient(mx, my, mr * .4, mx, my, mr * 3.6);
      hl.addColorStop(0, dk ? 'rgba(255,190,150,.4)' : 'rgba(255,244,180,.8)'); hl.addColorStop(1, 'rgba(255,220,180,0)'); ctx.fillStyle = hl; ctx.fillRect(0, 0, W, GY);
      const mg = ctx.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, dk ? '#ffb58a' : '#ffd86b'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
      // slow clouds
      for (let i = 0; i < 5; i++) { const span = W + 240, cx = ((i * 197 + t * (5 + i * 2)) % span) - 120, cy = H * (.08 + ((i * 41) % 40) / 100), cs = 16 + (i * 11) % 16;
        ctx.fillStyle = dk ? 'rgba(170,160,240,.13)' : 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(cx, cy, cs, 0, 7); ctx.arc(cx + cs * 1.1, cy - cs * .35, cs * 1.25, 0, 7); ctx.arc(cx + cs * 2.3, cy, cs * .95, 0, 7); ctx.arc(cx + cs * 1.1, cy + cs * .3, cs * 1.1, 0, 7); ctx.fill(); }
      // headlands, then the sea with moving glints
      ctx.fillStyle = dk ? '#2b2668' : '#9db9e6'; ctx.beginPath(); ctx.moveTo(W * .5, SY); ctx.quadraticCurveTo(W * .68, SY - H * .09, W * .82, SY - H * .05); ctx.quadraticCurveTo(W * .93, SY - H * .11, W, SY - H * .06); ctx.lineTo(W, SY); ctx.closePath(); ctx.fill();
      const sea = ctx.createLinearGradient(0, SY, 0, GY); sea.addColorStop(0, dk ? '#3a2f80' : '#7fc4f0'); sea.addColorStop(1, dk ? '#141a4a' : '#3f8fd6'); ctx.fillStyle = sea; ctx.fillRect(0, SY, W, GY - SY);
      ctx.fillStyle = dk ? 'rgba(255,190,150,.5)' : 'rgba(255,255,255,.8)';
      for (let i = 0; i < 7; i++) { const gy = SY + 3 + i * (GY - SY - 8) / 7, gw = mr * (.5 + i * .25) * (.8 + .2 * Math.sin(t * 2 + i * 1.7)); ctx.fillRect(mx - gw / 2 + Math.sin(t * 1.3 + i) * 4, gy, gw, 2); }
      ctx.fillStyle = dk ? 'rgba(200,200,255,.18)' : 'rgba(255,255,255,.45)';
      for (let i = 0; i < 9; i++) { const gx = ((i * 131 + t * 9) % (W + 60)) - 30, gy = SY + 6 + ((i * 53) % 100) / 100 * (GY - SY - 14); ctx.fillRect(gx, gy, 16 + (i * 7) % 14, 1.5); }
      // the sand, with a foam line where the water ends
      const sd = ctx.createLinearGradient(0, GY - 8, 0, H); sd.addColorStop(0, dk ? '#7a6a8c' : '#f3deaa'); sd.addColorStop(1, dk ? '#4a4068' : '#dcbf82'); ctx.fillStyle = sd; ctx.beginPath(); ctx.moveTo(0, H);
      for (let px = 0; px <= W + 20; px += 20) ctx.lineTo(px, GY - 5 + Math.sin(px * .03 + t * 1.5) * 2.5); ctx.lineTo(W + 20, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = dk ? 'rgba(230,225,255,.5)' : 'rgba(255,255,255,.95)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let px = 0; px <= W + 20; px += 20) ctx.lineTo(px, GY - 5 + Math.sin(px * .03 + t * 1.5) * 2.5); ctx.stroke(); }
    // the ground it must not touch
    const gr = ctx.createLinearGradient(0, H - 26, 0, H); gr.addColorStop(0, 'rgba(255,84,112,0)'); gr.addColorStop(1, 'rgba(255,84,112,.4)');
    ctx.fillStyle = gr; ctx.fillRect(0, H - 26, W, 26);
    // a soft shadow shows where it will come down
    const sh = Math.max(.25, Math.min(1, y / H));
    ctx.fillStyle = 'rgba(8,10,30,.22)'; ctx.beginPath(); ctx.ellipse(x, H - 12, r * sh, 5 * sh + 1, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + squash * .14, 1 - squash * .16); ctx.rotate(spin);
    const g = ctx.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, `hsl(${col},95%,70%)`); g.addColorStop(1, `hsl(${col},85%,44%)`);
    ctx.fillStyle = g; ctx.shadowColor = `hsl(${col},95%,60%)`; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, r * .62, i * 2.094, i * 2.094 + 1.2); ctx.stroke(); }
    // beach-ball panels: three white wedges, seams and a cap, all turning with the ball
    ctx.fillStyle = 'rgba(255,255,255,.88)';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i * 2.094 + 1.3, i * 2.094 + 2.094 + .15); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = 'rgba(20,20,60,.18)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 6; i++) { const sa = (i >> 1) * 2.094 + (i % 2 ? 2.244 : 1.3); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sa) * r, Math.sin(sa) * r); } ctx.stroke();
    ctx.fillStyle = `hsl(${(col + 180) % 360},90%,62%)`; ctx.beginPath(); ctx.arc(0, 0, r * .16, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
    // light that stays put while the ball turns: a round shade, a rim, and a glossy spot
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + squash * .14, 1 - squash * .16);
    { const sd2 = ctx.createRadialGradient(-r * .35, -r * .4, r * .2, 0, 0, r); sd2.addColorStop(0, 'rgba(255,255,255,.3)'); sd2.addColorStop(.55, 'rgba(255,255,255,0)'); sd2.addColorStop(1, 'rgba(10,10,50,.42)');
      ctx.fillStyle = sd2; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.strokeStyle = `hsl(${col},80%,32%)`; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-r * .38, -r * .45, r * .2, r * .11, -.7, 0, 7); ctx.fill(); }
    ctx.restore();
    if (!started) { ctx.fillStyle = api.c.ink; ctx.font = '700 20px Rajdhani,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Tap the ball', W / 2, H * .3 + r + 34); }
    if (y - r > H) { api.fx.shake(7); api.end(kicks ? `${kicks} tap${kicks === 1 ? '' : 's'} before it touched the ground.` : 'Tap the ball to keep it up.'); }
  });
} });
