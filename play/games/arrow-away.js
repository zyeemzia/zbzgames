/* Arrow Away · ZBZGames™ original. Every tile flies off in the way its arrow points, but only if nothing is in its path. Find the right order and clear the board. */
ZBZ.register({ start(api) {
  const D = [[0, -1, '↑'], [1, 0, '→'], [0, 1, '↓'], [-1, 0, '←']];
  let N = 4, tiles = [], hearts = 3, level = 0, lock = false, clean = true, cleared = 0;
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap aa-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip">Board <b class="aa-l">1</b></span><span class="g-chip">Left <b class="aa-n">0</b></span><span class="g-chip aa-h">♥♥♥</span></div><p class="g-msg" aria-live="polite">Tap a tile with a clear path</p><div class="aa-board"></div>`;
  api.stage.appendChild(wrap);
  const board = wrap.querySelector('.aa-board'), msg = wrap.querySelector('.g-msg'), lEl = wrap.querySelector('.aa-l'), nEl = wrap.querySelector('.aa-n'), hEl = wrap.querySelector('.aa-h');
  const at = (x, y) => tiles.find(t => !t.gone && t.x === x && t.y === y);
  const blocker = t => { const [dx, dy] = D[t.d]; let x = t.x + dx, y = t.y + dy; while (x >= 0 && y >= 0 && x < N && y < N) { const o = at(x, y); if (o) return o; x += dx; y += dy; } return null; };
  function build() {
    N = Math.min(7, 4 + Math.floor(level / 2)); tiles = []; clean = true;
    const spots = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) spots.push([x, y]);
    spots.sort(() => Math.random() - .5);
    const want = Math.round(N * N * Math.min(.92, .7 + level * .03));
    for (const [x, y] of spots) {
      if (tiles.length >= want) break;
      const dirs = [0, 1, 2, 3].sort(() => Math.random() - .5);
      // prefer a long way out, so tiles lean on each other
      dirs.sort((a, c) => { const len = d => { const [dx, dy] = D[d]; return dx ? (dx > 0 ? N - 1 - x : x) : (dy > 0 ? N - 1 - y : y); }; return len(c) - len(a) + (Math.random() - .5) * 2; });
      for (const d of dirs) { const t = { x, y, d, gone: false }; if (!blocker(t)) { tiles.push(t); break; } }
    }
    board.style.setProperty('--n', N);
    let html = ''; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = tiles.findIndex(t => t.x === x && t.y === y); html += i < 0 ? `<span class="aa-e"></span>` : `<button type="button" class="aa-t" data-i="${i}" style="--hue:${(api.hue + tiles[i].d * 55) % 360}" aria-label="Arrow ${['up', 'right', 'down', 'left'][tiles[i].d]}">${D[tiles[i].d][2]}</button>`; }
    board.innerHTML = html; lEl.textContent = level + 1; nEl.textContent = tiles.length; lock = false; msg.textContent = 'Tap a tile with a clear path';
  }
  function press(i) {
    const t = tiles[i], el = board.querySelector(`[data-i="${i}"]`); if (lock || !t || t.gone || !el) return;
    const blk = blocker(t);
    if (blk) {
      hearts--; clean = false; hEl.textContent = '♥'.repeat(Math.max(0, hearts)) || '–'; api.sfx('bad'); msg.textContent = 'Blocked! Clear the tile in its way first';
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      const be = board.querySelector(`[data-i="${tiles.indexOf(blk)}"]`); if (be) { be.classList.remove('warn'); void be.offsetWidth; be.classList.add('warn'); }
      if (hearts <= 0) { lock = true; api.after(600, () => api.end(`You cleared ${cleared} board${cleared === 1 ? '' : 's'}. Start with the tiles that point straight off the edge.`)); }
      return;
    }
    t.gone = true; const [dx, dy] = D[t.d], left = tiles.filter(o => !o.gone).length;
    el.style.setProperty('--dx', dx); el.style.setProperty('--dy', dy); el.classList.add('fly'); el.disabled = true;
    api.add(2); api.note(500 + (tiles.length - left) * 22, .08, .05); nEl.textContent = left; msg.textContent = left ? 'Nice. What is free now?' : 'Board clear!';
    if (!left) {
      lock = true; cleared++; const pts = 15 + (clean ? 10 : 0); api.add(pts); api.sfx('win'); api.pop(board, '#3ddc84', (clean ? 'Flawless! +' : 'Clear! +') + pts);
      api.after(1000, () => { level++; build(); });
    }
  }
  api.on(board, 'click', e => { const b = e.target.closest('.aa-t'); if (b) { press(+b.dataset.i); b.blur(); } });
  api.cursor(() => [...board.children], () => N, (i, el) => { if (el.dataset.i !== undefined) press(+el.dataset.i); });
  api.probe = () => ({ N, hearts, level, lock, cleared, tiles: tiles.map((t, i) => ({ i, x: t.x, y: t.y, d: t.d, gone: t.gone, free: !t.gone && !blocker(t) })) });
  build();
} });
