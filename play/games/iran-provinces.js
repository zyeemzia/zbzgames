/* ZBZGames™ Iran Provinces: the 31 provinces with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`West Azerbaijan|WAZ|0|0|Urmia
East Azerbaijan|EAZ|1|0|Tabriz
Ardabil|ARD|2|0|Ardabil
Gilan|GIL|3|0|Rasht
Mazandaran|MAZ|4|0|Sari
Golestan|GOL|5|0|Gorgan
North Khorasan|NKH|6|0|Bojnord
Kurdistan|KUR|0|1|Sanandaj
Zanjan|ZAN|1|1|Zanjan
Qazvin|QAZ|2|1|Qazvin
Alborz|ALB|3|1|Karaj
Tehran|TEH|4|1|Tehran
Semnan|SEM|5|1|Semnan
Razavi Khorasan|RKH|6|1|Mashhad
Kermanshah|KSH|0|2|Kermanshah
Hamadan|HAM|1|2|Hamadan
Markazi|MAR|2|2|Arak
Qom|QOM|3|2|Qom
Ilam|ILA|0|3|Ilam
Lorestan|LOR|1|3|Khorramabad
Isfahan|ISF|3|3|Isfahan
Yazd|YAZ|4|3|Yazd
South Khorasan|SKH|6|3|Birjand
Khuzestan|KHZ|1|4|Ahvaz
Chaharmahal and Bakhtiari|CHB|2|4|Shahrekord
Kohgiluyeh and Boyer-Ahmad|KBA|3|4|Yasuj
Kerman|KER|5|4|Kerman
Bushehr|BUS|2|5|Bushehr
Fars|FAR|3|5|Shiraz
Hormozgan|HOR|4|5|Bandar Abbas
Sistan and Baluchestan|SBL|6|5|Zahedan`);
  ZBZGeo({ sets: [{ label: 'Provinces', items: units, cols: 7, quiz: ['cap', 'capof'] }] });
})();
