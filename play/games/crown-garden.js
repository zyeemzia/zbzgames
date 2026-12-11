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
    // the planter: a wooden frame with a shadow, a light edge and a bolt in each corner
    const fx0 = g.ox - 8, fy0 = g.oy - 8, fs = c * N + 16;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; api.rr(ctx, fx0 + 2, fy0 + 7, fs, fs, c * .2); ctx.fill();
    const wood = ctx.createLinearGradient(fx0, fy0, fx0 + fs * .3, fy0 + fs); wood.addColorStop(0, dark ? '#7a5230' : '#d3a56c'); wood.addColorStop(.5, dark ? '#5a3a1e' : '#b07c45'); wood.addColorStop(1, dark ? '#3a2311' : '#8a5c2e');
    ctx.fillStyle = wood; api.rr(ctx, fx0, fy0, fs, fs, c * .2); ctx.fill();
    ctx.strokeStyle = dark ? 'rgba(255,220,170,.28)' : 'rgba(255,244,215,.75)'; ctx.lineWidth = 1.5; api.rr(ctx, fx0 + 1, fy0 + 1, fs - 2, fs - 2, c * .19); ctx.stroke();
    ctx.fillStyle = dark ? '#e0c092' : '#5c3b18'; for (const [qx, qy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { ctx.beginPath(); ctx.arc(fx0 + 5 + qx * (fs - 10), fy0 + 5 + qy * (fs - 10), 1.7, 0, 7); ctx.fill(); }
    for (let i = 0; i < N * N; i++) {
      const x = g.ox + (i % N) * c, y = g.oy + Math.floor(i / N) * c, th = (hue + bed[i] * (360 / N)) % 360, off = shut(i);
      ctx.fillStyle = `hsl(${th},${dark ? 55 : 75}%,${dark ? (off ? 22 : 34) : (off ? 74 : 84)}%)`; ctx.fillRect(x, y, c + .5, c + .5);
      // little tufts that sway, so each bed looks planted, and a small flower in some corners
      ctx.strokeStyle = `hsl(${th},${dark ? 55 : 60}%,${dark ? (off ? 30 : 46) : (off ? 64 : 70)}%)`; ctx.lineWidth = Math.max(1, c * .025); ctx.beginPath();
      for (let k = 0; k < 3; k++) { const ux = x + c * (.2 + ((i * 7 + k * 5) % 7) * .1), uy = y + c * (.3 + ((i * 3 + k * 4) % 6) * .11), sw = Math.sin(t * 1.6 + i + k) * c * .015; ctx.moveTo(ux - c * .045 + sw, uy - c * .07); ctx.lineTo(ux, uy); ctx.lineTo(ux + c * .045 + sw, uy - c * .07); }
      ctx.stroke();
      if ((i * 5 + bed[i]) % 4 === 0) { const px = x + c * .85, py = y + c * .15, pr = c * .032; ctx.fillStyle = dark ? 'rgba(255,255,255,.55)' : '#ffffff'; ctx.beginPath(); for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(px + ax * pr * 1.2 + pr, py + ay * pr * 1.2); ctx.arc(px + ax * pr * 1.2, py + ay * pr * 1.2, pr, 0, 7); } ctx.fill(); ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(px, py, pr * .8, 0, 7); ctx.fill(); }
      if (off) { ctx.fillStyle = dark ? 'rgba(255,255,255,.2)' : 'rgba(20,30,90,.25)'; ctx.beginPath(); ctx.arc(x + c / 2, y + c / 2, c * .05, 0, 7); ctx.fill(); }
      if (crown[i]) {
        const cx = x + c / 2, cy = y + c / 2, r = c * .3, col = bad.has(i) ? '#ff5470' : '#ffd23f', pulse = done ? 1 + Math.sin(t * 12 + i) * .08 : 1;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(pulse, pulse); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, r * .95, r * .9, r * .22, 0, 0, 7); ctx.fill();
        const gr = ctx.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, bad.has(i) ? '#ffc0cb' : '#fff6c4'); gr.addColorStop(1, col); ctx.fillStyle = gr; ctx.shadowColor = col; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(-r, r * .7); ctx.lineTo(-r, -r * .5); ctx.lineTo(-r * .5, r * .05); ctx.lineTo(0, -r * .85); ctx.lineTo(r * .5, r * .05); ctx.lineTo(r, -r * .5); ctx.lineTo(r, r * .7); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        // a dark outline, a shine down one side, and jewels on the band
        ctx.strokeStyle = bad.has(i) ? '#a3122c' : '#a86a00'; ctx.lineWidth = Math.max(1, r * .07); ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineJoin = 'miter';
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-r * .84, -r * .12, r * .13, r * .5);
        ctx.fillStyle = '#fff'; for (const [px, py] of [[-r, -r * .5], [0, -r * .85], [r, -r * .5]]) { ctx.beginPath(); ctx.arc(px, py, r * .13, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(120,70,0,.35)'; ctx.fillRect(-r, r * .42, r * 2, r * .14);
        [['#ff5470', -.5], ['#56e0ff', 0], ['#3ddc84', .5]].forEach(([jc, jx]) => { ctx.fillStyle = bad.has(i) ? '#ffffff' : jc; ctx.beginPath(); ctx.arc(jx * r, r * .49, r * .1, 0, 7); ctx.fill(); });
        ctx.restore();
      }
    }
    // light falling across the garden from the top left
    const lit = ctx.createLinearGradient(g.ox, g.oy, g.ox + c * N, g.oy + c * N); lit.addColorStop(0, 'rgba(255,255,255,.14)'); lit.addColorStop(.5, 'rgba(255,255,255,0)'); lit.addColorStop(1, 'rgba(0,0,0,.14)'); ctx.fillStyle = lit; ctx.fillRect(g.ox, g.oy, c * N, c * N);
    // bed borders: a thick hedge with a lighter line along it where the colour changes
    ctx.lineCap = 'round';
    for (let i = 0; i < N * N; i++) { const x = g.ox + (i % N) * c, y = g.oy + Math.floor(i / N) * c; for (const [ok, nb, x0, y0, x1, y1] of [[i % N < N - 1, i + 1, x + c, y, x + c, y + c], [i < N * N - N, i + N, x, y + c, x + c, y + c]]) { if (!ok) continue; const edge = bed[nb] !== bed[i]; ctx.strokeStyle = edge ? (dark ? '#04100a' : '#1c4424') : (dark ? 'rgba(0,0,0,.25)' : 'rgba(20,30,90,.14)'); ctx.lineWidth = edge ? Math.max(3, c * .07) : 1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (edge) { ctx.strokeStyle = dark ? 'rgba(90,190,120,.55)' : 'rgba(140,210,140,.7)'; ctx.lineWidth = 1; ctx.stroke(); } } }
    ctx.strokeStyle = dark ? '#04100a' : '#1c4424'; ctx.lineWidth = Math.max(3, c * .07); ctx.strokeRect(g.ox, g.oy, c * N, c * N); ctx.lineCap = 'butt';
    // two butterflies that wander round the edge of the planter
    for (let k = 0; k < 2; k++) {
      const a = t * .22 + k * Math.PI, hb = c * N / 2 + 12, bx = g.ox + c * N / 2 + Math.max(-1, Math.min(1, Math.cos(a) * 1.5)) * hb, by = g.oy + c * N / 2 + Math.max(-1, Math.min(1, Math.sin(a) * 1.5)) * hb + Math.sin(t * 3 + k * 2) * 3, fl = .25 + .75 * Math.abs(Math.sin(t * 11 + k));
      ctx.fillStyle = k ? '#ff7eb6' : '#56c8ff'; ctx.beginPath(); ctx.ellipse(bx - 4 * fl, by - 1.5, 4.5 * fl, 4.5, 0, 0, 7); ctx.ellipse(bx + 4 * fl, by - 1.5, 4.5 * fl, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = dark ? '#f1f3ff' : '#2a2140'; ctx.fillRect(bx - .8, by - 4.5, 1.6, 7.5);
    }
    if (kb >= 0) { ctx.strokeStyle = api.c.ink; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.strokeRect(g.ox + (kb % N) * c + 4, g.oy + Math.floor(kb / N) * c + 4, c - 8, c - 8); ctx.setLineDash([]); }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Garden ' + (level + 1), 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 20); ctx.textAlign = 'right'; ctx.fillStyle = bad.size ? '#ff5470' : '#ffd23f'; ctx.fillText('♛ ' + crown.filter(Boolean).length + ' / ' + N, W - 14, 20);
    ctx.textAlign = 'center'; ctx.fillStyle = bad.size ? '#ff5470' : api.c.ink2; ctx.font = '700 15px Rajdhani,sans-serif'; ctx.fillText(bad.size ? 'Red crowns share a row, column or bed, or touch' : 'Tap a square for a crown. Dots are ruled out', W / 2, H - 13);
  });
} });
