/* ZBZGames™ Nigeria States: the 36 states and the Federal Capital Territory, their capitals and the six zones.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Sokoto|SOK|1|0|Sokoto|North West
Katsina|KAT|3|0|Katsina|North West
Jigawa|JIG|4|0|Dutse|North West
Yobe|YOB|5|0|Damaturu|North East
Borno|BOR|6|0|Maiduguri|North East
Kebbi|KEB|0|1|Birnin Kebbi|North West
Zamfara|ZAM|1|1|Gusau|North West
Kaduna|KAD|2|1|Kaduna|North West
Kano|KAN|3|1|Kano|North West
Bauchi|BAU|4|1|Bauchi|North East
Gombe|GOM|5|1|Gombe|North East
Niger|NIG|1|2|Minna|North Central
Federal Capital Territory|FCT|2|2|Abuja|North Central
Nasarawa|NAS|3|2|Lafia|North Central
Plateau|PLA|4|2|Jos|North Central
Taraba|TAR|5|2|Jalingo|North East
Adamawa|ADA|6|2|Yola|North East
Kwara|KWA|1|3|Ilorin|North Central
Kogi|KOG|2|3|Lokoja|North Central
Benue|BEN|3|3|Makurdi|North Central
Oyo|OYO|0|4|Ibadan|South West
Osun|OSU|1|4|Osogbo|South West
Ekiti|EKI|2|4|Ado-Ekiti|South West
Enugu|ENU|3|4|Enugu|South East
Ebonyi|EBO|4|4|Abakaliki|South East
Ogun|OGU|0|5|Abeokuta|South West
Ondo|OND|1|5|Akure|South West
Edo|EDO|2|5|Benin City|South South
Anambra|ANA|3|5|Awka|South East
Abia|ABI|4|5|Umuahia|South East
Cross River|CRR|5|5|Calabar|South South
Lagos|LAG|0|6|Ikeja|South West
Delta|DEL|2|6|Asaba|South South
Imo|IMO|3|6|Owerri|South East
Akwa Ibom|AKW|4|6|Uyo|South South
Bayelsa|BAY|2|7|Yenagoa|South South
Rivers|RIV|3|7|Port Harcourt|South South`);
  ZBZGeo({ sets: [{ label: 'States', items: units, cols: 7, quiz: ['cap', 'cap', 'capof', 'group'], groupQ: 'Which zone of Nigeria is {1} in?', groupLabel: 'Zone' }] });
})();
