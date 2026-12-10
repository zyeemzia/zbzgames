/* ZBZGames™ Canada Provinces: the 10 provinces and 3 territories with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Yukon|YT|0|0|Whitehorse|Territory
Northwest Territories|NT|1|0|Yellowknife|Territory
Nunavut|NU|2|0|Iqaluit|Territory
British Columbia|BC|0|1|Victoria|Province
Alberta|AB|1|1|Edmonton|Province
Saskatchewan|SK|2|1|Regina|Province
Manitoba|MB|3|1|Winnipeg|Province
Ontario|ON|4|1|Toronto|Province
Quebec|QC|5|1|Quebec City|Province
Newfoundland and Labrador|NL|6|1|St. John's|Province
New Brunswick|NB|5|2|Fredericton|Province
Prince Edward Island|PE|6|2|Charlottetown|Province
Nova Scotia|NS|6|3|Halifax|Province`);
  ZBZGeo({ sets: [{ label: 'Provinces', items: units, cols: 7, quiz: ['cap', 'cap', 'capof', 'group'], groupQ: 'Is {1} a province or a territory?', groupLabel: 'Kind' }] });
})();
