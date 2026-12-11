/* Prism Path · ZBZGames™ original. A third-person run along a zigzag path of floating tiles: tap to turn at every corner and do not roll off the edge. */
ZBZ.register({ start(api) {
  const { ctx, w, h } = api.canvas();
  let tiles = [], bx = 0, by = 0, dir = 0, t = 0, over = false, fall = 0, idx = 0, gems = 0, camX = 0, camY = 0, started = false;
  const speed = () => 2.3 + Math.min(2.1, t * .035);
  // the path: straight runs that turn at each corner
  let px = 0, py = 0, pd = 0;
  for (let i = 0; i < 6; i++) { tiles.push({ x: px, y: py, n: tiles.length }); px++; } px--;
  function grow() {
    pd = 1 - pd; const len = 1 + Math.floor(api.rand(1, t > 30 ? 4 : 5));
    for (let i = 0; i < len; i++) { if (pd) py++; else px++; tiles.push({ x: px, y: py, n: tiles.length, gem: Math.random() < .22 }); }
  }
  while (tiles.length < 40) grow();
  const turn = () => { if (over) return; started = true; dir = 1 - dir; api.note(dir ? 620 : 520, .04, .03); };
  api.tap(() => turn());
  api.key((k, e) => { if (k === ' ' || k === 'Enter' || k.startsWith('Arrow')) { e.preventDefault(); turn(); } });
  api.probe = () => ({ bx, by, dir, over, idx, tiles: tiles.filter(q => q.n >= idx && q.n < idx + 6).map(q => ({ x: q.x, y: q.y, n: q.n })) });
  const on = q => Math.abs(bx - q.x) <= .6 && Math.abs(by - q.y) <= .6;
  api.loop(dt => {
    const W = w(), H = h(), dark = api.c.dark, hue = api.hue, TW = Math.max(54, Math.min(W, H) * .17), TH = TW * .56, D = TW * .42;
    if (!over) {
      t += dt; const v = speed() * dt; if (dir) by += v; else bx += v;
      let cur = null; for (let i = Math.max(0, idx - tiles[0].n - 1); i < tiles.length && tiles[i].n <= idx + 3; i++) if (on(tiles[i])) cur = tiles[i];
      if (!cur) { over = true; api.sfx('bad'); api.fx.shake(8); api.after(800, () => api.end(`You crossed ${idx} tile${idx === 1 ? '' : 's'} and took ${gems} gem${gems === 1 ? '' : 's'}. Tap just as the ball reaches the corner tile.`)); }
      else if (cur.n > idx) { idx = cur.n; if (cur.gem) { cur.gem = false; gems++; api.note(880, .07, .05); } api.score(idx + gems * 3); }
      while (tiles[tiles.length - 1].n < idx + 30) grow();
      tiles = tiles.filter(q => q.n > idx - 12);
    } else fall += dt;
    const sky = ctx.createLinearGradient(0, 0, 0, H); if (dark) { sky.addColorStop(0, '#04050f'); sky.addColorStop(1, `hsl(${(hue + 20) % 360},55%,13%)`); } else { sky.addColorStop(0, `hsl(${hue},85%,90%)`); sky.addColorStop(1, '#fff7ec'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // a far sun (a moon at night) in a ring of haze, a glow rising from the depths, and slow crystal shards hanging in the distance
    { const ux = W * .76, uy = H * .2, ur = Math.min(W, H) * .09, hz = ctx.createRadialGradient(ux, uy, ur * .3, ux, uy, ur * 3.6); hz.addColorStop(0, dark ? `hsla(${(hue + 180) % 360},90%,78%,.32)` : 'rgba(255,255,255,.95)'); hz.addColorStop(1, dark ? `hsla(${(hue + 180) % 360},90%,78%,0)` : 'rgba(255,255,255,0)');
      ctx.fillStyle = hz; ctx.fillRect(0, 0, W, H * .75);
      const ud = ctx.createRadialGradient(ux - ur * .3, uy - ur * .3, ur * .1, ux, uy, ur); ud.addColorStop(0, '#ffffff'); ud.addColorStop(1, dark ? `hsl(${(hue + 180) % 360},60%,80%)` : `hsl(${(hue + 40) % 360},95%,82%)`); ctx.fillStyle = ud; ctx.beginPath(); ctx.arc(ux, uy, ur, 0, 7); ctx.fill();
      const dp = ctx.createLinearGradient(0, H * .6, 0, H); dp.addColorStop(0, `hsla(${hue},90%,60%,0)`); dp.addColorStop(1, `hsla(${hue},90%,${dark ? 55 : 65}%,${dark ? .3 : .28})`); ctx.fillStyle = dp; ctx.fillRect(0, H * .6, W, H * .4); }
    for (let i = 0; i < 7; i++) {
      const qx = ((i * 211 - (bx - by) * 5) % (W + 120) + W + 120) % (W + 120) - 60, qy = ((i * 149 + (bx + by) * 8) % (H + 120) + H + 120) % (H + 120) - 60, s = 14 + (i * 7) % 16;
      ctx.save(); ctx.translate(qx, qy); ctx.rotate(i * 1.3 + t * .15); ctx.globalAlpha = dark ? .22 : .32;
      ctx.fillStyle = `hsl(${(hue + i * 25) % 360},80%,${dark ? 60 : 72}%)`; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .5, 0); ctx.lineTo(0, s); ctx.lineTo(-s * .5, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s); ctx.lineTo(-s * .5, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 26; i++) { const sx = ((i * 137 + (bx - by) * 9) % W + W) % W, sy = ((i * 89 + (bx + by) * 14) % H + H) % H; ctx.fillStyle = dark ? 'rgba(255,255,255,.35)' : `hsla(${hue},70%,55%,.25)`; ctx.fillRect(sx, sy, 2, 2); }
    camX += (bx - camX) * Math.min(1, dt * 6); camY += (by - camY) * Math.min(1, dt * 6);
    const P = (x, y) => [W / 2 + ((x - camX) - (y - camY)) * TW / 2, H * .62 - ((x - camX) + (y - camY)) * TH / 2];
    const diamond = (cx, cy) => { ctx.beginPath(); ctx.moveTo(cx, cy - TH / 2); ctx.lineTo(cx + TW / 2, cy); ctx.lineTo(cx, cy + TH / 2); ctx.lineTo(cx - TW / 2, cy); ctx.closePath(); };
    tiles.slice().sort((p, q) => (q.x + q.y) - (p.x + p.y)).forEach(q => {
      let [cx, cy] = P(q.x, q.y); const gone = idx - q.n; let al = 1;
      if (gone > 2) { const d = (gone - 2) + (over ? 0 : 0); cy += d * d * 5; al = Math.max(0, 1 - d / 8); }
      const ahead = q.n - idx; if (ahead > 16) al *= Math.max(0, 1 - (ahead - 16) / 10);
      if (al <= 0 || cy < -TW || cy > H + TW) return; ctx.globalAlpha = al;
      const th = (hue + q.n * 5) % 360;
      ctx.fillStyle = `hsl(${th},60%,${dark ? 24 : 52}%)`; ctx.beginPath(); ctx.moveTo(cx - TW / 2, cy); ctx.lineTo(cx, cy + TH / 2); ctx.lineTo(cx, cy + TH / 2 + D); ctx.lineTo(cx - TW / 2, cy + D); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `hsl(${th},65%,${dark ? 17 : 42}%)`; ctx.beginPath(); ctx.moveTo(cx + TW / 2, cy); ctx.lineTo(cx, cy + TH / 2); ctx.lineTo(cx, cy + TH / 2 + D); ctx.lineTo(cx + TW / 2, cy + D); ctx.closePath(); ctx.fill();
      const g = ctx.createLinearGradient(cx, cy - TH / 2, cx, cy + TH / 2); g.addColorStop(0, `hsl(${th},90%,${dark ? 66 : 80}%)`); g.addColorStop(1, `hsl(${th},80%,${dark ? 48 : 66}%)`);
      // the block's thickness: a darker foot and a lit front corner
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.moveTo(cx - TW / 2, cy + D * .62); ctx.lineTo(cx, cy + TH / 2 + D * .62); ctx.lineTo(cx + TW / 2, cy + D * .62); ctx.lineTo(cx + TW / 2, cy + D); ctx.lineTo(cx, cy + TH / 2 + D); ctx.lineTo(cx - TW / 2, cy + D); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, cy + TH / 2); ctx.lineTo(cx, cy + TH / 2 + D); ctx.stroke();
      ctx.fillStyle = g; diamond(cx, cy); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      // a glass top: one facet catches the light and an inlaid line runs round it; the tile under the ball glows
      ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.moveTo(cx - TW / 2, cy); ctx.lineTo(cx, cy - TH / 2); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = q.n === idx && !over ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.3)'; ctx.lineWidth = q.n === idx && !over ? 2 : 1; ctx.beginPath(); ctx.moveTo(cx, cy - TH * .31); ctx.lineTo(cx + TW * .31, cy); ctx.lineTo(cx, cy + TH * .31); ctx.lineTo(cx - TW * .31, cy); ctx.closePath(); ctx.stroke();
      // a gem: a cut stone turning over its own small shadow
      if (q.gem) { const gy = cy - TH * .55 + Math.sin(t * 4 + q.n) * 3, r = TW * .11; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(cx, cy, r * .9, r * .35, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(cx, gy - r * 1.4); ctx.lineTo(cx + r, gy); ctx.lineTo(cx, gy + r * 1.4); ctx.lineTo(cx - r, gy); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#e8890c'; ctx.beginPath(); ctx.moveTo(cx + r, gy); ctx.lineTo(cx, gy + r * 1.4); ctx.lineTo(cx, gy); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.moveTo(cx, gy - r * 1.4); ctx.lineTo(cx - r, gy); ctx.lineTo(cx, gy); ctx.closePath(); ctx.fill(); }
      ctx.globalAlpha = 1;
    });
    // the ball
    const [ox, oy] = P(bx, by), r = TW * .2, drop = fall * fall * 900, yy = oy - r * .9 + drop;
    if (yy < H + r * 2) {
      // a fading streak behind the ball while it rolls
      if (!over) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(ox, oy + 1, r * .9, r * .4, 0, 0, 7); ctx.fill();
        const tx = (dir ? 1 : -1) * TW * .1, ty = TH * .1; ctx.fillStyle = `hsl(${(hue + 180) % 360},95%,70%)`; for (let i = 3; i > 0; i--) { ctx.globalAlpha = .28 - i * .07; ctx.beginPath(); ctx.arc(ox + tx * i, yy + ty * i, r * (1 - i * .16), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
      const g = ctx.createRadialGradient(ox - r * .35, yy - r * .4, r * .1, ox, yy, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, `hsl(${(hue + 180) % 360},95%,68%)`); g.addColorStop(1, `hsl(${(hue + 180) % 360},85%,36%)`);
      ctx.fillStyle = g; ctx.shadowColor = `hsl(${(hue + 180) % 360},95%,65%)`; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(ox, yy, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      // a dark rim, a band that turns as it rolls and a sharp highlight
      ctx.strokeStyle = 'rgba(0,0,40,.4)'; ctx.lineWidth = Math.max(1, r * .08); ctx.stroke();
      { const a = (bx + by) * 3; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(1, r * .14); ctx.beginPath(); ctx.arc(ox, yy, r * .6, a, a + 1.6); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(ox - r * .36, yy - r * .42, r * .22, r * .13, -.6, 0, 7); ctx.fill();
    }
    ctx.font = '700 17px Rajdhani,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = api.c.ink; ctx.fillText('Tiles ' + idx, 14, 20); ctx.fillStyle = '#c99a00'; ctx.fillText('◆ ' + gems, 14, 42);
    if (!started && !over) { ctx.textAlign = 'center'; ctx.fillStyle = api.c.ink2; ctx.font = '700 18px Rajdhani,sans-serif'; ctx.fillText('Tap to turn at the corner', W / 2, H * .86); }
  });
} });
