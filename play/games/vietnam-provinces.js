/* ZBZGames™ Vietnam Provinces: the 34 provinces and cities and the three regions.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Lai Chau|LC|0|0||North
Lao Cai|LCA|1|0||North
Tuyen Quang|TQ|2|0||North
Cao Bang|CB|3|0||North
Dien Bien|DB|0|1||North
Son La|SL|1|1||North
Phu Tho|PT|2|1||North
Thai Nguyen|TN|3|1||North
Lang Son|LS|4|1||North
Hanoi|HN|2|2||North
Bac Ninh|BN|3|2||North
Quang Ninh|QN|4|2||North
Ninh Binh|NB|2|3||North
Hung Yen|HY|3|3||North
Hai Phong|HP|4|3||North
Thanh Hoa|TH|2|4||Central
Nghe An|NA|2|5||Central
Ha Tinh|HT|2|6||Central
Quang Tri|QT|3|6||Central
Hue|HUE|3|7||Central
Da Nang|DN|4|7||Central
Quang Ngai|QNG|4|8||Central
Gia Lai|GL|4|9||Central
Dak Lak|DL|4|10||Central
Lam Dong|LD|3|11||Central
Khanh Hoa|KH|4|11||Central
Tay Ninh|TNI|1|12||South
Dong Nai|DNA|2|12||South
Ho Chi Minh City|HCM|3|12||South
An Giang|AG|0|13||South
Dong Thap|DT|1|13||South
Vinh Long|VL|2|13||South
Ca Mau|CM|0|14||South
Can Tho|CT|1|14||South`);
  ZBZGeo({ sets: [{ label: 'Provinces', items: units, cols: 5, quiz: ['group'], groupQ: 'Which part of Vietnam is {1} in?', groupLabel: 'Part of the country' }] });
})();
