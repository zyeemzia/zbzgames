/* Crown Garden · ZBZGames™ original. One crown in every row, every column and every coloured bed, and no two crowns touching. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let N = 5, bed = [], sol = [], crown = [], level = 0, left = 150, over = false, lock = 0, kb = -1, t = 0, solvedAt = 0, bad = new Set(), taps = 0;
  function build() {
    N = Math.min(8, 5 + Math.floor(level / 2));
    for (let round = 0; ; round++) {
      // an answer first: one square per row, no two in a column or touching at a corner
      const cols = [...Array(N).keys()].sort(() => Math.random() - .5); if (cols.some((c, i) => i && Math.abs(c - cols[i - 1]) < 2)) continue;
      sol = cols.map((c, r) => r * N + c); bed = Array(N * N).fill(-1); sol.forEach((c, k) => { bed[c] = k; });
      // then grow a bed round each answer square until the garden is full
      const size = Array(N).fill(1); for (let free = N * N - N, guard = 0; free > 0 && guard < 5000; guard++) { const c = Math.floor(Math.random() * N * N); if (bed[c] >= 0) continue; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => { const x = c % N + dx, y = Math.floor(c / N) + dy; return x < 0 || y < 0 || x >= N || y >= N ? -1 : bed[y * N + x]; }).filter(v => v >= 0); if (!nb.length) continue; const k = nb.sort((a, b) => size[a] - size[b] + Math.random() - .5)[0]; bed[c] = k; size[k]++; free--; }
      if (bed.every(v => v >= 0)) break;
    }
    crown = Array(N * N).fill(false); bad = new Set(); lock = .4; kb = -1; solvedAt = 0;
  }
  build();
  const touch = (a, b) => Math.abs(a % N - b % N) <= 1 && Math.abs(Math.floor(a / N) - Math.floor(b / N)) <= 1;
  function clashes() { const out = new Set(), on = []; crown.forEach((v, i) => { if (v) on.push(i); }); for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const a = on[i], b = on[j]; if (a % N === b % N || Math.floor(a / N) === Math.floor(b / N) || bed[a] === bed[b] || touch(a, b)) { out.add(a); out.add(b); } } return out; }
  // squares that a crown already on the board rules out
  const shut = i => !crown[i] && crown.some((v, j) => v && (j % N === i % N || Math.floor(j / N) === Math.floor(i / N) || bed[j] === bed[i] || touch(i, j)));
  function press(i) {
    if (over || lock > 0 || i < 0) return; crown[i] = !crown[i]; taps++; bad = clashes(); api.note(crown[i] ? (bad.has(i) ? 220 : 560) : 330, .05, .03);
    if (!bad.size && crown.filter(Boolean).length === N) { level++; const pts = 20 + N * 2 + Math.min(10, Math.floor(left / 15)); api.add(pts); api.sfx('win'); api.fx.text(w() / 2, h() / 2, 'In full bloom! +' + pts, '#ffd23f', 24); left = Math.min(240, left + 45); lock = 1.3; solvedAt = t; api.after(1200, build); }
  }
  const geo = () => { const W = w(), H = h(), top = 46, c = Math.min((W - 20) / N, (H - top - 40) / N, 86); return { c, ox: (W - c * N) / 2, oy: top + (H - top - 30 - c * N) / 2 }; };
  api.tap((x, y) => { kb = -1; const g = geo(), cx = Math.floor((x - g.ox) / g.c), cy = Math.floor((y - g.oy) / g.c); press(cx < 0 || cy < 0 || cx >= N || cy >= N ? -1 : cy * N + cx); });
  api.key((k, e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: N, ArrowUp: -N }[k]; if (d !== undefined) { e.preventDefault(); if (kb < 0) kb = 0; else { const n = kb + d; if (n >= 0 && n < N * N && (Math.abs(d) !== 1 || Math.floor(n / N) === Math.floor(kb / N))) kb = n; } } else if ((k === 'Enter' || k === ' ') && kb >= 0) { e.preventDefault(); press(kb); } });
  api.probe = () => { const g = geo(); return { N, crown: crown.slice(), sol: sol.slice(), bed: bed.slice(), level, kb, clashes: bad.size, busy: lock > 0, over, left, cells: crown.map((_, i) => [g.ox + (i % N + .5) * g.c, g.oy + (Math.floor(i / N) + .5) * g.c]) }; };
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, g = geo(), c = g.c; t += dt;
    if (!over) { lock = Math.max(0, lock - dt); if (lock <= 0) left -= dt; if (left <= 0) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You filled ${level} garden${level === 1 ? '' : 's'}. Start with the smallest bed: it has the fewest places for its crown.`)); } }
    api.bg(ctx, W, H); const done = solvedAt && t - solvedAt < 1.3;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; api.rr(ctx, g.ox - 7, g.oy - 1, c * N + 14, c * N + 14, c * .22); ctx.fill(); ctx.fillStyle = dark ? '#0b0e26' : '#ffffff'; api.rr(ctx, g.ox - 7, g.oy - 7, c * N + 14, c * N + 14, c * .22); ctx.fill();
    for (let i = 0; i < N * N; i++) {
      const x = g.ox + (i % N) * c, y = g.oy + Math.floor(i / N) * c, th = (hue + bed[i] * (360 / N)) % 360, off = shut(i);
      ctx.fillStyle = `hsl(${th},${dark ? 55 : 75}%,${dark ? (off ? 22 : 34) : (off ? 74 : 84)}%)`; ctx.fillRect(x, y, c + .5, c + .5);
      if (off) { ctx.fillStyle = dark ? 'rgba(255,255,255,.2)' : 'rgba(20,30,90,.25)'; ctx.beginPath(); ctx.arc(x + c / 2, y + c / 2, c * .05, 0, 7); ctx.fill(); }
      if (crown[i]) {
        const cx = x + c / 2, cy = y + c / 2, r = c * .3, col = bad.has(i) ? '#ff5470' : '#ffd23f', pulse = done ? 1 + Math.sin(t * 12 + i) * .08 : 1;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(pulse, pulse); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, r * .95, r * .9, r * .22, 0, 0, 7); ctx.fill();
        const gr = ctx.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, bad.has(i) ? '#ffc0cb' : '#fff6c4'); gr.addColorStop(1, col); ctx.fillStyle = gr; ctx.shadowColor = col; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(-r, r * .7); ctx.lineTo(-r, -r * .5); ctx.lineTo(-r * .5, r * .05); ctx.lineTo(0, -r * .85); ctx.lineTo(r * .5, r * .05); ctx.lineTo(r, -r * .5); ctx.lineTo(r, r * .7); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff'; for (const [px, py] of [[-r, -r * .5], [0, -r * .85], [r, -r * .5]]) { ctx.beginPath(); ctx.arc(px, py, r * .13, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(120,70,0,.35)'; ctx.fillRect(-r, r * .42, r * 2, r * .14); ctx.restore();
      }
    }
    // bed borders: thick where the colour changes
    ctx.lineCap = 'round';
    for (let i = 0; i < N * N; i++) { const x = g.ox + (i % N) * c, y = g.oy + Math.floor(i / N) * c; for (const [ok, nb, x0, y0, x1, y1] of [[i % N < N - 1, i + 1, x + c, y, x + c, y + c], [i < N * N - N, i + N, x, y + c, x + c, y + c]]) { if (!ok) continue; const edge = bed[nb] !== bed[i]; ctx.strokeStyle = edge ? (dark ? '#05060f' : '#1b2050') : (dark ? 'rgba(0,0,0,.25)' : 'rgba(20,30,90,.14)'); ctx.lineWidth = edge ? Math.max(3, c * .07) : 1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } }
    ctx.strokeStyle = dark ? '#05060f' : '#1b2050'; ctx.lineWidth = Math.max(3, c * .07); ctx.strokeRect(g.ox, g.oy, c * N, c * N);
    if (kb >= 0) { ctx.strokeStyle = api.c.ink; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.strokeRect(g.ox + (kb % N) * c + 4, g.oy + Math.floor(kb / N) * c + 4, c - 8, c - 8); ctx.setLineDash([]); }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Garden ' + (level + 1), 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 20); ctx.textAlign = 'right'; ctx.fillStyle = bad.size ? '#ff5470' : '#ffd23f'; ctx.fillText('♛ ' + crown.filter(Boolean).length + ' / ' + N, W - 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = bad.size ? '#ff5470' : api.c.ink2; ctx.font = '700 15px Rajdhani,sans-serif'; ctx.fillText(bad.size ? 'Red crowns share a row, column or bed, or touch' : 'Tap a square for a crown. Dots are ruled out', W / 2, H - 13);
  });
} });
