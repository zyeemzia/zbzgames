/* ZBZGames™ South Korea Provinces: the nine provinces and eight big cities, with capitals and towns.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Seoul|SEO|1|0||City
Gangwon|GW|2|0|Chuncheon|Province
Incheon|INC|0|1||City
Gyeonggi|GG|1|1|Suwon|Province
North Chungcheong|NCC|2|1|Cheongju|Province
North Gyeongsang|NGS|3|1|Andong|Province
South Chungcheong|SCC|0|2|Hongseong|Province
Sejong|SEJ|1|2||City
Daejeon|DJN|2|2||City
Daegu|DGU|3|2||City
North Jeolla|NJL|1|3|Jeonju|Province
South Gyeongsang|SGS|2|3|Changwon|Province
Ulsan|ULS|3|3||City
Gwangju|GJU|0|4||City
South Jeolla|SJL|1|4|Muan|Province
Busan|BUS|3|4||City
Jeju|JEJ|1|5|Jeju City|Province`);
  const by = [['Gyeonggi', 'Suwon,Seongnam,Goyang,Yongin'],
    ['Gangwon', 'Chuncheon,Wonju,Gangneung'],
    ['North Chungcheong', 'Cheongju,Chungju'],
    ['South Chungcheong', 'Cheonan,Asan'],
    ['North Jeolla', 'Jeonju,Gunsan,Iksan'],
    ['South Jeolla', 'Yeosu,Suncheon,Mokpo'],
    ['North Gyeongsang', 'Pohang,Gyeongju,Andong,Gumi'],
    ['South Gyeongsang', 'Changwon,Gimhae,Jinju'],
    ['Jeju', 'Seogwipo,Jeju City']];
  const places = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Provinces', items: units, cols: 4, quiz: ['cap', 'cap', 'capof', 'group'], groupQ: 'Is {1} a province or a city?', groupLabel: 'Kind' },
    { label: 'Towns', items: places, quiz: ['group'], groupQ: 'Which province is {1} in?', groupLabel: 'Province' }
  ] });
})();
