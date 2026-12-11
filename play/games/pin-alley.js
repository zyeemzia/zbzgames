/* Pin Alley · ZBZGames™ original. First-person ten-pin bowling: line the ball up, swipe to roll it down the glowing lane and clear the pins in five frames. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const FRAMES = 5;
  let pins = [], frame = 0, ball = 0, bx = 0, roll = null, over = false, t = 0, total = 0, firstDown = 0, wait = 0, msg = 'Slide to aim, swipe up to roll', down = null, sheet = [], spin = 0;
  function rack() { pins = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) pins.push({ x: (i - r / 2) * .23, z: .84 + r * .045, up: true, k: 0, dir: 0 }); }
  rack();
  const standing = () => pins.filter(p => p.up).length;
  function knock(p, dir, depth) {
    if (!p.up) return; p.up = false; p.dir = dir || (Math.random() < .5 ? -1 : 1); api.note(240 + Math.random() * 120, .05, .04);
    if (depth > 5) return;
    // a falling pin can take its neighbours behind and beside it
    for (const q of pins) if (q.up) { const dz = q.z - p.z, dx = q.x - p.x; if (dz > -.01 && dz < .06 && Math.abs(dx - p.dir * .1) < .15 && Math.random() < (dz > .01 ? .8 : .45)) knock(q, Math.sign(dx) || p.dir, depth + 1); }
  }
  function send(angle, power) {
    if (over || roll || wait > 0) return; pins.forEach(p => { p.seen = false; }); roll = { x: bx, z: 0, a: Math.max(-.6, Math.min(.6, angle)), v: .75 + Math.max(0, Math.min(1, power)) * .45, gutter: false, hit: 0 }; msg = ''; api.note(140, .2, .05);
  }
  function settle() {
    const downNow = 10 - standing(), got = ball === 0 ? downNow : downNow - firstDown; let bonus = 0, text;
    if (ball === 0 && downNow === 10) { bonus = 10; text = 'Strike! +10'; api.sfx('win'); }
    else if (ball === 1 && downNow === 10) { bonus = 5; text = 'Spare! +5'; api.sfx('star'); }
    else { text = got ? got + ' pin' + (got === 1 ? '' : 's') : 'No pins'; api.sfx(got ? 'point' : 'bad'); }
    total += got + bonus; api.score(total); msg = text; api.fx.text(w() / 2, h() * .36, text, bonus ? '#ffd23f' : '#56e0ff', 24);
    if (ball === 0 && downNow < 10) { ball = 1; firstDown = downNow; pins = pins.filter(p => p.up); sheet.push(String(got)); }
    else { sheet.push(bonus === 10 ? 'X' : bonus === 5 ? '/' : String(got)); frame++; ball = 0; firstDown = 0; if (frame >= FRAMES) { over = true; api.after(900, () => api.end(`${total} points in ${FRAMES} frames. Hit just beside the front pin and the rest follow.`)); return; } rack(); }
    bx = 0;
  }
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, performance.now()]; };
  const laneX = x => { const W = w(), near = Math.min(W * .4, h() * .34); return Math.max(-.85, Math.min(.85, (x - W / 2) / near)); };
  api.on(api.stage, 'pointerdown', e => { if (over || roll || wait > 0) return; down = at(e); bx = laneX(down[0]); });
  api.on(api.stage, 'pointermove', e => { if (!down) { if (e.pointerType === 'mouse' && !roll && wait <= 0 && !over) bx = laneX(at(e)[0]); return; } const p = at(e); if (down[1] - p[1] < 24) bx = laneX(p[0]); });
  api.on(window, 'pointerup', e => { if (!down) return; const p = at(e), dy = down[1] - p[1], dx = p[0] - down[0], ms = Math.max(30, p[2] - down[2]); const d = down; down = null; if (dy > 24) send(dx / dy * .55, dy / ms / 1.6); else if (Math.hypot(dx, dy) < 10 && ms < 350) send(0, .6); void d; });
  api.on(window, 'pointercancel', () => { down = null; });
  api.key((k, e) => { if (over || roll || wait > 0) return; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { bx = Math.max(-.85, bx - .05); e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { bx = Math.min(.85, bx + .05); e.preventDefault(); } else if (k === 'ArrowUp' || k === ' ' || k === 'Enter') { e.preventDefault(); send(0, .7); } });
  api.probe = () => ({ frame, ball, bx, rolling: !!roll || wait > 0, over, total, standing: standing(), pins: pins.map(p => ({ x: p.x, z: p.z, up: p.up })) });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue; t += dt;
    if (roll) {
      roll.z += roll.v * dt; roll.x += roll.a * roll.v * dt; spin += roll.v * dt * 14;
      if (!roll.gutter && Math.abs(roll.x) > 1) { roll.gutter = true; roll.x = Math.sign(roll.x) * 1.08; roll.a = 0; api.note(110, .2, .04); }
      if (!roll.gutter) for (const p of pins) if (p.up && !p.seen && p.z <= roll.z + .02 && (p.seen = true) && Math.abs(p.x - roll.x) < .15) { const side = Math.sign(p.x - roll.x) || (Math.random() < .5 ? -1 : 1); knock(p, side, 0); roll.a -= side * .12; roll.hit++; if (roll.hit === 1) { api.sfx('pop'); api.fx.shake(6); } }
      if (roll.z > 1.12) { roll = null; wait = .9; }
    } else if (wait > 0) { wait -= dt; if (wait <= 0) settle(); }
    for (const p of pins) if (!p.up && p.k < 1) p.k = Math.min(1, p.k + dt * 3.2);
    // the hall
    const hz = H * .26, nearY = H * .93, near = Math.min(W * .4, H * .34), sc = z => 1 / (1 + z * 2.3), Y = z => hz + (nearY - hz) * sc(z), X = (x, z) => W / 2 + x * near * sc(z);
    const bg = ctx.createLinearGradient(0, 0, 0, H); if (dark) { bg.addColorStop(0, '#05061a'); bg.addColorStop(1, '#0d1130'); } else { bg.addColorStop(0, '#dfe7ff'); bg.addColorStop(1, '#f6f1ff'); } ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, hz, 0, W / 2, hz, W * .6); glow.addColorStop(0, `hsla(${hue},95%,60%,${dark ? .45 : .3})`); glow.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H * .7);
    const quad = (x0, x1, z0, z1) => { ctx.beginPath(); ctx.moveTo(X(x0, z0), Y(z0)); ctx.lineTo(X(x1, z0), Y(z0)); ctx.lineTo(X(x1, z1), Y(z1)); ctx.lineTo(X(x0, z1), Y(z1)); ctx.closePath(); };
    // the hall floor either side, with the next lanes fading into the dark
    const pt = Y(1.08) - near * .34, pl = X(-1.3, 1.08), pw0 = X(1.3, 1.08) - pl, mh = near * .17;
    const fl = ctx.createLinearGradient(0, Y(1.08), 0, H); fl.addColorStop(0, dark ? '#070818' : '#aab2dc'); fl.addColorStop(1, dark ? '#191c44' : '#e6e9fa'); ctx.fillStyle = fl; ctx.fillRect(0, Y(1.08), W, H - Y(1.08));
    ctx.globalAlpha = dark ? .3 : .45; ctx.fillStyle = dark ? '#8a6030' : '#e8c48c'; quad(-3.9, -1.75, -.2, 1.08); ctx.fill(); quad(1.75, 3.9, -.2, 1.08); ctx.fill(); ctx.globalAlpha = 1;
    // the back wall: pin decks in shadow under a lit panel with running lights
    ctx.fillStyle = dark ? '#090b22' : '#4a5080'; ctx.fillRect(0, pt, W, Y(1.08) - pt);
    const mg = ctx.createLinearGradient(0, pt - mh, 0, pt); mg.addColorStop(0, `hsl(${hue},60%,${dark ? 24 : 42}%)`); mg.addColorStop(1, `hsl(${hue},65%,${dark ? 12 : 28}%)`); ctx.fillStyle = mg; ctx.fillRect(0, pt - mh, W, mh);
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(0, pt - mh, W, 1.5);
    for (let i = -2; i <= 2; i++) { const cx = W / 2 + i * pw0 * .19, cy = pt - mh / 2, s = mh * .24; ctx.globalAlpha = Math.floor(t * 2 + i + 10) % 3 ? .3 : 1; ctx.fillStyle = `hsl(${(hue + 180) % 360},95%,72%)`; ctx.beginPath(); ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s, cy); ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s, cy); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = `hsl(${hue},95%,68%)`; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10; ctx.fillRect(0, pt - 2, W, 3); ctx.shadowBlur = 0;
    ctx.fillStyle = dark ? '#0a0c20' : '#3a3f66'; quad(-1.22, 1.22, -.2, 1.08); ctx.fill();      // gutters
    ctx.fillStyle = 'rgba(0,0,0,.3)'; quad(-1.22, -1.1, -.2, 1.08); ctx.fill(); quad(1.1, 1.22, -.2, 1.08); ctx.fill();
    const wood = ctx.createLinearGradient(0, Y(1.08), 0, Y(-.2)); wood.addColorStop(0, dark ? '#5a3f22' : '#d9a868'); wood.addColorStop(1, dark ? '#a8763a' : '#f3cf96'); ctx.fillStyle = wood; quad(-1, 1, -.2, 1.08); ctx.fill();
    ctx.strokeStyle = dark ? 'rgba(0,0,0,.25)' : 'rgba(120,70,20,.22)'; ctx.lineWidth = 1; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(X(i / 5, -.2), Y(-.2)); ctx.lineTo(X(i / 5, 1.08), Y(1.08)); ctx.stroke(); }
    // polish: the far lights mirrored in the oiled boards, a sheen down the middle, and the foul line
    const sh = ctx.createLinearGradient(0, Y(1.08), 0, Y(.35)); sh.addColorStop(0, `hsla(${hue},95%,70%,${dark ? .4 : .3})`); sh.addColorStop(1, `hsla(${hue},95%,70%,0)`); ctx.fillStyle = sh; quad(-1, 1, .35, 1.08); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.08)'; quad(-.4, .4, -.2, 1.08); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.07)'; quad(-.16, .16, -.2, 1.08); ctx.fill();
    ctx.strokeStyle = dark ? 'rgba(10,8,20,.7)' : 'rgba(90,50,15,.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(-1, .12), Y(.12)); ctx.lineTo(X(1, .12), Y(.12)); ctx.stroke();
    ctx.fillStyle = `hsla(${hue},95%,65%,.8)`; for (let i = -2; i <= 2; i++) { const z = .3 - Math.abs(i) * .03, s = sc(z) * near * .05; ctx.beginPath(); ctx.moveTo(X(i * .3, z), Y(z) - s * 1.6); ctx.lineTo(X(i * .3, z) + s, Y(z) + s); ctx.lineTo(X(i * .3, z) - s, Y(z) + s); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = `hsl(${hue},95%,65%)`; ctx.lineWidth = 3; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 12; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X(s * 1.22, -.2), Y(-.2)); ctx.lineTo(X(s * 1.22, 1.08), Y(1.08)); ctx.stroke(); } ctx.shadowBlur = 0;
    ctx.fillStyle = dark ? '#06071a' : '#2a2f55'; ctx.fillRect(X(-1.3, 1.08), Y(1.08) - near * .34, X(1.3, 1.08) - X(-1.3, 1.08), near * .34);      // the pit
    const pd = ctx.createLinearGradient(0, pt, 0, Y(1.08)); pd.addColorStop(0, 'rgba(0,0,0,.6)'); pd.addColorStop(.7, 'rgba(0,0,0,0)'); pd.addColorStop(1, `hsla(${hue},95%,65%,.22)`); ctx.fillStyle = pd; ctx.fillRect(pl, pt, pw0, near * .34);
    // pins, far rows first, with the ball drawn at its own depth
    const drawBall = () => { const z = roll ? roll.z : 0, x = roll ? roll.x : bx, r = near * .15 * sc(z), px = X(x, z), py = Y(z) - r; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(px, Y(z), r, r * .3, 0, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, `hsl(${(hue + 180) % 360},95%,66%)`); g.addColorStop(1, `hsl(${(hue + 180) % 360},85%,30%)`); ctx.fillStyle = g; ctx.shadowColor = `hsl(${(hue + 180) % 360},95%,62%)`; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 3; i++) { const a = spin + i * .5; ctx.beginPath(); ctx.arc(px + Math.cos(a) * r * .4, py + Math.sin(a) * r * .4 * Math.cos(spin * .3), r * .09, 0, 7); ctx.fill(); }
      // a dark rim, light bouncing up from the boards and a sharp highlight make it a polished ball
      ctx.strokeStyle = 'rgba(0,0,30,.4)'; ctx.lineWidth = Math.max(1, r * .06); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(255,225,170,.4)'; ctx.beginPath(); ctx.arc(px, py, r * .86, .5, 2.6); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(px - r * .36, py - r * .44, r * .2, r * .11, -.6, 0, 7); ctx.fill(); };
    let ballDrawn = false; const bz = roll ? roll.z : 0;
    pins.slice().sort((a, b) => b.z - a.z).forEach(p => {
      if (!ballDrawn && bz > p.z) { drawBall(); ballDrawn = true; }
      const s = sc(p.z), ph = near * .46 * s, pw = ph * .3, px = X(p.x, p.z) + p.dir * p.k * ph * .5, py = Y(p.z); ctx.save(); ctx.translate(px, py); ctx.rotate(p.dir * p.k * 1.45); ctx.globalAlpha = p.up ? 1 : 1 - p.k * .55;
      // a standing pin throws a shadow and a pale reflection on the oiled boards
      ctx.fillStyle = 'rgba(0,0,0,.25)'; if (p.up) { ctx.beginPath(); ctx.ellipse(0, 0, pw * .7, pw * .22, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.ellipse(0, ph * .2, pw * .3, ph * .2, 0, 0, 7); ctx.fill(); }
      const g = ctx.createLinearGradient(-pw / 2, 0, pw / 2, 0); g.addColorStop(0, '#cfd6f5'); g.addColorStop(.45, '#ffffff'); g.addColorStop(1, '#aeb7e0'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-pw * .34, 0); ctx.bezierCurveTo(-pw * .75, -ph * .3, -pw * .5, -ph * .55, -pw * .2, -ph * .7); ctx.bezierCurveTo(-pw * .42, -ph * .86, -pw * .3, -ph, 0, -ph); ctx.bezierCurveTo(pw * .3, -ph, pw * .42, -ph * .86, pw * .2, -ph * .7); ctx.bezierCurveTo(pw * .5, -ph * .55, pw * .75, -ph * .3, pw * .34, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(70,80,130,.55)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#ff5470'; ctx.fillRect(-pw * .24, -ph * .74, pw * .48, ph * .05); ctx.fillRect(-pw * .26, -ph * .66, pw * .52, ph * .05);
      // a gloss line down the lit side and a dark foot
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(1, pw * .07); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-pw * .3, -ph * .22); ctx.quadraticCurveTo(-pw * .34, -ph * .4, -pw * .18, -ph * .56); ctx.moveTo(-pw * .1, -ph * .92); ctx.lineTo(-pw * .14, -ph * .84); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(40,45,90,.5)'; ctx.fillRect(-pw * .34, -ph * .025, pw * .68, ph * .025);
      ctx.restore();
    });
    if (!ballDrawn) drawBall();
    if (!roll && wait <= 0 && !over) { ctx.strokeStyle = `hsla(${hue},95%,70%,.5)`; ctx.setLineDash([6, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(bx, .05), Y(.05)); ctx.lineTo(X(bx, .8), Y(.8)); ctx.stroke(); ctx.setLineDash([]); }
    // score sheet
    ctx.font = '700 16px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText(over ? 'Finished' : `Frame ${frame + 1} of ${FRAMES} · ball ${ball + 1}`, 14, 20);
    ctx.textAlign = 'right'; ctx.fillStyle = api.c.ink2; ctx.fillText(sheet.join(' '), W - 14, 20);
    if (msg) { ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink2; ctx.font = '700 17px Rajdhani,sans-serif'; ctx.fillText(msg, W / 2, hz * .62); }
  });
} });
