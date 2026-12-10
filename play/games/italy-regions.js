/* ZBZGames™ Italy Regions: the 20 regions with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Aosta Valley|AO|0|0|Aosta|North
Lombardy|LOM|1|0|Milan|North
Trentino-Alto Adige|TAA|2|0|Trento|North
Friuli-Venezia Giulia|FVG|3|0|Trieste|North
Piedmont|PIE|0|1|Turin|North
Emilia-Romagna|EMR|1|1|Bologna|North
Veneto|VEN|2|1|Venice|North
Liguria|LIG|0|2|Genoa|North
Tuscany|TUS|1|2|Florence|Centre
Marche|MAR|2|2|Ancona|Centre
Umbria|UMB|1|3|Perugia|Centre
Abruzzo|ABR|2|3|L'Aquila|South
Sardinia|SAR|0|4|Cagliari|Islands
Lazio|LAZ|1|4|Rome|Centre
Molise|MOL|2|4|Campobasso|South
Campania|CAM|2|5|Naples|South
Apulia|APU|3|5|Bari|South
Basilicata|BAS|2|6|Potenza|South
Sicily|SIC|1|7|Palermo|Islands
Calabria|CAL|2|7|Catanzaro|South`);
  ZBZGeo({ sets: [{ label: 'Regions', items: units, cols: 4, quiz: ['cap', 'cap', 'capof', 'group'], capLabel: 'Regional capital', capQ: 'What is the regional capital of {1}?', groupQ: 'Which part of Italy is {1} in?', groupLabel: 'Part of Italy' }] });
})();
