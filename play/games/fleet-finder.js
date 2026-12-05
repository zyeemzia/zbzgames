/* Fleet Finder · ZBZGames™ original. A strategy hunt: the bot's ships hide on its sea and yours on your own. Take turns scanning a square. Find every ship before the bot finds yours. */
ZBZ.register({ start(api) {
  const N = 7, SHIPS = [4, 3, 2, 2];
  const lay = () => {
    for (;;) {
      const g = Array(N * N).fill(0), ships = []; let ok = true;
      for (const len of SHIPS) {
        let placed = false;
        for (let tries = 0; tries < 80 && !placed; tries++) {
          const hz = Math.random() < .5, x = Math.floor(Math.random() * (hz ? N - len + 1 : N)), y = Math.floor(Math.random() * (hz ? N : N - len + 1)), cells = [];
          for (let k = 0; k < len; k++) cells.push((y + (hz ? 0 : k)) * N + x + (hz ? k : 0));
          // ships never touch, not even at a corner
          const clear = cells.every(c => { const cx = c % N, cy = Math.floor(c / N); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = cx + dx, ny = cy + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N && g[ny * N + nx]) return false; } return true; });
          if (clear) { cells.forEach(c => { g[c] = ships.length + 1; }); ships.push({ cells, hits: 0 }); placed = true; }
        }
        if (!placed) { ok = false; break; }
      }
      if (ok) return { g, ships };
    }
  };
  const foe = lay(), mine = lay(), shotA = Array(N * N).fill(0), shotB = Array(N * N).fill(0);
  let lock = false, turns = 0, queue = [];
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap fn-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip">Bot ships <b class="fn-a">${SHIPS.length}</b></span><span class="g-chip">Your ships <b class="fn-b">${SHIPS.length}</b></span></div><p class="g-msg" aria-live="polite">Tap a square to scan the bot's sea</p><div class="fn-sea fn-foe" style="--n:${N}"></div><div class="fn-row"><span class="g-sub">Your sea</span><div class="fn-sea fn-mine" style="--n:${N}"></div></div>`;
  api.stage.appendChild(wrap);
  const foeEl = wrap.querySelector('.fn-foe'), mineEl = wrap.querySelector('.fn-mine'), msg = wrap.querySelector('.g-msg'), aEl = wrap.querySelector('.fn-a'), bEl = wrap.querySelector('.fn-b');
  foeEl.innerHTML = shotA.map((_, i) => `<button type="button" class="fn-c" data-i="${i}" aria-label="Square ${i % N + 1}, ${Math.floor(i / N) + 1}"></button>`).join('');
  mineEl.innerHTML = mine.g.map(v => `<i class="fn-m${v ? ' ship' : ''}"></i>`).join('');
  const cells = [...foeEl.children], own = [...mineEl.children];
  const afloat = side => side.ships.filter(s => s.hits < s.cells.length).length;
  function finish(win) {
    lock = true; const sunk = SHIPS.length - afloat(foe);
    api.score(sunk * 15 + (win ? 40 + Math.max(0, 30 - turns) * 2 : 0)); api.sfx(win ? 'win' : 'bad');
    foe.ships.forEach(s => s.cells.forEach(c => { if (!shotA[c]) cells[c].classList.add('shown'); }));
    api.after(900, () => api.end(win ? `You found the whole fleet in ${turns} scans. ${turns <= 26 ? 'Sharp hunting!' : 'Follow each hit along its line to finish the ship.'}` : `The bot found your fleet first. You sank ${sunk} of ${SHIPS.length}. After a hit, scan the squares beside it.`));
  }
  function botTurn() {
    // finish a ship it has hit, otherwise scan a chequer pattern
    let i = -1; while (queue.length && i < 0) { const c = queue.shift(); if (!shotB[c]) i = c; }
    if (i < 0) { const open = shotB.map((v, k) => v ? -1 : k).filter(k => k >= 0), chq = open.filter(k => (k % N + Math.floor(k / N)) % 2 === 0); i = api.pick(chq.length ? chq : open); }
    shotB[i] = 1; const id = mine.g[i];
    if (id) {
      const s = mine.ships[id - 1]; s.hits++; own[i].classList.add('hit'); api.note(180, .12, .05);
      const x = i % N, y = Math.floor(i / N); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N && !shotB[ny * N + nx]) queue.push(ny * N + nx); });
      if (s.hits === s.cells.length) { s.cells.forEach(c => own[c].classList.add('sunk')); queue = queue.filter(c => !s.cells.some(k => Math.abs(k % N - c % N) <= 1 && Math.abs(Math.floor(k / N) - Math.floor(c / N)) <= 1)); msg.textContent = 'The bot sank one of your ships!'; }
      else msg.textContent = 'The bot hit one of your ships';
      bEl.textContent = afloat(mine); if (!afloat(mine)) { finish(false); return; }
    } else { own[i].classList.add('miss'); msg.textContent = 'The bot missed. Your scan'; }
    lock = false;
  }
  function press(i) {
    if (lock || shotA[i]) return; turns++; shotA[i] = 1; const id = foe.g[i], el = cells[i]; el.disabled = true;
    if (id) {
      const s = foe.ships[id - 1]; s.hits++; el.classList.add('hit'); api.add(3);
      if (s.hits === s.cells.length) { s.cells.forEach(c => cells[c].classList.add('sunk')); api.add(10); api.sfx('star'); api.pop(el, '#ffd23f', 'Ship found!'); msg.textContent = `A ${s.cells.length}-square ship is found!`; aEl.textContent = afloat(foe); if (!afloat(foe)) { finish(true); return; } }
      else { api.sfx('point'); api.pop(el, '#ff5ea8'); msg.textContent = 'A hit! Scan beside it'; }
    } else { el.classList.add('miss'); api.note(300, .06, .03); msg.textContent = 'Only water there'; }
    lock = true; api.after(620, botTurn);
  }
  api.on(foeEl, 'click', e => { const c = e.target.closest('.fn-c'); if (c) { press(+c.dataset.i); c.blur(); } });
  api.cursor(() => cells, () => N, i => press(i));
  api.probe = () => ({ N, lock, turns, foe: foe.g.slice(), shot: shotA.slice(), left: afloat(foe), mine: afloat(mine) });
} });
