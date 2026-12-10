/* ZBZGames™ Indonesia Provinces: the 38 provinces, their capitals and the island groups.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Aceh|ACE|0|0|Banda Aceh|Sumatra
North Kalimantan|NKA|4|0|Tanjung Selor|Kalimantan
Gorontalo|GOR|5|0|Gorontalo|Sulawesi
North Sulawesi|NSW|6|0|Manado|Sulawesi
North Maluku|NML|7|0|Sofifi|Maluku Islands
North Sumatra|NSM|0|1|Medan|Sumatra
Riau|RIA|1|1|Pekanbaru|Sumatra
Riau Islands|RIS|2|1|Tanjung Pinang|Sumatra
West Kalimantan|WKA|3|1|Pontianak|Kalimantan
East Kalimantan|EKA|4|1|Samarinda|Kalimantan
Central Sulawesi|CSW|5|1|Palu|Sulawesi
Southwest Papua|SWP|8|1|Sorong|Papua region
West Papua|WPA|9|1|Manokwari|Papua region
Papua|PAP|10|1|Jayapura|Papua region
West Sumatra|WSM|0|2|Padang|Sumatra
Jambi|JAM|1|2|Jambi|Sumatra
Bangka Belitung Islands|BBI|2|2|Pangkal Pinang|Sumatra
Central Kalimantan|CKA|3|2|Palangka Raya|Kalimantan
South Kalimantan|SKA|4|2|Banjarbaru|Kalimantan
West Sulawesi|WSW|5|2|Mamuju|Sulawesi
Southeast Sulawesi|SES|6|2|Kendari|Sulawesi
Maluku|MAL|7|2|Ambon|Maluku Islands
Central Papua|CPA|9|2|Nabire|Papua region
Highland Papua|HPA|10|2|Wamena|Papua region
Bengkulu|BEN|0|3|Bengkulu|Sumatra
South Sumatra|SSM|1|3|Palembang|Sumatra
South Sulawesi|SSW|5|3|Makassar|Sulawesi
South Papua|SPA|10|3|Merauke|Papua region
Lampung|LAM|1|4|Bandar Lampung|Sumatra
Jakarta|JKT|2|4||Java
Banten|BAN|1|5|Serang|Java
West Java|WJV|2|5|Bandung|Java
Central Java|CJV|3|5|Semarang|Java
East Java|EJV|4|5|Surabaya|Java
Bali|BAL|5|5|Denpasar|Lesser Sunda Islands
West Nusa Tenggara|WNT|6|5|Mataram|Lesser Sunda Islands
East Nusa Tenggara|ENT|7|5|Kupang|Lesser Sunda Islands
Yogyakarta|YOG|3|6|Yogyakarta|Java`);
  ZBZGeo({ sets: [{ label: 'Provinces', items: units, cols: 11, quiz: ['cap', 'capof', 'group', 'group'], groupQ: 'Which island group is {1} in?', groupLabel: 'Island group' }] });
})();
