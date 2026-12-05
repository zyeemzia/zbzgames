/* Hop Draughts · ZBZGames™ original. Draughts on a small board against a bot: step diagonally, hop over a rival to take it, and crown a piece on the far row. */
ZBZ.register({ start(api) {
  const N = 6, LIMIT = 70;
  // 1 your piece, 2 your crowned piece, -1 and -2 the bot's
  let b = Array(N * N).fill(0), sel = -1, chain = -1, turn = 1, lock = false, over = false, plies = 0, taken = 0, last = -1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) { if (y < 2) b[y * N + x] = -1; else if (y > N - 3) b[y * N + x] = 1; }
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap hd-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip hd-me">You <b class="hd-a">6</b></span><span class="g-chip hd-bot">Bot <b class="hd-b">6</b></span><span class="g-chip">Turns left <b class="hd-t">${LIMIT / 2}</b></span></div><p class="g-msg" aria-live="polite">Tap one of your pieces</p><div class="hd-board" style="--n:${N}"></div><p class="g-sub">Hop over a rival to take it. Reach the far row for a crown.</p>`;
  api.stage.appendChild(wrap);
  const board = wrap.querySelector('.hd-board'), msg = wrap.querySelector('.g-msg'), aEl = wrap.querySelector('.hd-a'), bEl = wrap.querySelector('.hd-b'), tEl = wrap.querySelector('.hd-t');
  board.innerHTML = b.map((_, i) => `<button type="button" class="hd-c${(i % N + Math.floor(i / N)) % 2 ? ' dk' : ''}" data-i="${i}" aria-label="Square ${i % N + 1}, ${Math.floor(i / N) + 1}"><i></i></button>`).join('');
  const cells = [...board.children];
  const dirs = v => Math.abs(v) === 2 ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : v > 0 ? [[1, -1], [-1, -1]] : [[1, 1], [-1, 1]];
  // single steps for one piece: plain moves and hops
  function steps(bd, i, hopsOnly) {
    const v = bd[i], x = i % N, y = Math.floor(i / N), out = [];
    for (const [dx, dy] of dirs(v)) {
      const x1 = x + dx, y1 = y + dy; if (x1 < 0 || y1 < 0 || x1 >= N || y1 >= N) continue; const m = y1 * N + x1;
      if (!bd[m]) { if (!hopsOnly) out.push({ from: i, to: m, cap: -1 }); }
      else if (Math.sign(bd[m]) !== Math.sign(v)) { const x2 = x1 + dx, y2 = y1 + dy; if (x2 >= 0 && y2 >= 0 && x2 < N && y2 < N && !bd[y2 * N + x2]) out.push({ from: i, to: y2 * N + x2, cap: m }); }
    }
    return out;
  }
  function apply(bd, s) { const v = bd[s.from]; bd[s.from] = 0; if (s.cap >= 0) bd[s.cap] = 0; const y = Math.floor(s.to / N), crown = Math.abs(v) === 1 && (v > 0 ? y === 0 : y === N - 1); bd[s.to] = crown ? v * 2 : v; return crown; }
  // whole turns for a side: a hop carries on while the same piece can hop again
  function turns(bd, side) {
    const out = [];
    const more = (cur, path) => { const hops = steps(cur, path[path.length - 1].to, true); if (!hops.length) { out.push(path); return; } for (const hp of hops) { const nb = cur.slice(), crowned = apply(nb, hp); if (crowned) out.push(path.concat(hp)); else more(nb, path.concat(hp)); } };
    bd.forEach((v, i) => { if (v && Math.sign(v) === side) for (const s of steps(bd, i, false)) { if (s.cap < 0) out.push([s]); else { const nb = bd.slice(), crowned = apply(nb, s); if (crowned) out.push([s]); else more(nb, [s]); } } });
    return out;
  }
  const worth = bd => bd.reduce((t, v, i) => { if (!v) return t; const y = Math.floor(i / N); return t + (Math.abs(v) === 2 ? -Math.sign(v) * 5.2 : v > 0 ? -(3 + (N - 1 - y) * .12) : 3 + y * .12); }, 0);   // good for the bot when high
  function search(bd, side, depth) {
    const list = turns(bd, side); if (!list.length) return side < 0 ? -99 : 99; if (!depth) return worth(bd);
    let best = side < 0 ? -1e9 : 1e9;
    for (const path of list) { const nb = bd.slice(); path.forEach(s => apply(nb, s)); const v = search(nb, -side, depth - 1); best = side < 0 ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
  const count = side => b.filter(v => v && Math.sign(v) === side).length;
  const legal = () => chain >= 0 ? steps(b, chain, true) : b.flatMap((v, i) => v > 0 ? steps(b, i, false) : []);
  function paint() {
    const mine = legal(), can = sel >= 0 ? mine.filter(s => s.from === sel) : [];
    cells.forEach((el, i) => { const v = b[i]; el.className = 'hd-c' + ((i % N + Math.floor(i / N)) % 2 ? ' dk' : '') + (v > 0 ? ' mine' : v < 0 ? ' bot' : '') + (Math.abs(v) === 2 ? ' king' : '') + (i === sel ? ' sel' : '') + (can.some(s => s.to === i) ? (can.find(s => s.to === i).cap >= 0 ? ' hop' : ' step') : '') + (i === last ? ' last' : '') + (turn === 1 && !lock && sel < 0 && mine.some(s => s.from === i) ? ' can' : ''); });
    aEl.textContent = count(1); bEl.textContent = count(-1); tEl.textContent = Math.max(0, Math.ceil((LIMIT - plies) / 2));
  }
  function finish(text) {
    over = true; lock = true; const me = count(1), bot = count(-1);
    const stuck = !count(turn) || !turns(b, turn).length ? turn : !count(-turn) ? -turn : 0, res = stuck ? -stuck : Math.sign(me - bot), win = res > 0, lost = res < 0, draw = !res;
    const pts = win && !lost ? 60 + (me - bot) * 5 : draw ? 30 : taken * 4; api.score(Math.max(0, pts)); api.sfx(win && !lost ? 'win' : 'bad');
    api.after(900, () => api.end(text || (win && !lost ? `You win with ${me} piece${me === 1 ? '' : 's'} to ${bot}.` : draw ? 'Level on pieces: a draw.' : `The bot wins, ${bot} to ${me}. Keep your pieces side by side so they cannot be hopped.`)));
  }
  function endTurn() {
    sel = -1; chain = -1; plies++; turn = -turn; paint();
    if (!count(1) || !count(-1) || !turns(b, turn).length || plies >= LIMIT) { finish(); return; }
    if (turn === -1) { lock = true; msg.textContent = 'The bot is thinking'; api.after(520, botMove); } else { lock = false; msg.textContent = 'Your turn'; paint(); }
  }
  function botMove() {
    const list = turns(b, -1); let best = [], top = -1e9;
    for (const path of list) { const nb = b.slice(); path.forEach(s => apply(nb, s)); const v = search(nb, 1, 2) + Math.random() * .25; if (v > top) { top = v; best = [path]; } }
    const path = best[0]; let k = 0;
    const next = () => { const s = path[k++]; if (s.cap >= 0) api.pop(cells[s.cap], '#ff5ea8'); apply(b, s); last = s.to; api.sfx(s.cap >= 0 ? 'pop' : 'tap'); paint(); if (k < path.length) api.after(330, next); else endTurn(); };
    next();
  }
  function press(i) {
    if (lock || over || turn !== 1) return; const mine = legal();
    if (sel >= 0) {
      const s = mine.find(q => q.from === sel && q.to === i);
      if (s) {
        const crowned = apply(b, s); last = s.to; if (s.cap >= 0) { taken++; api.sfx('star'); api.pop(cells[s.cap], '#56e0ff', '+1'); } else api.sfx('tap'); if (crowned) api.note(880, .12, .05);
        if (s.cap >= 0 && !crowned && steps(b, s.to, true).length) { chain = s.to; sel = s.to; msg.textContent = 'Hop again!'; paint(); return; }
        endTurn(); return;
      }
      if (chain >= 0) return;
    }
    if (b[i] > 0 && mine.some(q => q.from === i)) { sel = sel === i ? -1 : i; api.sfx('tap'); } else if (b[i] > 0) { msg.textContent = 'That piece cannot move'; api.note(170, .05, .03); } else sel = -1;
    paint();
  }
  api.on(board, 'click', e => { const el = e.target.closest('.hd-c'); if (el) press(+el.dataset.i); });
  api.cursor(() => cells, () => N, i => press(i));
  api.probe = () => ({ N, b: b.slice(), turn, lock, over, sel, chain, steps: turn === 1 && !lock ? legal() : [], plies, taken });
  paint();
} });
