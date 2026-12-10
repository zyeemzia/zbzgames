/* ZBZGames™ UK Nations: the four nations of the United Kingdom, their capitals and main cities.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Scotland|SCO|1|0|Edinburgh
Northern Ireland|NI|0|1|Belfast
England|ENG|1|1|London
Wales|WAL|0|2|Cardiff`);
  const by = [['England', 'London,Birmingham,Manchester,Liverpool,Leeds,Sheffield,Bristol,Newcastle upon Tyne,Nottingham,Leicester,Southampton,Oxford,Cambridge,York'],
    ['Scotland', 'Edinburgh,Glasgow,Aberdeen,Dundee,Inverness,Stirling'], ['Wales', 'Cardiff,Swansea,Newport,Wrexham,St Davids'], ['Northern Ireland', 'Belfast,Lisburn,Newry,Armagh']];
  const cities = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Nations', items: units, cols: 2, quiz: ['cap', 'capof'] },
    { label: 'Cities', items: cities, quiz: ['group'], groupQ: 'Where is the city of {1}?', groupLabel: 'Nation' }
  ] });
})();
