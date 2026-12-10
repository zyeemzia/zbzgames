/* ZBZGames™ Atlas: countries, states, divisions and districts.  Copyright © ZyeemZia
 *
 * One engine behind every map game. A game file calls ZBZGeo(config) with its
 * places; this does the rest:
 *   Explore  a tile map (every place is a tile at about its real position) or a
 *            list; tap a place to read its capital and what it belongs to
 *   Find     a name is shown, tap its tile on the map; ten questions
 *   Quiz     capitals, flags and "which division is it in", four choices; ten questions
 * Tile maps keep neighbours next to each other but make every place the same
 * size, so the smallest district is as easy to tap as the biggest.
 *
 * config = { sets: [ { label, items, cols?, quiz?, groupQ?, groupLabel?, capLabel?, capQ?, raw? } ] }
 * item   = { n: name, a?: short label, x?, y?: tile column and row, cap?: capital,
 *            g?: group it belongs to, cc?: two-letter country code (gives a flag), f?: a fact }
 */
window.ZBZGeo = function (cfg) {
  'use strict';
  const I = window.ZBZ_I18N;
  const F = (k, ...a) => I ? I.f(k, a) : k.replace(/\{(\d+)\}/g, (m, n) => a[n - 1] === undefined ? '' : a[n - 1]);
  const flag = cc => String.fromCodePoint(...[...cc].map(c => 0x1F1A5 + c.charCodeAt(0)));
  let seg = null;
  try { seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' }); } catch { /* older browser */ }
  const cut = (s, n) => seg ? [...seg.segment(s)].slice(0, n).map(x => x.segment).join('') : Array.from(s).slice(0, n).join('');
  const latin = s => /^[\u0000-ɏ’]+$/.test(s);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TOTAL = 10;
  // the set and the mode stay as they were when a round is played again
  let setI = 0, mode = 'explore';

  ZBZ.register({ start(api) {
    const S = () => cfg.sets[setI];
    const tn = (s, set) => (set || S()).raw ? s : api.t(s);
    const nameOf = (it, set) => it.cc && I && I.lang !== 'en' ? I.name(it.cc, it.n) : tn(it.n, set);
    const short = it => { const nm = nameOf(it); return latin(nm) ? (it.a || cut(nm.replace(/[^A-Za-zÀ-ÿ]/g, ''), 3)) : cut(nm.replace(/[\s.'’-]/g, ''), 3); };
    const hasMap = s => s.items.length > 0 && s.items[0].x !== undefined;
    const groupsOf = s => [...new Set(s.items.map(it => it.g).filter(Boolean))];
    const hueOf = (s, it, i) => { const gs = groupsOf(s); return gs.length > 1 ? Math.round((api.hue + 150 + gs.indexOf(it.g) * 360 / gs.length) % 360) : Math.round((api.hue + ((it.x || 0) + (it.y || i)) % 2 * 22) % 360); };
    const modesOf = s => ['explore'].concat(hasMap(s) ? ['find'] : [], s.quiz && s.quiz.length ? ['quiz'] : []);
    const seen = new Set();
    let sel = -1, q = null;

    const wrap = document.createElement('div');
    wrap.className = 'geo-wrap';
    wrap.dir = 'ltr';
    wrap.innerHTML = `<div class="geo-top">
        ${cfg.sets.length > 1 ? `<div class="geo-seg" role="group" aria-label="${esc(F('What to learn'))}">${cfg.sets.map((s, i) => `<button type="button" data-set="${i}">${esc(tn(s.label, {}))}</button>`).join('')}</div>` : ''}
        <div class="geo-seg" role="group" aria-label="${esc(F('Mode'))}">
          <button type="button" data-mode="explore">🗺️ ${esc(F('Explore'))}</button>
          <button type="button" data-mode="find">📍 ${esc(F('Find'))}</button>
          <button type="button" data-mode="quiz">🎯 ${esc(F('Quiz'))}</button>
        </div>
      </div>
      <div class="geo-head" aria-live="polite"></div>
      <div class="geo-body"></div>`;
    api.stage.appendChild(wrap);
    api.stage.style.touchAction = 'auto';
    const head = wrap.querySelector('.geo-head'), body = wrap.querySelector('.geo-body');

    function mapHtml(s, labels) {
      const cols = s.cols || Math.max(...s.items.map(it => it.x)) + 1;
      const gs = groupsOf(s);
      const legend = gs.length > 1 && gs.length <= 10 ? `<div class="geo-legend">${gs.map(g => `<span><i style="--th:${hueOf(s, { g }, 0)}"></i>${esc(tn(g))}</span>`).join('')}</div>` : '';
      return `<div class="geo-map" style="--cols:${cols}">${s.items.map((it, i) => `<button type="button" class="geo-t" data-i="${i}" style="grid-column:${it.x + 1};grid-row:${it.y + 1};--th:${hueOf(s, it, i)}" aria-label="${esc(labels ? nameOf(it) : F('Tile {1}', i + 1))}">${labels ? esc(short(it)) : ''}</button>`).join('')}</div>${legend}`;
    }
    const listHtml = s => `<div class="geo-chips"${s.raw ? ' data-noi18n' : ''}>${s.items.map((it, i) => `<button type="button" class="geo-c" data-i="${i}">${it.cc ? `<span class="geo-fl" aria-hidden="true">${flag(it.cc)}</span> ` : ''}${esc(nameOf(it))}</button>`).join('')}</div>`;

    /* ---------- Explore ---------- */
    function info() {
      const s = S(), it = s.items[sel];
      if (!it) { head.innerHTML = `<p class="geo-q">${esc(F(hasMap(s) ? 'Tap a tile to see what it is' : 'Tap a name to learn about it'))}</p><p class="geo-sub">${esc(F('{1} places to explore', s.items.length))}</p>`; return; }
      head.innerHTML = `${it.cc ? `<div class="geo-flag" aria-hidden="true">${flag(it.cc)}</div>` : ''}<p class="geo-q">${esc(nameOf(it))}</p>`
        + (it.cap ? `<p class="geo-sub">${esc(F(s.capLabel || 'Capital'))}: <b>${esc(tn(it.cap))}</b></p>` : '')
        + (it.g ? `<p class="geo-sub">${esc(F(s.groupLabel || 'Region'))}: <b>${esc(tn(it.g))}</b></p>` : '')
        + (it.f ? `<p class="geo-sub">${esc(tn(it.f))}</p>` : '');
    }
    function explore() {
      const s = S();
      body.innerHTML = hasMap(s) ? mapHtml(s, true) : listHtml(s);
      sel = -1; info();
    }
    /* ---------- Find and Quiz ---------- */
    const progress = () => `<p class="geo-sub">${esc(F('Question {1} of {2} · {3} right', q.n, TOTAL, q.right))}</p>`;
    function ask() {
      const s = S();
      if (!q.deck.length) q.deck = shuffle(s.items.map((_, i) => i));
      q.n++; q.locked = false; q.opts = null;
      if (mode === 'find') {
        q.ans = q.deck.pop();
        head.innerHTML = `<p class="geo-q">${esc(F('Where is {1}?', nameOf(s.items[q.ans])))}</p>${progress()}`;
        body.querySelectorAll('.geo-t').forEach(b => { b.classList.remove('ok', 'no'); b.textContent = ''; });
        return;
      }
      // a question type this place can answer
      let it = null, type = '', tries = 0;
      while (tries++ < 60) {
        if (!q.deck.length) q.deck = shuffle(s.items.map((_, i) => i));
        it = s.items[q.deck.pop()];
        const types = s.quiz.filter(t => (t === 'cap' || t === 'capof') ? !!it.cap && it.cap !== it.n : t === 'group' ? !!it.g : !!it.cc);
        if (types.length) { type = api.pick(types); break; }
      }
      const others = (ok, val) => { const seenV = new Set([val(it)]), out = []; for (const o of shuffle(s.items.filter(ok))) { const v = val(o); if (!seenV.has(v)) { seenV.add(v); out.push(o); if (out.length === 3) break; } } return out; };
      let text = '', big = '', opts = [];
      if (type === 'cap') {
        text = F(s.capQ || 'What is the capital of {1}?', nameOf(it));
        opts = [it].concat(others(o => !!o.cap, o => o.cap)).map(o => ({ label: tn(o.cap), ok: o === it }));
      } else if (type === 'capof') {
        text = F(s.capOfQ || '{1} is the capital of…', tn(it.cap));
        opts = [it].concat(others(o => o.cap !== it.cap, o => o.n)).map(o => ({ label: nameOf(o), ok: o === it }));
      } else if (type === 'group') {
        text = F(s.groupQ || 'Which region is {1} in?', nameOf(it));
        opts = [it.g].concat(shuffle(groupsOf(s).filter(g => g !== it.g)).slice(0, 3)).map(g => ({ label: tn(g), ok: g === it.g }));
      } else if (type === 'flag') {
        text = F('Which country has this flag?'); big = flag(it.cc);
        opts = [it].concat(others(o => !!o.cc, o => o.cc)).map(o => ({ label: nameOf(o), ok: o === it }));
      } else {
        text = F('Which flag belongs to {1}?', nameOf(it));
        opts = [it].concat(others(o => !!o.cc, o => o.cc)).map(o => ({ label: flag(o.cc), ok: o === it, fl: true }));
      }
      q.opts = shuffle(opts);
      head.innerHTML = `${big ? `<div class="geo-flag" aria-hidden="true">${big}</div>` : ''}<p class="geo-q">${esc(text)}</p>${progress()}`;
      body.innerHTML = `<div class="geo-opts">${q.opts.map((o, i) => `<button type="button" data-o="${i}"${o.fl ? ' class="fl"' : ''}>${esc(o.label)}</button>`).join('')}</div>`;
    }
    function judge(ok, el, rightEl, label) {
      q.locked = true;
      if (ok) { q.right++; api.add(10); api.sfx('point'); el.classList.add('ok'); api.pop(el, '#3ddc84', '+10'); }
      else { api.sfx('bad'); el.classList.add('no'); if (rightEl) { rightEl.classList.add('ok'); if (label) rightEl.textContent = label; } }
      const sub = head.querySelector('.geo-sub'); if (sub) sub.textContent = F('Question {1} of {2} · {3} right', q.n, TOTAL, q.right);
      api.after(ok ? 700 : 1500, () => {
        if (q.n >= TOTAL) api.end(F('{1} of {2} right. {3}', q.right, TOTAL, F(q.right >= 8 ? 'You know your way around!' : 'Explore the map and try again.')));
        else ask();
      });
    }
    function startQuiz() {
      q = { n: 0, right: 0, deck: [], ans: -1, opts: null, locked: false };
      if (mode === 'find') body.innerHTML = mapHtml(S(), false);
      ask();
    }

    function render() {
      const s = S(), ms = modesOf(s);
      if (!ms.includes(mode)) mode = 'explore';
      wrap.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.set === setI)));
      wrap.querySelectorAll('[data-mode]').forEach(b => { b.hidden = !ms.includes(b.dataset.mode); b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
      q = null;
      if (mode === 'explore') explore(); else startQuiz();
    }
    api.on(wrap, 'click', e => {
      const b = e.target.closest('button'); if (!b || !wrap.contains(b)) return;
      if (b.dataset.set !== undefined) { setI = +b.dataset.set; api.sfx('tap'); return render(); }
      if (b.dataset.mode) { mode = b.dataset.mode; api.sfx('tap'); return render(); }
      if (b.dataset.i !== undefined) {
        const i = +b.dataset.i;
        if (mode === 'explore') {
          body.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
          b.classList.add('sel'); sel = i; info(); api.sfx('tap');
          const k = setI + ':' + i; if (!seen.has(k)) { seen.add(k); api.add(1); }
        } else if (mode === 'find' && q && !q.locked) {
          const right = body.querySelector(`.geo-t[data-i="${q.ans}"]`);
          judge(i === q.ans, b, right, short(S().items[q.ans]));
        }
        return;
      }
      if (b.dataset.o !== undefined && q && q.opts && !q.locked) {
        const o = q.opts[+b.dataset.o];
        judge(o.ok, b, body.querySelector(`[data-o="${q.opts.findIndex(x => x.ok)}"]`));
      }
    });
    api.key(k => { if (mode === 'quiz' && q && q.opts && !q.locked && k >= '1' && k <= '4') { const b = body.querySelector(`[data-o="${+k - 1}"]`); if (b) b.click(); } });
    api.probe = () => ({ mode, modes: modesOf(S()), sets: cfg.sets.length, set: setI, n: q ? q.n : 0, locked: q ? q.locked : false, find: q && mode === 'find' ? q.ans : -1, opt: q && q.opts ? q.opts.findIndex(o => o.ok) : -1 });
    render();
  } });
};
