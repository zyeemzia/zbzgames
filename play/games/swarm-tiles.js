/* Swarm Tiles · ZBZGames™ original. A strategy duel: grow next door or leap two squares, and every rival tile you land beside joins your swarm. Hold more of the board than the bot. */
ZBZ.register({ start(api) {
  const N = 7, ME = 1, BOT = 2, HOLE = 3;
  let b = Array(N * N).fill(0), sel = -1, turn = ME, lock = false, last = -1;
  const I = (x, y) => y * N + x, X = i => i % N, Y = i => Math.floor(i / N);
  [[0, 0], [N - 1, N - 1]].forEach(([x, y]) => { b[I(x, y)] = ME; }); [[N - 1, 0], [0, N - 1]].forEach(([x, y]) => { b[I(x, y)] = BOT; });
  for (let k = 0; k < 2; k++) { const x = 1 + Math.floor(Math.random() * 2), y = 1 + Math.floor(Math.random() * 3); [[x, y], [N - 1 - x, y], [x, N - 1 - y], [N - 1 - x, N - 1 - y]].forEach(([hx, hy]) => { b[I(hx, hy)] = HOLE; }); }
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap sw-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip sw-me">You <b class="sw-a">2</b></span><span class="g-chip sw-bot">Bot <b class="sw-b">2</b></span></div><p class="g-msg" aria-live="polite">Tap one of your tiles</p><div class="sw-board" style="--n:${N}"></div><p class="g-sub">Next door: grow. Two away: leap.</p>`;
  api.stage.appendChild(wrap);
  const board = wrap.querySelector('.sw-board'), msg = wrap.querySelector('.g-msg'), aEl = wrap.querySelector('.sw-a'), bEl = wrap.querySelector('.sw-b');
  board.innerHTML = b.map((v, i) => `<button type="button" class="sw-c" data-i="${i}" aria-label="Square ${X(i) + 1}, ${Y(i) + 1}"><i></i></button>`).join('');
  const cells = [...board.children];
  const dist = (a, c) => Math.max(Math.abs(X(a) - X(c)), Math.abs(Y(a) - Y(c)));
  const count = who => b.filter(v => v === who).length;
  const targets = from => { const out = []; for (let i = 0; i < N * N; i++) if (b[i] === 0) { const d = dist(from, i); if (d === 1 || d === 2) out.push(i); } return out; };
  const movesFor = who => { const out = []; b.forEach((v, i) => { if (v === who) targets(i).forEach(to => out.push([i, to])); }); return out; };
  const flips = (to, who) => { const out = []; for (let i = 0; i < N * N; i++) if (b[i] && b[i] !== who && b[i] !== HOLE && dist(i, to) === 1) out.push(i); return out; };
  function paint() {
    const can = sel >= 0 ? targets(sel) : [];
    cells.forEach((el, i) => {
      el.className = 'sw-c' + (b[i] === ME ? ' mine' : b[i] === BOT ? ' bot' : b[i] === HOLE ? ' hole' : '') + (i === sel ? ' sel' : '') + (can.includes(i) ? (dist(sel, i) === 1 ? ' near' : ' far') : '') + (i === last ? ' last' : '');
      el.disabled = b[i] === HOLE;
    });
    aEl.textContent = count(ME); bEl.textContent = count(BOT);
  }
  function play(from, to, who) {
    if (dist(from, to) === 2) b[from] = 0;
    b[to] = who; last = to; const f = flips(to, who); f.forEach(i => { b[i] = who; });
    paint(); cells[to].classList.add('pop'); f.forEach(i => cells[i].classList.add('flip'));
    api.sfx(f.length ? 'star' : 'tap'); if (who === ME && f.length) api.pop(cells[to], '#56e0ff', '+' + f.length);
  }
  function finish() {
    lock = true; const me = count(ME), bot = count(BOT), empty = b.filter(v => v === 0).length;
    // squares nobody can reach go to the side that can still move
    const mine = me + (movesFor(ME).length ? empty : 0), theirs = bot + (movesFor(BOT).length ? empty : 0), win = mine > theirs;
    api.score(mine * 2 + (win ? 30 : 0)); api.sfx(win ? 'win' : 'bad');
    api.after(700, () => api.end(`${mine} tiles to ${theirs}. ${win ? 'Your swarm rules the board!' : mine === theirs ? 'A dead heat.' : 'The bot took it. Leap in beside big groups to turn them.'}`));
  }
  function next() {
    const full = !b.includes(0), mm = movesFor(ME).length, bm = movesFor(BOT).length;
    if (full || (!mm && !bm) || !count(ME) || !count(BOT)) { finish(); return; }
    if (turn === ME && !mm) { msg.textContent = 'No move for you: the bot goes again'; turn = BOT; }
    else if (turn === BOT && !bm) { msg.textContent = 'The bot is stuck: go again'; turn = ME; }
    if (turn === BOT) { lock = true; api.after(650, botMove); } else { lock = false; if (mm) msg.textContent = msg.textContent.startsWith('The bot is stuck') ? msg.textContent : 'Your turn'; }
  }
  function botMove() {
    const all = movesFor(BOT); if (!all.length) { turn = ME; next(); return; }
    const scored = all.map(([f, t]) => { const gain = (dist(f, t) === 1 ? 1 : 0) + flips(t, BOT).length; const risk = dist(f, t) === 2 ? cells.filter((_, i) => b[i] === BOT && dist(i, f) === 1).length * .35 : 0; return { f, t, s: gain - risk + Math.random() * .6 }; }).sort((a, c) => c.s - a.s);
    const pickd = Math.random() < .14 && scored.length > 2 ? scored[1 + Math.floor(Math.random() * 2)] : scored[0];
    play(pickd.f, pickd.t, BOT); msg.textContent = 'Your turn'; turn = ME; next();
  }
  function press(i) {
    if (lock || turn !== ME) return;
    if (b[i] === ME) { sel = sel === i ? -1 : i; api.note(440, .05, .03); msg.textContent = sel >= 0 ? 'Now tap a lit square' : 'Tap one of your tiles'; paint(); return; }
    if (sel >= 0 && b[i] === 0 && (dist(sel, i) === 1 || dist(sel, i) === 2)) { const from = sel; sel = -1; play(from, i, ME); api.score(count(ME) * 2); turn = BOT; msg.textContent = 'The bot is thinking…'; next(); return; }
    if (b[i] === 0 && sel >= 0) { api.note(160, .06, .03); msg.textContent = 'Too far: one or two squares only'; }
  }
  api.on(board, 'click', e => { const c = e.target.closest('.sw-c'); if (c) { press(+c.dataset.i); c.blur(); } });
  api.cursor(() => cells, () => N, i => press(i));
  api.probe = () => ({ N, b: b.slice(), sel, turn, lock, me: count(ME), bot: count(BOT), moves: movesFor(ME) });
  paint();
} });
