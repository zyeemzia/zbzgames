/* ZBZGames™ Pakistan Map: provinces, territories and cities.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Gilgit-Baltistan|GB|2|0|Gilgit|Territory
Khyber Pakhtunkhwa|KP|1|1|Peshawar|Province
Azad Jammu and Kashmir|AJK|2|1|Muzaffarabad|Territory
Balochistan|BAL|0|2|Quetta|Province
Islamabad Capital Territory|ICT|1|2|Islamabad|Territory
Punjab|PJB|2|2|Lahore|Province
Sindh|SND|1|3|Karachi|Province`);
  const P = 'Punjab', S = 'Sindh', K = 'Khyber Pakhtunkhwa', B = 'Balochistan', G = 'Gilgit-Baltistan', A = 'Azad Jammu and Kashmir';
  const by = [[S, 'Karachi,Hyderabad,Sukkur,Larkana,Mirpur Khas,Nawabshah'], [P, 'Lahore,Faisalabad,Rawalpindi,Multan,Gujranwala,Sialkot,Bahawalpur,Sargodha,Sahiwal,Gujrat'],
    [K, 'Peshawar,Mardan,Abbottabad,Mingora,Kohat,Dera Ismail Khan'], [B, 'Quetta,Gwadar,Turbat,Khuzdar,Sibi'], [G, 'Gilgit,Skardu,Hunza'], [A, 'Muzaffarabad,Mirpur']];
  const cities = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Provinces', items: units, cols: 3, quiz: ['cap', 'capof'], groupLabel: 'Kind' },
    { label: 'Cities', items: cities, quiz: ['group'], groupQ: 'Where is the city of {1}?', groupLabel: 'Province or territory' }
  ] });
})();
