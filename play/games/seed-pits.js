/* Seed Pits · ZBZGames™ original take on the ancient sowing game. Pick a pit, sow its seeds one by one round the board, and bank more than the bot. */
ZBZ.register({ start(api) {
  // 0-5 your pits, 6 your bank, 7-12 the bot's pits, 13 the bot's bank; sowing runs upward through the numbers
  let b = [3, 3, 3, 3, 3, 3, 0, 3, 3, 3, 3, 3, 3, 0], turn = 0, lock = false, over = false, last = -1, plays = 0;
  const wrap = document.createElement('div');
  wrap.className = 'g-wrap sp-wrap';
  wrap.innerHTML = `<div class="g-bar"><span class="g-chip sp-me">You <b class="sp-a">0</b></span><span class="g-chip sp-bot">Bot <b class="sp-b">0</b></span></div><p class="g-msg" aria-live="polite">Pick one of your pits</p><div class="sp-board"><div class="sp-bank sp-bk1" data-i="13"></div><div class="sp-rows"><div class="sp-row sp-top"></div><div class="sp-row sp-low"></div></div><div class="sp-bank sp-bk0" data-i="6"></div></div><p class="g-sub">End in your bank to play again. End in your own empty pit to take the seeds across.</p>`;
  api.stage.appendChild(wrap);
  const msg = wrap.querySelector('.g-msg'), aEl = wrap.querySelector('.sp-a'), bEl = wrap.querySelector('.sp-b'), topRow = wrap.querySelector('.sp-top'), lowRow = wrap.querySelector('.sp-low');
  topRow.innerHTML = [12, 11, 10, 9, 8, 7].map(i => `<div class="sp-pit" data-i="${i}"></div>`).join('');
  lowRow.innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<button type="button" class="sp-pit sp-mine" data-i="${i}" aria-label="Your pit ${i + 1}"></button>`).join('');
  const el = i => wrap.querySelector(`[data-i="${i}"]`), mine = [0, 1, 2, 3, 4, 5].map(el);
  // play a pit on a copy of the board: returns the new board, where the last seed fell and whether the player goes again
  function sow(bd, pit, who) {
    const nb = bd.slice(), bank = who ? 13 : 6, skip = who ? 6 : 13; let n = nb[pit], i = pit; nb[pit] = 0;
    while (n > 0) { i = (i + 1) % 14; if (i === skip) continue; nb[i]++; n--; }
    const own = who ? i >= 7 && i <= 12 : i >= 0 && i <= 5; let took = 0;
    if (own && nb[i] === 1 && nb[12 - i] > 0) { took = nb[12 - i] + 1; nb[bank] += took; nb[i] = 0; nb[12 - i] = 0; }
    return { nb, end: i, again: i === bank, took };
  }
  const pits = who => (who ? [7, 8, 9, 10, 11, 12] : [0, 1, 2, 3, 4, 5]), moves = (bd, who) => pits(who).filter(i => bd[i] > 0);
  function sweep(bd) { const a = pits(0).reduce((s, i) => s + bd[i], 0), c = pits(1).reduce((s, i) => s + bd[i], 0); if (a && c) return false; bd[6] += a; bd[13] += c; pits(0).concat(pits(1)).forEach(i => { bd[i] = 0; }); return true; }
  function search(bd, who, depth) {
    const list = moves(bd, who); if (!list.length || !depth) { const e = bd.slice(); sweep(e); return e[13] - e[6]; }
    let best = who ? -1e9 : 1e9;
    for (const m of list) { const r = sow(bd, m, who), end = r.nb.slice(), done = sweep(end), v = done ? end[13] - end[6] : search(r.nb, r.again ? who : 1 - who, depth - 1); best = who ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
  function paint() {
    for (let i = 0; i < 14; i++) { const e = el(i), n = b[i], dots = Math.min(n, i === 6 || i === 13 ? 24 : 9); e.innerHTML = `<span class="sp-n">${n}</span><span class="sp-seeds">${'<i></i>'.repeat(dots)}</span>`; e.classList.toggle('last', i === last); }
    mine.forEach((e, i) => { e.disabled = lock || over || turn !== 0 || !b[i]; });
    aEl.textContent = b[6]; bEl.textContent = b[13];
  }
  function finish() {
    over = true; lock = true; paint(); const me = b[6], bot = b[13], win = me > bot, pts = win ? 60 + (me - bot) * 2 : me === bot ? 30 : me; api.score(pts); api.sfx(win ? 'win' : 'bad');
    api.after(900, () => api.end(win ? `You banked ${me} seeds to ${bot}.` : me === bot ? `${me} seeds each: a draw.` : `The bot banked ${bot} to your ${me}. Moves that end in your bank give you another go.`));
  }
  function play(pit, who) {
    const r = sow(b, pit, who); b = r.nb; last = r.end; plays++; api.sfx(r.took ? 'star' : r.again ? 'point' : 'tap'); if (r.took) api.pop(el(who ? 13 : 6), who ? '#ff5ea8' : '#56e0ff', '+' + r.took);
    if (sweep(b)) { paint(); finish(); return; }
    if (!r.again) turn = 1 - turn;
    if (turn === 0) { lock = false; msg.textContent = r.again ? 'In the bank: go again!' : 'Your turn'; paint(); }
    else { lock = true; msg.textContent = r.again ? 'The bot goes again' : 'The bot is thinking'; paint(); api.after(700, botMove); }
  }
  function botMove() {
    const list = moves(b, 1); let best = list[0], top = -1e9;
    for (const m of list) { const r = sow(b, m, 1), end = r.nb.slice(), done = sweep(end), v = (done ? end[13] - end[6] : search(r.nb, r.again ? 1 : 0, 3)) + Math.random() * .4; if (v > top) { top = v; best = m; } }
    play(best, 1);
  }
  function press(i) { if (lock || over || turn !== 0 || !b[i]) return; play(i, 0); }
  api.on(lowRow, 'click', e => { const p = e.target.closest('.sp-mine'); if (p) press(+p.dataset.i); });
  api.cursor(() => mine, () => 6, i => press(i));
  api.key(k => { if (k >= '1' && k <= '6') press(+k - 1); });
  api.probe = () => ({ b: b.slice(), turn, lock, over, plays, moves: turn === 0 && !lock ? moves(b, 0) : [] });
  paint();
} });
