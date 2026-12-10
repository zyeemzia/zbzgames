/* ZBZGames™ Saudi Provinces: the 13 provinces of Saudi Arabia with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Al Jawf|JWF|1|0|Sakakah|North
Northern Borders|NB|2|0|Arar|North
Tabuk|TBK|0|1|Tabuk|North
Hail|HAL|1|1|Hail|North
Madinah|MDN|0|2|Madinah|West
Qassim|QSM|1|2|Buraydah|Central
Riyadh|RYD|2|2|Riyadh|Central
Eastern Province|EST|3|2|Dammam|East
Makkah|MKH|0|3|Makkah|West
Al Bahah|BAH|1|3|Al Bahah|South
Asir|ASR|1|4|Abha|South
Najran|NJR|2|4|Najran|South
Jazan|JZN|1|5|Jazan|South`);
  ZBZGeo({ sets: [{ label: 'Provinces', items: units, cols: 4, quiz: ['cap', 'capof', 'group', 'group'], capLabel: 'Capital', groupQ: 'Which part of Saudi Arabia is {1} in?', groupLabel: 'Part of the country' }] });
})();
