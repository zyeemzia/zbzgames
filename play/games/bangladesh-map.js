/* ZBZGames™ Bangladesh Map: the 8 divisions and 64 districts.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const divisions = rows(`Rangpur|RAN|0|0
Rajshahi|RAJ|0|1
Mymensingh|MYM|1|1
Sylhet|SYL|2|1
Khulna|KHU|0|2
Dhaka|DHA|1|2
Chattogram|CTG|2|2
Barishal|BAR|1|3`);
  const count = { Rangpur: 8, Rajshahi: 8, Mymensingh: 4, Sylhet: 4, Khulna: 10, Dhaka: 13, Chattogram: 11, Barishal: 6 };
  divisions.forEach(d => { d.f = count[d.n] + ' districts'; });
  const districts = rows(`Panchagarh||1|0||Rangpur
Thakurgaon||0|1||Rangpur
Nilphamari||1|1||Rangpur
Lalmonirhat||2|1||Rangpur
Dinajpur||0|2||Rangpur
Rangpur||1|2||Rangpur
Kurigram||2|2||Rangpur
Gaibandha||2|3||Rangpur
Joypurhat||1|3||Rajshahi
Naogaon||1|4||Rajshahi
Bogura||2|4||Rajshahi
Chapainawabganj||0|5||Rajshahi
Rajshahi||1|5||Rajshahi
Natore||2|5||Rajshahi
Sirajganj||3|5||Rajshahi
Pabna||2|6||Rajshahi
Sherpur||4|3||Mymensingh
Jamalpur||4|4||Mymensingh
Mymensingh||5|4||Mymensingh
Netrokona||6|3||Mymensingh
Sunamganj||7|3||Sylhet
Sylhet||8|3||Sylhet
Habiganj||7|4||Sylhet
Moulvibazar||8|4||Sylhet
Kishoreganj||6|4||Dhaka
Tangail||4|5||Dhaka
Gazipur||5|5||Dhaka
Narsingdi||6|5||Dhaka
Manikganj||4|6||Dhaka
Dhaka||5|6||Dhaka
Narayanganj||6|6||Dhaka
Rajbari||3|6||Dhaka
Faridpur||4|7||Dhaka
Munshiganj||5|7||Dhaka
Gopalganj||3|8||Dhaka
Madaripur||4|8||Dhaka
Shariatpur||5|8||Dhaka
Meherpur||0|6||Khulna
Kushtia||1|6||Khulna
Chuadanga||1|7||Khulna
Jhenaidah||2|7||Khulna
Magura||3|7||Khulna
Jashore||1|8||Khulna
Narail||2|8||Khulna
Satkhira||0|9||Khulna
Khulna||1|9||Khulna
Bagerhat||2|9||Khulna
Pirojpur||3|9||Barishal
Jhalokathi||4|9||Barishal
Barishal||5|9||Barishal
Bhola||6|9||Barishal
Barguna||4|10||Barishal
Patuakhali||5|10||Barishal
Brahmanbaria||7|5||Chattogram
Cumilla||7|6||Chattogram
Chandpur||6|7||Chattogram
Lakshmipur||6|8||Chattogram
Noakhali||7|7||Chattogram
Feni||8|6||Chattogram
Khagrachhari||9|6||Chattogram
Rangamati||9|7||Chattogram
Chattogram||8|7||Chattogram
Cox's Bazar||8|8||Chattogram
Bandarban||9|8||Chattogram`);
  ZBZGeo({ sets: [
    { label: '64 districts', items: districts, cols: 10, quiz: ['group'], groupQ: 'Which division is {1} in?', groupLabel: 'Division' },
    { label: '8 divisions', items: divisions, cols: 3 }
  ] });
})();
