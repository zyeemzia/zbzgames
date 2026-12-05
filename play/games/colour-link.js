/* Colour Link · ZBZGames™ original. Join each pair of dots with a path of its own colour. Paths may not cross, and a full board earns a bonus. */
ZBZ.register({ start(api) {
  const COLS = ['#ff5470', '#56e0ff', '#ffd23f', '#3ddc84', '#a78bfa', '#ff9f43', '#ff7db8'];
  let N = 5, sol = [], ends = [], paths = [], draw = -1, level = 0, left = 150, lock = false, over = false, kb = -1, cells = [];
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap cl-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip">Board <b class="cl-lv">1</b></span><span class="g-chip">Time <b class="cl-time">150</b></span><span class="g-chip">Linked <b class="cl-done">0</b></span></div><p class="g-msg" aria-live="polite">Drag from a dot to its twin</p><div class="cl-board"></div><div class="g-bar"><button type="button" class="g-btn cl-clear">Clear</button></div>`;
  api.stage.appendChild(wrap);
  const board = wrap.querySelector('.cl-board'), msg = wrap.querySelector('.g-msg'), lvEl = wrap.querySelector('.cl-lv'), timeEl = wrap.querySelector('.cl-time'), doneEl = wrap.querySelector('.cl-done');
  const X = i => i % N, Y = i => Math.floor(i / N), near = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b)) === 1;
  function build() {
    N = level < 2 ? 5 : level < 5 ? 6 : 7;
    // a random path through every square, then cut into pieces: each piece is one colour's answer
    let p = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) p.push(y * N + (y % 2 ? N - 1 - x : x));
    for (let k = 0; k < N * N * 12; k++) {
      const tail = Math.random() < .5, end = tail ? p[p.length - 1] : p[0], nb = p.filter((c, i) => near(c, end) && (tail ? i < p.length - 2 : i > 1)); if (!nb.length) continue;
      const i = p.indexOf(api.pick(nb)); p = tail ? p.slice(0, i + 1).concat(p.slice(i + 1).reverse()) : p.slice(0, i).reverse().concat(p.slice(i));
    }
    const k = N === 5 ? 5 : N === 6 ? 6 : 7; let cuts;
    do { cuts = new Set(); while (cuts.size < k - 1) cuts.add(3 + Math.floor(Math.random() * (N * N - 5))); cuts = [...cuts].sort((a, b) => a - b); } while (cuts.some((c, i) => c - (i ? cuts[i - 1] : 0) < 3) || N * N - cuts[cuts.length - 1] < 3);
    sol = []; let from = 0; for (const c of cuts.concat(N * N)) { sol.push(p.slice(from, c)); from = c; }
    ends = sol.map(s => [s[0], s[s.length - 1]]); paths = sol.map(() => []); draw = -1; lock = false;
    board.style.setProperty('--n', N); board.innerHTML = Array.from({ length: N * N }, () => '<div class="cl-c"><i class="u"></i><i class="d"></i><i class="l"></i><i class="r"></i><b></b></div>').join(''); cells = [...board.children];
    paint(); msg.textContent = 'Drag from a dot to its twin';
  }
  const full = c => paths[c].length > 1 && ends[c].includes(paths[c][0]) && ends[c].includes(paths[c][paths[c].length - 1]);
  const endOf = i => ends.findIndex(e => e.includes(i)), owner = i => paths.findIndex(q => q.includes(i));
  function paint() {
    cells.forEach((el, i) => {
      const e = endOf(i), o = owner(i), c = e >= 0 ? e : o; let cls = 'cl-c' + (e >= 0 ? ' dot' : '') + (o >= 0 ? ' on' : '') + (i === kb ? ' kb' : '') + (o >= 0 && o === draw ? ' live' : '') + (e >= 0 && full(e) ? ' full' : '');
      if (o >= 0) { const q = paths[o], k = q.indexOf(i); for (const j of [q[k - 1], q[k + 1]]) if (j !== undefined) cls += j === i - N ? ' u' : j === i + N ? ' d' : j === i - 1 ? ' l' : ' r'; }
      el.className = cls; el.style.setProperty('--c', c >= 0 ? COLS[c] : 'transparent');
    });
    lvEl.textContent = level + 1; doneEl.textContent = paths.filter((_, c) => full(c)).length + '/' + paths.length; timeEl.textContent = Math.max(0, Math.ceil(left));
  }
  function begin(i) {
    if (lock || over) return; const e = endOf(i), o = owner(i);
    if (e >= 0) { paths[e] = [i]; draw = e; api.note(420 + e * 40, .05, .03); }
    else if (o >= 0) { paths[o] = paths[o].slice(0, paths[o].indexOf(i) + 1); draw = o; }
    else draw = -1;
    paint();
  }
  function extend(i) {
    if (draw < 0 || lock || over) return; const q = paths[draw], last = q[q.length - 1]; if (i === last || i < 0 || i >= N * N) return;
    if (q.length > 1 && i === q[q.length - 2]) { q.pop(); paint(); return; }
    const at = q.indexOf(i); if (at >= 0) { paths[draw] = q.slice(0, at + 1); paint(); return; }
    if (!near(i, last) || (q.length > 1 && ends[draw].includes(last))) return;
    const e = endOf(i); if (e >= 0 && e !== draw) return;
    const o = owner(i); if (o >= 0 && o !== draw) paths[o] = paths[o].slice(0, paths[o].indexOf(i));
    q.push(i); api.note(420 + draw * 40 + q.length * 8, .03, .025); if (full(draw)) api.sfx('point');
    paint();
  }
  function drop() {
    if (draw < 0) return; draw = -1; paint();
    if (paths.every((_, c) => full(c))) {
      lock = true; const all = paths.reduce((s, q) => s + q.length, 0) === N * N, pts = 20 + (all ? 10 : 0); api.add(pts); api.sfx('win'); api.pop(board, '#3ddc84', '+' + pts);
      msg.textContent = all ? 'Every square filled: bonus!' : 'All linked'; level++; left = Math.min(240, left + 40); api.after(1100, build);
    }
  }
  const hit = e => { const r = board.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
  api.on(board, 'pointerdown', e => { e.preventDefault(); kb = -1; const i = hit(e); if (i >= 0) begin(i); });
  api.on(window, 'pointermove', e => { if (draw < 0 || kb >= 0) return; const i = hit(e); if (i < 0) return; let last = paths[draw][paths[draw].length - 1], guard = 0;
    // a fast finger can skip squares: walk toward it one square at a time
    while (i !== last && guard++ < 12) { const dx = Math.sign(X(i) - X(last)), dy = Math.sign(Y(i) - Y(last)), n = Math.abs(X(i) - X(last)) >= Math.abs(Y(i) - Y(last)) && dx ? last + dx : last + dy * N; extend(n); const now = paths[draw] && paths[draw][paths[draw].length - 1]; if (draw < 0 || now === last) break; last = now; } });
  api.on(window, 'pointerup', () => { if (kb < 0) drop(); }); api.on(window, 'pointercancel', () => { if (kb < 0) drop(); });
  api.key((k, e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: N, ArrowUp: -N }[k];
    if (d !== undefined) { e.preventDefault(); if (kb < 0) { kb = 0; paint(); return; } const n = kb + d; if (n < 0 || n >= N * N || (Math.abs(d) === 1 && Y(n) !== Y(kb))) return; if (draw >= 0) { extend(n); if (draw >= 0 && paths[draw][paths[draw].length - 1] === n) kb = n; } else kb = n; paint(); }
    else if ((k === 'Enter' || k === ' ') && kb >= 0) { e.preventDefault(); if (draw >= 0) drop(); else begin(kb); }
  });
  api.on(wrap.querySelector('.cl-clear'), 'click', () => { if (lock || over) return; paths = paths.map(() => []); draw = -1; api.sfx('tap'); paint(); });
  api.every(250, () => { if (over || lock) return; left -= .25; timeEl.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) { over = true; api.sfx('bad'); api.end(`You linked ${level} board${level === 1 ? '' : 's'}. Run the outer pairs along the edge to leave the middle free.`); } });
  api.probe = () => ({ N, sol: sol.map(s => s.slice()), ends, paths: paths.map(q => q.slice()), linked: paths.filter((_, c) => full(c)).length, level, lock, draw });
  build();
} });
