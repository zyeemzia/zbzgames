/* Canyon Flight · ZBZGames™ original. A first-person flight down a glowing canyon: steer through the rings to keep your fuel up, and keep clear of the red mines. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const keys = {};
  let px = 0, py = 0, tx = 0, ty = 0, fuel = 1, shields = 3, t = 0, things = [], next = 0, pos = 0, streak = 0, passed = 0, over = false, flash = 0, good = 0, roll = 0, usePtr = false;
  const speed = () => 1.1 + Math.min(1.5, t * .022);
  const at = e => { const r = api.stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; };
  const aim = e => { const [ax, ay] = at(e); tx = Math.max(-1, Math.min(1, ax * 1.25)); ty = Math.max(-1, Math.min(1, ay * 1.25)); usePtr = true; };
  api.on(api.stage, 'pointerdown', aim); api.on(api.stage, 'pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) aim(e); });
  api.on(window, 'keydown', e => { keys[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
  api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; });
  api.probe = () => ({ px, py, fuel, shields, over, passed, things: things.map(o => ({ k: o.k, x: o.x, y: o.y, z: o.z - pos })) });
  function end(why) { over = true; api.after(650, () => api.end(`${why} You flew through ${passed} ring${passed === 1 ? '' : 's'}. Line up early: the next ring is never far from the last.`)); }
  let lastX = 0, lastY = 0;
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, U = Math.min(W, H); flash = Math.max(0, flash - dt * 3); good = Math.max(0, good - dt * 3);
    if (!over) {
      t += dt; const v = speed(); pos += v * dt; fuel -= dt * .055;
      const kx = (keys.ArrowRight || keys.d || keys.D ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.A ? 1 : 0), ky = (keys.ArrowDown || keys.s || keys.S ? 1 : 0) - (keys.ArrowUp || keys.w || keys.W ? 1 : 0);
      if (kx || ky) { usePtr = false; tx = Math.max(-1, Math.min(1, tx + kx * 2.2 * dt)); ty = Math.max(-1, Math.min(1, ty + ky * 2.2 * dt)); }
      const ox = px; px += (tx - px) * Math.min(1, dt * 7); py += (ty - py) * Math.min(1, dt * 7); roll += ((px - ox) / Math.max(dt, .001) * .12 - roll) * Math.min(1, dt * 8);
      while (pos + 6 > next) {
        next += Math.max(.75, 1.25 - t * .006);
        lastX = Math.max(-.8, Math.min(.8, lastX + api.rand(-.55, .55))); lastY = Math.max(-.7, Math.min(.7, lastY + api.rand(-.45, .45)));
        things.push({ k: 'ring', x: lastX, y: lastY, z: next + 6 });
        if (t > 6 && Math.random() < Math.min(.55, .2 + t * .006)) { let mx, my; do { mx = api.rand(-.9, .9); my = api.rand(-.8, .8); } while (Math.hypot(mx - lastX, my - lastY) < .55); things.push({ k: 'mine', x: mx, y: my, z: next + 6 + .4 }); }
      }
      for (const o of things) if (!o.done && o.z - pos <= .12) {
        o.done = true; const d = Math.hypot(o.x - px, o.y - py);
        if (o.k === 'ring') { if (d < .3) { passed++; streak++; const pts = 5 + Math.min(10, streak - 1); api.add(pts); fuel = Math.min(1, fuel + .14); good = 1; api.note(600 + Math.min(10, streak) * 40, .08, .05); api.fx.text(W / 2, H * .34, (streak > 1 ? streak + ' in a row +' : '+') + pts, '#3ddc84', 20); } else { streak = 0; api.note(170, .08, .04); } }
        else if (d < .24) { shields--; streak = 0; flash = 1; api.sfx('bad'); api.fx.shake(12); if (shields <= 0) { end('The ship is out of shields.'); break; } }
      }
      things = things.filter(o => !o.done);
      if (fuel <= 0 && !over) end('Out of fuel.');
    }
    // canyon: sky strip, walls sliding past, floor glow
    const sky = ctx.createLinearGradient(0, 0, 0, H); if (dark) { sky.addColorStop(0, '#04050f'); sky.addColorStop(.5, `hsl(${(hue + 250) % 360},60%,24%)`); sky.addColorStop(1, '#070a1c'); } else { sky.addColorStop(0, '#8ec3ff'); sky.addColorStop(.5, '#ffe9cf'); sky.addColorStop(1, '#d9c2a8'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const cx = W / 2 - px * W * .08, cy = H / 2 - py * H * .08;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-roll * .25); ctx.translate(-cx, -cy);
    // light at the far end of the canyon, and stars overhead at night
    const far = ctx.createRadialGradient(cx, cy, 0, cx, cy, U * .42); far.addColorStop(0, dark ? `hsla(${hue},95%,78%,.75)` : 'rgba(255,250,225,.95)'); far.addColorStop(.3, dark ? `hsla(${hue},90%,60%,.28)` : 'rgba(255,236,190,.5)'); far.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = far; ctx.fillRect(cx - U * .42, cy - U * .42, U * .84, U * .84);
    if (dark) { ctx.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { ctx.globalAlpha = .25 + .5 * Math.abs(Math.sin(t * .9 + i * 2.1)); ctx.fillRect((i * 83.1) % W, (i * 37.7) % (H * .4), 1.6, 1.6); } ctx.globalAlpha = 1; }
    for (let i = 9; i >= 0; i--) {
      const z = (i + 1 - (pos * 1.5) % 1) / 1.5, s = 1 / (z + .25), ww = W * .62 * s, hh = H * .62 * s, lum = dark ? 12 + (9 - i) * 2.2 : 48 + (9 - i) * 2.5, a = Math.min(1, (7 - z) / 2);
      if (a <= 0) continue; ctx.globalAlpha = a;
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = `hsl(${(dark ? hue + 235 + i * 5 : hue + i * 2) % 360},${dark ? 62 : 50}%,${lum}%)`;
        ctx.beginPath(); ctx.moveTo(cx + sgn * ww, cy - hh * 1.6); ctx.lineTo(cx + sgn * W * 2, cy - hh * 2.4); ctx.lineTo(cx + sgn * W * 2, cy + hh * 2.4); ctx.lineTo(cx + sgn * ww * .82, cy + hh * 1.5); ctx.lineTo(cx + sgn * ww * 1.12, cy + hh * .3); ctx.lineTo(cx + sgn * ww * .9, cy - hh * .6); ctx.closePath(); ctx.fill();
        // layers in the rock, and a lit rim along the edge of each wall slab
        ctx.strokeStyle = dark ? 'rgba(0,0,0,.28)' : 'rgba(90,50,20,.16)'; ctx.lineWidth = Math.min(5, Math.max(1, hh * .02)); ctx.beginPath(); ctx.moveTo(cx + sgn * ww * .9, cy - hh * .6); ctx.lineTo(cx + sgn * W * 2, cy - hh); ctx.moveTo(cx + sgn * ww * 1.12, cy + hh * .3); ctx.lineTo(cx + sgn * W * 2, cy + hh * .5); ctx.moveTo(cx + sgn * ww * .97, cy + hh * .9); ctx.lineTo(cx + sgn * W * 2, cy + hh * 1.5); ctx.stroke();
        ctx.strokeStyle = dark ? `hsla(${hue},90%,70%,.3)` : 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.min(4, Math.max(1, hh * .012)); ctx.beginPath(); ctx.moveTo(cx + sgn * ww, cy - hh * 1.6); ctx.lineTo(cx + sgn * ww * .9, cy - hh * .6); ctx.lineTo(cx + sgn * ww * 1.12, cy + hh * .3); ctx.lineTo(cx + sgn * ww * .82, cy + hh * 1.5); ctx.stroke();
      }
      ctx.fillStyle = dark ? `hsla(${hue},90%,60%,.14)` : 'rgba(255,255,255,.25)'; ctx.fillRect(cx - ww * .82, cy + hh * 1.5, ww * 1.64, Math.max(1, hh * .06));
    }
    // streaks of dust rushing past
    ctx.globalAlpha = 1; ctx.strokeStyle = dark ? 'rgba(200,220,255,.32)' : 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i < 14; i++) { const k = (pos * 1.3 + i * .37) % 1, a = i * 2.4, r0 = U * (.12 + k * k * .9), r1 = r0 * 1.12; ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * .8); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * .8); }
    ctx.stroke();
    ctx.globalAlpha = 1;
    // rings and mines, far to near
    things.slice().sort((a, b) => b.z - a.z).forEach(o => {
      const z = o.z - pos; if (z > 6 || z < .05) return; const s = 1 / (z + .25), sx = cx + (o.x - px) * W * .42 * s, sy = cy + (o.y - py) * H * .42 * s; ctx.globalAlpha = Math.min(1, (6 - z) / 1.5);
      if (o.k === 'ring') {
        // a hoop: dark back edge, glowing band, bright inner lip, a spinning glint and running lights
        const r = U * .13 * s, col = z < 1.2 ? '#7dffb0' : '#ffd23f', lw = Math.max(2, r * .16);
        ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = lw * 1.5; ctx.beginPath(); ctx.arc(sx, sy + lw * .25, r, 0, 7); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = Math.max(1, lw * .22); ctx.beginPath(); ctx.arc(sx, sy, r - lw * .3, 0, 7); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(1, r * .04); ctx.beginPath(); ctx.arc(sx, sy, r * .82, t * 2, t * 2 + 2); ctx.stroke();
        if (r > 14) { ctx.fillStyle = '#fff'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - t; ctx.moveTo(sx + Math.cos(a) * r + lw * .2, sy + Math.sin(a) * r); ctx.arc(sx + Math.cos(a) * r, sy + Math.sin(a) * r, lw * .2, 0, 7); } ctx.fill(); }
      } else {
        // a mine: hot spikes round a dark iron ball with a blinking core
        const r = U * .055 * s; ctx.fillStyle = '#ff5470'; ctx.shadowColor = '#ff5470'; ctx.shadowBlur = 16; ctx.beginPath(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + t, rr = k % 2 ? r : r * 1.6; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        const mg = ctx.createRadialGradient(sx - r * .3, sy - r * .3, r * .08, sx, sy, r * .85); mg.addColorStop(0, '#9a8fb0'); mg.addColorStop(.5, '#4a2238'); mg.addColorStop(1, '#1c0a16'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(sx, sy, r * .85, 0, 7); ctx.fill();
        ctx.fillStyle = Math.sin(t * 9) > 0 ? '#fff' : '#ff8fa3'; ctx.beginPath(); ctx.arc(sx, sy, r * .35, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
    ctx.restore();
    // cockpit: nose, wings and sight
    ctx.save(); ctx.translate(W / 2, H); ctx.rotate(roll * .5);
    const ng = ctx.createLinearGradient(0, -H * .2, 0, 0); ng.addColorStop(0, dark ? '#4a54a8' : '#9aa6e0'); ng.addColorStop(1, dark ? '#161b48' : '#5c68aa');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.moveTo(-W * .62, 30); ctx.lineTo(-W * .2, -H * .1); ctx.quadraticCurveTo(0, -H * .2, W * .2, -H * .1); ctx.lineTo(W * .62, 30); ctx.closePath(); ctx.fill();
    // on the dash: panel seams, a scanner dial with a sweeping hand, and four status lamps
    ctx.strokeStyle = dark ? 'rgba(0,0,0,.35)' : 'rgba(30,40,90,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-W * .2, -H * .1); ctx.lineTo(-W * .3, 30); ctx.moveTo(W * .2, -H * .1); ctx.lineTo(W * .3, 30); ctx.stroke();
    const dr = Math.min(W * .055, H * .045), dy0 = -H * .062; ctx.fillStyle = '#060818'; ctx.beginPath(); ctx.arc(0, dy0, dr, 0, 7); ctx.fill(); ctx.strokeStyle = `hsl(${hue},90%,65%)`; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, dy0, dr * .55, 0, 7); ctx.moveTo(0, dy0); ctx.lineTo(Math.cos(t * 2) * dr * .9, dy0 + Math.sin(t * 2) * dr * .9); ctx.globalAlpha = .7; ctx.stroke();
    ['#3ddc84', '#ffd23f', '#56e0ff', '#ff5470'].forEach((lc, k) => { const lx = (k < 2 ? k - 2 : k - 1) * W * .065; ctx.globalAlpha = .45 + .55 * Math.abs(Math.sin(t * 2.2 + k * 1.3)); ctx.fillStyle = lc; ctx.beginPath(); ctx.arc(lx, -H * .04, Math.max(2.5, dr * .16), 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
    ctx.strokeStyle = `hsl(${hue},90%,65%)`; ctx.lineWidth = 3; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(-W * .2, -H * .1); ctx.quadraticCurveTo(0, -H * .2, W * .2, -H * .1); ctx.stroke(); ctx.shadowBlur = 0; ctx.restore();
    const sx = W / 2, sy = H / 2; ctx.strokeStyle = good > 0 ? '#3ddc84' : (dark ? 'rgba(255,255,255,.8)' : 'rgba(18,22,58,.75)'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 12 + good * 8, 0, 7); ctx.moveTo(sx - 22, sy); ctx.lineTo(sx - 7, sy); ctx.moveTo(sx + 7, sy); ctx.lineTo(sx + 22, sy); ctx.stroke();
    if (flash > 0) { ctx.fillStyle = `rgba(255,84,112,${flash * .3})`; ctx.fillRect(0, 0, W, H); }
    const bw = Math.min(150, W * .36); ctx.fillStyle = api.c.line; api.rr(ctx, 14, 14, bw, 10, 5); ctx.fill(); ctx.fillStyle = fuel > .25 ? '#3ddc84' : '#ff5470'; api.rr(ctx, 14, 14, bw * Math.max(0, fuel), 10, 5); ctx.fill();
    ctx.font = '700 15px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Fuel   ·   rings ' + passed, 14, 36);
    ctx.textAlign = 'right'; ctx.fillStyle = '#56e0ff'; ctx.font = '700 17px Rajdhani,sans-serif'; ctx.fillText('◆'.repeat(Math.max(0, shields)), W - 14, 20);
  });
} });
