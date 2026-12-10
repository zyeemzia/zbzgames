/* ZBZGames™ Mexico States: the 31 states and Mexico City with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Baja California|BC|0|0|Mexicali
Sonora|SON|1|0|Hermosillo
Chihuahua|CHH|2|0|Chihuahua
Coahuila|COA|3|0|Saltillo
Nuevo León|NL|4|0|Monterrey
Tamaulipas|TAM|5|0|Ciudad Victoria
Baja California Sur|BCS|0|1|La Paz
Sinaloa|SIN|1|1|Culiacán
Durango|DUR|2|1|Durango
Zacatecas|ZAC|3|1|Zacatecas
San Luis Potosí|SLP|4|1|San Luis Potosí
Nayarit|NAY|1|2|Tepic
Jalisco|JAL|2|2|Guadalajara
Aguascalientes|AGS|3|2|Aguascalientes
Guanajuato|GTO|4|2|Guanajuato
Querétaro|QRO|5|2|Querétaro
Hidalgo|HGO|6|2|Pachuca
Colima|COL|2|3|Colima
Michoacán|MIC|3|3|Morelia
State of Mexico|MEX|4|3|Toluca
Mexico City|CMX|5|3|
Tlaxcala|TLA|6|3|Tlaxcala
Veracruz|VER|7|3|Xalapa
Yucatán|YUC|8|3|Mérida
Guerrero|GRO|4|4|Chilpancingo
Morelos|MOR|5|4|Cuernavaca
Puebla|PUE|6|4|Puebla
Tabasco|TAB|7|4|Villahermosa
Campeche|CAM|8|4|Campeche
Quintana Roo|QR|9|4|Chetumal
Oaxaca|OAX|6|5|Oaxaca
Chiapas|CHP|7|5|Tuxtla Gutiérrez`);
  ZBZGeo({ sets: [{ label: 'States', items: units, cols: 10, quiz: ['cap', 'capof'] }] });
})();
