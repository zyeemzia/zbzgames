/* ZBZGames™ Argentina Provinces: the 23 provinces and Buenos Aires City, their capitals and regions.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Jujuy|JUJ|1|0|San Salvador de Jujuy|Northwest
Salta|SAL|2|0|Salta|Northwest
Formosa|FOR|3|0|Formosa|Northeast
Misiones|MIS|4|0|Posadas|Northeast
Catamarca|CAT|0|1|San Fernando del Valle de Catamarca|Northwest
Tucumán|TUC|1|1|San Miguel de Tucumán|Northwest
Santiago del Estero|SDE|2|1|Santiago del Estero|Northwest
Chaco|CHA|3|1|Resistencia|Northeast
Corrientes|COR|4|1|Corrientes|Northeast
San Juan|SJ|0|2|San Juan|Cuyo
La Rioja|LR|1|2|La Rioja|Northwest
Córdoba|CBA|2|2|Córdoba|Pampas
Santa Fe|SF|3|2|Santa Fe|Pampas
Entre Ríos|ER|4|2|Paraná|Pampas
Mendoza|MZA|0|3|Mendoza|Cuyo
San Luis|SL|1|3|San Luis|Cuyo
Buenos Aires|BA|3|3|La Plata|Pampas
Buenos Aires City|CABA|4|3||Pampas
Neuquén|NQN|0|4|Neuquén|Patagonia
La Pampa|LP|1|4|Santa Rosa|Pampas
Río Negro|RN|1|5|Viedma|Patagonia
Chubut|CHU|1|6|Rawson|Patagonia
Santa Cruz|SC|1|7|Río Gallegos|Patagonia
Tierra del Fuego|TDF|1|8|Ushuaia|Patagonia`);
  ZBZGeo({ sets: [{ label: 'Provinces', items: units, cols: 5, quiz: ['cap', 'capof', 'group', 'group'], groupQ: 'Which region of Argentina is {1} in?', groupLabel: 'Region' }] });
})();
