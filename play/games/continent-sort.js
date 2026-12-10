/* ZBZGames™ Continent Sort: which continent is each country on?  Copyright © ZyeemZia */
(() => {
  'use strict';
  const W = window.ZBZ_WORLD, I = window.ZBZ_I18N;
  const F = (k, ...a) => I ? I.f(k, a) : k.replace(/\{(\d+)\}/g, (m, n) => a[n - 1] === undefined ? '' : a[n - 1]);
  const nameOf = c => I && I.lang !== 'en' ? I.name(c.cc, c.n) : c.n;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ICON = { 'Africa': '🌍', 'Asia': '🌏', 'Europe': '🏰', 'North America': '🗽', 'South America': '🌎', 'Oceania': '🏝️' };
  ZBZ.register({ start(api) {
    let hearts = 3, sorted = 0, streak = 0, q = null, locked = false, deck = [], span = 7, left = 7;
    const wrap = document.createElement('div');
    wrap.className = 'geo-wrap'; wrap.dir = 'ltr';
    wrap.innerHTML = `<div class="geo-clock"><i></i></div><div class="geo-head"></div>
      <div class="geo-body"><div class="geo-opts six">${W.continents.map((g, i) => `<button type="button" data-o="${i}"><span aria-hidden="true">${ICON[g]}</span> ${esc(api.t(g))}</button>`).join('')}</div></div>`;
    api.stage.appendChild(wrap);
    api.stage.style.touchAction = 'auto';
    const head = wrap.querySelector('.geo-head'), body = wrap.querySelector('.geo-body'), bar = wrap.querySelector('.geo-clock i');
    const sub = () => '❤️'.repeat(hearts) + ' · ' + F('{1} sorted', sorted);
    function ask() {
      if (!deck.length) deck = shuffle(W.all.slice());
      q = deck.pop(); locked = false;
      // each country gets a little less time than the one before
      span = Math.max(3, 7 - sorted * .12); left = span;
      body.querySelectorAll('button').forEach(b => b.classList.remove('ok', 'no'));
      head.innerHTML = `<div class="geo-flag" aria-hidden="true">${W.flag(q.cc)}</div><p class="geo-q">${esc(nameOf(q))}</p><p class="geo-sub">${sub()}</p>`;
    }
    function miss(b) {
      hearts--; streak = 0; api.sfx('bad'); api.fx.shake(5);
      if (b) b.classList.add('no');
      body.querySelector(`[data-o="${W.continents.indexOf(q.g)}"]`).classList.add('ok');
      head.querySelector('.geo-sub').textContent = sub();
      const was = q;
      api.after(1200, () => {
        if (hearts <= 0) api.end(F('{1} countries sorted. {2}', sorted, F('{1} is in {2}.', nameOf(was), api.t(was.g))));
        else ask();
      });
    }
    api.on(wrap, 'click', e => {
      const b = e.target.closest('[data-o]'); if (!b || locked || !q) return;
      locked = true;
      if (W.continents[+b.dataset.o] === q.g) {
        sorted++; streak++;
        const gain = 5 + Math.min(5, streak - 1);
        api.add(gain); api.sfx('point'); b.classList.add('ok'); api.pop(b, '#3ddc84', '+' + gain);
        head.querySelector('.geo-sub').textContent = sub();
        api.after(300, ask);
      } else miss(b);
    });
    api.key(k => { if (!locked && k >= '1' && k <= '6') { const b = body.querySelector(`[data-o="${+k - 1}"]`); if (b) b.click(); } });
    api.every(50, () => {
      if (locked || !q) return;
      left -= .05;
      bar.style.width = Math.max(0, left / span * 100) + '%';
      bar.classList.toggle('low', left < span * .3);
      if (left <= 0) { locked = true; miss(null); }
    });
    api.probe = () => ({ opt: q ? W.continents.indexOf(q.g) : -1, locked, hearts });
    ask();
  } });
})();
