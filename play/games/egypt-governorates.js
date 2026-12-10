/* ZBZGames™ Egypt Governorates: the 27 governorates with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Alexandria|ALX|1|0|Alexandria|Nile Delta
Kafr El Sheikh|KFS|2|0|Kafr El Sheikh|Nile Delta
Damietta|DAM|3|0|Damietta|Nile Delta
Port Said|PTS|4|0|Port Said|Canal
Matrouh|MAT|0|1|Marsa Matruh|Desert
Beheira|BEH|1|1|Damanhur|Nile Delta
Gharbia|GHA|2|1|Tanta|Nile Delta
Dakahlia|DAK|3|1|Mansoura|Nile Delta
Sharqia|SHA|4|1|Zagazig|Nile Delta
North Sinai|NSI|5|1|Arish|Sinai
Monufia|MON|2|2|Shibin El Kom|Nile Delta
Qalyubia|QAL|3|2|Banha|Greater Cairo
Ismailia|ISM|4|2|Ismailia|Canal
Giza|GIZ|2|3|Giza|Greater Cairo
Cairo|CAI|3|3|Cairo|Greater Cairo
Suez|SUZ|4|3|Suez|Canal
South Sinai|SSI|5|3|El Tor|Sinai
Faiyum|FAY|2|4|Faiyum|Upper Egypt
Beni Suef|BNS|3|4|Beni Suef|Upper Egypt
Minya|MIN|2|5|Minya|Upper Egypt
New Valley|NVL|1|6|Kharga|Desert
Asyut|ASY|2|6|Asyut|Upper Egypt
Red Sea|RSE|3|6|Hurghada|Desert
Sohag|SOH|2|7|Sohag|Upper Egypt
Qena|QEN|3|7|Qena|Upper Egypt
Luxor|LUX|2|8|Luxor|Upper Egypt
Aswan|ASW|2|9|Aswan|Upper Egypt`);
  ZBZGeo({ sets: [{ label: 'Governorates', items: units, cols: 6, quiz: ['cap', 'capof', 'group', 'group'], groupQ: 'Which part of Egypt is {1} in?', groupLabel: 'Part of the country' }] });
})();
