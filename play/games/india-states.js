/* ZBZGames™ India States: the 28 states and 8 union territories.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const ST = 'State', UT = 'Union territory';
  const places = rows(`Jammu and Kashmir|JK|2|0|Srinagar|UT
Ladakh|LA|3|0|Leh|UT
Punjab|PB|1|1|Chandigarh|ST
Chandigarh|CH|2|1||UT
Himachal Pradesh|HP|3|1|Shimla|ST
Haryana|HR|1|2|Chandigarh|ST
Delhi|DL|2|2|New Delhi|UT
Uttarakhand|UK|3|2|Dehradun|ST
Sikkim|SK|4|2|Gangtok|ST
Arunachal Pradesh|AR|7|2|Itanagar|ST
Rajasthan|RJ|1|3|Jaipur|ST
Uttar Pradesh|UP|2|3|Lucknow|ST
Bihar|BR|3|3|Patna|ST
West Bengal|WB|4|3|Kolkata|ST
Assam|AS|6|3|Dispur|ST
Nagaland|NL|7|3|Kohima|ST
Gujarat|GJ|1|4|Gandhinagar|ST
Madhya Pradesh|MP|2|4|Bhopal|ST
Jharkhand|JH|3|4|Ranchi|ST
Meghalaya|ML|6|4|Shillong|ST
Manipur|MN|7|4|Imphal|ST
Dadra and Nagar Haveli and Daman and Diu|DD|0|5|Daman|UT
Maharashtra|MH|1|5|Mumbai|ST
Chhattisgarh|CG|2|5|Raipur|ST
Odisha|OD|3|5|Bhubaneswar|ST
Tripura|TR|6|5|Agartala|ST
Mizoram|MZ|7|5|Aizawl|ST
Goa|GA|0|6|Panaji|ST
Karnataka|KA|1|6|Bengaluru|ST
Telangana|TG|2|6|Hyderabad|ST
Andhra Pradesh|AP|3|6|Amaravati|ST
Lakshadweep|LD|0|7|Kavaratti|UT
Kerala|KL|1|7|Thiruvananthapuram|ST
Tamil Nadu|TN|2|7|Chennai|ST
Puducherry|PY|3|7||UT
Andaman and Nicobar Islands|AN|6|7|Sri Vijaya Puram|UT`);
  places.forEach(p => { p.g = p.g === 'ST' ? ST : UT; });
  ZBZGeo({ sets: [{ label: 'States', items: places, cols: 8, quiz: ['cap', 'cap', 'capof', 'group'], groupQ: 'Is {1} a state or a union territory?', groupLabel: 'Kind' }] });
})();
