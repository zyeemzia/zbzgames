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
    // the light itself: a sun (or moon) whose halo shrinks as the energy drains, with slow rays in the day sky
    { const mx = W * .77, my = H * .2, mr = Math.min(W, H) * .075, hr = mr * (1.6 + 3.2 * energy), hl = ctx.createRadialGradient(mx, my, mr * .5, mx, my, hr);
      hl.addColorStop(0, dark ? `rgba(200,210,255,${.15 + .3 * energy})` : `rgba(255,226,140,${.3 + .5 * energy})`); hl.addColorStop(1, dark ? 'rgba(200,210,255,0)' : 'rgba(255,226,140,0)'); ctx.fillStyle = hl; ctx.fillRect(mx - hr, my - hr, hr * 2, hr * 2);
      if (!dark) { ctx.save(); ctx.translate(mx, my); ctx.rotate(t * .12); ctx.fillStyle = `rgba(255,240,190,${.1 + .14 * energy})`; for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(mr * 1.2, -mr * .14); ctx.lineTo(mr * 3.2, 0); ctx.lineTo(mr * 1.2, mr * .14); ctx.closePath(); ctx.fill(); } ctx.restore(); }
      const mg = ctx.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, dark ? '#c5cdf3' : '#ffd36b'); ctx.globalAlpha = .55 + .45 * energy; ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (dark) { ctx.fillStyle = 'rgba(120,130,190,.35)'; [[-.3, -.1, .2], [.3, .25, .16], [.05, -.45, .12]].forEach(q => { ctx.beginPath(); ctx.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, 7); ctx.fill(); }); } }
    // a sea of cloud far below the stairs, sliding sideways as you climb
    for (let L = 0; L < 2; L++) { ctx.fillStyle = dark ? `rgba(120,135,230,${.08 + L * .06})` : `rgba(255,255,255,${.45 + L * .3})`; ctx.beginPath(); const cr = Math.min(W * .16 + 30, H * .16), by = H * (.93 + L * .05) + Math.sin(t * .6 + L) * 4; for (let k = -1; k < 6; k++) { const bx = (k + .5) * W * .22 - ((camX * (10 + L * 12)) % (W * .22)); ctx.moveTo(bx + cr, by); ctx.arc(bx, by + (k % 2 ? 10 : 0), cr * (k % 2 ? .8 : 1), 0, 7); } ctx.rect(0, by, W, H - by + 2); ctx.fill(); }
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
      // stone details: an inset tile on top, a lit front edge, a seam round the sides and a dark base
      ctx.fillStyle = i === at + 1 && !over ? `rgba(255,255,255,${.3 + .18 * Math.sin(t * 7)})` : 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.moveTo(x, y - hd * .58); ctx.lineTo(x + hw * .58, y); ctx.lineTo(x, y + hd * .58); ctx.lineTo(x - hw * .58, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - hw, y); ctx.lineTo(x, y + hd); ctx.lineTo(x + hw, y); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,30,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - hw, y + thick * .5); ctx.lineTo(x, y + hd + thick * .5); ctx.lineTo(x + hw, y + thick * .5); ctx.moveTo(x, y + hd); ctx.lineTo(x, y + hd + thick); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,30,.25)'; ctx.beginPath(); ctx.moveTo(x - hw, y + thick * .86); ctx.lineTo(x, y + hd + thick * .86); ctx.lineTo(x + hw, y + thick * .86); ctx.lineTo(x + hw, y + thick); ctx.lineTo(x, y + hd + thick); ctx.lineTo(x - hw, y + thick); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // the climber
    let [cx, cy] = P(at); if (hopT < 1 && at > 0) { const [ox, oy] = P(at - 1); cx = ox + (cx - ox) * hopT; cy = oy + (cy - oy) * hopT - Math.sin(hopT * Math.PI) * SH * .7; }
    if (fall > 0) { cx += sx * fall * SW * 1.6; cy += fall * fall * 900 - Math.sin(Math.min(1, fall * 4) * Math.PI) * 20; }
    const s = SW / 62, bob = Math.sin(t * 6) * 1.5;
    if (cy < H + 80) {
      ctx.save(); ctx.translate(cx, cy - 4 + bob); ctx.scale(s * face, s); if (fall > 0) ctx.rotate(fall * 5);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; if (!fall) { ctx.beginPath(); ctx.ellipse(0, 4, 15, 5, 0, 0, 7); ctx.fill(); }
      // a scarf that streams out behind the climber
      ctx.strokeStyle = '#ff5ea8'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10, -16); ctx.bezierCurveTo(-18, -16 + Math.sin(t * 11) * 3, -22, -19 + Math.cos(t * 9) * 4, -29, -15 + Math.sin(t * 8) * 5); ctx.stroke(); ctx.lineCap = 'butt';
      const bg = ctx.createLinearGradient(0, -40, 0, 0); bg.addColorStop(0, '#ffffff'); bg.addColorStop(.35, `hsl(${(hue + 180) % 360},95%,72%)`); bg.addColorStop(1, `hsl(${(hue + 180) % 360},85%,44%)`);
      ctx.fillStyle = bg; ctx.shadowColor = `hsl(${(hue + 180) % 360},95%,65%)`; ctx.shadowBlur = 14; api.rr(ctx, -13, -36, 26, 34, 12); ctx.fill(); ctx.shadowBlur = 0;
      // belly patch, scarf band, cheeks, then the eyes with a shine and a small smile
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(3, -10, 7, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff5ea8'; api.rr(ctx, -13, -19, 26, 4.5, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,94,168,.45)'; ctx.beginPath(); ctx.arc(-1, -21.5, 2.2, 0, 7); ctx.arc(12, -21.5, 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#12163a'; ctx.beginPath(); ctx.arc(3, -24, 2.6, 0, 7); ctx.arc(10, -24, 2.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(3.9, -24.9, .9, 0, 7); ctx.arc(10.9, -24.9, .9, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-4, -22, 9, 3.4, 4.5); ctx.stroke();
      ctx.strokeStyle = '#12163a'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(6.5, -20.6, 2.4, .35, 2.8); ctx.stroke();
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-6, -36); ctx.lineTo(0, -46); ctx.lineTo(6, -36); ctx.closePath(); ctx.fill();
      // a bobble on the hat and two little arms
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -46, 2.6, 0, 7); ctx.fill();
      ctx.strokeStyle = `hsl(${(hue + 180) % 360},85%,40%)`; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); const sw = hopT < 1 ? -5 : Math.sin(t * 6) * 1.5; ctx.moveTo(-12, -14); ctx.lineTo(-16, -8 + sw); ctx.moveTo(12, -14); ctx.lineTo(16, -8 + sw); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#12163a'; api.rr(ctx, -10, -3, 8, 6, 3); ctx.fill(); api.rr(ctx, 2, -3, 8, 6, 3); ctx.fill();
      ctx.restore();
    }
    // the light bar
    const bw = Math.min(W - 28, 300), bx = (W - bw) / 2; ctx.fillStyle = api.c.line; api.rr(ctx, bx, 14, bw, 12, 6); ctx.fill(); ctx.fillStyle = energy > .3 ? '#ffd23f' : '#ff5470'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10; api.rr(ctx, bx, 14, bw * energy, 12, 6); ctx.fill(); ctx.shadowBlur = 0;
    // a gloss along the bar
    ctx.fillStyle = 'rgba(255,255,255,.4)'; api.rr(ctx, bx + 3, 16, Math.max(0, bw * energy - 6), 3, 1.5); ctx.fill();
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink; ctx.fillText('Step ' + at, W / 2, 42);
    if (!started) { ctx.fillStyle = api.c.ink2; ctx.font = '700 18px Rajdhani,sans-serif'; ctx.fillText('◀ tap the side of the next step ▶', W / 2, H * .88); }
  });
} });
