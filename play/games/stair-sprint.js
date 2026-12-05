/* Stair Sprint · ZBZGames™ original. A third-person climb up a staircase in the sky: tap the side the next step is on, and keep ahead of the fading light. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let dirs = [], at = 0, sx = 0, energy = 1, over = false, t = 0, camX = 0, camY = 0, hopT = 1, face = 1, fall = 0, started = false, combo = 0;
  const more = () => { while (dirs.length < at + 40) { const last = dirs[dirs.length - 1], run = dirs.length > 3 && dirs[dirs.length - 2] === last && dirs[dirs.length - 3] === last; dirs.push(dirs.length < 2 ? 1 : run || Math.random() < .42 ? -last : last); } };
  more();
  const xs = [0]; const xAt = i => { while (xs.length <= i) xs.push(xs[xs.length - 1] + dirs[xs.length - 1]); return xs[i]; };
  function step(d) {
    if (over) return; started = true; face = d;
    if (dirs[at] === d) { at++; hopT = 0; combo++; energy = Math.min(1, energy + .085); api.score(at); api.note(380 + (at % 8) * 45, .04, .03); more(); if (at % 25 === 0) { api.sfx('star'); api.fx.text(w() / 2, h() * .3, at + ' steps!', '#ffd23f', 22); } }
    else { over = true; fall = .001; sx = d; api.sfx('bad'); api.fx.shake(9); api.after(900, () => api.end(`You climbed ${at} step${at === 1 ? '' : 's'}. Look one step ahead, not at your feet.`)); }
  }
  api.tap(x => step(x < w() / 2 ? -1 : 1));
  api.key((k, e) => { if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); step(-1); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); step(1); } });
  api.probe = () => ({ at, next: dirs.slice(at, at + 6), energy, over });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, SW = Math.max(46, Math.min(W * .15, 74)), SH = SW * .62;
    if (!over) { t += dt; if (started) energy -= dt * Math.min(.34, .12 + at * .0016); if (energy <= 0) { energy = 0; over = true; fall = .001; api.sfx('bad'); api.after(900, () => api.end(`The light ran out at step ${at}. Keep a steady rhythm: every step tops it up.`)); } }
    else fall += dt;
    hopT = Math.min(1, hopT + dt * 9);
    camX += (xAt(at) - camX) * Math.min(1, dt * 8); camY += (at - camY) * Math.min(1, dt * 8);
    const sky = ctx.createLinearGradient(0, 0, 0, H); if (dark) { sky.addColorStop(0, '#05061a'); sky.addColorStop(1, `hsl(${(hue + 30) % 360},60%,${10 + energy * 8}%)`); } else { sky.addColorStop(0, `hsl(${hue},80%,${70 + energy * 14}%)`); sky.addColorStop(1, '#fff3e0'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { const px = (i * 173 % W + W - camX * 6 % W) % W, py = ((i * 97 + camY * (8 + i % 5 * 3)) % H + H) % H; ctx.fillStyle = dark ? `rgba(255,255,255,${.15 + (i % 4) * .1})` : 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(px, py, dark ? 1.2 : 6 + i % 5 * 3, 0, 7); ctx.fill(); }
    const P = i => [W / 2 + (xAt(i) - camX) * SW * .5, H * .66 - (i - camY) * SH];
    for (let i = Math.min(dirs.length - 1, at + 14); i >= Math.max(0, at - 6); i--) {
      const [x, y] = P(i); if (y > H + SH * 2 || y < -SH * 2) continue; const th = (hue + i * 7) % 360, far = Math.max(0, 1 - Math.max(0, i - at - 6) / 8), gone = i < at - 1 ? Math.max(0, 1 - (at - 1 - i) / 5) : 1;
      ctx.globalAlpha = far * gone; const hw = SW * .5, hd = SW * .26, thick = SH * .82;
      ctx.fillStyle = `hsl(${th},55%,${dark ? 22 : 48}%)`; ctx.beginPath(); ctx.moveTo(x - hw, y); ctx.lineTo(x, y + hd); ctx.lineTo(x, y + hd + thick); ctx.lineTo(x - hw, y + thick); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `hsl(${th},60%,${dark ? 15 : 38}%)`; ctx.beginPath(); ctx.moveTo(x + hw, y); ctx.lineTo(x, y + hd); ctx.lineTo(x, y + hd + thick); ctx.lineTo(x + hw, y + thick); ctx.closePath(); ctx.fill();
      const g = ctx.createLinearGradient(x, y - hd, x, y + hd); g.addColorStop(0, `hsl(${th},92%,${dark ? 68 : 82}%)`); g.addColorStop(1, `hsl(${th},82%,${dark ? 50 : 66}%)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - hd); ctx.lineTo(x + hw, y); ctx.lineTo(x, y + hd); ctx.lineTo(x - hw, y); ctx.closePath(); ctx.fill();
      if (i === at + 1 && !over) { ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // the climber
    let [cx, cy] = P(at); if (hopT < 1 && at > 0) { const [ox, oy] = P(at - 1); cx = ox + (cx - ox) * hopT; cy = oy + (cy - oy) * hopT - Math.sin(hopT * Math.PI) * SH * .7; }
    if (fall > 0) { cx += sx * fall * SW * 1.6; cy += fall * fall * 900 - Math.sin(Math.min(1, fall * 4) * Math.PI) * 20; }
    const s = SW / 62, bob = Math.sin(t * 6) * 1.5;
    if (cy < H + 80) {
      ctx.save(); ctx.translate(cx, cy - 4 + bob); ctx.scale(s * face, s); if (fall > 0) ctx.rotate(fall * 5);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; if (!fall) { ctx.beginPath(); ctx.ellipse(0, 4, 15, 5, 0, 0, 7); ctx.fill(); }
      const bg = ctx.createLinearGradient(0, -40, 0, 0); bg.addColorStop(0, '#ffffff'); bg.addColorStop(.35, `hsl(${(hue + 180) % 360},95%,72%)`); bg.addColorStop(1, `hsl(${(hue + 180) % 360},85%,44%)`);
      ctx.fillStyle = bg; ctx.shadowColor = `hsl(${(hue + 180) % 360},95%,65%)`; ctx.shadowBlur = 14; api.rr(ctx, -13, -36, 26, 34, 12); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#12163a'; ctx.beginPath(); ctx.arc(3, -24, 2.6, 0, 7); ctx.arc(10, -24, 2.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-6, -36); ctx.lineTo(0, -46); ctx.lineTo(6, -36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#12163a'; api.rr(ctx, -10, -3, 8, 6, 3); ctx.fill(); api.rr(ctx, 2, -3, 8, 6, 3); ctx.fill();
      ctx.restore();
    }
    // the light bar
    const bw = Math.min(W - 28, 300), bx = (W - bw) / 2; ctx.fillStyle = api.c.line; api.rr(ctx, bx, 14, bw, 12, 6); ctx.fill(); ctx.fillStyle = energy > .3 ? '#ffd23f' : '#ff5470'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10; api.rr(ctx, bx, 14, bw * energy, 12, 6); ctx.fill(); ctx.shadowBlur = 0;
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink; ctx.fillText('Step ' + at, W / 2, 42);
    if (!started) { ctx.fillStyle = api.c.ink2; ctx.font = '700 18px Rajdhani,sans-serif'; ctx.fillText('◀ tap the side of the next step ▶', W / 2, H * .88); }
  });
} });
