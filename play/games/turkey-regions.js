/* ZBZGames™ Turkey Regions: the seven regions and all 81 provinces.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Marmara|MAR|0|0
Black Sea|BLK|2|0
Aegean|AEG|0|1
Central Anatolia|CEN|1|1
Eastern Anatolia|EAS|3|1
Mediterranean|MED|1|2
Southeastern Anatolia|SE|2|2`);
  const by = [['Marmara', 'Istanbul,Edirne,Kırklareli,Tekirdağ,Çanakkale,Kocaeli,Yalova,Sakarya,Bilecik,Bursa,Balıkesir'],
    ['Aegean', 'Izmir,Manisa,Aydın,Denizli,Kütahya,Afyonkarahisar,Uşak,Muğla'],
    ['Mediterranean', 'Adana,Osmaniye,Antalya,Burdur,Hatay,Isparta,Mersin,Kahramanmaraş'],
    ['Central Anatolia', 'Aksaray,Ankara,Çankırı,Eskişehir,Karaman,Kayseri,Kırıkkale,Kırşehir,Konya,Nevşehir,Niğde,Sivas,Yozgat'],
    ['Black Sea', 'Amasya,Artvin,Bartın,Bayburt,Bolu,Çorum,Düzce,Giresun,Gümüşhane,Karabük,Kastamonu,Ordu,Rize,Samsun,Sinop,Tokat,Trabzon,Zonguldak'],
    ['Eastern Anatolia', 'Ağrı,Ardahan,Bingöl,Bitlis,Elazığ,Erzincan,Erzurum,Hakkâri,Iğdır,Kars,Malatya,Muş,Tunceli,Van'],
    ['Southeastern Anatolia', 'Adıyaman,Batman,Diyarbakır,Gaziantep,Kilis,Mardin,Siirt,Şanlıurfa,Şırnak']];
  const provinces = by.flatMap(([g, list]) => list.split(',').map(n => ({ n, g })));
  ZBZGeo({ sets: [
    { label: 'Regions', items: units, cols: 4 },
    { label: 'Provinces', items: provinces, quiz: ['group'], groupQ: 'Which region of Turkey is {1} in?', groupLabel: 'Region' }
  ] });
})();
