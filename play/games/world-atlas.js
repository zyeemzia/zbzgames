/* ZBZGames™ World Atlas: every country, its flag and its capital.  Copyright © ZyeemZia */
(() => {
  'use strict';
  const W = window.ZBZ_WORLD;
  ZBZGeo({ sets: W.continents.map(g => ({ label: g, items: W.of(g), quiz: ['flag', 'flag', 'flagof', 'cap', 'capof'], groupLabel: 'Continent' })) });
})();
