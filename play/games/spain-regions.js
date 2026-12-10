/* ZBZGames™ Spain Regions: the 17 autonomous communities and 2 cities.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const regions = rows(`Galicia|GAL|0|0|Santiago de Compostela
Asturias|AST|1|0|Oviedo
Cantabria|CNT|2|0|Santander
Basque Country|PV|3|0|Vitoria-Gasteiz
Navarre|NAV|4|0|Pamplona
Castile and León|CYL|1|1|Valladolid
La Rioja|RIO|2|1|Logroño
Aragon|ARA|3|1|Zaragoza
Catalonia|CAT|4|1|Barcelona
Extremadura|EXT|1|2|Mérida
Community of Madrid|MAD|2|2|Madrid
Castilla-La Mancha|CLM|3|2|Toledo
Valencian Community|VAL|4|2|Valencia
Balearic Islands|BAL|5|2|Palma
Andalusia|AND|2|3|Seville
Region of Murcia|MUR|3|3|Murcia
Canary Islands|CAN|0|4|
Ceuta|CEU|2|4|
Melilla|MEL|3|4|`);
  regions.forEach(r => { r.g = r.n === 'Ceuta' || r.n === 'Melilla' ? 'Autonomous city' : 'Autonomous community'; });
  regions.find(r => r.n === 'Canary Islands').f = 'Two capitals: Las Palmas and Santa Cruz de Tenerife';
  ZBZGeo({ sets: [{ label: 'Regions', items: regions, cols: 6, quiz: ['cap', 'cap', 'capof'], groupLabel: 'Kind' }] });
})();
