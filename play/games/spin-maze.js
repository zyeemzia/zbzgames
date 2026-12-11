/* Spin Maze · ZBZGames™ original. Turn the whole maze a quarter at a time and let gravity roll the ball. Drop it into the glowing hole. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const N = 7, GV = [[0, 1], [1, 0], [0, -1], [-1, 0]];      // gravity in board squares for each quarter turn
  let walls = [], ball = 0, exit = 0, rot = 0, ang = 0, fx = 0, fy = 0, anim = null, queue = 0, level = 0, par = 0, moves = 0, left = 100, over = false, lock = 0, t = 0, start = null, won = 0;
  const X = i => i % N, Y = i => Math.floor(i / N);
  // where the ball ends after gravity pulls it, and whether it meets the hole on the way
  function fall(wl, from, r, hole) { let x = X(from), y = Y(from); const [dx, dy] = GV[((r % 4) + 4) % 4]; for (;;) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N || wl[ny * N + nx]) break; x = nx; y = ny; if (ny * N + nx === hole) return [hole, true]; } return [y * N + x, false]; }
  function solve(wl, b, r, hole) {
    const key = (p, q) => p * 4 + (((q % 4) + 4) % 4), seen = new Map([[key(b, r), 0]]), q = [[b, r]];
    while (q.length) { const [p, rr] = q.shift(), d = seen.get(key(p, rr)); for (const turn of [1, -1]) { const [np, hit] = fall(wl, p, rr + turn, hole); if (hit) return d + 1; const k = key(np, rr + turn); if (!seen.has(k)) { seen.set(k, d + 1); q.push([np, rr + turn]); } } }
    return -1;
  }
  function build() {
    let best = null; const want = Math.min(8, 3 + level);
    for (let tries = 0; tries < 220 || !best; tries++) {
      const wl = Array.from({ length: N * N }, () => Math.random() < .2 + Math.min(.06, level * .01)), free = () => { let p; do { p = Math.floor(Math.random() * N * N); } while (wl[p]); return p; };
      const hole = free(); let b = free(); if (b === hole) continue; const [rest, hit] = fall(wl, b, 0, hole); if (hit || rest === hole) continue; b = rest;
      const d = solve(wl, b, 0, hole); if (d < 2) continue;
      if (!best || Math.abs(d - want) < Math.abs(best.d - want)) best = { wl, b, hole, d }; if (best.d === want) break;
    }
    walls = best.wl; ball = best.b; exit = best.hole; par = best.d; rot = 0; ang = 0; fx = X(ball); fy = Y(ball); anim = null; queue = 0; moves = 0; lock = .4; won = 0; start = ball;
  }
  build();
  function turn(d) { if (over || lock > 0 || won) return; if (anim) { queue = d; return; } anim = { kind: 'spin', from: rot, to: rot + d, k: 0 }; moves++; api.note(d > 0 ? 300 : 260, .08, .04); }
  api.key((k, e) => { if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); turn(-1); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); turn(1); } else if (k === 'r' || k === 'R') restart(); });
  function restart() { if (over || anim || won || lock > 0) return; ball = start; rot = 0; ang = 0; fx = X(ball); fy = Y(ball); moves = 0; api.sfx('tap'); }
  api.tap(x => turn(x < w() / 2 ? -1 : 1));
  api.probe = () => ({ N, walls, ball, exit, rot: ((rot % 4) + 4) % 4, busy: !!anim || lock > 0 || !!won, level, par, moves, left, over });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, top = 40, B = Math.min(W - 16, H - top - 50) * .7, S = B / N, cx = W / 2, cy = top + (H - top - 44) / 2; t += dt;
    if (!over) {
      lock = Math.max(0, lock - dt); if (lock <= 0 && !won) left -= dt;
      if (anim && anim.kind === 'spin') { anim.k = Math.min(1, anim.k + dt / .26); const e = anim.k * anim.k * (3 - 2 * anim.k); ang = (anim.from + (anim.to - anim.from) * e) * Math.PI / 2; if (anim.k >= 1) { rot = anim.to; ang = rot * Math.PI / 2; const [to, hit] = fall(walls, ball, rot, exit); anim = to === ball ? null : { kind: 'fall', to, hit, v: 0 }; if (!anim) api.note(180, .03, .02); } }
      if (anim && anim.kind === 'fall') { anim.v = Math.min(22, anim.v + dt * 70); const txx = X(anim.to), tyy = Y(anim.to), d = Math.abs(txx - fx) + Math.abs(tyy - fy), st = Math.min(d, anim.v * dt); fx += Math.sign(txx - fx) * st; fy += Math.sign(tyy - fy) * st; if (d - st < 1e-6) { ball = anim.to; fx = X(ball); fy = Y(ball); const hit = anim.hit; anim = null; if (hit) { won = 1; level++; const pts = 20 + Math.max(0, 10 - (moves - par) * 2); api.add(pts); api.sfx('win'); api.fx.burst(cx, cy, '#3ddc84', 26, 240); api.fx.text(cx, cy - B * .6, moves <= par ? 'Perfect! +' + pts : '+' + pts, '#ffd23f', 24); left = Math.min(140, left + 25); api.after(900, build); } else { api.note(200, .05, .04); api.fx.shake(3); } } }
      if (!anim && queue && !won) { const q = queue; queue = 0; turn(q); }
      if (left <= 0 && !over) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You solved ${level} maze${level === 1 ? '' : 's'}. Picture where the ball will rest before you turn.`)); }
    }
    api.bg(ctx, W, H);
    // a turntable under the board: a pool of light, a dial plate, and tick marks that turn with the maze
    { const R = B * .71 + 6, sp = ctx.createRadialGradient(cx, cy, B * .2, cx, cy, R * 1.6); sp.addColorStop(0, dark ? `hsla(${hue},80%,60%,.2)` : 'rgba(255,255,255,.75)'); sp.addColorStop(1, dark ? `hsla(${hue},80%,60%,0)` : 'rgba(255,255,255,0)'); ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H);
      const dg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); dg.addColorStop(0, dark ? '#1d2358' : '#e6eafc'); dg.addColorStop(1, dark ? '#0a0d28' : '#c2caee'); ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(160,175,255,.3)' : 'rgba(60,70,150,.28)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = dark ? 'rgba(160,175,255,.1)' : 'rgba(60,70,150,.1)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R - 14, 0, 7); ctx.stroke();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      for (let i = 0; i < 24; i++) { ctx.rotate(Math.PI / 12); const big = i % 6 === 5; ctx.fillStyle = big ? `hsl(${hue},85%,${dark ? 66 : 48}%)` : dark ? 'rgba(160,175,255,.35)' : 'rgba(60,70,150,.35)'; ctx.fillRect(big ? -1.5 : -1, -R + 3, big ? 3 : 2, big ? 9 : 5); }
      ctx.restore(); }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; api.rr(ctx, -B / 2 - 8, -B / 2 - 8, B + 16, B + 16, S * .5); ctx.fill();
    const fr = ctx.createLinearGradient(-B / 2, -B / 2, B / 2, B / 2); fr.addColorStop(0, `hsl(${hue},70%,${dark ? 40 : 62}%)`); fr.addColorStop(1, `hsl(${(hue + 50) % 360},70%,${dark ? 30 : 52}%)`); ctx.fillStyle = fr; api.rr(ctx, -B / 2 - 7, -B / 2 - 7, B + 14, B + 14, S * .45); ctx.fill();
    // a bright bevel on the frame, then the sunken floor with a fine grid and an inner shadow
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; api.rr(ctx, -B / 2 - 5.5, -B / 2 - 5.5, B + 11, B + 11, S * .4); ctx.stroke();
    ctx.fillStyle = dark ? '#0d1130' : '#f1f4ff'; api.rr(ctx, -B / 2, -B / 2, B, B, S * .22); ctx.fill();
    ctx.strokeStyle = dark ? 'rgba(150,165,255,.07)' : 'rgba(40,50,120,.07)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < N; i++) { ctx.moveTo(-B / 2 + i * S, -B / 2 + 3); ctx.lineTo(-B / 2 + i * S, B / 2 - 3); ctx.moveTo(-B / 2 + 3, -B / 2 + i * S); ctx.lineTo(B / 2 - 3, -B / 2 + i * S); } ctx.stroke();
    ctx.strokeStyle = dark ? 'rgba(0,0,0,.55)' : 'rgba(30,40,110,.22)'; ctx.lineWidth = 3; api.rr(ctx, -B / 2 + 1.5, -B / 2 + 1.5, B - 3, B - 3, S * .2); ctx.stroke();
    for (let i = 0; i < N * N; i++) { const x = -B / 2 + X(i) * S, y = -B / 2 + Y(i) * S; if (walls[i]) { ctx.fillStyle = `hsl(${(hue + (X(i) + Y(i)) * 6) % 360},${dark ? 50 : 55}%,${dark ? 36 : 60}%)`; api.rr(ctx, x + 1, y + 1, S - 2, S - 2, S * .2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,30,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      // a raised cap on each block, with a soft shine and a stud in the middle
      ctx.fillStyle = 'rgba(255,255,255,.13)'; api.rr(ctx, x + S * .14, y + S * .14, S * .72, S * .72, S * .14); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.16)'; api.rr(ctx, x + 3, y + 3, S - 6, S * .28, S * .14); ctx.fill(); ctx.fillStyle = 'rgba(0,0,30,.25)'; ctx.beginPath(); ctx.arc(x + S / 2, y + S / 2, S * .09, 0, 7); ctx.fill(); } else { ctx.fillStyle = dark ? 'rgba(255,255,255,.05)' : 'rgba(40,50,120,.08)'; ctx.beginPath(); ctx.arc(x + S / 2, y + S / 2, S * .05, 0, 7); ctx.fill(); } }
    { const x = -B / 2 + (X(exit) + .5) * S, y = -B / 2 + (Y(exit) + .5) * S, g = ctx.createRadialGradient(x, y, 0, x, y, S * .44); g.addColorStop(0, '#031a0d'); g.addColorStop(.6, '#0b5a30'); g.addColorStop(1, '#3ddc84'); ctx.fillStyle = g; ctx.shadowColor = '#3ddc84'; ctx.shadowBlur = 12 + Math.sin(t * 4) * 5; ctx.beginPath(); ctx.arc(x, y, S * .4, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      // a bright rim, a ring that breathes, and two sparks that circle the hole
      ctx.strokeStyle = 'rgba(190,255,215,.8)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.strokeStyle = 'rgba(61,220,132,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, S * (.24 + .06 * Math.sin(t * 3)), 0, 7); ctx.stroke();
      ctx.fillStyle = '#d6ffe6'; for (let k = 0; k < 2; k++) { const a = t * 2.4 + k * Math.PI; ctx.beginPath(); ctx.arc(x + Math.cos(a) * S * .4, y + Math.sin(a) * S * .4, 1.8, 0, 7); ctx.fill(); } }
    ctx.restore();
    // the ball, drawn upright so its shine does not turn with the board
    const lx = -B / 2 + (fx + .5) * S, ly = -B / 2 + (fy + .5) * S, bx = cx + lx * Math.cos(ang) - ly * Math.sin(ang), by = cy + lx * Math.sin(ang) + ly * Math.cos(ang), r = S * .36 * (won ? Math.max(.2, 1 - (t % 1) * 0) : 1);
    if (!won) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(bx, by + r * .75, r * .8, r * .3, 0, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(bx - r * .35, by - r * .4, r * .08, bx, by, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.42, `hsl(${(hue + 180) % 360},95%,68%)`); g.addColorStop(1, `hsl(${(hue + 180) % 360},85%,34%)`); ctx.fillStyle = g; ctx.shadowColor = `hsl(${(hue + 180) % 360},95%,62%)`; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      // glass marble finish: a dark rim, a light bounced from below, and a sharp glint
      ctx.strokeStyle = 'rgba(0,0,40,.35)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = r * .12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(bx, by, r * .72, .5, 1.7); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(bx - r * .38, by - r * .45, r * .2, r * .12, -.6, 0, 7); ctx.fill(); }
    // the two turn buttons and the head-up line
    // round plates behind the two turn arrows
    [.14, .86].forEach(q => { const px = W * q, py = H - 26, pg = ctx.createLinearGradient(0, py - 20, 0, py + 20); pg.addColorStop(0, dark ? 'rgba(150,165,255,.22)' : 'rgba(255,255,255,.95)'); pg.addColorStop(1, dark ? 'rgba(150,165,255,.06)' : 'rgba(190,200,240,.7)'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 20, 0, 7); ctx.fill(); ctx.strokeStyle = dark ? 'rgba(170,185,255,.35)' : 'rgba(60,70,150,.3)'; ctx.lineWidth = 1.5; ctx.stroke(); });
    ctx.font = '700 30px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink2; ctx.fillText('⟲', W * .14, H - 26); ctx.fillText('⟳', W * .86, H - 26);
    ctx.font = '700 15px Rajdhani,sans-serif'; ctx.fillText('gravity ↓', W / 2, H - 26);
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Maze ' + (level + 1), 14, 18);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 18); ctx.textAlign = 'right'; ctx.fillStyle = api.c.ink2; ctx.fillText(`Turns ${moves} · best ${par}`, W - 14, 18);
  });
} });
