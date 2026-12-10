/* ZBZGames™ Nepal Provinces: the seven provinces with their capitals and all 77 districts.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Sudurpashchim|SUD|0|0|Godawari
Karnali|KAR|1|0|Birendranagar
Gandaki|GAN|2|0|Pokhara
Bagmati|BAG|3|0|Hetauda
Koshi|KOS|4|0|Biratnagar
Lumbini|LUM|1|1|Deukhuri
Madhesh|MAD|3|1|Janakpur`);
  const by = [['Koshi', 'Bhojpur,Dhankuta,Ilam,Jhapa,Khotang,Morang,Okhaldhunga,Panchthar,Sankhuwasabha,Solukhumbu,Sunsari,Taplejung,Terhathum,Udayapur'],
    ['Madhesh', 'Bara,Dhanusha,Mahottari,Parsa,Rautahat,Saptari,Sarlahi,Siraha'],
    ['Bagmati', 'Bhaktapur,Chitwan,Dhading,Dolakha,Kathmandu,Kavrepalanchok,Lalitpur,Makwanpur,Nuwakot,Ramechhap,Rasuwa,Sindhuli,Sindhupalchok'],
    ['Gandaki', 'Baglung,Gorkha,Kaski,Lamjung,Manang,Mustang,Myagdi,Nawalpur,Parbat,Syangja,Tanahun'],
    ['Lumbini', 'Arghakhanchi,Banke,Bardiya,Dang,Eastern Rukum,Gulmi,Kapilvastu,Parasi,Palpa,Pyuthan,Rolpa,Rupandehi'],
    ['Karnali', 'Dailekh,Dolpa,Humla,Jajarkot,Jumla,Kalikot,Mugu,Salyan,Surkhet,Western Rukum'],
    ['Sudurpashchim', 'Achham,Baitadi,Bajhang,Bajura,Dadeldhura,Darchula,Doti,Kailali,Kanchanpur']];
  const places = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Provinces', items: units, cols: 5, quiz: ['cap', 'capof'], capLabel: 'Provincial capital', capQ: 'What is the provincial capital of {1}?' },
    { label: 'Districts', items: places, quiz: ['group'], groupQ: 'Which province is {1} district in?', groupLabel: 'Province' }
  ] });
})();
