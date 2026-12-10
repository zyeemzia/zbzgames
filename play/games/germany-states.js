/* ZBZGames™ Germany States: the 16 federal states and their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const states = rows(`Schleswig-Holstein|SH|2|0|Kiel
Bremen|HB|1|1|
Hamburg|HH|2|1|
Mecklenburg-Vorpommern|MV|3|1|Schwerin
North Rhine-Westphalia|NW|0|2|Düsseldorf
Lower Saxony|NI|1|2|Hanover
Saxony-Anhalt|ST|2|2|Magdeburg
Brandenburg|BB|3|2|Potsdam
Berlin|BE|4|2|
Rhineland-Palatinate|RP|0|3|Mainz
Hesse|HE|1|3|Wiesbaden
Thuringia|TH|2|3|Erfurt
Saxony|SN|3|3|Dresden
Saarland|SL|0|4|Saarbrücken
Baden-Württemberg|BW|1|4|Stuttgart
Bavaria|BY|2|4|Munich`);
  const city = ['Berlin', 'Hamburg', 'Bremen'];
  states.forEach(s => { s.g = city.includes(s.n) ? 'City state' : 'Area state'; });
  ZBZGeo({ sets: [{ label: 'States', items: states, cols: 5, quiz: ['cap', 'cap', 'capof', 'group'], capLabel: 'State capital', capQ: 'What is the state capital of {1}?', groupQ: 'Is {1} a city state or an area state?', groupLabel: 'Kind' }] });
})();
