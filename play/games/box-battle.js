/* Box Battle · ZBZGames™ original. Take turns joining two dots. Close the fourth side of a box and it is yours, and you go again. Most boxes wins. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const N = 4, hE = Array(N * (N + 1)).fill(0), vE = Array(N * (N + 1)).fill(0), owner = Array(N * N).fill(0);
  let turn = 1, busy = false, done = false, last = null, kb = false, cx = 1, cy = 0, t = 0, glow = [];
  const geo = () => { const W = w(), H = h(), s = Math.min(W * .84, (H - 110) * .92) / N; return { s, ox: (W - s * N) / 2, oy: (H - s * N) / 2 + 18 }; };
  const sides = (r, c) => hE[r * N + c] + hE[(r + 1) * N + c] + vE[r * (N + 1) + c] + vE[r * (N + 1) + c + 1] > 0 ? [hE[r * N + c], hE[(r + 1) * N + c], vE[r * (N + 1) + c], vE[r * (N + 1) + c + 1]].filter(Boolean).length : 0;
  const boxesOf = (kind, i) => {       // the one or two boxes an edge belongs to
    const out = [];
    if (kind === 'h') { const r = Math.floor(i / N), c = i % N; if (r > 0) out.push([r - 1, c]); if (r < N) out.push([r, c]); }
    else { const r = Math.floor(i / (N + 1)), c = i % (N + 1); if (c > 0) out.push([r, c - 1]); if (c < N) out.push([r, c]); }
    return out;
  };
  const count = who => owner.filter(o => o === who).length;
  function draw(kind, i, who) {
    const E = kind === 'h' ? hE : vE;
    if (E[i]) return -1;
    E[i] = who; last = [kind, i];
    let made = 0;
    for (const [r, c] of boxesOf(kind, i)) if (!owner[r * N + c] && sides(r, c) === 4) { owner[r * N + c] = who; made++; glow.push({ r, c, life: 1 }); }
    return made;
  }
  function finish() {
    done = true; busy = true;
    const me = count(1), bot = count(2);
    api.score(me * 5 + (me > bot ? 30 : 0));
    if (me > bot) { api.sfx('win'); api.fx.confetti(); }
    api.after(1000, () => api.end(me > bot ? `You win ${me} boxes to ${bot}. That is a bonus of 30.` : me === bot ? `A draw, ${me} boxes each.` : `The bot wins ${bot} boxes to ${me}. Try not to draw the third side of a box.`));
  }
  function mine(kind, i) {
    if (busy || done || turn !== 1) return;
    const made = draw(kind, i, 1);
    if (made < 0) { api.note(180, .06, .04); return; }
    api.sfx(made ? 'point' : 'tap');
    if (made) { api.score(count(1) * 5); const g = geo(), [r, c] = boxesOf(kind, i).find(([br, bc]) => owner[br * N + bc] === 1 && sides(br, bc) === 4) || [0, 0]; api.fx.burst(g.ox + (c + .5) * g.s, g.oy + (r + .5) * g.s, `hsl(${api.hue},95%,68%)`, 12); }
    if (owner.every(Boolean)) return finish();
    if (!made) { turn = 2; busy = true; api.after(650, bot); }
  }
  function bot() {
    if (done) return;
    const free = [];
    hE.forEach((v, i) => { if (!v) free.push(['h', i]); }); vE.forEach((v, i) => { if (!v) free.push(['v', i]); });
    const closes = free.filter(([k, i]) => boxesOf(k, i).some(([r, c]) => sides(r, c) === 3));
    const calm = free.filter(([k, i]) => boxesOf(k, i).every(([r, c]) => sides(r, c) < 2));
    const [k, i] = api.pick(closes.length ? closes : calm.length ? calm : free);
    const made = draw(k, i, 2);
    api.note(made ? 300 : 240, .1, .06);
    if (owner.every(Boolean)) return finish();
    if (made) api.after(480, bot); else { turn = 1; busy = false; }
  }
  api.tap((x, y) => {
    kb = false;
    const g = geo(), gx = (x - g.ox) / g.s, gy = (y - g.oy) / g.s;
    if (gx < -.4 || gy < -.4 || gx > N + .4 || gy > N + .4) return;
    const hr = Math.max(0, Math.min(N, Math.round(gy))), hc = Math.max(0, Math.min(N - 1, Math.floor(gx))), hd = Math.abs(gy - hr);
    const vc = Math.max(0, Math.min(N, Math.round(gx))), vr = Math.max(0, Math.min(N - 1, Math.floor(gy))), vd = Math.abs(gx - vc);
    if (Math.min(hd, vd) > .42) return;
    if (hd <= vd) mine('h', hr * N + hc); else mine('v', vr * (N + 1) + vc);
  });
  api.key((k, e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (d) { kb = true; cx = Math.max(0, Math.min(2 * N, cx + d[0])); cy = Math.max(0, Math.min(2 * N, cy + d[1])); }
    else if ((k === 'Enter' || k === ' ') && kb && !e.repeat) {
      if (cx % 2 === 1 && cy % 2 === 0) mine('h', cy / 2 * N + (cx - 1) / 2); else if (cx % 2 === 0 && cy % 2 === 1) mine('v', (cy - 1) / 2 * (N + 1) + cx / 2); else api.note(180, .06, .04);
    }
  });
  api.probe = () => ({ N, h: hE.slice(), v: vE.slice(), owner: owner.slice(), turn, busy, done, geo: geo() });
  api.loop(dt => {
    const W = w(), H = h(), { s, ox, oy } = geo(), colMe = `hsl(${api.hue},90%,60%)`, colBot = `hsl(${(api.hue + 150) % 360},90%,62%)`;
    t += dt;
    api.bg(ctx, W, H);
    // the playing sheet: squared paper by day, a framed slate by night, with a shadow under it
    const dk = api.c.dark, pad = Math.min(ox - 4, s * .42), px0 = ox - pad, py0 = Math.max(3, oy - 76), pw = s * N + pad * 2, ph = oy + s * N + Math.min(pad, H - oy - s * N - 4) - py0, q = s / 2;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; api.rr(ctx, px0 + 3, py0 + 6, pw, ph, 12); ctx.fill();
    const pg = ctx.createLinearGradient(px0, py0, px0 + pw, py0 + ph); pg.addColorStop(0, dk ? '#21403a' : '#fffdf3'); pg.addColorStop(1, dk ? '#122622' : '#f0e8cf');
    ctx.fillStyle = pg; api.rr(ctx, px0, py0, pw, ph, 12); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = dk ? 'rgba(210,240,230,.07)' : 'rgba(70,120,200,.17)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = ox - Math.ceil(pad / q) * q; x < px0 + pw; x += q) { ctx.moveTo(x, py0); ctx.lineTo(x, py0 + ph); }
    for (let y = oy - Math.ceil((oy - py0) / q) * q; y < py0 + ph; y += q) { ctx.moveTo(px0, y); ctx.lineTo(px0 + pw, y); }
    ctx.stroke(); ctx.restore();
    ctx.strokeStyle = dk ? '#8a5c34' : 'rgba(120,100,60,.4)'; ctx.lineWidth = dk ? 5 : 1.5; api.rr(ctx, px0, py0, pw, ph, 12); ctx.stroke();
    if (dk) { ctx.strokeStyle = 'rgba(255,220,170,.3)'; ctx.lineWidth = 1; api.rr(ctx, px0 - 2, py0 - 2, pw + 4, ph + 4, 14); ctx.stroke(); }
    // a pencil (or a stick of chalk) resting under the grid
    const pl = Math.min(s * 1.3, pw * .4), pyy = oy + s * N + (py0 + ph - oy - s * N) * .55, pxx = px0 + pw - pl - 12;
    if (py0 + ph - oy - s * N > 16) {
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(pxx + 2, pyy + 1, pl, 6);
      if (dk) { ctx.fillStyle = '#f3f4f8'; api.rr(ctx, pxx + pl * .45, pyy - 3, pl * .55, 6, 2.5); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(pxx + pl * .45, pyy + 1, pl * .55, 2); }
      else { ctx.fillStyle = '#ffcc33'; ctx.fillRect(pxx + pl * .12, pyy - 3, pl * .76, 6); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(pxx + pl * .12, pyy - 2, pl * .76, 1.5); ctx.fillStyle = '#b9bdc9'; ctx.fillRect(pxx + pl * .86, pyy - 3, pl * .05, 6); ctx.fillStyle = '#ff8fab'; api.rr(ctx, pxx + pl * .91, pyy - 3, pl * .09, 6, 2); ctx.fill(); ctx.fillStyle = '#e8c9a0'; ctx.beginPath(); ctx.moveTo(pxx + pl * .12, pyy - 3); ctx.lineTo(pxx, pyy); ctx.lineTo(pxx + pl * .12, pyy + 3); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#333a55'; ctx.beginPath(); ctx.moveTo(pxx + pl * .04, pyy - 1); ctx.lineTo(pxx, pyy); ctx.lineTo(pxx + pl * .04, pyy + 1); ctx.closePath(); ctx.fill(); }
    }
    // boxes that are won: coloured in with slanting strokes, like crayon
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const o = owner[r * N + c]; if (!o) continue;
      ctx.globalAlpha = .26; ctx.fillStyle = o === 1 ? colMe : colBot; api.rr(ctx, ox + c * s + 5, oy + r * s + 5, s - 10, s - 10, 10); ctx.fill(); ctx.globalAlpha = 1;
      ctx.save(); ctx.clip(); ctx.globalAlpha = .3; ctx.strokeStyle = o === 1 ? colMe : colBot; ctx.lineWidth = 2; ctx.beginPath(); for (let k = -7; k < 7; k++) { ctx.moveTo(ox + c * s + k * s / 7, oy + (r + 1) * s); ctx.lineTo(ox + c * s + k * s / 7 + s, oy + r * s); } ctx.stroke(); ctx.restore();
      ctx.fillStyle = o === 1 ? colMe : colBot; ctx.font = `700 ${Math.round(s * .36)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o === 1 ? 'You' : 'Bot', ox + (c + .5) * s, oy + (r + .5) * s + 1);
    }
    glow = glow.filter(g => (g.life -= dt * 2) > 0);
    for (const g of glow) { ctx.globalAlpha = g.life * .5; ctx.fillStyle = '#fff'; api.rr(ctx, ox + g.c * s + 5, oy + g.r * s + 5, s - 10, s - 10, 10); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.lineCap = 'round';
    // open sides are faint dotted guides; drawn sides are thick strokes with a shadow and a light edge
    const line = (x1, y1, x2, y2, who, isLast) => {
      if (!who) { ctx.strokeStyle = dk ? 'rgba(220,240,235,.26)' : 'rgba(60,70,120,.3)'; ctx.lineWidth = 2; ctx.setLineDash([2, 7]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); return; }
      const hx = y1 === y2 ? 0 : -1.5, hy = y1 === y2 ? -1.5 : 0;
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x1 + 1, y1 + 2.5); ctx.lineTo(x2 + 1, y2 + 2.5); ctx.stroke();
      ctx.strokeStyle = who === 1 ? colMe : colBot; ctx.lineWidth = 6;
      if (isLast) { ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 14; }
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1 + hx, y1 + hy); ctx.lineTo(x2 + hx, y2 + hy); ctx.stroke();
    };
    hE.forEach((v, i) => { const r = Math.floor(i / N), c = i % N; line(ox + c * s, oy + r * s, ox + (c + 1) * s, oy + r * s, v, last && last[0] === 'h' && last[1] === i); });
    vE.forEach((v, i) => { const r = Math.floor(i / (N + 1)), c = i % (N + 1); line(ox + c * s, oy + r * s, ox + c * s, oy + (r + 1) * s, v, last && last[0] === 'v' && last[1] === i); });
    ctx.lineCap = 'butt';
    // the dots are round pins with a shadow and a glint
    for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) { const dx = ox + c * s, dy = oy + r * s, e = dk ? 1.7 : -1.8; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(dx + 1.5, dy + 2.5, 6.5, 0, 7); ctx.fill(); ctx.fillStyle = api.c.ink; ctx.beginPath(); ctx.arc(dx, dy, 6, 0, 7); ctx.fill(); ctx.fillStyle = dk ? 'rgba(20,30,70,.3)' : 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(dx + e, dy + e, 2, 0, 7); ctx.fill(); }
    if (kb) { ctx.strokeStyle = '#56e0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox + cx * s / 2, oy + cy * s / 2, 13 + Math.sin(t * 6) * 1.5, 0, 7); ctx.stroke(); }
    ctx.font = '700 18px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.fillStyle = api.c.ink; ctx.fillText(done ? 'All boxes taken' : turn === 1 ? 'Your turn: join two dots' : 'The bot is thinking…', W / 2, Math.max(20, oy - 52));
    ctx.font = '700 16px Rajdhani,sans-serif';
    ctx.fillStyle = colMe; ctx.textAlign = 'right'; ctx.fillText('You ' + count(1), W / 2 - 12, Math.max(42, oy - 28));
    ctx.fillStyle = colBot; ctx.textAlign = 'left'; ctx.fillText('Bot ' + count(2), W / 2 + 12, Math.max(42, oy - 28));
  });
} });
