/* Crate Keeper · ZBZGames™ original. A push puzzle: shove every crate onto a glowing pad. You can push but never pull, so think before you move. */
ZBZ.register({ start(api) {
  const TIME = 180, DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
  let N = 7, wall = [], goals = [], boxes = [], p = { x: 1, y: 1 }, startState = null, undo = [], level = 0, solved = 0, timeLeft = TIME, lock = false, moves = 0, sol = [], face = 1, down = null;
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap ck-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip">Room <b class="ck-l">1</b></span><span class="g-chip">Moves <b class="ck-m">0</b></span><span class="g-chip"><b class="ck-s">${TIME}</b>s</span></div><div class="qz-time"><i></i></div><div class="ck-board"></div><div class="g-bar"><button type="button" class="g-btn ck-undo">↶ Undo</button><button type="button" class="g-btn ck-reset">⟲ Start again</button></div>`;
  api.stage.appendChild(wrap);
  const board = wrap.querySelector('.ck-board'), lEl = wrap.querySelector('.ck-l'), mEl = wrap.querySelector('.ck-m'), sEl = wrap.querySelector('.ck-s'), bar = wrap.querySelector('.qz-time i');
  const K = (x, y) => x + ',' + y, isWall = (x, y) => x < 0 || y < 0 || x >= N || y >= N || wall[y][x], boxAt = (x, y) => boxes.findIndex(c => c.x === x && c.y === y);
  function build() {
    N = level < 2 ? 6 : level < 5 ? 7 : 8; const k = level < 1 ? 2 : level < 4 ? 3 : 4;
    for (let tries = 0; tries < 300; tries++) {
      wall = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => x === 0 || y === 0 || x === N - 1 || y === N - 1 || (Math.random() < .1 && x > 1 && y > 1 && x < N - 2 && y < N - 2)));
      const free = []; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (!wall[y][x]) free.push({ x, y });
      const order = free.slice().sort(() => Math.random() - .5);
      goals = order.slice(0, k).map(c => ({ ...c })); boxes = goals.map(c => ({ ...c })); p = { ...order[k] };
      const seq = []; let pulls = 0;
      for (let s = 0; s < 150 + level * 25; s++) {
        const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !isWall(p.x + dx, p.y + dy) && boxAt(p.x + dx, p.y + dy) < 0);
        if (!opts.length) break;
        const pullable = opts.filter(([dx, dy]) => boxAt(p.x - dx, p.y - dy) >= 0), usePull = pullable.length && Math.random() < .75;
        const [dx, dy] = api.pick(usePull ? pullable : opts);
        if (usePull) { const bi = boxAt(p.x - dx, p.y - dy); boxes[bi] = { x: p.x, y: p.y }; pulls++; }
        p = { x: p.x + dx, y: p.y + dy }; seq.push([dx, dy]);
      }
      const off = boxes.filter(c => !goals.some(g => g.x === c.x && g.y === c.y)).length;
      if (off === k && pulls >= k * 3) { sol = seq.reverse().map(([dx, dy]) => [-dx, -dy]); break; }
    }
    startState = JSON.stringify({ boxes, p }); undo = []; moves = 0; lock = false; lEl.textContent = level + 1; board.style.setProperty('--n', N); paint();
  }
  function paint() {
    let html = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const g = goals.some(c => c.x === x && c.y === y), bx = boxAt(x, y) >= 0, me = p.x === x && p.y === y;
      html += `<div class="ck-c${wall[y][x] ? ' wall' : ''}${g ? ' goal' : ''}" data-x="${x}" data-y="${y}">${bx ? `<span class="ck-box${g ? ' home' : ''}"></span>` : ''}${me ? `<span class="ck-me${face < 0 ? ' left' : ''}"></span>` : ''}</div>`;
    }
    board.innerHTML = html; mEl.textContent = moves;
  }
  function step(dx, dy) {
    if (lock) return; const nx = p.x + dx, ny = p.y + dy; if (dx) face = dx;
    if (isWall(nx, ny)) { api.note(150, .05, .03); return; }
    const bi = boxAt(nx, ny), snap = JSON.stringify({ boxes, p });
    if (bi >= 0) { const tx = nx + dx, ty = ny + dy; if (isWall(tx, ty) || boxAt(tx, ty) >= 0) { api.note(150, .05, .03); return; } boxes[bi] = { x: tx, y: ty }; api.sfx(goals.some(g => g.x === tx && g.y === ty) ? 'point' : 'tap'); } else api.note(480, .03, .02);
    undo.push(snap); if (undo.length > 400) undo.shift(); p = { x: nx, y: ny }; moves++; paint();
    if (boxes.every(c => goals.some(g => g.x === c.x && g.y === c.y))) {
      lock = true; solved++; const pts = 25 + level * 5; api.add(pts); api.sfx('win'); timeLeft = Math.min(TIME + 60, timeLeft + 45);
      const me = board.querySelector('.ck-me'); if (me) api.pop(me, '#3ddc84', 'Room clear! +' + pts);
      api.after(1100, () => { level++; build(); });
    }
  }
  function back() { if (lock || !undo.length) return; const s = JSON.parse(undo.pop()); boxes = s.boxes; p = s.p; moves = Math.max(0, moves - 1); api.note(330, .04, .03); paint(); }
  function reset() { if (lock) return; const s = JSON.parse(startState); boxes = s.boxes; p = s.p; undo = []; moves = 0; api.note(260, .06, .03); paint(); }
  api.key((k, e) => { const d = DIRS[k] || DIRS[k.toLowerCase()]; if (d) { e.preventDefault(); step(d[0], d[1]); } else if (k === 'z' || k === 'Z' || k === 'u' || k === 'U' || k === 'Backspace') back(); else if (k === 'r' || k === 'R') reset(); });
  api.on(wrap.querySelector('.ck-undo'), 'click', e => { back(); e.currentTarget.blur(); });
  api.on(wrap.querySelector('.ck-reset'), 'click', e => { reset(); e.currentTarget.blur(); });
  api.on(board, 'pointerdown', e => { down = [e.clientX, e.clientY, e.target.closest('.ck-c')]; });
  api.on(window, 'pointerup', e => {
    if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1], c = down[2]; down = null;
    if (Math.hypot(dx, dy) > 22) { if (Math.abs(dx) > Math.abs(dy)) step(Math.sign(dx), 0); else step(0, Math.sign(dy)); return; }
    if (!c) return; const ax = +c.dataset.x - p.x, ay = +c.dataset.y - p.y; if (!ax && !ay) return;
    if (Math.abs(ax) >= Math.abs(ay)) step(Math.sign(ax), 0); else step(0, Math.sign(ay));
  });
  api.on(window, 'pointercancel', () => { down = null; });
  api.probe = () => ({ N, p, boxes, goals, level, solved, lock, moves, sol, timeLeft });
  build();
  api.loop(dt => {
    if (lock && timeLeft > 0) return;
    timeLeft -= dt; bar.style.width = Math.max(0, Math.min(1, timeLeft / TIME) * 100) + '%'; sEl.textContent = Math.max(0, Math.ceil(timeLeft));
    if (timeLeft <= 0 && !lock) { lock = true; api.end(`You cleared ${solved} room${solved === 1 ? '' : 's'}. Keep crates away from corners unless a pad is there.`); }
  });
} });
