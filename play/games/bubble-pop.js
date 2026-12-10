/* Bubble Pop · ZBZGames™ original, for kids. Pop the bubbles that match the target before time runs out. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  const MODES = [
    { say: 'letter', pool: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('') },
    { say: 'number', pool: '0123456789'.split('') },
    { say: 'colour', pool: ['red', 'blue', 'green', 'yellow', 'purple', 'orange'] }
  ];
  const HEX = { red: '#ff5470', blue: '#4d8dff', green: '#3ddc84', yellow: '#ffd23f', purple: '#a78bfa', orange: '#ff9f43' };
  const mode = api.pick(MODES);
  let target = api.pick(mode.pool), bubbles = [], timeLeft = 60, spawn = 0, streak = 0, flash = 0;
  const label = v => mode.say === 'colour' ? '' : v;
  const colOf = v => mode.say === 'colour' ? HEX[v] : `hsl(${(v.charCodeAt(0) * 37) % 360},80%,60%)`;
  const newTarget = () => { let n; do { n = api.pick(mode.pool); } while (n === target); target = n; flash = 1; };
  function add() {
    const v = Math.random() < .4 ? target : api.pick(mode.pool);
    const r = api.rand(28, 42);
    bubbles.push({ v, r, x: api.rand(r, Math.max(r + 1, w() - r)), y: h() + r, vy: api.rand(45, 85), wob: api.rand(0, 6), pop: 0 });
  }
  api.tap((x, y) => {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (!b.pop && Math.hypot(b.x + Math.sin(b.wob) * 6 - x, b.y - y) < b.r + 10) {
        b.pop = .01;
        if (b.v === target) {
          streak++; const pts = 1 + Math.floor(streak / 5); api.add(pts); api.sfx('pop');
          api.fx.burst(x, b.y, colOf(b.v), 14); api.fx.text(x, b.y - b.r, '+' + pts, '#ffd23f', 22);
          if (streak % 6 === 0) newTarget();
        } else { streak = 0; api.sfx('bad'); api.fx.text(x, b.y - b.r, '✗', '#ff5470', 26); }
        return;
      }
    }
  });
  api.loop(dt => {
    const W = w(), H = h();
    timeLeft -= dt;
    if (timeLeft <= 0) { api.end('Time is up. Great popping!'); return; }
    spawn -= dt; if (spawn <= 0) { add(); spawn = .55; }
    flash = Math.max(0, flash - dt * 2);
    // under the sea: light from above, sand, weed and fizz
    const tt = api.time(), dk = api.c.dark, g = ctx.createLinearGradient(0, 0, 0, H);
    if (dk) { g.addColorStop(0, '#1b5fa8'); g.addColorStop(.55, '#123a7c'); g.addColorStop(1, '#081a44'); } else { g.addColorStop(0, '#8fe3ff'); g.addColorStop(.6, '#49b6ea'); g.addColorStop(1, '#1f7fc4'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { const rx = W * (.1 + i * .2) + Math.sin(tt * .4 + i) * 20, rw = 26 + i * 7; const rg2 = ctx.createLinearGradient(0, 0, 0, H * .8); rg2.addColorStop(0, 'rgba(255,255,255,.16)'); rg2.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = rg2; ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + rw, 0); ctx.lineTo(rx + rw * 2.6 - 60, H * .8); ctx.lineTo(rx - 60 - rw, H * .8); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 26; i++) { const fy = H - ((i * 61.7 + tt * (18 + i % 5 * 7)) % (H + 20)); ctx.beginPath(); ctx.arc((i * 89.3) % W + Math.sin(tt + i) * 5, fy, 1.2 + i % 3, 0, 7); ctx.fill(); }
    const sand = ctx.createLinearGradient(0, H - 46, 0, H); sand.addColorStop(0, dk ? '#8a7a4e' : '#f3dd9a'); sand.addColorStop(1, dk ? '#4f4530' : '#d9b866');
    ctx.fillStyle = sand; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - 26); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, H - 28 - 9 * Math.sin(x * .017) - 4 * Math.sin(x * .06)); ctx.lineTo(W, H); ctx.fill();
    ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const wx = W * (i + .5) / 7 + (i % 2) * 14, wh = 46 + (i * 23) % 40; ctx.strokeStyle = i % 2 ? (dk ? '#1f9d6b' : '#2fbf71') : (dk ? '#157a55' : '#1f9d57'); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx, H - 14); ctx.bezierCurveTo(wx + Math.sin(tt * 1.4 + i) * 12, H - 14 - wh * .4, wx - Math.sin(tt * 1.4 + i) * 12, H - 14 - wh * .7, wx + Math.sin(tt * 1.1 + i) * 16, H - 14 - wh); ctx.stroke(); }
    ctx.lineCap = 'butt';
    for (const b of bubbles) {
      b.y -= b.vy * dt; b.wob += dt * 2;
      const x = b.x + Math.sin(b.wob) * 6, r = b.r * (1 + (b.pop || 0) * .6);
      if (b.pop) { b.pop += dt * 4; ctx.globalAlpha = Math.max(0, 1 - b.pop); }
      const col = colOf(b.v), rg = ctx.createRadialGradient(x - r * .35, b.y - r * .4, r * .05, x, b.y, r);
      rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.3, col); rg.addColorStop(1, col);
      ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, b.y, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      const rim = ctx.createRadialGradient(x, b.y, r * .62, x, b.y, r); rim.addColorStop(0, 'rgba(0,10,50,0)'); rim.addColorStop(1, 'rgba(0,10,50,.34)');
      ctx.fillStyle = rim; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.stroke();
      // the wet shine: a bright crescent above, a soft glint below
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = r * .1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, b.y, r * .74, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x + r * .42, b.y + r * .5, r * .16, r * .08, -.7, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(b.r)}px Rajdhani,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.strokeText(label(b.v), x, b.y + 1); ctx.fillText(label(b.v), x, b.y + 1);
      ctx.globalAlpha = 1;
    }
    bubbles = bubbles.filter(b => b.y > -60 && (!b.pop || b.pop < 1));
    // the target banner and the clock
    ctx.fillStyle = 'rgba(8,10,30,.62)'; ctx.fillRect(0, 0, W, 56);
    ctx.fillStyle = timeLeft < 10 ? '#ff5470' : '#3ddc84'; ctx.fillRect(0, 54, W * Math.max(0, timeLeft / 60), 3);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '700 22px Rajdhani,sans-serif';
    const lead = `Pop the ${mode.say}:`;
    ctx.fillText(lead, 14, 28);
    const tx = 14 + ctx.measureText(lead + ' ').width;
    if (mode.say === 'colour') { ctx.fillStyle = HEX[target]; ctx.beginPath(); ctx.arc(tx + 16, 28, 14 + flash * 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    else { ctx.fillStyle = '#ffd23f'; ctx.font = `700 ${Math.round(30 + flash * 16)}px Rajdhani,sans-serif`; ctx.fillText(target, tx, 28); }
    ctx.fillStyle = '#fff'; ctx.font = '700 22px Rajdhani,sans-serif'; ctx.textAlign = 'right'; ctx.fillText(Math.ceil(timeLeft) + 's', W - 14, 28); ctx.textAlign = 'left';
  });
} });
