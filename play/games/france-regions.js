/* ZBZGames™ France Regions: the 18 regions and 101 departments.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const M = 'Mainland France', O = 'Overseas';
  const regions = rows(`Hauts-de-France|HDF|2|0|Lille|M
Normandy|NOR|1|1|Rouen|M
Île-de-France|IDF|2|1|Paris|M
Grand Est|GES|3|1|Strasbourg|M
Brittany|BRE|0|2|Rennes|M
Pays de la Loire|PDL|1|2|Nantes|M
Centre-Val de Loire|CVL|2|2|Orléans|M
Bourgogne-Franche-Comté|BFC|3|2|Dijon|M
Nouvelle-Aquitaine|NAQ|1|3|Bordeaux|M
Auvergne-Rhône-Alpes|ARA|2|3|Lyon|M
Occitanie|OCC|1|4|Toulouse|M
Provence-Alpes-Côte d'Azur|PAC|2|4|Marseille|M
Corsica|COR|3|5|Ajaccio|M
Guadeloupe|GUA|0|7|Basse-Terre|O
Martinique|MTQ|1|7|Fort-de-France|O
French Guiana|GUY|2|7|Cayenne|O
Réunion|REU|3|7|Saint-Denis|O
Mayotte|MAY|4|7|Mamoudzou|O`);
  regions.forEach(r => { r.g = r.g === 'M' ? M : O; });
  /* the departments keep their French names in every language */
  const D = {
    'Auvergne-Rhône-Alpes': '01 Ain,03 Allier,07 Ardèche,15 Cantal,26 Drôme,38 Isère,42 Loire,43 Haute-Loire,63 Puy-de-Dôme,69 Rhône,73 Savoie,74 Haute-Savoie',
    'Bourgogne-Franche-Comté': "21 Côte-d'Or,25 Doubs,39 Jura,58 Nièvre,70 Haute-Saône,71 Saône-et-Loire,89 Yonne,90 Territoire de Belfort",
    'Brittany': "22 Côtes-d'Armor,29 Finistère,35 Ille-et-Vilaine,56 Morbihan",
    'Centre-Val de Loire': '18 Cher,28 Eure-et-Loir,36 Indre,37 Indre-et-Loire,41 Loir-et-Cher,45 Loiret',
    'Corsica': '2A Corse-du-Sud,2B Haute-Corse',
    'Grand Est': '08 Ardennes,10 Aube,51 Marne,52 Haute-Marne,54 Meurthe-et-Moselle,55 Meuse,57 Moselle,67 Bas-Rhin,68 Haut-Rhin,88 Vosges',
    'Hauts-de-France': '02 Aisne,59 Nord,60 Oise,62 Pas-de-Calais,80 Somme',
    'Île-de-France': "75 Paris,77 Seine-et-Marne,78 Yvelines,91 Essonne,92 Hauts-de-Seine,93 Seine-Saint-Denis,94 Val-de-Marne,95 Val-d'Oise",
    'Normandy': '14 Calvados,27 Eure,50 Manche,61 Orne,76 Seine-Maritime',
    'Nouvelle-Aquitaine': '16 Charente,17 Charente-Maritime,19 Corrèze,23 Creuse,24 Dordogne,33 Gironde,40 Landes,47 Lot-et-Garonne,64 Pyrénées-Atlantiques,79 Deux-Sèvres,86 Vienne,87 Haute-Vienne',
    'Occitanie': '09 Ariège,11 Aude,12 Aveyron,30 Gard,31 Haute-Garonne,32 Gers,34 Hérault,46 Lot,48 Lozère,65 Hautes-Pyrénées,66 Pyrénées-Orientales,81 Tarn,82 Tarn-et-Garonne',
    'Pays de la Loire': '44 Loire-Atlantique,49 Maine-et-Loire,53 Mayenne,72 Sarthe,85 Vendée',
    "Provence-Alpes-Côte d'Azur": '04 Alpes-de-Haute-Provence,05 Hautes-Alpes,06 Alpes-Maritimes,13 Bouches-du-Rhône,83 Var,84 Vaucluse',
    'Overseas': '971 Guadeloupe,972 Martinique,973 Guyane,974 La Réunion,976 Mayotte'
  };
  const deps = Object.keys(D).flatMap(g => D[g].split(',').map(n => ({ n, g }))).sort((a, b) => a.n < b.n ? -1 : 1);
  ZBZGeo({ sets: [
    { label: 'Regions', items: regions, cols: 5, quiz: ['cap', 'capof'], capLabel: 'Main city', capQ: 'What is the main city of {1}?', capOfQ: '{1} is the main city of…', groupLabel: 'Part of France' },
    { label: 'Departments', items: deps, raw: true, quiz: ['group'], groupQ: 'Which region is {1} in?', groupLabel: 'Region' }
  ] });
})();
