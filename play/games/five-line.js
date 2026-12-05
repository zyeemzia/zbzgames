/* Five Line · ZBZGames™ original. Take turns placing stones on the board. The first to line up five in a row, any direction, wins. */
ZBZ.register({ start(api) {
  const N = 9, ME = 1, BOT = 2, DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
  let b = Array(N * N).fill(0), turn = ME, lock = false, over = false, placed = 0, last = -1;
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap fl-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip fl-me">You <b>●</b></span><span class="g-chip fl-bot">Bot <b>●</b></span><span class="g-chip">Stones <b class="fl-n">0</b></span></div><p class="g-msg" aria-live="polite">Your turn: five in a row wins</p><div class="fl-board" style="--n:${N}"></div><p class="g-sub">Rows, columns and diagonals all count.</p>`;
  api.stage.appendChild(wrap);
  const board = wrap.querySelector('.fl-board'), msg = wrap.querySelector('.g-msg'), nEl = wrap.querySelector('.fl-n');
  board.innerHTML = b.map((_, i) => `<button type="button" class="fl-c" data-i="${i}" aria-label="Column ${i % N + 1}, row ${Math.floor(i / N) + 1}"><i></i></button>`).join('');
  const cells = [...board.children], at = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? -1 : b[y * N + x];
  // the run through (x, y) for one side along one direction, and how many of its two ends are open
  function run(x, y, dx, dy, who) {
    let n = 1, open = 0, line = [y * N + x];
    for (const s of [1, -1]) { let k = 1; while (at(x + dx * k * s, y + dy * k * s) === who) { line.push((y + dy * k * s) * N + x + dx * k * s); n++; k++; } if (at(x + dx * k * s, y + dy * k * s) === 0) open++; }
    return { n, open, line };
  }
  const worth = (n, open) => n >= 5 ? 100000 : !open ? 0 : n === 4 ? (open === 2 ? 12000 : 1500) : n === 3 ? (open === 2 ? 1200 : 90) : n === 2 ? (open === 2 ? 80 : 12) : open;
  function value(i, who) { const x = i % N, y = Math.floor(i / N); let v = 0; for (const [dx, dy] of DIRS) { const r = run(x, y, dx, dy, who); v += worth(r.n, r.open); } return v; }
  function winLine(i, who) { const x = i % N, y = Math.floor(i / N); for (const [dx, dy] of DIRS) { const r = run(x, y, dx, dy, who); if (r.n >= 5) return r.line; } return null; }
  function longest(who) { let m = 0; b.forEach((v, i) => { if (v === who) for (const [dx, dy] of DIRS) m = Math.max(m, run(i % N, Math.floor(i / N), dx, dy, who).n); }); return m; }
  function paint() { cells.forEach((el, i) => { el.className = 'fl-c' + (b[i] === ME ? ' mine' : b[i] === BOT ? ' bot' : '') + (i === last ? ' last' : ''); }); nEl.textContent = placed; }
  function finish(who, line) {
    over = true; lock = true; if (line) line.forEach(i => cells[i].classList.add('win'));
    const mine = Math.ceil(placed / 2), pts = who === ME ? 60 + Math.max(0, 40 - mine) : who === 0 ? 30 : longest(ME) * 5;
    api.score(pts); api.sfx(who === ME ? 'win' : 'bad'); if (who === ME && line) api.pop(cells[line[0]], '#56e0ff', '+' + pts);
    api.after(1100, () => api.end(who === ME ? `Five in a row in ${mine} stones. Well played.` : who === 0 ? 'The board is full: a draw.' : 'The bot made five. Block every open row of three before it grows.'));
  }
  function place(i, who) {
    b[i] = who; placed++; last = i; paint(); cells[i].classList.add('drop'); api.sfx(who === ME ? 'tap' : 'pop');
    const line = winLine(i, who); if (line) { finish(who, line); return true; }
    if (placed === N * N) { finish(0, null); return true; }
    return false;
  }
  function botMove() {
    let best = [], top = -1;
    for (let i = 0; i < N * N; i++) if (!b[i]) {
      b[i] = BOT; const mine = value(i, BOT); b[i] = ME; const theirs = value(i, ME); b[i] = 0;
      const x = i % N, y = Math.floor(i / N), v = mine * 1.1 + theirs + (8 - Math.abs(x - 4) - Math.abs(y - 4)) + Math.random() * 6;
      if (v > top + .001) { top = v; best = [i]; } else if (Math.abs(v - top) <= .001) best.push(i);
    }
    if (!place(api.pick(best), BOT)) { turn = ME; lock = false; msg.textContent = 'Your turn'; }
  }
  function press(i) {
    if (lock || over || turn !== ME || b[i]) return;
    if (place(i, ME)) return;
    turn = BOT; lock = true; msg.textContent = 'The bot is thinking'; api.after(480, botMove);
  }
  api.on(board, 'click', e => { const el = e.target.closest('.fl-c'); if (el) press(+el.dataset.i); });
  api.cursor(() => cells, () => N, i => press(i));
  api.probe = () => ({ N, b: b.slice(), turn, lock, over, placed });
  paint();
} });
