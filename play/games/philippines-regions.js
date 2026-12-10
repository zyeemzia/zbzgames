/* ZBZGames™ Philippines Regions: the 18 regions, their centres, the island groups and main cities.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Ilocos Region|ILO|0|0|San Fernando (La Union)|Luzon
Cordillera|CAR|1|0|Baguio|Luzon
Cagayan Valley|CAG|2|0|Tuguegarao|Luzon
Central Luzon|CL|1|1|San Fernando (Pampanga)|Luzon
Metro Manila|NCR|1|2|Manila|Luzon
Calabarzon|CAL|2|2|Calamba|Luzon
Mimaropa|MIM|1|3|Calapan|Luzon
Bicol Region|BIC|3|3|Legazpi|Luzon
Western Visayas|WV|1|4|Iloilo City|Visayas
Central Visayas|CV|2|4|Cebu City|Visayas
Eastern Visayas|EV|3|4|Tacloban|Visayas
Negros Island Region|NIR|1|5||Visayas
Zamboanga Peninsula|ZAM|0|6|Pagadian|Mindanao
Northern Mindanao|NM|1|6|Cagayan de Oro|Mindanao
Caraga|CRG|2|6|Butuan|Mindanao
Bangsamoro|BAR|0|7|Cotabato City|Mindanao
Soccsksargen|SOC|1|7|Koronadal|Mindanao
Davao Region|DAV|2|7|Davao City|Mindanao`);
  const by = [['Luzon', 'Manila,Quezon City,Baguio,Vigan,Laoag,Tuguegarao,Angeles,Olongapo,Batangas City,Legazpi,Naga,Puerto Princesa'],
    ['Visayas', 'Cebu City,Iloilo City,Bacolod,Tacloban,Dumaguete,Tagbilaran,Roxas,Ormoc'],
    ['Mindanao', 'Davao City,Cagayan de Oro,Zamboanga City,General Santos,Butuan,Iligan,Cotabato City,Pagadian']];
  const places = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Regions', items: units, cols: 4, quiz: ['cap', 'capof', 'group'], capLabel: 'Regional centre', capQ: 'What is the regional centre of {1}?', capOfQ: '{1} is the regional centre of…', groupQ: 'Which island group is {1} in?', groupLabel: 'Island group' },
    { label: 'Cities', items: places, quiz: ['group'], groupQ: 'Which island group is the city of {1} in?', groupLabel: 'Island group' }
  ] });
})();
