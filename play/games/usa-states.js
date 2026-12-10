/* ZBZGames™ USA States: the 50 states and their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const W = 'West', M = 'Midwest', S = 'South', N = 'Northeast';
  const states = rows(`Alaska|AK|0|0|Juneau|W
Maine|ME|10|0|Augusta|N
Vermont|VT|9|1|Montpelier|N
New Hampshire|NH|10|1|Concord|N
Washington|WA|0|2|Olympia|W
Idaho|ID|1|2|Boise|W
Montana|MT|2|2|Helena|W
North Dakota|ND|3|2|Bismarck|M
Minnesota|MN|4|2|Saint Paul|M
Illinois|IL|5|2|Springfield|M
Wisconsin|WI|6|2|Madison|M
Michigan|MI|7|2|Lansing|M
New York|NY|8|2|Albany|N
Rhode Island|RI|9|2|Providence|N
Massachusetts|MA|10|2|Boston|N
Oregon|OR|0|3|Salem|W
Nevada|NV|1|3|Carson City|W
Wyoming|WY|2|3|Cheyenne|W
South Dakota|SD|3|3|Pierre|M
Iowa|IA|4|3|Des Moines|M
Indiana|IN|5|3|Indianapolis|M
Ohio|OH|6|3|Columbus|M
Pennsylvania|PA|7|3|Harrisburg|N
New Jersey|NJ|8|3|Trenton|N
Connecticut|CT|9|3|Hartford|N
California|CA|0|4|Sacramento|W
Utah|UT|1|4|Salt Lake City|W
Colorado|CO|2|4|Denver|W
Nebraska|NE|3|4|Lincoln|M
Missouri|MO|4|4|Jefferson City|M
Kentucky|KY|5|4|Frankfort|S
West Virginia|WV|6|4|Charleston|S
Virginia|VA|7|4|Richmond|S
Maryland|MD|8|4|Annapolis|S
Delaware|DE|9|4|Dover|S
Arizona|AZ|1|5|Phoenix|W
New Mexico|NM|2|5|Santa Fe|W
Kansas|KS|3|5|Topeka|M
Arkansas|AR|4|5|Little Rock|S
Tennessee|TN|5|5|Nashville|S
North Carolina|NC|6|5|Raleigh|S
South Carolina|SC|7|5|Columbia|S
Washington, D.C.|DC|8|5||S
Oklahoma|OK|3|6|Oklahoma City|S
Louisiana|LA|4|6|Baton Rouge|S
Mississippi|MS|5|6|Jackson|S
Alabama|AL|6|6|Montgomery|S
Georgia|GA|7|6|Atlanta|S
Hawaii|HI|0|7|Honolulu|W
Texas|TX|3|7|Austin|S
Florida|FL|8|7|Tallahassee|S`);
  const full = { W, M, S, N };
  states.forEach(s => { s.g = full[s.g]; });
  ZBZGeo({ sets: [{ label: 'States', items: states, cols: 11, quiz: ['cap', 'cap', 'capof', 'group'], capLabel: 'State capital', capQ: 'What is the state capital of {1}?', groupQ: 'Which part of the USA is {1} in?', groupLabel: 'Region' }] });
})();
