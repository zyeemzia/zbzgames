/* Fruit Catch · ZBZGames™ original, for kids. Move the basket; catch the fruit, skip the rocks. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const FRUIT = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🍐', '🥭'];
  let bx = w() / 2, drops = [], spawn = .4, hearts = 3, speed = 1, t = 0, squash = 0;
  const caught = [];
  const clouds = Array.from({ length: 4 }, (_, i) => ({ x: Math.random(), y: .08 + i * .09, s: .7 + Math.random() * .6 }));
  const keys = {};
  const follow = e => { const r = api.stage.getBoundingClientRect(); bx = e.clientX - r.left; };
  api.on(api.stage, 'pointermove', follow); api.on(api.stage, 'pointerdown', follow);
  api.on(window, 'keydown', e => { keys[e.key] = true; }); api.on(window, 'keyup', e => { keys[e.key] = false; });
  api.on(window, 'blur', () => { for (const k in keys) keys[k] = false; });
  api.loop(dt => {
    const W = w(), H = h(), bw = Math.max(84, W * .18), by = H - 54;
    t += dt; squash = Math.max(0, squash - dt * 5);
    if (keys.ArrowLeft || keys.a) bx -= 480 * dt; if (keys.ArrowRight || keys.d) bx += 480 * dt;
    bx = Math.max(bw / 2, Math.min(W - bw / 2, bx));
    speed = Math.min(2.4, speed + dt * .015);
    spawn -= dt;
    if (spawn <= 0) { const rock = Math.random() < .18; drops.push({ x: api.rand(24, Math.max(25, W - 24)), y: -30, e: rock ? '' : api.pick(FRUIT), rock, vy: api.rand(120, 170) * speed, rot: api.rand(-1, 1) }); spawn = Math.max(.35, .9 / speed); }
    // the orchard: sky, sun or moon, far hills, clouds, trees and grass
    const dk = api.c.dark, g = ctx.createLinearGradient(0, 0, 0, H);
    if (dk) { g.addColorStop(0, '#0a1040'); g.addColorStop(.6, '#2a2f7c'); g.addColorStop(1, '#6b3f86'); } else { g.addColorStop(0, '#4fb4ff'); g.addColorStop(.62, '#b9e8ff'); g.addColorStop(1, '#fff1c2'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (dk) { ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * .8 + i * 1.7)); ctx.fillRect((i * 97.3) % W, (i * 53.9) % (H * .55), 1.6, 1.6); } ctx.globalAlpha = 1; }
    const sx = W * .8, sy = H * .16, sr = Math.min(W, H) * .07;
    const halo = ctx.createRadialGradient(sx, sy, sr * .4, sx, sy, sr * 4.2); halo.addColorStop(0, dk ? 'rgba(220,230,255,.5)' : 'rgba(255,244,170,.9)'); halo.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H * .7);
    const disc = ctx.createRadialGradient(sx - sr * .3, sy - sr * .3, sr * .1, sx, sy, sr); disc.addColorStop(0, dk ? '#ffffff' : '#fffbe0'); disc.addColorStop(1, dk ? '#c9d4f5' : '#ffd23f');
    ctx.fillStyle = disc; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
    if (dk) { ctx.fillStyle = 'rgba(120,135,190,.5)'; [[-.3, -.2, .2], [.25, .15, .26], [-.1, .4, .15]].forEach(c => { ctx.beginPath(); ctx.arc(sx + c[0] * sr, sy + c[1] * sr, c[2] * sr, 0, 7); ctx.fill(); }); }
    const hill = (base, amp, k, ph, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, H - base - amp * (Math.sin(x * k + ph) + .5 * Math.sin(x * k * 2.3 + ph * 2))); ctx.lineTo(W, H); ctx.fill(); };
    hill(H * .2, H * .035, .008, 1, dk ? '#27336f' : '#9bd6c0'); hill(H * .13, H * .03, .012, 3, dk ? '#1c4a52' : '#74c98c');
    clouds.forEach(c => {
      const cx = ((c.x * W + t * 9 * c.s) % (W + 200)) - 100, cy = c.y * H, cg = ctx.createLinearGradient(0, cy - 30 * c.s, 0, cy + 24 * c.s);
      cg.addColorStop(0, dk ? 'rgba(210,220,255,.3)' : '#ffffff'); cg.addColorStop(1, dk ? 'rgba(120,130,200,.12)' : 'rgba(205,228,250,.9)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, 22 * c.s, 0, 7); ctx.arc(cx + 24 * c.s, cy - 11 * c.s, 28 * c.s, 0, 7); ctx.arc(cx + 54 * c.s, cy, 22 * c.s, 0, 7); ctx.arc(cx + 26 * c.s, cy + 8 * c.s, 24 * c.s, 0, 7); ctx.fill();
    });
    // leafy branches the fruit falls from
    const leaf = (cx, cy, r, sw) => {
      [[0, 0, 1, dk ? '#14532d' : '#2f9e44'], [-.55, .25, .7, dk ? '#166534' : '#37b24d'], [.6, .2, .75, dk ? '#15803d' : '#40c057'], [.1, -.35, .7, dk ? '#1a7a3c' : '#51cf66']].forEach(q => { ctx.fillStyle = q[3]; ctx.beginPath(); ctx.arc(cx + q[0] * r + sw, cy + q[1] * r, q[2] * r, 0, 7); ctx.fill(); });
      ctx.fillStyle = '#e03131'; [[-.4, .5], [.35, .55], [0, .2]].forEach(q => { ctx.beginPath(); ctx.arc(cx + q[0] * r + sw, cy + q[1] * r, r * .09, 0, 7); ctx.fill(); });
    };
    const lr = Math.max(46, W * .11), sway = Math.sin(t * 1.3) * 3;
    leaf(lr * .2, -lr * .25, lr, sway); leaf(W * .5, -lr * .62, lr * .95, -sway); leaf(W - lr * .2, -lr * .25, lr, sway);
    const gg = ctx.createLinearGradient(0, H - 40, 0, H); gg.addColorStop(0, dk ? '#1f8a4c' : '#5fd068'); gg.addColorStop(1, dk ? '#0f4a2a' : '#2f9e44');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - 22);
    for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo((i - .5) * W / 8, H - 36, i * W / 8, H - 22);
    ctx.lineTo(W, H); ctx.fill();
    ctx.strokeStyle = dk ? '#34c471' : '#2b8a3e'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let x = 9; x < W; x += 23) { const bend = Math.sin(t * 2 + x) * 3; ctx.beginPath(); ctx.moveTo(x, H - 18); ctx.quadraticCurveTo(x + bend, H - 28, x + bend * 1.6, H - 33 - (x % 7)); ctx.stroke(); }
    // soft shadows on the grass under everything that falls
    for (const d of drops) { const k = Math.max(0, Math.min(1, d.y / H)); ctx.fillStyle = `rgba(0,0,0,${.05 + .2 * k})`; ctx.beginPath(); ctx.ellipse(d.x, H - 12, 6 + 12 * k, 2 + 3 * k, 0, 0, 7); ctx.fill(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const d of drops) {
      d.y += d.vy * dt;
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot * t * 1.5);
      if (d.rock) {
        const rg = ctx.createRadialGradient(-6, -7, 2, 0, 0, 20); rg.addColorStop(0, '#b6bcc8'); rg.addColorStop(1, '#565d6b');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(-17, 4); ctx.lineTo(-11, -13); ctx.lineTo(3, -18); ctx.lineTo(16, -8); ctx.lineTo(18, 7); ctx.lineTo(7, 16); ctx.lineTo(-9, 15); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(30,34,45,.55)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(3, -1); ctx.lineTo(1, 7); ctx.stroke();
      } else { ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; ctx.font = '40px serif'; ctx.fillText(d.e, 0, 0); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
      ctx.restore();
      if (!d.gone && d.y > by - 18 && d.y < by + 20 && Math.abs(d.x - bx) < bw / 2) {
        d.gone = true; squash = 1;
        if (d.rock) { hearts--; api.sfx('bad'); api.fx.shake(7); api.fx.burst(d.x, by, '#9ca3af', 12); if (hearts <= 0) { api.end('Too many rocks in the basket.'); return; } }
        else { caught.push(d.e); if (caught.length > 6) caught.shift(); api.add(1); api.sfx('point'); api.fx.burst(d.x, by - 10, '#ffd23f', 10); api.fx.text(d.x, by - 34, '+1', '#fff', 20); }
      } else if (!d.gone && !d.rock && d.y > H - 10) {
        d.gone = true; hearts--; api.sfx('bad'); api.fx.burst(d.x, H - 16, '#ff5470', 10);
        if (hearts <= 0) { api.end('Three fruits fell to the ground.'); return; }
      }
    }
    drops = drops.filter(d => !d.gone && d.y < H + 40);
    // the basket
    const sq = 1 + squash * .12, top = by - 14, bot = by + 22;
    ctx.save(); ctx.translate(bx, bot); ctx.scale(sq, 1 / sq); ctx.translate(-bx, -bot);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(bx, bot + 5, bw * .46, 6, 0, 0, 7); ctx.fill();
    // handle, then the woven body, then the rim
    ctx.strokeStyle = '#8a4b0f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(bx, top - 2, bw * .34, 26, 0, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#f0b55a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx, top - 3, bw * .34, 26, 0, Math.PI, 0); ctx.stroke();
    for (let i = 0; i < Math.min(caught.length, 4); i++) { ctx.font = '26px serif'; ctx.fillText(caught[caught.length - 1 - i], bx + (i - 1.5) * bw * .2, top - 7 - (i % 2) * 4); }
    const bg = ctx.createLinearGradient(bx - bw / 2, 0, bx + bw / 2, 0); bg.addColorStop(0, '#9a5a12'); bg.addColorStop(.35, '#e9a23b'); bg.addColorStop(.7, '#c97f1d'); bg.addColorStop(1, '#7c4409');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(bx - bw / 2, top); ctx.lineTo(bx + bw / 2, top); ctx.quadraticCurveTo(bx + bw / 2 - 6, bot, bx + bw / 2 - 16, bot); ctx.lineTo(bx - bw / 2 + 16, bot); ctx.quadraticCurveTo(bx - bw / 2 + 6, bot, bx - bw / 2, top); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(80,36,4,.5)'; ctx.lineWidth = 1.6;
    for (let r = 0; r < 4; r++) { const y = top + 6 + r * 9; ctx.beginPath(); for (let x = bx - bw / 2; x <= bx + bw / 2; x += 4) ctx.lineTo(x, y + Math.sin((x - bx) * .45 + r * Math.PI) * 2.4); ctx.stroke(); }
    for (let i = 1; i < 8; i++) { const fx = bx - bw / 2 + bw * i / 8; ctx.beginPath(); ctx.moveTo(fx, top); ctx.lineTo(bx + (fx - bx) * .8, bot); ctx.stroke(); }
    ctx.restore();
    const rim = ctx.createLinearGradient(0, top - 8, 0, top + 4); rim.addColorStop(0, '#ffd98a'); rim.addColorStop(1, '#c98a25');
    ctx.fillStyle = rim; api.rr(ctx, bx - bw / 2 - 5, top - 7, bw + 10, 11, 5.5); ctx.fill();
    ctx.restore();
    ctx.font = '22px serif'; ctx.textAlign = 'left';
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < hearts ? 1 : .22; ctx.fillText('❤️', 12 + i * 28, 26); }
    ctx.globalAlpha = 1;
  });
} });
