/* Hex Bridge · ZBZGames™ original. A connection duel on a board of hexagons: join your two blue sides with an unbroken chain before the bot joins its pink ones. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const N = 7, ME = 1, BOT = 2, NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
  let b = Array(N * N).fill(0), turn = ME, lock = false, over = false, last = -1, kb = -1, stones = 0, winPath = [], t = 0;
  const X = i => i % N, Y = i => Math.floor(i / N), nbrs = i => NB.map(([dx, dy]) => [X(i) + dx, Y(i) + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N).map(([x, y]) => y * N + x);
  // fewest empty hexes a side still needs to finish its chain (you: left to right, bot: top to bottom), and one such chain
  function need(bd, who) {
    const dist = Array(N * N).fill(1e9), prev = Array(N * N).fill(-1), q = [];
    for (let k = 0; k < N; k++) { const i = who === ME ? k * N : k; if (bd[i] && bd[i] !== who) continue; dist[i] = bd[i] === who ? 0 : 1; q.push(i); }
    for (;;) { let u = -1, best = 1e9; for (const i of q) if (dist[i] < best) { best = dist[i]; u = i; } if (u < 0) break; q.splice(q.indexOf(u), 1);
      for (const v of nbrs(u)) { if (bd[v] && bd[v] !== who) continue; const nd = dist[u] + (bd[v] === who ? 0 : 1); if (nd < dist[v]) { dist[v] = nd; prev[v] = u; if (!q.includes(v)) q.push(v); } } }
    let end = -1, d = 1e9; for (let k = 0; k < N; k++) { const i = who === ME ? k * N + N - 1 : (N - 1) * N + k; if (dist[i] < d) { d = dist[i]; end = i; } }
    const path = []; for (let i = end; i >= 0 && d < 1e9; i = prev[i]) path.push(i);
    return { d, path };
  }
  const geo = () => { const W = w(), H = h(), top = 44, dx = Math.min((W - 24) / (N + (N - 1) * .5 + 1.2), (H - top - 30) / ((N - 1) * .866 + 1.3) / 1.155), R = dx / 1.732, bw = dx * (N - 1) * 1.5, bh = dx * .866 * (N - 1); return { dx, R, ox: (W - bw) / 2, oy: top + (H - top - 20 - bh) / 2 }; };
  const centre = i => { const g = geo(); return [g.ox + (X(i) + Y(i) * .5) * g.dx, g.oy + Y(i) * g.dx * .866]; };
  function finish(who) {
    over = true; lock = true; winPath = need(b, who).path; const mine = Math.ceil(stones / 2), pts = who === ME ? 60 + Math.max(0, 30 - mine) : Math.max(5, 30 - need(b, ME).d * 5);
    api.score(pts); api.sfx(who === ME ? 'win' : 'bad'); api.after(1200, () => api.end(who === ME ? `Bridge complete in ${mine} stones.` : 'The bot joined its sides first. A stone that blocks its shortest way usually helps your own.'));
  }
  function place(i, who) {
    b[i] = who; stones++; last = i; api.sfx(who === ME ? 'tap' : 'pop'); const [x, y] = centre(i); api.fx.burst(x, y, who === ME ? '#56e0ff' : '#ff5ea8', 8, 120);
    if (need(b, who).d === 0) { finish(who); return true; } return false;
  }
  function botMove() {
    let best = [], top = -1e9;
    for (let i = 0; i < N * N; i++) if (!b[i]) { b[i] = BOT; const v = need(b, ME).d - need(b, BOT).d * 1.05 + Math.random() * .3; b[i] = 0; if (v > top) { top = v; best = [i]; } }
    if (!place(best[0], BOT)) { turn = ME; lock = false; }
  }
  function press(i) { if (lock || over || turn !== ME || i < 0 || b[i]) return; if (place(i, ME)) return; turn = BOT; lock = true; api.after(520, botMove); }
  api.tap((x, y) => { kb = -1; const g = geo(); let best = -1, bd = g.R * 1.05; for (let i = 0; i < N * N; i++) { const [cx, cy] = centre(i), d = Math.hypot(cx - x, cy - y); if (d < bd) { bd = d; best = i; } } press(best); });
  api.key((k, e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: N, ArrowUp: -N }[k]; if (d !== undefined) { e.preventDefault(); if (kb < 0) kb = Math.floor(N * N / 2); else { const n = kb + d; if (n >= 0 && n < N * N && (Math.abs(d) !== 1 || Y(n) === Y(kb))) kb = n; } } else if ((k === 'Enter' || k === ' ') && kb >= 0) { e.preventDefault(); press(kb); } });
  api.probe = () => ({ N, b: b.slice(), turn, lock, over, stones, cells: b.map((_, i) => centre(i)), mine: need(b, ME), theirs: need(b, BOT).d });
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, g = geo(); t += dt; api.bg(ctx, W, H);
    const hex = (cx, cy, r) => { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); };
    // the four coloured sides
    const c0 = centre(0), c1 = centre(N - 1), c2 = centre(N * N - N), c3 = centre(N * N - 1), pad = g.R * 1.5;
    // a river under the board: each side's colour glows from its two banks, and slow ripples cross the water
    const mxb = (c0[0] + c3[0]) / 2, myb = (c0[1] + c3[1]) / 2, span = Math.max(W, H) * .6;
    [[0, myb, '86,224,255'], [W, myb, '86,224,255'], [mxb, 0, '255,94,168'], [mxb, H, '255,94,168']].forEach(q => { const gl = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], span); gl.addColorStop(0, `rgba(${q[2]},${dark ? .2 : .26})`); gl.addColorStop(1, `rgba(${q[2]},0)`); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H); });
    ctx.strokeStyle = dark ? 'rgba(170,200,255,.1)' : 'rgba(60,90,190,.13)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const rx = ((i * 137.5 + t * (6 + i % 4 * 3)) % (W + 80)) - 40, ry = 36 + (i * 71.3) % Math.max(1, H - 60), rl = 14 + (i * 13) % 22; ctx.moveTo(rx - rl, ry); ctx.quadraticCurveTo(rx, ry - 4, rx + rl, ry); } ctx.stroke();
    // the slab the hexes are set in, with a shadow under it and a lit upper edge
    const slab = oy2 => { ctx.beginPath(); ctx.moveTo(c0[0], c0[1] + oy2); ctx.lineTo(c1[0], c1[1] + oy2); ctx.lineTo(c3[0], c3[1] + oy2); ctx.lineTo(c2[0], c2[1] + oy2); ctx.closePath(); };
    ctx.lineJoin = 'round'; ctx.lineWidth = g.R * 4.3; ctx.strokeStyle = ctx.fillStyle = 'rgba(0,0,0,.28)'; slab(g.R * .35); ctx.stroke(); ctx.fill();
    const sl = ctx.createLinearGradient(0, c0[1] - pad, 0, c3[1] + pad); sl.addColorStop(0, dark ? '#232a66' : '#dfe4fb'); sl.addColorStop(1, dark ? '#0e1236' : '#b4bfec');
    ctx.strokeStyle = ctx.fillStyle = sl; slab(0); ctx.stroke(); ctx.fill();
    ctx.lineWidth = g.R * 4.3 - 3; ctx.strokeStyle = dark ? 'rgba(160,175,255,.16)' : 'rgba(255,255,255,.7)'; slab(-1.5); ctx.stroke(); ctx.lineWidth = g.R * 4.3 - 6; ctx.strokeStyle = sl; slab(0); ctx.stroke(); ctx.lineJoin = 'miter';
    ctx.lineWidth = g.R * .5; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,94,168,.75)'; ctx.beginPath(); ctx.moveTo(c0[0], c0[1] - pad); ctx.lineTo(c1[0], c1[1] - pad); ctx.moveTo(c2[0], c2[1] + pad); ctx.lineTo(c3[0], c3[1] + pad); ctx.stroke();
    ctx.strokeStyle = 'rgba(86,224,255,.8)'; ctx.beginPath(); ctx.moveTo(c0[0] - pad, c0[1]); ctx.lineTo(c2[0] - pad, c2[1]); ctx.moveTo(c1[0] + pad, c1[1]); ctx.lineTo(c3[0] + pad, c3[1]); ctx.stroke();
    // a bright core along each rail so they read as lit tubes
    ctx.lineWidth = g.R * .14; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(c0[0], c0[1] - pad); ctx.lineTo(c1[0], c1[1] - pad); ctx.moveTo(c2[0], c2[1] + pad); ctx.lineTo(c3[0], c3[1] + pad); ctx.moveTo(c0[0] - pad, c0[1]); ctx.lineTo(c2[0] - pad, c2[1]); ctx.moveTo(c1[0] + pad, c1[1]); ctx.lineTo(c3[0] + pad, c3[1]); ctx.stroke(); ctx.lineCap = 'butt';
    const edge = (cx, cy, r, k0) => { ctx.beginPath(); for (let k = k0; k <= k0 + 2; k++) { const a = Math.PI / 6 + k * Math.PI / 3; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.stroke(); };
    for (let i = 0; i < N * N; i++) {
      const [cx, cy] = centre(i), v = b[i], on = winPath.includes(i);
      ctx.fillStyle = dark ? '#1a2050' : '#eef1ff'; hex(cx, cy, g.R * .96); ctx.fill(); ctx.strokeStyle = dark ? 'rgba(140,155,255,.35)' : 'rgba(60,80,170,.3)'; ctx.lineWidth = 1.5; ctx.stroke();
      // each cell is a pressed tile: lit along the top, shaded along the bottom, with a socket for a stone
      ctx.lineWidth = 1.5; ctx.strokeStyle = dark ? 'rgba(190,200,255,.3)' : 'rgba(255,255,255,.95)'; edge(cx, cy, g.R * .84, 3); ctx.strokeStyle = dark ? 'rgba(0,0,0,.45)' : 'rgba(60,80,170,.25)'; edge(cx, cy, g.R * .84, 0);
      if (!v) { ctx.fillStyle = dark ? 'rgba(0,0,0,.28)' : 'rgba(60,80,170,.1)'; ctx.beginPath(); ctx.arc(cx, cy + 1, g.R * .3, 0, 7); ctx.fill(); ctx.strokeStyle = dark ? 'rgba(160,175,255,.18)' : 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy + 1, g.R * .3, .3, 2.8); ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(0,0,0,.35)'; hex(cx + 1, cy + g.R * .12, g.R * .7); ctx.fill(); }
      if (v) { const c = v === ME ? ['#ffffff', '#56e0ff', '#0b7ea3'] : ['#ffffff', '#ff7db8', '#b3246a'], r = g.R * .7, gr = ctx.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r); gr.addColorStop(0, c[0]); gr.addColorStop(.4, c[1]); gr.addColorStop(1, c[2]); ctx.fillStyle = gr; ctx.shadowColor = c[1]; ctx.shadowBlur = on ? 22 : 8; hex(cx, cy, r); ctx.fill(); ctx.shadowBlur = 0; if (on) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke(); } else if (i === last) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.stroke(); } }
      // a cut facet and a glint on every stone
      if (v) { const r = g.R * .7; ctx.fillStyle = 'rgba(255,255,255,.2)'; hex(cx - r * .1, cy - r * .12, r * .58); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1; hex(cx, cy, r * .98); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(cx - r * .3, cy - r * .42, r * .2, r * .08, -.5, 0, 7); ctx.fill(); }
      if (i === kb) { ctx.strokeStyle = '#56e0ff'; ctx.lineWidth = 3; hex(cx, cy, g.R * .96); ctx.stroke(); }
    }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#56e0ff'; ctx.fillText('You: left ↔ right', 14, 20); ctx.textAlign = 'right'; ctx.fillStyle = '#ff5ea8'; ctx.fillText('Bot: top ↕ bottom', W - 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink2; ctx.font = '700 16px Rajdhani,sans-serif'; ctx.fillText(over ? '' : turn === ME ? 'Your turn' : 'The bot is thinking', W / 2, H - 14);
  });
} });
