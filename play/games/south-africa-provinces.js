/* ZBZGames™ South Africa Provinces: the nine provinces, their capitals and main cities.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Limpopo|LIM|2|0|Polokwane
North West|NW|1|1|Mahikeng
Gauteng|GAU|2|1|Johannesburg
Mpumalanga|MPU|3|1|Mbombela
Northern Cape|NC|1|2|Kimberley
Free State|FS|2|2|Bloemfontein
KwaZulu-Natal|KZN|3|2|Pietermaritzburg
Western Cape|WC|1|3|Cape Town
Eastern Cape|EC|2|3|Bhisho`);
  const by = [['Western Cape', 'Cape Town,Stellenbosch,George,Paarl'], ['Eastern Cape', 'Gqeberha,East London,Mthatha,Bhisho'],
    ['Northern Cape', 'Kimberley,Upington,Springbok'], ['Free State', 'Bloemfontein,Welkom,Bethlehem'],
    ['KwaZulu-Natal', 'Durban,Pietermaritzburg,Richards Bay,Newcastle'], ['Gauteng', 'Johannesburg,Pretoria,Soweto,Vereeniging'],
    ['North West', 'Mahikeng,Rustenburg,Potchefstroom,Klerksdorp'], ['Limpopo', 'Polokwane,Thohoyandou,Tzaneen'], ['Mpumalanga', 'Mbombela,Emalahleni,Secunda']];
  const cities = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Provinces', items: units, cols: 4, quiz: ['cap', 'capof'], capLabel: 'Provincial capital', capQ: 'What is the provincial capital of {1}?' },
    { label: 'Cities', items: cities, quiz: ['group'], groupQ: 'Which province is {1} in?', groupLabel: 'Province' }
  ] });
})();
