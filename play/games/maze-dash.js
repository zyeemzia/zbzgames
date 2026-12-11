/* Maze Dash · ZBZGames™ original. Race through a fresh maze to the star before the clock runs out. Each maze is bigger. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const TIME = 45, N = 1, E = 2, S = 4, Wb = 8;
  const DIR = { up: [0, -1, N], right: [1, 0, E], down: [0, 1, S], left: [-1, 0, Wb] }, BACK = { 1: S, 2: Wb, 4: N, 8: E };
  let cols = 6, rows = 8, open = new Uint8Array(1), at = 0, exit = 0, gem = -1, level = 1, timeLeft = TIME, lock = false, px = 0, py = 0, seen = new Set(), down = null, G = { ox: 0, oy: 0, c: 1 }, pulse = 0;
  function gen() {
    const W = w(), H = h();
    if (W > H) { rows = Math.min(11, 4 + level); cols = Math.max(5, Math.min(22, Math.floor((W - 20) / ((H - 80) / rows)))); }
    else { cols = Math.min(12, 5 + level); rows = Math.max(5, Math.min(20, Math.floor((H - 80) / ((W - 20) / cols)))); }
    open = new Uint8Array(cols * rows);
    // carve passages with a wandering path that backs up at dead ends
    const done = new Uint8Array(cols * rows), stack = [0]; done[0] = 1;
    while (stack.length) {
      const i = stack[stack.length - 1], x = i % cols, y = Math.floor(i / cols), opts = [];
      for (const k in DIR) { const [dx, dy, bit] = DIR[k], nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !done[ny * cols + nx]) opts.push([ny * cols + nx, bit]); }
      if (!opts.length) { stack.pop(); continue; }
      const [j, bit] = opts[Math.floor(Math.random() * opts.length)];
      open[i] |= bit; open[j] |= BACK[bit]; done[j] = 1; stack.push(j);
    }
    at = 0; exit = cols * rows - 1; px = 0; py = 0; seen = new Set([0]);
    const ends = []; for (let i = 1; i < exit; i++) if ([N, E, S, Wb].filter(b => open[i] & b).length === 1) ends.push(i);
    gem = ends.length ? api.pick(ends) : -1;
  }
  function go(name) {
    if (lock || !api.alive) return;
    const [dx, dy, bit] = DIR[name]; let moved = 0;
    while (open[at] & bit) {
      at += dx + dy * cols; moved++; seen.add(at);
      if (at === gem) { gem = -1; api.add(3); api.sfx('star'); api.fx.text(G.ox + (at % cols + .5) * G.c, G.oy + (Math.floor(at / cols) + .5) * G.c - 12, '+3', '#56e0ff', 20); }
      if (at === exit) break;
      if ([N, E, S, Wb].filter(b => open[at] & b).length > 2) break;       // stop where the way splits
    }
    if (!moved) return;
    api.note(330 + Math.min(12, moved) * 22, .09, .05);
    if (at === exit) {
      lock = true; pulse = 1;
      const pts = 10 + level * 2;
      api.add(pts); api.sfx('win'); timeLeft = Math.min(60, timeLeft + 8 + level);
      api.fx.burst(G.ox + (exit % cols + .5) * G.c, G.oy + (rows - .5) * G.c, '#ffd23f', 28, 240);
      api.fx.text(w() / 2, G.oy + rows * G.c / 2, '+' + pts, '#ffd23f', 30);
      api.after(800, () => { level++; gen(); lock = false; });
    }
  }
  api.key((k, e) => {
    const name = { ArrowUp: 'up', w: 'up', W: 'up', ArrowRight: 'right', d: 'right', D: 'right', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left' }[k];
    if (name && !e.repeat) go(name);
  });
  api.on(api.stage, 'pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  api.on(window, 'pointerup', e => {
    if (!down) return;
    let dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) < 22) {      // a tap: head towards the finger
      const r = api.stage.getBoundingClientRect();
      dx = e.clientX - r.left - (G.ox + (px + .5) * G.c); dy = e.clientY - r.top - (G.oy + (py + .5) * G.c);
    }
    down = null;
    go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
  api.probe = () => ({ cols, rows, open: [...open], at, exit, level, lock });
  gen();
  api.loop(dt => {
    const W = w(), H = h(), c = Math.floor(Math.min((W - 20) / cols, (H - 80) / rows)), ox = (W - c * cols) / 2, oy = 66 + (H - 66 - c * rows) / 2;
    G = { ox, oy, c };
    if (!lock) timeLeft -= dt;
    pulse = Math.max(0, pulse - dt * 1.4);
    const tx = at % cols, ty = Math.floor(at / cols), ease = Math.min(1, dt * 20);
    px += (tx - px) * ease; py += (ty - py) * ease;
    api.bg(ctx, W, H);
    ctx.font = '700 18px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.fillStyle = api.c.ink;
    ctx.textAlign = 'left'; ctx.fillText('Maze ' + level, 16, 24);
    ctx.textAlign = 'right'; ctx.fillText(Math.max(0, Math.ceil(timeLeft)) + 's', W - 16, 24);
    ctx.fillStyle = api.c.dark ? 'rgba(255,255,255,.1)' : 'rgba(20,30,90,.1)'; api.rr(ctx, 16, 42, W - 32, 8, 4); ctx.fill();
    const k = Math.max(0, timeLeft / 60);
    ctx.fillStyle = timeLeft > 20 ? '#3ddc84' : timeLeft > 9 ? '#ffd23f' : '#ff5470'; api.rr(ctx, 16, 42, Math.max(8, (W - 32) * Math.min(1, k)), 8, 4); ctx.fill();
    // the garden: a framed lawn with mown stripes and a few daisies
    const dk = api.c.dark, bw = c * cols, bh = c * rows, T = api.time();
    ctx.fillStyle = 'rgba(0,0,0,.3)'; api.rr(ctx, ox - 6, oy - 1, bw + 12, bh + 11, 9); ctx.fill();
    const lawn = ctx.createLinearGradient(0, oy, 0, oy + bh); lawn.addColorStop(0, dk ? '#14442f' : '#a3e591'); lawn.addColorStop(1, dk ? '#0a2a1e' : '#72c96c');
    ctx.fillStyle = lawn; api.rr(ctx, ox - 6, oy - 6, bw + 12, bh + 12, 9); ctx.fill();
    ctx.fillStyle = dk ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.15)'; for (let x = 0; x < cols; x += 2) ctx.fillRect(ox + x * c, oy, c, bh);
    for (let i = 0; i < 26; i++) { const qx = ox + ((i * 61.7) % bw), qy = oy + ((i * 37.3 + 11) % bh); ctx.fillStyle = i % 3 ? (dk ? 'rgba(120,220,150,.25)' : 'rgba(40,130,60,.3)') : (dk ? 'rgba(255,240,170,.55)' : '#fffbe0'); ctx.beginPath(); ctx.arc(qx, qy, i % 3 ? 1.4 : 2, 0, 7); ctx.fill(); }
    // where you have been: stepping stones in the game's colour
    ctx.fillStyle = `hsla(${api.hue},85%,${dk ? 64 : 52}%,${dk ? .24 : .26})`;
    seen.forEach(i => { api.rr(ctx, ox + (i % cols) * c + c * .14, oy + Math.floor(i / cols) * c + c * .14, c * .72, c * .72, c * .22); ctx.fill(); });
    // walls: clipped hedges with a shadow on the grass and leafy tops
    const hedge = () => {
      ctx.beginPath();
      for (let i = 0; i < cols * rows; i++) {
        const x = ox + (i % cols) * c, y = oy + Math.floor(i / cols) * c;
        if (!(open[i] & N)) { ctx.moveTo(x, y); ctx.lineTo(x + c, y); }
        if (!(open[i] & Wb)) { ctx.moveTo(x, y); ctx.lineTo(x, y + c); }
        if (i % cols === cols - 1) { ctx.moveTo(x + c, y); ctx.lineTo(x + c, y + c); }
        if (i >= cols * (rows - 1)) { ctx.moveTo(x, y + c); ctx.lineTo(x + c, y + c); }
      }
    };
    const lw = Math.max(3, c * .17); ctx.lineCap = 'round';
    ctx.save(); ctx.translate(0, lw * .45); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = lw; hedge(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = dk ? '#2a8f52' : '#2b8a3e'; ctx.lineWidth = lw; ctx.shadowColor = `hsl(${api.hue},95%,60%)`; ctx.shadowBlur = dk ? 8 : 0; hedge(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.save(); ctx.translate(0, -lw * .16); ctx.strokeStyle = dk ? '#6be08f' : '#8ce99a'; ctx.lineWidth = lw * .42; ctx.setLineDash([.1, lw * .85]); hedge(); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    ctx.lineCap = 'butt';
    // the way out: a gold star on a lit stone
    const star = (cx, cy, r, color) => {
      const sg = ctx.createRadialGradient(cx - r * .3, cy - r * .35, r * .05, cx, cy, r); sg.addColorStop(0, '#fffbe0'); sg.addColorStop(.5, color); sg.addColorStop(1, '#f08c00');
      ctx.fillStyle = sg; ctx.shadowColor = color; ctx.shadowBlur = 14; ctx.beginPath();
      for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? r * .45 : r; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(150,80,0,.7)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(cx - r * .2, cy - r * .22, r * .12, 0, 7); ctx.fill();
    };
    { const ex = ox + (exit % cols + .5) * c, ey = oy + (rows - .5) * c, eg = ctx.createRadialGradient(ex, ey, c * .05, ex, ey, c * .5); eg.addColorStop(0, 'rgba(255,225,120,.55)'); eg.addColorStop(1, 'rgba(255,225,120,0)'); ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, c * .5, 0, 7); ctx.fill(); }
    star(ox + (exit % cols + .5) * c, oy + (rows - .5) * c, c * (.32 + .04 * Math.sin(api.time() * 5) + pulse * .3), '#ffd23f');
    // the gem: a cut stone with a bright top facet
    if (gem >= 0) {
      const gx = ox + (gem % cols + .5) * c, gy = oy + (Math.floor(gem / cols) + .5) * c, r = c * .2;
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(gx, gy + r * 1.15, r * .7, r * .22, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#56e0ff'; ctx.shadowColor = '#56e0ff'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(gx, gy - r); ctx.lineTo(gx + r, gy); ctx.lineTo(gx, gy + r); ctx.lineTo(gx - r, gy); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#1c9fd0'; ctx.beginPath(); ctx.moveTo(gx + r, gy); ctx.lineTo(gx, gy + r); ctx.lineTo(gx, gy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d6f8ff'; ctx.beginPath(); ctx.moveTo(gx, gy - r); ctx.lineTo(gx - r, gy); ctx.lineTo(gx, gy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${.4 + .5 * Math.abs(Math.sin(T * 3))})`; ctx.beginPath(); ctx.arc(gx + r * .3, gy - r * .35, r * .12, 0, 7); ctx.fill();
    }
    // the runner: a round little fellow who looks where he is going, hops as he runs and blinks
    const cx = ox + (px + .5) * c, mvx = tx - px, mvy = ty - py, mv = Math.hypot(mvx, mvy), lx = mv > .02 ? mvx / mv : 0, ly = mv > .02 ? mvy / mv : 0, br = c * .3;
    const cy = oy + (py + .5) * c - (mv > .02 ? Math.abs(Math.sin(T * 18)) * c * .05 : 0), g = ctx.createRadialGradient(cx - c * .08, cy - c * .1, 1, cx, cy, c * .34);
    g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ff9ecb'); g.addColorStop(1, '#ff5ea8');
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(cx, oy + (py + .5) * c + br * .9, br * .8, br * .25, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d6397f'; ctx.beginPath(); ctx.ellipse(cx - br * .42, cy + br * .88, br * .26, br * .15, 0, 0, 7); ctx.ellipse(cx + br * .42, cy + br * .88, br * .26, br * .15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = g; ctx.shadowColor = '#ff5ea8'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(cx, cy, br, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(150,20,80,.5)'; ctx.lineWidth = 1; ctx.stroke();
    const ex0 = cx + lx * br * .22, ey0 = cy - br * .12 + ly * br * .22;
    if (T % 3.4 < .12) { ctx.strokeStyle = '#3b0a24'; ctx.lineWidth = Math.max(1, br * .1); ctx.beginPath(); ctx.moveTo(ex0 - br * .52, ey0); ctx.lineTo(ex0 - br * .2, ey0); ctx.moveTo(ex0 + br * .2, ey0); ctx.lineTo(ex0 + br * .52, ey0); ctx.stroke(); }
    else {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex0 - br * .36, ey0, br * .24, 0, 7); ctx.arc(ex0 + br * .36, ey0, br * .24, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a0a1c'; ctx.beginPath(); ctx.arc(ex0 - br * .36 + lx * br * .09, ey0 + ly * br * .09, br * .12, 0, 7); ctx.arc(ex0 + br * .36 + lx * br * .09, ey0 + ly * br * .09, br * .12, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#7a1446'; ctx.lineWidth = Math.max(1, br * .09); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ex0, ey0 + br * .3, br * .22, .25, Math.PI - .25); ctx.stroke(); ctx.lineCap = 'butt';
    if (timeLeft <= 0) api.end(`You escaped ${level - 1} maze${level === 2 ? '' : 's'}.`);
  });
} });
