/* ZBZGames™ Malaysia States: the 13 states and 3 federal territories with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Perlis|PLS|0|0|Kangar|State
Kedah|KDH|0|1|Alor Setar|State
Kelantan|KTN|1|1|Kota Bharu|State
Terengganu|TRG|2|1|Kuala Terengganu|State
Labuan|LBN|4|1|Victoria|Federal territory
Sabah|SBH|5|1|Kota Kinabalu|State
Penang|PNG|0|2|George Town|State
Perak|PRK|1|2|Ipoh|State
Pahang|PHG|2|2|Kuantan|State
Sarawak|SWK|4|2|Kuching|State
Selangor|SGR|0|3|Shah Alam|State
Kuala Lumpur|KL|1|3||Federal territory
Putrajaya|PJY|0|4||Federal territory
Negeri Sembilan|NSN|1|4|Seremban|State
Malacca|MLK|1|5|Malacca City|State
Johor|JHR|2|5|Johor Bahru|State`);
  ZBZGeo({ sets: [{ label: 'States', items: units, cols: 6, quiz: ['cap', 'cap', 'capof', 'group'], groupQ: 'Is {1} a state or a federal territory?', groupLabel: 'Kind' }] });
})();
