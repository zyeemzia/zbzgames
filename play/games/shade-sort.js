/* Shade Sort · ZBZGames™ original. A smooth wash of colour has been shuffled. Swap the tiles until every shade flows into the next. */
ZBZ.register({ start(api) {
  let cols = 4, rows = 5, cur = [], colours = [], fixed = new Set(), sel = -1, swaps = 0, min = 0, level = 0, left = 150, lock = false, over = false;
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap sd-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip">Board <b class="sd-lv">1</b></span><span class="g-chip">Time <b class="sd-time">150</b></span><span class="g-chip">Swaps <b class="sd-sw">0</b></span></div><p class="g-msg" aria-live="polite">Tap two tiles to swap them</p><div class="sd-board"></div><p class="g-sub">Tiles with a dot are already home.</p>`;
  api.stage.appendChild(wrap);
  const board = wrap.querySelector('.sd-board'), msg = wrap.querySelector('.g-msg'), lvEl = wrap.querySelector('.sd-lv'), timeEl = wrap.querySelector('.sd-time'), swEl = wrap.querySelector('.sd-sw');
  const hsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0) * 255, f(8) * 255, f(4) * 255]; };
  function build() {
    cols = level < 1 ? 4 : level < 3 ? 5 : 6; rows = cols + 1; const n = cols * rows, h0 = Math.random() * 360;
    const corner = [hsl(h0, .85, .62), hsl((h0 + 70 + Math.random() * 40) % 360, .9, .6), hsl((h0 + 200 + Math.random() * 50) % 360, .85, .5), hsl((h0 + 280 + Math.random() * 30) % 360, .8, .72)];
    colours = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const u = x / (cols - 1), v = y / (rows - 1); colours.push([0, 1, 2].map(k => Math.round((corner[0][k] * (1 - u) + corner[1][k] * u) * (1 - v) + (corner[2][k] * (1 - u) + corner[3][k] * u) * v))); }
    fixed = new Set([0, cols - 1, n - cols, n - 1]); if (level < 2) { fixed.add(Math.floor(rows / 2) * cols); fixed.add(Math.floor(rows / 2) * cols + cols - 1); }
    const loose = [...Array(n).keys()].filter(i => !fixed.has(i)); let mix;
    do { mix = loose.slice().sort(() => Math.random() - .5); } while (mix.some((v, k) => v === loose[k]) && loose.length > 3 && Math.random() < .9);
    cur = [...Array(n).keys()]; loose.forEach((p, k) => { cur[p] = mix[k]; });
    // fewest swaps = tiles out of place minus the number of loops they form
    const seen = new Set(); let loops = 0, out = 0; for (let i = 0; i < n; i++) if (cur[i] !== i && !seen.has(i)) { loops++; let j = i; while (!seen.has(j)) { seen.add(j); out++; j = cur[j]; } } min = out - loops; if (!min) return build();
    board.style.setProperty('--n', cols); board.innerHTML = cur.map((_, i) => `<button type="button" class="sd-t" data-i="${i}" aria-label="Tile ${i + 1}"></button>`).join('');
    sel = -1; swaps = 0; lock = false; paint(); msg.textContent = 'Tap two tiles to swap them';
  }
  const cells = () => [...board.children];
  function paint() {
    cells().forEach((el, i) => { const c = colours[cur[i]]; el.style.background = `rgb(${c[0]},${c[1]},${c[2]})`; el.className = 'sd-t' + (fixed.has(i) ? ' fix' : '') + (i === sel ? ' sel' : '') + (!fixed.has(i) && cur[i] === i ? ' ok' : ''); el.disabled = fixed.has(i); });
    lvEl.textContent = level + 1; swEl.textContent = swaps; timeEl.textContent = Math.max(0, Math.ceil(left));
  }
  function press(i) {
    if (lock || over || fixed.has(i)) return;
    if (sel < 0) { sel = i; api.sfx('tap'); paint(); return; }
    if (sel === i) { sel = -1; paint(); return; }
    const j = sel; sel = -1; [cur[i], cur[j]] = [cur[j], cur[i]]; swaps++; paint();
    const home = (cur[i] === i ? 1 : 0) + (cur[j] === j ? 1 : 0); if (home) { api.note(520 + home * 140, .07, .04); cells()[cur[i] === i ? i : j].classList.add('snap'); } else api.sfx('tap');
    if (cur.every((v, k) => v === k)) {
      lock = true; const pts = 30 + Math.max(0, 20 - (swaps - min) * 2); api.add(pts); api.sfx('win'); api.pop(board, '#ffd23f', '+' + pts); board.classList.add('done');
      msg.textContent = swaps === min ? 'Perfect: the fewest swaps!' : 'Every shade is home'; level++; left = Math.min(240, left + 45);
      api.after(1300, () => { board.classList.remove('done'); build(); });
    }
  }
  api.on(board, 'click', e => { const el = e.target.closest('.sd-t'); if (el) press(+el.dataset.i); });
  api.cursor(cells, () => cols, i => press(i));
  api.every(250, () => { if (over || lock) return; left -= .25; timeEl.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) { over = true; api.sfx('bad'); api.end(`You sorted ${level} board${level === 1 ? '' : 's'}. Start from the dotted corners and work along the edges.`); } });
  api.probe = () => ({ cur: cur.slice(), fixed: [...fixed], sel, level, lock, cols, rows, min, swaps });
  build();
} });
