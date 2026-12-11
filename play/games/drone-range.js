/* Drone Range · ZBZGames™ original. A first-person target range: stop the practice drones before they reach your shield, and let the green medic drones fly by. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let drones = [], shields = 3, t = 0, spawn = 1, hits = 0, streak = 0, aim = null, beam = null, kick = 0, over = false, level = 0, shots = 0, flash = 0;
  const keys = {};
  const view = (d, W, H) => { const s = .12 / d.d, k = .3 + .7 * Math.min(1, s), U = Math.min(W, H); return { x: W / 2 + (d.x + Math.sin(t * d.wf + d.ph) * d.wa) * W * .46 * k, y: H * .44 + (d.y + Math.cos(t * d.wf * .8 + d.ph) * d.wa * .5) * H * .34 * k, r: Math.max(9, U * .17 * Math.min(1.25, s)) }; };
  function fire(x, y) {
    if (over) return; const W = w(), H = h(); shots++; kick = 1; api.note(880, .05, .04);
    let best = null, bq = 1e9; for (const d of drones) { if (d.dead) continue; const v = view(d, W, H), q = Math.hypot(v.x - x, v.y - y) / Math.max(26, v.r * 1.15); if (q <= 1 && q < bq) { bq = q; best = d; } }   // the drone nearest the crosshair, so a medic drifting past cannot soak up a good shot
    beam = { x, y, a: 1, hit: !!best };
    if (!best) { streak = 0; return; }
    best.dead = true; const v = view(best, W, H);
    if (best.friend) { shields--; streak = 0; flash = 1; api.sfx('bad'); api.fx.shake(8); api.fx.text(v.x, v.y - 20, 'That was a medic!', '#ff5470', 20); api.fx.burst(v.x, v.y, '#3ddc84', 14); if (shields <= 0) end(); return; }
    hits++; streak++; const pts = 3 + (best.fast ? 2 : 0) + (streak % 5 === 0 ? 5 : 0); api.add(pts); api.sfx(streak % 5 === 0 ? 'star' : 'pop');
    api.fx.burst(v.x, v.y, best.fast ? '#ffd23f' : '#ff5ea8', 14, 180); api.fx.text(v.x, v.y - 20, (streak % 5 === 0 ? streak + ' in a row! +' : '+') + pts, '#ffd23f', 20);
  }
  function end() { over = true; api.after(700, () => api.end(`${hits} drone${hits === 1 ? '' : 's'} stopped with ${shots} shot${shots === 1 ? '' : 's'}. Take the nearest drone first.`)); }
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  api.on(api.stage, 'pointermove', e => { aim = at(e); });
  api.on(api.stage, 'pointerdown', e => { aim = at(e); fire(aim[0], aim[1]); });
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { if (!aim) aim = [w() / 2, h() * .44]; fire(aim[0], aim[1]); } });
  api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; });
  api.probe = () => { const W = w(), H = h(); return { shields, hits, over, drones: drones.filter(d => !d.dead).map(d => ({ ...view(d, W, H), d: d.d, friend: d.friend })) }; };
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, HZ = H * .52; t += dt; kick = Math.max(0, kick - dt * 7); flash = Math.max(0, flash - dt * 3);
    const mvx = (keys.ArrowRight || keys.d || keys.D ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.A ? 1 : 0), mvy = (keys.ArrowDown || keys.s || keys.S ? 1 : 0) - (keys.ArrowUp || keys.w || keys.W ? 1 : 0);
    if (mvx || mvy) { if (!aim) aim = [W / 2, H * .44]; aim = [Math.max(0, Math.min(W, aim[0] + mvx * W * .9 * dt)), Math.max(0, Math.min(H, aim[1] + mvy * H * .9 * dt))]; }
    if (!over) {
      level = Math.floor(t / 12); spawn -= dt;
      if (spawn <= 0) { spawn = Math.max(.42, 1.15 - t * .012) * api.rand(.75, 1.2); const friend = t > 8 && Math.random() < .14, fast = !friend && Math.random() < Math.min(.3, .05 + level * .03); drones.push({ x: api.rand(-.95, .95), y: api.rand(-.55, .45), d: 1, sp: (.15 + Math.min(.16, level * .013)) * (fast ? 1.6 : 1) * api.rand(.9, 1.12), wa: api.rand(.04, .2), wf: api.rand(1, 2.6), ph: Math.random() * 7, friend, fast, spin: Math.random() * 7 }); }
      for (const d of drones) { d.d -= d.sp * dt * (.4 + d.d * .6); if (d.d <= .115 && !d.dead) { d.dead = true; if (!d.friend) { shields--; streak = 0; flash = 1; api.sfx('bad'); api.fx.shake(12); if (shields <= 0) end(); } } }
      drones = drones.filter(d => !d.dead);
    }
    // the range: sky, glowing floor grid
    const sky = ctx.createLinearGradient(0, 0, 0, HZ); sky.addColorStop(0, dark ? '#04050f' : '#8fb4ff'); sky.addColorStop(1, dark ? `hsl(${(hue + 220) % 360},65%,22%)` : '#e6f0ff'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HZ + 1);
    const fl = ctx.createLinearGradient(0, HZ, 0, H); fl.addColorStop(0, dark ? `hsl(${(hue + 220) % 360},60%,14%)` : '#c9d4f5'); fl.addColorStop(1, dark ? '#070a1c' : '#9fb0e6'); ctx.fillStyle = fl; ctx.fillRect(0, HZ, W, H - HZ);
    // a low sun or moon behind far ridges, and its glow along the horizon
    const sunX = W * .68, sunR = Math.min(W, H) * .09, sg = ctx.createRadialGradient(sunX, HZ, sunR * .2, sunX, HZ, sunR * 4.5); sg.addColorStop(0, dark ? `hsla(${(hue + 300) % 360},90%,70%,.55)` : 'rgba(255,240,190,.95)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, HZ);
    ctx.fillStyle = dark ? `hsl(${(hue + 300) % 360},85%,78%)` : '#fff6cf'; ctx.beginPath(); ctx.arc(sunX, HZ - sunR * .25, sunR, 0, 7); ctx.fill();
    const ridge = (base, amp, k, ph, colr) => { ctx.fillStyle = colr; ctx.beginPath(); ctx.moveTo(0, HZ + 1); for (let x = 0; x <= W + 14; x += 14) ctx.lineTo(x, HZ - base - amp * Math.abs(Math.sin(x * k + ph) + .45 * Math.sin(x * k * 2.7 + ph * 3))); ctx.lineTo(W, HZ + 1); ctx.fill(); };
    ridge(H * .03, H * .05, .006, 1.3, dark ? `hsl(${(hue + 225) % 360},45%,17%)` : '#b9c8ee'); ridge(H * .008, H * .03, .011, 4, dark ? `hsl(${(hue + 225) % 360},50%,11%)` : '#9dafe0');
    const hz = ctx.createLinearGradient(0, HZ, 0, HZ + (H - HZ) * .35); hz.addColorStop(0, dark ? `hsla(${hue},90%,65%,.35)` : 'rgba(255,255,255,.6)'); hz.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hz; ctx.fillRect(0, HZ, W, (H - HZ) * .35);
    ctx.strokeStyle = dark ? `hsla(${hue},90%,65%,.35)` : `hsla(${hue},70%,40%,.3)`; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = -12; i <= 12; i++) { ctx.moveTo(W / 2 + i * W * .02, HZ); ctx.lineTo(W / 2 + i * W * .22, H); }
    for (let i = 0; i < 9; i++) { const z = ((i + (t * .6) % 1) / 9), y = HZ + (H - HZ) * z * z; ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
    if (dark) for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${.25 + ((i * 37) % 10) / 20})`; ctx.fillRect((i * 173) % W, (i * 97) % (HZ * .9), 1.5, 1.5); }
    // marker pylons down both sides of the range, each with a blinking lamp
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) {
      const f = [.06, .2, .45, .85][i], py = HZ + (H - HZ) * f, px = W / 2 + sd * 2.3 * W * (.02 + .2 * f), ph = (H - HZ) * (.1 + .5 * f), pw = Math.max(1.5, ph * .09);
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(px, py, pw * 2.4, pw * .7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = dark ? '#39417e' : '#6f7bb8'; ctx.fillRect(px - pw / 2, py - ph, pw, ph); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(px - pw / 2, py - ph, pw * .35, ph);
      const lit = Math.sin(t * 3 - i * .9) > 0; ctx.fillStyle = lit ? '#56e0ff' : dark ? '#1c5a70' : '#3a8ea6'; if (lit) { ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 10; } ctx.beginPath(); ctx.arc(px, py - ph, pw * 1.1, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    }
    // drones, far to near
    drones.slice().sort((a, b) => b.d - a.d).forEach(d => {
      const v = view(d, W, H), r = v.r, col = d.friend ? '#3ddc84' : d.fast ? '#ffd23f' : '#ff5ea8', near = d.d < .3 && !d.friend;
      ctx.save(); ctx.translate(v.x, v.y); ctx.globalAlpha = Math.min(1, (1.05 - d.d) * 4);
      // its shadow on the floor, then the landing skids under the body
      const fy = HZ + (H - HZ) * Math.min(1, .12 / d.d) * .92 - v.y; if (fy > r * .9) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, fy, r * .85, r * .16, 0, 0, 7); ctx.fill(); }
      ctx.strokeStyle = dark ? '#8a93c4' : '#4b5380'; ctx.lineWidth = Math.max(1.2, r * .06); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * .35, r * .55); ctx.lineTo(-r * .55, r * .92); ctx.moveTo(r * .35, r * .55); ctx.lineTo(r * .55, r * .92); ctx.moveTo(-r * .75, r * .92); ctx.lineTo(r * .75, r * .92); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.strokeStyle = dark ? '#aab2d8' : '#4b5380'; ctx.lineWidth = Math.max(1.5, r * .09); ctx.beginPath(); ctx.moveTo(-r * 1.25, -r * .5); ctx.lineTo(r * 1.25, -r * .5); ctx.moveTo(-r * .9, -r * .5); ctx.lineTo(-r * .5, 0); ctx.moveTo(r * .9, -r * .5); ctx.lineTo(r * .5, 0); ctx.stroke();
      ctx.fillStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(40,50,110,.3)'; const sw = Math.abs(Math.sin(t * 30 + d.spin)); ctx.beginPath(); ctx.ellipse(-r * 1.1, -r * .55, r * .55 * sw + 2, r * .08, 0, 0, 7); ctx.ellipse(r * 1.1, -r * .55, r * .55 * sw + 2, r * .08, 0, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(-r * .25, -r * .25, 0, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, dark ? '#1a1f4a' : '#3a4270');
      ctx.fillStyle = g; ctx.shadowColor = col; ctx.shadowBlur = near ? 24 : 12; ctx.beginPath(); ctx.arc(0, 0, r * .72, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      // shell rim, a panel seam, rotor hubs and a glint
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(20,26,70,.45)'; ctx.lineWidth = Math.max(1, r * .05); ctx.beginPath(); ctx.arc(0, 0, r * .72, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(0, 0, r * .52, .5, 2.6); ctx.stroke();
      ctx.fillStyle = dark ? '#d6dcff' : '#2c3466'; ctx.beginPath(); ctx.arc(-r * 1.1, -r * .52, Math.max(1.5, r * .1), 0, 7); ctx.arc(r * 1.1, -r * .52, Math.max(1.5, r * .1), 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-r * .3, -r * .42, r * .2, r * .09, -.6, 0, 7); ctx.fill();
      if (d.friend) { ctx.fillStyle = '#fff'; ctx.fillRect(-r * .1, -r * .36, r * .2, r * .72); ctx.fillRect(-r * .36, -r * .1, r * .72, r * .2); }
      else { ctx.fillStyle = '#0d1130'; ctx.beginPath(); ctx.arc(0, 0, r * .3, 0, 7); ctx.fill(); ctx.fillStyle = near && Math.floor(t * 10) % 2 ? '#fff' : col; ctx.beginPath(); ctx.arc(0, 0, r * .14, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(-r * .1, -r * .1, r * .05, 0, 7); ctx.fill(); }
      ctx.restore();
    });
    // the shot
    if (beam) { beam.a -= dt * 7; if (beam.a <= 0) beam = null; else { ctx.strokeStyle = `rgba(${beam.hit ? '255,210,63' : '86,224,255'},${beam.a})`; ctx.lineWidth = 4 * beam.a + 1; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(W / 2 + (beam.x - W / 2) * .12, H - 46); ctx.lineTo(beam.x, beam.y); ctx.stroke(); ctx.shadowBlur = 0; } }
    // your blaster, leaning toward the aim
    const ax = aim ? aim[0] : W / 2, lean = (ax - W / 2) / W;
    ctx.save(); ctx.translate(W / 2 + lean * 40, H + kick * 10); ctx.rotate(lean * .5);
    const bg = ctx.createLinearGradient(-30, 0, 30, 0); bg.addColorStop(0, dark ? '#2a3170' : '#7d88c4'); bg.addColorStop(.5, dark ? '#525cb0' : '#aab4e6'); bg.addColorStop(1, dark ? '#1b2152' : '#5d68a8');
    ctx.fillStyle = bg; api.rr(ctx, -26, -92, 52, 110, 14); ctx.fill(); ctx.fillStyle = `hsl(${hue},90%,62%)`; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12 + kick * 16; api.rr(ctx, -9, -104, 18, 30, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.25)'; api.rr(ctx, -19, -80, 8, 70, 4); ctx.fill();
    // cooling vents, a rear sight and a charge light on the blaster
    ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) { api.rr(ctx, -4, -66 + i * 11, 22, 5, 2.5); ctx.fill(); }
    ctx.fillStyle = dark ? '#161b48' : '#4a5494'; api.rr(ctx, -13, -98, 26, 9, 4); ctx.fill();
    ctx.fillStyle = kick > .1 ? '#ffd23f' : '#3ddc84'; ctx.beginPath(); ctx.arc(-15, -20, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = dark ? 'rgba(255,255,255,.25)' : 'rgba(20,26,70,.35)'; ctx.lineWidth = 1.5; api.rr(ctx, -26, -92, 52, 110, 14); ctx.stroke(); ctx.restore();
    // crosshair
    if (aim) { const [cx, cy] = aim; ctx.strokeStyle = dark ? 'rgba(255,255,255,.9)' : 'rgba(18,22,58,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 8, cy); ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 24, cy); ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy - 8); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 24); ctx.stroke();
      // a glowing centre dot and a faint turning outer ring
      ctx.fillStyle = '#ff5470'; ctx.shadowColor = '#ff5470'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(cx, cy, 2.4, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(18,22,58,.35)'; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx, cy, 29, t * .8 + i * Math.PI / 2, t * .8 + i * Math.PI / 2 + .7); ctx.stroke(); } }
    if (flash > 0) { ctx.fillStyle = `rgba(255,84,112,${flash * .3})`; ctx.fillRect(0, 0, W, H); }
    // shields and streak
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#56e0ff'; ctx.fillText('Shield ' + '◆'.repeat(Math.max(0, shields)), 14, 20);
    ctx.textAlign = 'right'; ctx.fillStyle = api.c.ink2; ctx.fillText(streak > 1 ? streak + ' in a row' : 'Green medics are friends', W - 14, 20);
  });
} });
