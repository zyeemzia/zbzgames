/* Twin Maze · ZBZGames™ original. Two orbs in two mazes move together, but the pink one mirrors you. Bring both home at the same moment. */
ZBZ.register({ start(api) {
  const N = 6, I = (x, y) => y * N + x;
  let wa, wb, a, b, ga, gb, a0, b0, room = 0, moves = 0, par = 0, left = 120, lock = false, over = false;
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap tm-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip">Room <b class="tm-room">1</b></span><span class="g-chip">Time <b class="tm-time">120</b></span><span class="g-chip">Moves <b class="tm-moves">0</b></span></div><p class="g-msg" aria-live="polite">Swipe: blue follows you, pink mirrors</p><div class="tm-pair"><div class="tm-board tm-a"></div><div class="tm-board tm-b"></div></div><div class="g-bar"><button type="button" class="g-btn tm-reset">Start again</button></div>`;
  api.stage.appendChild(wrap);
  const A = wrap.querySelector('.tm-a'), B = wrap.querySelector('.tm-b'), msg = wrap.querySelector('.g-msg'), roomEl = wrap.querySelector('.tm-room'), timeEl = wrap.querySelector('.tm-time'), movesEl = wrap.querySelector('.tm-moves');
  const cell = () => Array.from({ length: N * N }, () => '<div class="tm-c"><i></i></div>').join('');
  A.innerHTML = cell(); B.innerHTML = cell(); const ca = [...A.children], cb = [...B.children];
  const step = (walls, p, dx, dy) => { const x = p % N + dx, y = Math.floor(p / N) + dy; return x < 0 || y < 0 || x >= N || y >= N || walls[I(x, y)] ? p : I(x, y); };
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function solve(sa, sb) {
    const start = sa * 64 + sb, seen = new Map([[start, 0]]), q = [start];
    while (q.length) { const s = q.shift(), pa = s >> 6, pb = s & 63, d = seen.get(s); if (pa === ga && pb === gb) return d; for (const [dx, dy] of DIRS) { const n = step(wa, pa, dx, dy) * 64 + step(wb, pb, -dx, dy); if (!seen.has(n)) { seen.set(n, d + 1); q.push(n); } } }
    return -1;
  }
  function build() {
    let best = null; const want = Math.min(16, 6 + room * 2);
    for (let tries = 0; tries < 140 || !best; tries++) {
      const mk = () => Array.from({ length: N * N }, () => Math.random() < .2 + Math.min(.08, room * .02)), free = wl => { let p; do { p = Math.floor(Math.random() * N * N); } while (wl[p]); return p; };
      wa = mk(); wb = mk(); a = free(wa); b = free(wb); do { ga = free(wa); } while (ga === a); do { gb = free(wb); } while (gb === b);
      const d = solve(a, b); if (d < 3) continue;
      if (!best || Math.abs(d - want) < Math.abs(best.d - want)) best = { wa, wb, a, b, ga, gb, d };
      if (best.d === want) break;
    }
    ({ wa, wb, a, b, ga, gb } = best); par = best.d; a0 = a; b0 = b; moves = 0; lock = false; paint();
    msg.textContent = `Both home in ${par} moves or so`;
  }
  function paint() {
    ca.forEach((el, i) => { el.className = 'tm-c' + (wa[i] ? ' wall' : '') + (i === ga ? ' goal' : '') + (i === a ? ' orb' : '') + (i === a && i === ga ? ' home' : ''); });
    cb.forEach((el, i) => { el.className = 'tm-c' + (wb[i] ? ' wall' : '') + (i === gb ? ' goal' : '') + (i === b ? ' orb' : '') + (i === b && i === gb ? ' home' : ''); });
    roomEl.textContent = room + 1; movesEl.textContent = moves; timeEl.textContent = Math.max(0, Math.ceil(left));
  }
  function go(dx, dy) {
    if (lock || over) return; const na = step(wa, a, dx, dy), nb = step(wb, b, -dx, dy);
    if (na === a && nb === b) { api.note(170, .05, .03); return; }
    a = na; b = nb; moves++; api.sfx('tap'); paint();
    if (a === ga && b === gb) {
      lock = true; const pts = 25 + Math.max(0, 10 - (moves - par)); api.add(pts); api.sfx('win'); api.pop(ca[a], '#56e0ff', '+' + pts); api.pop(cb[b], '#ff5ea8');
      room++; left = Math.min(180, left + 30); msg.textContent = 'Both home!'; api.after(800, build);
    }
  }
  api.key((k, e) => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1], d: [1, 0], a: [-1, 0], s: [0, 1], w: [0, -1] }[k]; if (d) { e.preventDefault(); go(d[0], d[1]); } else if (k === 'r' || k === 'R') reset(); });
  function reset() { if (lock || over) return; a = a0; b = b0; moves = 0; api.sfx('tap'); paint(); }
  api.on(wrap.querySelector('.tm-reset'), 'click', reset);
  let down = null;
  api.on(api.stage, 'pointerdown', e => { if (!e.target.closest('button')) down = [e.clientX, e.clientY]; });
  api.on(window, 'pointerup', e => {
    if (!down) return; let dx = e.clientX - down[0], dy = e.clientY - down[1]; const s = down; down = null;
    if (Math.hypot(dx, dy) < 18) { const r = wrap.querySelector('.tm-pair').getBoundingClientRect(); dx = s[0] - (r.left + r.width / 2); dy = s[1] - (r.top + r.height / 2); if (Math.hypot(dx, dy) < 12) return; }
    if (Math.abs(dx) > Math.abs(dy)) go(Math.sign(dx), 0); else go(0, Math.sign(dy));
  });
  api.on(window, 'pointercancel', () => { down = null; });
  api.every(250, () => { if (over || lock) return; left -= .25; timeEl.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) { over = true; api.sfx('bad'); api.end(`You brought the twins home ${room} time${room === 1 ? '' : 's'}. A wall can hold one orb still while the other catches up.`); } });
  api.probe = () => ({ N, a, b, ga, gb, wa, wb, room, lock, par, moves, left });
  build();
} });
