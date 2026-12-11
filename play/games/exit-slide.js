/* Exit Slide · ZBZGames™ original. Blocks slide only along their length. Shuffle them aside and bring the gold block out through the gate. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const N = 6, ROW = 2;
  let blocks = [], first = [], level = 0, par = 0, moves = 0, left = 150, over = false, lock = 0, drag = null, pick = 0, t = 0, out = 0;
  const cellsOf = b => Array.from({ length: b.len }, (_, k) => (b.dir ? (b.y + k) * N + b.x : b.y * N + b.x + k));
  const gridOf = list => { const g = Array(N * N).fill(-1); list.forEach((b, i) => cellsOf(b).forEach(c => { g[c] = i; })); return g; };
  // how far block i can slide each way
  function range(list, i, g) { const b = list[i]; let lo = 0, hi = 0; g = g || gridOf(list); if (b.dir) { while (b.y + lo - 1 >= 0 && g[(b.y + lo - 1) * N + b.x] < 0) lo--; while (b.y + b.len + hi < N && g[(b.y + b.len + hi) * N + b.x] < 0) hi++; } else { while (b.x + lo - 1 >= 0 && g[b.y * N + b.x + lo - 1] < 0) lo--; while (b.x + b.len + hi < N && g[b.y * N + b.x + b.len + hi] < 0) hi++; } return [lo, hi]; }
  let planKey = null, planMemo = [];
  const keyOf = list => list.map(b => (b.dir ? b.y : b.x)).join('');
  function solve(list, cap) {
    const n = list.length, dir = list.map(b => b.dir), len = list.map(b => b.len), fix = list.map(b => (b.dir ? b.x : b.y)), start = list.map(b => (b.dir ? b.y : b.x));
    const seen = new Map([[start.join(''), null]]), q = [start], g = new Int8Array(N * N); let head = 0;
    while (head < q.length && seen.size < cap) {
      const cur = q[head++], k = cur.join('');
      if (cur[0] + len[0] === N) { const path = []; let kk = k; while (seen.get(kk)) { const s = seen.get(kk); path.unshift(s.mv); kk = s.from; } return path; }
      g.fill(-1); for (let i = 0; i < n; i++) for (let m = 0; m < len[i]; m++) g[dir[i] ? (cur[i] + m) * N + fix[i] : fix[i] * N + cur[i] + m] = i;
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (let d = s; ; d += s) {
        const at = cur[i] + (s > 0 ? len[i] - 1 + d : d); if (at < 0 || at >= N || g[dir[i] ? at * N + fix[i] : fix[i] * N + at] >= 0) break;
        const nx = cur.slice(); nx[i] += d; const nk = nx.join(''); if (!seen.has(nk)) { seen.set(nk, { from: k, mv: [i, d] }); q.push(nx); }
      }
    }
    return null;
  }
  function build() {
    let best = null; const want = Math.min(12, 4 + level * 2), t0 = performance.now();
    for (let tries = 0; ; tries++) {
      // a short time budget keeps the wait between rooms out of sight; a sparser room is the fallback if none has turned up
      const spent = performance.now() - t0; if (best && (spent > 70 || tries >= 40)) break;
      const list = [{ x: Math.floor(Math.random() * 2), y: ROW, len: 2, dir: 0, key: true }], g = gridOf(list), count = spent > 250 ? 4 : 7 + Math.min(5, level) + Math.floor(Math.random() * 3);
      for (let k = 0, guard = 0; k < count && guard < 200; guard++) { const dir = Math.random() < .55 ? 1 : 0, len = Math.random() < .3 ? 3 : 2, x = Math.floor(Math.random() * (dir ? N : N - len + 1)), y = Math.floor(Math.random() * (dir ? N - len + 1 : N)); if (!dir && y === ROW) continue; const b = { x, y, len, dir }, cs = cellsOf(b); if (cs.some(c => g[c] >= 0)) continue; cs.forEach(c => { g[c] = list.length; }); list.push(b); k++; }
      const path = solve(list, 2500); if (!path || path.length < 2) continue;
      if (!best || Math.abs(path.length - want) < Math.abs(best.n - want)) best = { list, n: path.length }; if (best.n === want) break;
    }
    blocks = best.list; first = blocks.map(b => ({ ...b })); par = best.n; moves = 0; lock = .4; drag = null; pick = 0; out = 0;
  }
  build();
  const geo = () => { const W = w(), H = h(), top = 40, S = Math.min((W - 44) / N, (H - top - 60) / N), ox = (W - S * N) / 2, oy = top + (H - top - 44 - S * N) / 2; return { S, ox, oy }; };
  function shift(i, d) {
    if (over || lock > 0 || !d) return false; const [lo, hi] = range(blocks, i); d = Math.max(lo, Math.min(hi, d)); if (!d) { api.note(160, .04, .03); return false; }
    const b = blocks[i]; if (b.dir) b.y += d; else b.x += d; moves++; api.note(340 + Math.abs(d) * 30, .05, .03);
    if (blocks[0].x + blocks[0].len === N) { level++; const pts = 25 + Math.max(0, 15 - (moves - par)); api.add(pts); api.sfx('win'); const g = geo(); api.fx.burst(g.ox + N * g.S, g.oy + (ROW + .5) * g.S, '#ffd23f', 26, 240); api.fx.text(w() / 2, g.oy - 6, moves <= par ? 'Perfect! +' + pts : 'Out! +' + pts, '#ffd23f', 24); left = Math.min(240, left + 40); lock = 1.2; out = t; api.after(1100, build); }
    return true;
  }
  const at = e => { const r = api.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  api.on(api.stage, 'pointerdown', e => { if (over || lock > 0) return; const [x, y] = at(e), g = geo(), cx = Math.floor((x - g.ox) / g.S), cy = Math.floor((y - g.oy) / g.S); if (cx < 0 || cy < 0 || cx >= N || cy >= N) return; const i = gridOf(blocks)[cy * N + cx]; if (i < 0) return; pick = i; drag = { i, x, y, off: 0, range: range(blocks, i) }; });
  api.on(window, 'pointermove', e => { if (!drag) return; const [x, y] = at(e), g = geo(), b = blocks[drag.i], raw = ((b.dir ? y - drag.y : x - drag.x)) / g.S; drag.off = Math.max(drag.range[0], Math.min(drag.range[1], raw)); });
  const up = () => { if (!drag) return; const d = Math.round(drag.off), i = drag.i; drag = null; if (d) shift(i, d); };
  api.on(window, 'pointerup', up); api.on(window, 'pointercancel', () => { drag = null; });
  api.key((k, e) => {
    if (over || lock > 0) return; const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[k];
    if (k === 'n' || k === 'N' || k === 'Tab') { e.preventDefault(); pick = (pick + (e.shiftKey ? blocks.length - 1 : 1)) % blocks.length; }
    else if (d) { e.preventDefault(); const b = blocks[pick]; if (b.dir ? d[1] : d[0]) shift(pick, b.dir ? d[1] : d[0]); else api.note(160, .04, .03); }
    else if (k === 'r' || k === 'R') restart();
  });
  function restart() { if (over || lock > 0) return; blocks = first.map(b => ({ ...b })); moves = 0; api.sfx('tap'); }
  api.probe = () => { const g = geo(); return { blocks: blocks.map(b => ({ ...b })), geo: g, level, par, moves, pick, busy: lock > 0, over, left, get plan() { if (lock > 0 || over) return []; const k = keyOf(blocks); if (planKey !== k) { planKey = k; planMemo = solve(blocks, 30000) || []; } return planMemo; } }; };
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, { S, ox, oy } = geo(); t += dt;
    if (!over) { lock = Math.max(0, lock - dt); if (lock <= 0) left -= dt; if (left <= 0) { over = true; api.sfx('bad'); api.after(500, () => api.end(`You freed the gold block ${level} time${level === 1 ? '' : 's'}. Clear the column nearest the gate first.`)); } }
    api.bg(ctx, W, H);
    // the workbench the puzzle box sits on: planks, grain and a pool of lamp light
    const tb = ctx.createLinearGradient(0, 0, 0, H); tb.addColorStop(0, dark ? '#1d130c' : '#f3e3c8'); tb.addColorStop(1, dark ? '#120b07' : '#e0c79f'); ctx.fillStyle = tb; ctx.fillRect(0, 0, W, H);
    const PH = Math.max(46, H / 7); ctx.lineWidth = 1;
    for (let r = 0; r * PH < H; r++) {
      ctx.strokeStyle = dark ? 'rgba(0,0,0,.5)' : 'rgba(120,80,30,.28)'; ctx.beginPath(); ctx.moveTo(0, r * PH); ctx.lineTo(W, r * PH); const jx = (r * 173) % W; ctx.moveTo(jx, r * PH); ctx.lineTo(jx, r * PH + PH); ctx.stroke();
      ctx.strokeStyle = dark ? 'rgba(255,200,140,.045)' : 'rgba(120,80,30,.1)'; ctx.beginPath(); for (let k = 1; k < 4; k++) { const y = r * PH + k * PH / 4; ctx.moveTo(0, y); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y + Math.sin(x * .02 + r * 2 + k) * 2.5); } ctx.stroke();
    }
    const lamp = ctx.createRadialGradient(W / 2, oy + S * N / 2, S, W / 2, oy + S * N / 2, Math.max(W, H) * .75); lamp.addColorStop(0, dark ? 'rgba(255,200,120,.16)' : 'rgba(255,255,255,.5)'); lamp.addColorStop(1, dark ? 'rgba(0,0,0,.35)' : 'rgba(120,80,30,.12)'); ctx.fillStyle = lamp; ctx.fillRect(0, 0, W, H);
    // the box: a soft shadow, a bevelled wooden frame with brass screws, and a felt floor
    ctx.fillStyle = 'rgba(0,0,0,.2)'; api.rr(ctx, ox - 14, oy - 2, S * N + 28, S * N + 26, S * .3); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.28)'; api.rr(ctx, ox - 10, oy - 4, S * N + 20, S * N + 20, S * .28); ctx.fill();
    const fr = ctx.createLinearGradient(ox, oy - 10, ox + S * N, oy + S * N + 10); fr.addColorStop(0, dark ? '#7a4a22' : '#c98a4b'); fr.addColorStop(.5, dark ? '#5a3416' : '#a86a30'); fr.addColorStop(1, dark ? '#3a200c' : '#8a5222');
    ctx.fillStyle = fr; api.rr(ctx, ox - 10, oy - 10, S * N + 20, S * N + 20, S * .28); ctx.fill();
    ctx.strokeStyle = 'rgba(255,225,170,.35)'; ctx.lineWidth = 1.5; api.rr(ctx, ox - 9, oy - 9, S * N + 18, S * N + 18, S * .27); ctx.stroke();
    [[-5, -5], [S * N + 5, -5], [-5, S * N + 5], [S * N + 5, S * N + 5]].forEach(q => { ctx.fillStyle = '#e8c36a'; ctx.beginPath(); ctx.arc(ox + q[0], oy + q[1], 2.6, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(60,35,5,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox + q[0] - 1.8, oy + q[1] - 1.8); ctx.lineTo(ox + q[0] + 1.8, oy + q[1] + 1.8); ctx.stroke(); });
    const felt = ctx.createLinearGradient(ox, oy, ox + S * N, oy + S * N); felt.addColorStop(0, dark ? '#10302a' : '#cfe9dc'); felt.addColorStop(1, dark ? '#091d1a' : '#aed6c4');
    ctx.fillStyle = felt; api.rr(ctx, ox - 3, oy - 3, S * N + 6, S * N + 6, S * .18); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; api.rr(ctx, ox - 2, oy - 2, S * N + 4, S * N + 4, S * .17); ctx.stroke();
    for (let i = 0; i < N * N; i++) { ctx.fillStyle = dark ? 'rgba(255,255,255,.05)' : 'rgba(40,50,120,.07)'; api.rr(ctx, ox + (i % N) * S + 3, oy + Math.floor(i / N) * S + 3, S - 6, S - 6, S * .16); ctx.fill(); }
    // the gate in the right wall
    ctx.fillStyle = dark ? '#091d1a' : '#aed6c4'; ctx.fillRect(ox + S * N + 2, oy + ROW * S + 4, 10, S - 8);
    // brass posts on both sides of the opening
    ctx.fillStyle = '#e8c36a'; api.rr(ctx, ox + S * N + 1, oy + ROW * S + 1, 10, 4, 2); ctx.fill(); api.rr(ctx, ox + S * N + 1, oy + (ROW + 1) * S - 5, 10, 4, 2); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12; ctx.beginPath(); const gx = ox + S * N + 16, gy = oy + (ROW + .5) * S; ctx.moveTo(gx + 10 + Math.sin(t * 5) * 3, gy); ctx.lineTo(gx + Math.sin(t * 5) * 3, gy - 9); ctx.lineTo(gx + Math.sin(t * 5) * 3, gy + 9); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    blocks.forEach((b, i) => {
      const off = drag && drag.i === i ? drag.off : 0, slide = b.key && out ? Math.min(3, (t - out) * 6) : 0, x = ox + (b.x + (b.dir ? 0 : off) + slide) * S, y = oy + (b.y + (b.dir ? off : 0)) * S, bw = (b.dir ? 1 : b.len) * S, bh = (b.dir ? b.len : 1) * S, th = b.key ? 45 : (hue + 160 + i * 31) % 360, g = ctx.createLinearGradient(x, y, x + bw, y + bh);
      g.addColorStop(0, `hsl(${th},${b.key ? 100 : 78}%,${b.key ? 68 : dark ? 62 : 66}%)`); g.addColorStop(1, `hsl(${th},${b.key ? 95 : 70}%,${b.key ? 48 : dark ? 40 : 46}%)`);
      ctx.fillStyle = 'rgba(0,0,0,.16)'; api.rr(ctx, x + 6, y + 10, bw - 8, bh - 8, S * .2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.28)'; api.rr(ctx, x + 4, y + 7, bw - 8, bh - 8, S * .2); ctx.fill();
      ctx.fillStyle = g; if (b.key) { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 16; } api.rr(ctx, x + 4, y + 4, bw - 8, bh - 8, S * .2); ctx.fill(); ctx.shadowBlur = 0;
      // a darker lower lip, a bright top edge and grooves near both ends make it a solid painted block
      ctx.save(); api.rr(ctx, x + 4, y + 4, bw - 8, bh - 8, S * .2); ctx.clip();
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x, y + bh - 4 - S * .1, bw, S * .1);
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x, y + 4, bw, 2);
      ctx.fillStyle = 'rgba(0,0,0,.16)'; if (b.dir) { ctx.fillRect(x, y + S * .3, bw, 2); ctx.fillRect(x, y + bh - S * .3 - 2, bw, 2); } else { ctx.fillRect(x + S * .3, y, 2, bh); ctx.fillRect(x + bw - S * .3 - 2, y, 2, bh); }
      if (b.key) { const sw = ((t * .5) % 1) * (bw + bh) - bh * .5; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.moveTo(x + sw, y); ctx.lineTo(x + sw + S * .2, y); ctx.lineTo(x + sw + S * .2 - bh * .5, y + bh); ctx.lineTo(x + sw - bh * .5, y + bh); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; api.rr(ctx, x + 4, y + 4, bw - 8, bh - 8, S * .2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.28)'; api.rr(ctx, x + 9, y + 8, bw - 18, Math.min(bh - 16, S * .22), S * .1); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.22)'; const n = 3, cxm = x + bw / 2, cym = y + bh / 2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(cxm + (b.dir ? 0 : k * S * .16), cym + (b.dir ? k * S * .16 : 0), S * .035, 0, 7); ctx.fill(); } void n;
      if (b.key) { ctx.fillStyle = '#5a3a00'; ctx.font = `700 ${Math.round(S * .42)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('➜', cxm, cym - S * .22 + S * .22); }
      if (i === pick && !drag) { ctx.strokeStyle = api.c.ink; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); api.rr(ctx, x + 2, y + 2, bw - 4, bh - 4, S * .22); ctx.stroke(); ctx.setLineDash([]); }
    });
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Room ' + (level + 1), 14, 18);
    ctx.textAlign = 'center'; ctx.fillStyle = left < 10 ? '#ff5470' : api.c.ink; ctx.fillText(Math.max(0, Math.ceil(left)) + ' s', W / 2, 18); ctx.textAlign = 'right'; ctx.fillStyle = api.c.ink2; ctx.fillText(`Moves ${moves} · best ${par}`, W - 14, 18);
  });
} });
