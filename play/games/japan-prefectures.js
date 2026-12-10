/* ZBZGames™ Japan Prefectures: the 47 prefectures, their capitals and the 8 regions.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Hokkaido|HKD|9|0|Sapporo|Hokkaido region
Aomori|AOM|9|1|Aomori|Tohoku
Akita|AKT|8|2|Akita|Tohoku
Iwate|IWT|9|2|Morioka|Tohoku
Yamagata|YGT|8|3|Yamagata|Tohoku
Miyagi|MYG|9|3|Sendai|Tohoku
Ishikawa|ISK|5|4|Kanazawa|Chubu
Toyama|TYM|6|4|Toyama|Chubu
Niigata|NGT|7|4|Niigata|Chubu
Fukushima|FKS|8|4|Fukushima|Tohoku
Fukui|FKI|5|5|Fukui|Chubu
Gifu|GIF|6|5|Gifu|Chubu
Nagano|NGN|7|5|Nagano|Chubu
Gunma|GNM|8|5|Maebashi|Kanto
Tochigi|TCG|9|5|Utsunomiya|Kanto
Yamaguchi|YGC|1|6|Yamaguchi|Chugoku
Shimane|SMN|2|6|Matsue|Chugoku
Tottori|TTR|3|6|Tottori|Chugoku
Hyogo|HYG|4|6|Kobe|Kansai
Kyoto|KYT|5|6|Kyoto|Kansai
Shiga|SHG|6|6|Otsu|Kansai
Yamanashi|YNS|7|6|Kofu|Chubu
Saitama|STM|8|6|Saitama|Kanto
Ibaraki|IBR|9|6|Mito|Kanto
Fukuoka|FKO|0|7|Fukuoka|Kyushu
Oita|OIT|1|7|Oita|Kyushu
Hiroshima|HRS|2|7|Hiroshima|Chugoku
Okayama|OKY|3|7|Okayama|Chugoku
Osaka|OSK|4|7|Osaka|Kansai
Nara|NAR|5|7|Nara|Kansai
Aichi|AIC|6|7|Nagoya|Chubu
Shizuoka|SZO|7|7|Shizuoka|Chubu
Tokyo|TKY|8|7|Tokyo|Kanto
Chiba|CHB|9|7|Chiba|Kanto
Saga|SAG|0|8|Saga|Kyushu
Kumamoto|KMM|1|8|Kumamoto|Kyushu
Ehime|EHM|2|8|Matsuyama|Shikoku
Kagawa|KGW|3|8|Takamatsu|Shikoku
Wakayama|WKY|4|8|Wakayama|Kansai
Mie|MIE|5|8|Tsu|Kansai
Kanagawa|KNG|8|8|Yokohama|Kanto
Nagasaki|NGS|0|9|Nagasaki|Kyushu
Miyazaki|MYZ|1|9|Miyazaki|Kyushu
Kochi|KOC|2|9|Kochi|Shikoku
Tokushima|TKS|3|9|Tokushima|Shikoku
Kagoshima|KGS|1|10|Kagoshima|Kyushu
Okinawa|OKN|0|11|Naha|Kyushu`);
  ZBZGeo({ sets: [{ label: 'Prefectures', items: units, cols: 10, quiz: ['cap', 'capof', 'group', 'group'], capLabel: 'Prefecture capital', capQ: 'What is the capital of {1} prefecture?', groupQ: 'Which region of Japan is {1} in?', groupLabel: 'Region' }] });
})();
