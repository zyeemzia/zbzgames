/* ZBZGames™ Australia States: the six states and two territories, their capitals and main cities.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Northern Territory|NT|1|0|Darwin|Territory
Queensland|QLD|2|0|Brisbane|State
Western Australia|WA|0|1|Perth|State
South Australia|SA|1|1|Adelaide|State
New South Wales|NSW|2|1|Sydney|State
Australian Capital Territory|ACT|3|1|Canberra|Territory
Victoria|VIC|2|2|Melbourne|State
Tasmania|TAS|2|3|Hobart|State`);
  const by = [['New South Wales', 'Sydney,Newcastle,Wollongong,Albury,Wagga Wagga'], ['Victoria', 'Melbourne,Geelong,Ballarat,Bendigo'],
    ['Queensland', 'Brisbane,Gold Coast,Cairns,Townsville,Toowoomba'], ['Western Australia', 'Perth,Fremantle,Broome,Kalgoorlie'],
    ['South Australia', 'Adelaide,Mount Gambier,Port Augusta'], ['Tasmania', 'Hobart,Launceston,Devonport'],
    ['Northern Territory', 'Darwin,Alice Springs,Katherine'], ['Australian Capital Territory', 'Canberra']];
  const cities = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'States', items: units, cols: 4, quiz: ['cap', 'cap', 'capof', 'group'], groupQ: 'Is {1} a state or a territory?', groupLabel: 'Kind' },
    { label: 'Cities', items: cities, quiz: ['group'], groupQ: 'Where is the city of {1}?', groupLabel: 'State or territory' }
  ] });
})();
