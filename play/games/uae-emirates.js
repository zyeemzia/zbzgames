/* ZBZGames™ UAE Emirates: the seven emirates and the towns inside them.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Ras Al Khaimah|RAK|3|0
Umm Al Quwain|UAQ|2|1
Ajman|AJM|2|2
Fujairah|FUJ|3|2
Dubai|DXB|1|3
Sharjah|SHJ|2|3
Abu Dhabi|AUH|0|4`);
  const by = [['Abu Dhabi', 'Al Ain,Madinat Zayed,Ruwais,Liwa,Ghayathi'], ['Dubai', 'Hatta,Jebel Ali,Deira'],
    ['Sharjah', 'Khor Fakkan,Kalba,Dibba Al-Hisn,Al Dhaid'], ['Ajman', 'Masfout,Manama'],
    ['Ras Al Khaimah', 'Al Jazirah Al Hamra,Rams,Digdaga'], ['Fujairah', 'Dibba Al-Fujairah,Al Bidya'], ['Umm Al Quwain', 'Falaj Al Mualla']];
  const towns = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Emirates', items: units, cols: 4 },
    { label: 'Towns', items: towns, quiz: ['group'], groupQ: 'Which emirate is {1} in?', groupLabel: 'Emirate' }
  ] });
})();
