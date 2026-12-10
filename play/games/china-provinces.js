/* ZBZGames™ China Provinces: the provinces, autonomous regions, municipalities and special regions with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Heilongjiang|HL|7|0|Harbin|Province
Xinjiang|XJ|0|1|Ürümqi|Autonomous region
Gansu|GS|2|1|Lanzhou|Province
Inner Mongolia|IM|4|1|Hohhot|Autonomous region
Beijing|BJ|5|1||Municipality
Liaoning|LN|6|1|Shenyang|Province
Jilin|JL|7|1|Changchun|Province
Qinghai|QH|1|2|Xining|Province
Ningxia|NX|2|2|Yinchuan|Autonomous region
Shanxi|SX|4|2|Taiyuan|Province
Hebei|HE|5|2|Shijiazhuang|Province
Tianjin|TJ|6|2||Municipality
Tibet|XZ|0|3|Lhasa|Autonomous region
Sichuan|SC|2|3|Chengdu|Province
Shaanxi|SN|3|3|Xi'an|Province
Henan|HA|4|3|Zhengzhou|Province
Shandong|SD|5|3|Jinan|Province
Chongqing|CQ|2|4||Municipality
Hubei|HB|3|4|Wuhan|Province
Anhui|AH|4|4|Hefei|Province
Jiangsu|JS|5|4|Nanjing|Province
Shanghai|SH|6|4||Municipality
Yunnan|YN|1|5|Kunming|Province
Guizhou|GZ|2|5|Guiyang|Province
Hunan|HN|3|5|Changsha|Province
Jiangxi|JX|4|5|Nanchang|Province
Zhejiang|ZJ|5|5|Hangzhou|Province
Guangxi|GX|2|6|Nanning|Autonomous region
Guangdong|GD|3|6|Guangzhou|Province
Fujian|FJ|4|6|Fuzhou|Province
Hainan|HI|2|7|Haikou|Province
Macau|MO|3|7||Special region
Hong Kong|HK|4|7||Special region`);
  ZBZGeo({ sets: [{ label: 'Provinces', items: units, cols: 8, quiz: ['cap', 'cap', 'capof', 'group'], groupQ: 'What kind of place is {1}?', groupLabel: 'Kind' }] });
})();
