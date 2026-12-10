/* ZBZGames™ languages.  Copyright © ZyeemZia
 *
 * One script puts the whole arcade into the visitor's language: the pages, the
 * game cards, every start and game-over card, and the words a game draws while
 * it is played. The pages and the games are written in English; this looks each
 * piece of text up in the chosen language's word list (play/lang/<code>.js) and
 * swaps it in. Anything the list does not know stays in English, so a game can
 * never break because a line is missing.
 *
 * The language is the visitor's choice (the globe button in the bar), kept on
 * this device; before a choice is made it follows the device's own language.
 *
 *   ZBZ_I18N.lang          the language in use, such as 'bn'
 *   ZBZ_I18N.t(text)       translate a finished piece of text; numbers in it are kept
 *   ZBZ_I18N.f(key, args)  translate a line with {1} {2} gaps and fill them in
 *   ZBZ_I18N.name(code)    a country's name in this language
 */
(() => {
  'use strict';
  const LANGS = [['en', 'English'], ['bn', 'বাংলা'], ['hi', 'हिन्दी'], ['ur', 'اردو'], ['ar', 'العربية'], ['fr', 'Français'], ['es', 'Español'],
    ['de', 'Deutsch'], ['pt', 'Português'], ['ru', 'Русский'], ['id', 'Bahasa Indonesia'], ['tr', 'Türkçe'], ['zh', '中文']];
  const RTL = { ar: 1, ur: 1 };
  const known = c => LANGS.some(l => l[0] === c) || c === 'xx';
  let lang = 'en', chosen = false;
  try {
    const q = /[?&]lang=([a-z]{2})\b/.exec(location.search);
    const s = JSON.parse(localStorage.getItem('zbz-lang') || 'null');
    if (q && known(q[1])) { lang = q[1]; chosen = true; }
    else if (typeof s === 'string' && known(s)) { lang = s; chosen = true; }
    else {
      for (const n of (navigator.languages || [navigator.language || 'en'])) {
        const c = String(n).toLowerCase().split('-')[0];
        if (known(c)) { lang = c; break; }
      }
    }
  } catch { /* storage blocked: English */ }
  const me = document.currentScript, ver = me ? (/[?&]v=([\w.-]+)/.exec(me.src) || [])[1] || '' : '';
  const NUM = /\d+(?:[.,:]\d+)*/g;
  const raw = new Map(), exact = new Map(), tmpl = [];
  let cache = new Map(), active = false;
  const misses = new Set();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function add(code, dict) {
    if (code !== lang) return;
    for (const k in dict) {
      const v = dict[k];
      if (typeof v !== 'string' || !v) continue;
      raw.set(k, v);
      // every number in a line is a gap: {n} gaps are filled in, numbers written out are part of the wording
      const slots = [];
      const base = k.replace(/\{(\d+)\}|\d+(?:[.,:]\d+)*/g, (m, n) => { slots.push(n ? +n : 0); return '#'; });
      // {s} marks an English plural ending, so both "1 board" and "2 boards" find the line
      let forms = [base];
      while (forms[0].includes('{s}')) forms = forms.flatMap(f => [f.replace('{s}', ''), f.replace('{s}', 's')]);
      for (const f of forms) if (!exact.has(f)) exact.set(f, { v, slots });
      if (/\{\d+\}/.test(k)) {
        const order = [];
        const re = '^' + k.split(/(\{\d+\}|\{s\})/).map(p => p === '{s}' ? 's?' : /^\{\d+\}$/.test(p) ? (order.push(+p.slice(1, -1)), '(.+?)') : esc(p)).join('') + '$';
        try { tmpl.push({ re: new RegExp(re), v, order }); } catch { /* skip an odd line */ }
      }
    }
    // the line with the most fixed wording is tried first
    tmpl.sort((a, b) => b.re.source.length - a.re.source.length);
    active = raw.size > 0;
    cache = new Map();
  }
  const fill = (v, get) => v.replace(/\{(\d+)\}/g, (m, n) => { const x = get(+n); return x === undefined ? '' : x; }).replace(/\{s\}/g, '');

  function look(core) {
    const nums = [];
    const base = core.replace(NUM, m => { nums.push(m); return '#'; });
    const hit = exact.get(base);
    if (hit) return fill(hit.v, n => nums[hit.slots.indexOf(n)]);
    if (!/[A-Za-z]{2}/.test(core)) return null;
    for (const t of tmpl) {
      const m = t.re.exec(core);
      if (m) return fill(t.v, n => { const g = m[t.order.indexOf(n) + 1]; return g === undefined ? undefined : (look(g) || g); });
    }
    // a number in front of, or after, a known line: "3 pins", "Balls 4"
    let m = /^(\d+(?:[.,:]\d+)*\s+)(.+)$/.exec(core);
    if (m) { const r = look(m[2]); if (r !== null) return m[1] + r; }
    m = /^(.+?)(\s+\d+(?:[.,:]\d+)*)$/.exec(core);
    if (m) { const r = look(m[1]); if (r !== null) return r + m[2]; }
    // symbols around a known line: "Shield ◆◆◆"
    m = /^([^\p{L}\d]*)(.*?)([^\p{L}\d]*)$/u.exec(core);
    if (m && (m[1] || m[3]) && m[2]) { const h = exact.get(m[2]); if (h) return m[1] + fill(h.v, () => undefined) + m[3]; }
    // several facts on one line: "Moves 4 · best 6"
    for (const sep of [' · ', ' | ', ': ', ', ']) {
      if (core.includes(sep)) {
        let any = false;
        const parts = core.split(sep).map(p => { const r = look(p); if (r !== null) any = true; return r === null ? p : r; });
        if (any) return parts.join(sep);
      }
    }
    // a label next to a number: "Level 3", "3 in a row"
    const segs = core.split(/(\d+(?:[.,:]\d+)*)/);
    if (segs.length > 1) {
      let any = false, ok = true;
      const out = segs.map((sg, i) => {
        if (i % 2 || !/[A-Za-z]{2}/.test(sg)) return sg;
        const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(sg), h = exact.get(m[2]);
        if (!h) { ok = false; return sg; }
        any = true; return m[1] + fill(h.v, () => undefined) + m[3];
      });
      if (ok && any) return out.join('');
    }
    // two known pieces side by side: "Gold" + "door open"
    for (let i = core.indexOf(' '); i > 0; i = core.indexOf(' ', i + 1)) {
      const a = exact.get(core.slice(0, i)), b = a && exact.get(core.slice(i + 1));
      if (b) return fill(a.v, () => undefined) + ' ' + fill(b.v, () => undefined);
    }
    return null;
  }
  function t(s) {
    if (!active || typeof s !== 'string' || s.length < 2) return s;
    let r = cache.get(s);
    if (r !== undefined) return r;
    r = s;
    if (/[A-Za-z]{2}/.test(s)) {
      const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2].replace(/\s+/g, ' ');
      const got = look(core);
      if (got !== null) r = m[1] + got + m[3];
      else if (api.harvest) misses.add(core.replace(NUM, '#'));
    }
    if (cache.size > 6000) cache = new Map();
    cache.set(s, r);
    return r;
  }
  function f(key, args) {
    const v = raw.get(key) || key;
    return fill(v, n => args && args[n - 1] !== undefined ? args[n - 1] : '');
  }

  /* ---------- the page ---------- */
  const ATTRS = ['aria-label', 'placeholder', 'title'];
  const quiet = el => !el || (el.closest && el.closest('[data-noi18n],script,style,textarea'));
  function textNode(n) {
    const p = n.parentNode;
    if (!p || p.nodeType !== 1 || quiet(p)) return;
    const s = n.nodeValue, r = t(s);
    if (r !== s) { n.nodeValue = r; if (RTL[lang] && !p.hasAttribute('dir')) p.setAttribute('dir', 'auto'); }
  }
  function attrs(el) {
    if (quiet(el)) return;
    for (const a of ATTRS) { const s = el.getAttribute(a); if (s) { const r = t(s); if (r !== s) el.setAttribute(a, r); } }
  }
  function dom(root) {
    if (!active || !root) return;
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(textNode);
    if (root.nodeType === 1) attrs(root);
    (root.querySelectorAll ? root.querySelectorAll('[aria-label],[placeholder],[title]') : []).forEach(attrs);
  }
  function watch() {
    if (!active) return;
    dom(document.body);
    try { document.title = t(document.title); } catch { /* fine */ }
    // a search on the home page also finds a game by its translated words
    document.querySelectorAll('.game[data-id]').forEach(c => { const p = c.querySelector('.body p'); if (p && c.dataset.name) c.dataset.name += ' ' + p.textContent.toLowerCase(); });
    try {
      new MutationObserver(ms => {
        for (const m of ms) {
          if (m.type === 'characterData') textNode(m.target);
          else if (m.type === 'attributes') attrs(m.target);
          else m.addedNodes.forEach(dom);
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    } catch { /* an old browser keeps the first pass */ }
  }

  /* ---------- the language menu ---------- */
  function menu() {
    const btn = document.getElementById('langBtn');
    if (!btn) return;
    btn.querySelector('span').textContent = lang === 'xx' ? 'XX' : lang.toUpperCase();
    const box = document.createElement('div');
    box.className = 'lang-menu'; box.hidden = true; box.setAttribute('role', 'menu'); box.setAttribute('data-noi18n', '');
    box.innerHTML = LANGS.map(l => `<button type="button" role="menuitemradio" aria-checked="${l[0] === lang}" data-lang="${l[0]}" lang="${l[0]}"${RTL[l[0]] ? ' dir="rtl"' : ''}>${l[1]}</button>`).join('');
    btn.parentNode.appendChild(box);
    const shut = () => { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', e => { e.stopPropagation(); box.hidden = !box.hidden; btn.setAttribute('aria-expanded', String(!box.hidden)); if (!box.hidden) (box.querySelector('[aria-checked="true"]') || box.firstChild).focus(); });
    document.addEventListener('click', e => { if (!box.hidden && !box.contains(e.target)) shut(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { e.stopPropagation(); shut(); btn.focus(); } }, true);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-lang]'); if (!b) return;
      try { localStorage.setItem('zbz-lang', JSON.stringify(b.dataset.lang)); } catch { /* storage blocked */ }
      // a language given in the address would win over the choice, so drop it
      const u = location.href.replace(/([?&])lang=[a-z]{2}&?/, '$1').replace(/[?&]$/, '');
      if (u !== location.href) location.replace(u); else location.reload();
    });
  }

  let regions = null;
  const api = window.ZBZ_I18N = {
    lang, langs: LANGS, rtl: !!RTL[lang], chosen, add, t, f, dom, misses, harvest: lang === 'xx',
    /* A country's name in the language in use, from the browser's own lists. */
    name(code, fallback) {
      try {
        if (regions === null) regions = lang === 'xx' ? false : new Intl.DisplayNames([lang], { type: 'region' });
        const n = regions && regions.of(code);
        if (n && n !== code) return n;
      } catch { regions = false; }
      return fallback || code;
    }
  };
  document.documentElement.lang = lang === 'xx' ? 'en' : lang;
  if (RTL[lang]) document.documentElement.setAttribute('data-rtl', '');
  if (lang !== 'en') document.write('<script src="/play/lang/' + lang + '.js' + (ver ? '?v=' + ver : '') + '"><\/script>');
  document.addEventListener('DOMContentLoaded', () => { menu(); watch(); });
})();
