/* ZBZGames™ Flag Rush: name as many flags as you can in a minute.  Copyright © ZyeemZia */
(() => {
  'use strict';
  const W = window.ZBZ_WORLD, I = window.ZBZ_I18N;
  const F = (k, ...a) => I ? I.f(k, a) : k.replace(/\{(\d+)\}/g, (m, n) => a[n - 1] === undefined ? '' : a[n - 1]);
  const nameOf = c => I && I.lang !== 'en' ? I.name(c.cc, c.n) : c.n;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  ZBZ.register({ start(api) {
    const FULL = 60;
    let left = FULL, streak = 0, bestRun = 0, right = 0, asked = 0, q = null, locked = false, deck = [];
    const wrap = document.createElement('div');
    wrap.className = 'geo-wrap'; wrap.dir = 'ltr';
    wrap.innerHTML = '<div class="geo-clock"><i></i></div><div class="geo-head"></div><div class="geo-body"></div>';
    api.stage.appendChild(wrap);
    api.stage.style.touchAction = 'auto';
    const head = wrap.querySelector('.geo-head'), body = wrap.querySelector('.geo-body'), bar = wrap.querySelector('.geo-clock i');
    const sub = () => F('{1} named · {2} in a row', right, streak);
    function ask() {
      if (!deck.length) deck = shuffle(W.all.slice());
      const ans = deck.pop(); asked++; locked = false;
      // the first flags come with names from anywhere; later the wrong names are neighbours
      const pool = shuffle((asked > 8 ? W.of(ans.g) : W.all).filter(c => c !== ans)).slice(0, 3);
      q = { ans, opts: shuffle([ans].concat(pool)) };
      head.innerHTML = `<div class="geo-flag" aria-hidden="true">${W.flag(ans.cc)}</div><p class="geo-sub">${esc(sub())}</p>`;
      body.innerHTML = `<div class="geo-opts">${q.opts.map((c, i) => `<button type="button" data-o="${i}">${esc(nameOf(c))}</button>`).join('')}</div>`;
    }
    api.on(wrap, 'click', e => {
      const b = e.target.closest('[data-o]'); if (!b || locked || !q) return;
      locked = true;
      const ok = q.opts[+b.dataset.o] === q.ans;
      if (ok) {
        streak++; right++; bestRun = Math.max(bestRun, streak);
        const gain = 10 + Math.min(10, (streak - 1) * 2);
        api.add(gain); api.sfx('point'); b.classList.add('ok'); api.pop(b, '#3ddc84', '+' + gain);
      } else {
        streak = 0; left = Math.max(0, left - 3); api.sfx('bad'); b.classList.add('no'); api.fx.shake(5);
        body.querySelector(`[data-o="${q.opts.indexOf(q.ans)}"]`).classList.add('ok');
      }
      head.querySelector('.geo-sub').textContent = sub();
      api.after(ok ? 320 : 1100, ask);
    });
    api.key(k => { if (!locked && k >= '1' && k <= '4') { const b = body.querySelector(`[data-o="${+k - 1}"]`); if (b) b.click(); } });
    api.every(100, () => {
      left -= .1;
      bar.style.width = Math.max(0, left / FULL * 100) + '%';
      bar.classList.toggle('low', left < 10);
      if (left <= 0) api.end(F('{1} flags named. Your best run was {2} in a row.', right, bestRun));
    });
    api.probe = () => ({ opt: q ? q.opts.indexOf(q.ans) : -1, locked, left });
    ask();
  } });
})();
