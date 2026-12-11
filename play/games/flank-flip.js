/* Flank Flip · ZBZGames™ original. The classic outflanking duel: trap the bot's discs between yours and they turn your colour. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const N = 8, ME = 1, BOT = 2, D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // corners are gold, the squares beside them are traps
  const WT = [120, -20, 20, 5, 5, 20, -20, 120, -20, -40, -5, -5, -5, -5, -40, -20, 20, -5, 15, 3, 3, 15, -5, 20, 5, -5, 3, 3, 3, 3, -5, 5, 5, -5, 3, 3, 3, 3, -5, 5, 20, -5, 15, 3, 3, 15, -5, 20, -20, -40, -5, -5, -5, -5, -40, -20, 120, -20, 20, 5, 5, 20, -20, 120];
  let b = Array(N * N).fill(0), turn = ME, lock = false, over = false, kb = -1, last = -1, t = 0, flips = [], note = '', placed = 0;
  b[27] = b[36] = BOT; b[28] = b[35] = ME;
  function taken(bd, i, who) { if (bd[i]) return []; const out = [], x0 = i % N, y0 = Math.floor(i / N); for (const [dx, dy] of D8) { const run = []; let x = x0 + dx, y = y0 + dy; while (x >= 0 && y >= 0 && x < N && y < N && bd[y * N + x] && bd[y * N + x] !== who) { run.push(y * N + x); x += dx; y += dy; } if (run.length && x >= 0 && y >= 0 && x < N && y < N && bd[y * N + x] === who) out.push(...run); } return out; }
  const movesFor = who => { const out = []; for (let i = 0; i < N * N; i++) if (taken(b, i, who).length) out.push(i); return out; };
  const count = who => b.filter(v => v === who).length;
  function place(i, who) { const got = taken(b, i, who); b[i] = who; got.forEach(k => { b[k] = who; }); last = i; flips = got.map(k => ({ k, a: 1 })); placed++; api.sfx(who === ME ? 'tap' : 'pop'); if (got.length >= 5) api.fx.text(w() / 2, h() * .2, got.length + ' flipped!', who === ME ? '#56e0ff' : '#ff5ea8', 22); }
  function finish() {
    over = true; lock = true; const m = count(ME), o = count(BOT), pts = m > o ? 50 + (m - o) : Math.floor(m / 2);
    api.score(pts); api.sfx(m > o ? 'win' : 'bad'); api.after(1300, () => api.end(m > o ? `You win ${m} to ${o}.` : m === o ? `A draw, ${m} each. The corners can never be flipped back: take them when you can.` : `The bot wins ${o} to ${m}. The corners can never be flipped back: take them when you can.`));
  }
  function next(who) {
    const other = who === ME ? BOT : ME;
    if (movesFor(other).length) { turn = other; note = ''; if (other === BOT) { lock = true; api.after(560, botMove); } else lock = false; }
    else if (movesFor(who).length) { turn = who; note = other === ME ? 'You have no move: the bot plays again' : 'The bot has no move: play again'; if (who === BOT) { lock = true; api.after(900, botMove); } else lock = false; }
    else finish();
  }
  function botMove() {
    if (over) return; let best = -1, top = -1e9; const late = placed > 44;
    for (const i of movesFor(BOT)) { const got = taken(b, i, BOT), v = (late ? 0 : WT[i]) + got.length * (late ? 3 : 1) + Math.random() * 6; if (v > top) { top = v; best = i; } }
    if (best < 0) { next(BOT); return; } place(best, BOT); next(BOT);
  }
  function press(i) { if (lock || over || turn !== ME || i < 0 || !taken(b, i, ME).length) { if (!lock && !over && i >= 0 && !b[i]) api.note(160, .05, .03); return; } place(i, ME); next(ME); }
  const geo = () => { const W = w(), H = h(), top = 50, c = Math.min((W - 20) / N, (H - top - 36) / N); return { c, ox: (W - c * N) / 2, oy: top + (H - top - 30 - c * N) / 2 }; };
  api.tap((x, y) => { kb = -1; const g = geo(), cx = Math.floor((x - g.ox) / g.c), cy = Math.floor((y - g.oy) / g.c); press(cx < 0 || cy < 0 || cx >= N || cy >= N ? -1 : cy * N + cx); });
  api.key((k, e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: N, ArrowUp: -N }[k]; if (d !== undefined) { e.preventDefault(); if (kb < 0) kb = movesFor(ME)[0] !== undefined ? movesFor(ME)[0] : 27; else { const n = kb + d; if (n >= 0 && n < N * N && (Math.abs(d) !== 1 || Math.floor(n / N) === Math.floor(kb / N))) kb = n; } } else if ((k === 'Enter' || k === ' ') && kb >= 0) { e.preventDefault(); press(kb); } });
  api.probe = () => { const g = geo(); return { N, b: b.slice(), turn, lock, over, kb, placed, moves: lock || over || turn !== ME ? [] : movesFor(ME), weights: WT, cells: b.map((_, i) => [g.ox + (i % N + .5) * g.c, g.oy + (Math.floor(i / N) + .5) * g.c]), mine: count(ME), theirs: count(BOT) }; };
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, g = geo(), c = g.c; t += dt;
    api.bg(ctx, W, H);
    // a lamp over the table: a warm pool of light around the board and darker corners
    const bcx = g.ox + c * N / 2, bcy = g.oy + c * N / 2, lamp = ctx.createRadialGradient(bcx, bcy, c * 2, bcx, bcy, Math.max(W, H) * .8); lamp.addColorStop(0, dark ? 'rgba(255,214,150,.16)' : 'rgba(255,255,255,.6)'); lamp.addColorStop(1, dark ? 'rgba(0,0,0,.4)' : 'rgba(60,70,140,.14)'); ctx.fillStyle = lamp; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; api.rr(ctx, g.ox - 13, g.oy, c * N + 26, c * N + 22, c * .34); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.3)'; api.rr(ctx, g.ox - 8, g.oy - 2, c * N + 16, c * N + 16, c * .3); ctx.fill();
    const bd = ctx.createLinearGradient(g.ox, g.oy, g.ox + c * N, g.oy + c * N); bd.addColorStop(0, dark ? `hsl(${(hue + 330) % 360},50%,20%)` : `hsl(${(hue + 330) % 360},45%,62%)`); bd.addColorStop(1, dark ? `hsl(${(hue + 10) % 360},55%,14%)` : `hsl(${(hue + 10) % 360},45%,52%)`); ctx.fillStyle = bd; api.rr(ctx, g.ox - 8, g.oy - 8, c * N + 16, c * N + 16, c * .3); ctx.fill();
    // a polished wooden frame around a felt playing field, with the four classic marker dots
    const wd = ctx.createLinearGradient(g.ox, g.oy - 8, g.ox + c * N, g.oy + c * N + 8); wd.addColorStop(0, dark ? '#7b4a24' : '#c88c50'); wd.addColorStop(.5, dark ? '#55321a' : '#a66a32'); wd.addColorStop(1, dark ? '#38200e' : '#875122'); ctx.fillStyle = wd; api.rr(ctx, g.ox - 8, g.oy - 8, c * N + 16, c * N + 16, c * .3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,175,.4)'; ctx.lineWidth = 1.5; api.rr(ctx, g.ox - 7, g.oy - 7, c * N + 14, c * N + 14, c * .29); ctx.stroke();
    ctx.fillStyle = bd; api.rr(ctx, g.ox - 2, g.oy - 2, c * N + 4, c * N + 4, c * .18); ctx.fill();
    const ft = ctx.createRadialGradient(bcx, bcy - c, c, bcx, bcy, c * N * .75); ft.addColorStop(0, dark ? 'rgba(20,110,70,.55)' : 'rgba(60,170,115,.6)'); ft.addColorStop(1, dark ? 'rgba(4,40,26,.75)' : 'rgba(20,105,70,.7)'); ctx.fillStyle = ft; api.rr(ctx, g.ox - 2, g.oy - 2, c * N + 4, c * N + 4, c * .18); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; api.rr(ctx, g.ox - 2, g.oy - 2, c * N + 4, c * N + 4, c * .18); ctx.stroke();
    const can = !lock && !over && turn === ME ? movesFor(ME) : [];
    for (let i = 0; i < N * N; i++) {
      const x = g.ox + (i % N) * c, y = g.oy + Math.floor(i / N) * c, cx = x + c / 2, cy = y + c / 2;
      ctx.fillStyle = (i % N + Math.floor(i / N)) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.1)'; api.rr(ctx, x + 1.5, y + 1.5, c - 3, c - 3, c * .16); ctx.fill();
      if (i === last) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; api.rr(ctx, x + 2.5, y + 2.5, c - 5, c - 5, c * .16); ctx.stroke(); }
      if (b[i]) {
        const f = flips.find(q => q.k === i), sq = f ? Math.abs(Math.cos(f.a * Math.PI)) : 1, who = f && f.a > .5 ? (b[i] === ME ? BOT : ME) : b[i], r = c * .38, col = who === ME ? '#56e0ff' : '#ff5ea8';
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(cx + 1, cy + 3, r * Math.max(.08, sq), r, 0, 0, 7); ctx.fill();
        // the thick edge of the disc, seen just under its face
        ctx.fillStyle = who === ME ? '#084a62' : '#6b1441'; ctx.beginPath(); ctx.ellipse(cx, cy + r * .1, r * Math.max(.08, sq), r, 0, 0, 7); ctx.fill();
        const gr = ctx.createRadialGradient(cx - r * .3, cy - r * .35, r * .08, cx, cy, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, col); gr.addColorStop(1, who === ME ? '#0b5f7d' : '#8a1d55'); ctx.fillStyle = gr; ctx.shadowColor = col; ctx.shadowBlur = f ? 14 : 5; ctx.beginPath(); ctx.ellipse(cx, cy, r * Math.max(.08, sq), r, 0, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        // a turned groove and a window glint on the face
        if (sq > .35) { ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx, cy, r * .66 * sq, r * .66, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(cx, cy, r * .97 * sq, r * .97, 0, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(cx - r * .3 * sq, cy - r * .45, r * .22 * sq, r * .1, -.5, 0, 7); ctx.fill(); }
      } else if (can.includes(i)) { ctx.fillStyle = `rgba(86,224,255,${.35 + Math.sin(t * 4) * .15})`; ctx.beginPath(); ctx.arc(cx, cy, c * .11, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(86,224,255,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, c * (.2 + Math.sin(t * 4) * .03), 0, 7); ctx.stroke(); }
      if (i === kb) { ctx.strokeStyle = api.c.ink; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); api.rr(ctx, x + 4, y + 4, c - 8, c - 8, c * .16); ctx.stroke(); ctx.setLineDash([]); }
    }
    ctx.fillStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.35)'; [[2, 2], [6, 2], [2, 6], [6, 6]].forEach(q => { ctx.beginPath(); ctx.arc(g.ox + q[0] * c, g.oy + q[1] * c, Math.max(2, c * .05), 0, 7); ctx.fill(); });
    flips.forEach(f => { f.a -= dt * 3; }); flips = flips.filter(f => f.a > 0);
    ctx.font = '700 18px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#56e0ff'; ctx.fillText('You ' + count(ME), 14, 22); ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('Bot ' + count(BOT), W - 14, 22);
    ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink; ctx.fillText(over ? 'Game over' : turn === ME ? 'Your turn' : 'Bot is thinking', W / 2, 22);
    ctx.font = '700 15px Rajdhani,sans-serif'; ctx.fillStyle = api.c.ink2; ctx.fillText(note || 'Trap pink discs between two of yours', W / 2, H - 13);
  });
} });
