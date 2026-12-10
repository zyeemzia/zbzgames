/* ZBZGames™ Thailand Provinces: the six regions on a tile map and all 77 provinces.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`North|N|1|0
Northeast|NE|2|0
West|W|0|1
Central|C|1|1
East|E|2|1
South|S|0|2`);
  const by = [['North', 'Chiang Mai,Chiang Rai,Lampang,Lamphun,Mae Hong Son,Nan,Phayao,Phrae,Uttaradit'],
    ['Northeast', 'Amnat Charoen,Bueng Kan,Buriram,Chaiyaphum,Kalasin,Khon Kaen,Loei,Maha Sarakham,Mukdahan,Nakhon Phanom,Nakhon Ratchasima,Nong Bua Lamphu,Nong Khai,Roi Et,Sakon Nakhon,Sisaket,Surin,Ubon Ratchathani,Udon Thani,Yasothon'],
    ['West', 'Kanchanaburi,Phetchaburi,Prachuap Khiri Khan,Ratchaburi,Tak'],
    ['Central', 'Ang Thong,Bangkok,Chai Nat,Kamphaeng Phet,Lopburi,Nakhon Nayok,Nakhon Pathom,Nakhon Sawan,Nonthaburi,Pathum Thani,Phetchabun,Phichit,Phitsanulok,Phra Nakhon Si Ayutthaya,Samut Prakan,Samut Sakhon,Samut Songkhram,Saraburi,Sing Buri,Sukhothai,Suphan Buri,Uthai Thani'],
    ['East', 'Chachoengsao,Chanthaburi,Chonburi,Prachinburi,Rayong,Sa Kaeo,Trat'],
    ['South', 'Chumphon,Krabi,Nakhon Si Thammarat,Narathiwat,Pattani,Phang Nga,Phatthalung,Phuket,Ranong,Satun,Songkhla,Surat Thani,Trang,Yala']];
  const places = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Regions', items: units, cols: 3 },
    { label: 'Provinces', items: places, quiz: ['group'], groupQ: 'Which region of Thailand is {1} in?', groupLabel: 'Region' }
  ] });
})();
