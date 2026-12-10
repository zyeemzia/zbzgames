/* ZBZGames™ Russia Districts: the eight federal districts, their centres and the main cities.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Northwestern|NW|0|0|Saint Petersburg
Central|CEN|0|1|Moscow
Volga|VOL|1|1|Nizhny Novgorod
Ural|URL|2|1|Yekaterinburg
Siberian|SIB|3|1|Novosibirsk
Far Eastern|FE|4|1|Vladivostok
Southern|STH|0|2|Rostov-on-Don
North Caucasian|NC|0|3|Pyatigorsk`);
  const by = [['Central', 'Moscow,Voronezh,Yaroslavl,Tula,Smolensk,Ryazan'],
    ['Northwestern', 'Saint Petersburg,Kaliningrad,Murmansk,Arkhangelsk,Veliky Novgorod'],
    ['Southern', 'Rostov-on-Don,Volgograd,Krasnodar,Sochi,Astrakhan'],
    ['North Caucasian', 'Pyatigorsk,Makhachkala,Grozny,Stavropol,Vladikavkaz'],
    ['Volga', 'Nizhny Novgorod,Kazan,Samara,Ufa,Perm,Saratov'],
    ['Ural', 'Yekaterinburg,Chelyabinsk,Tyumen,Kurgan'],
    ['Siberian', 'Novosibirsk,Omsk,Krasnoyarsk,Irkutsk,Tomsk'],
    ['Far Eastern', 'Vladivostok,Khabarovsk,Yakutsk,Ulan-Ude,Chita']];
  const cities = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Districts', items: units, cols: 5, quiz: ['cap', 'capof'], capLabel: 'District centre', capQ: 'Which city is the centre of the {1} district?' },
    { label: 'Cities', items: cities, quiz: ['group'], groupQ: 'Which federal district is {1} in?', groupLabel: 'Federal district' }
  ] });
})();
