/* ZBZGames™ Brazil States: the 26 states and the Federal District with their capitals.  Copyright © ZyeemZia */
(() => {
  'use strict';
  /* name|short label|column|row|capital|group */
  const rows = t => t.trim().split('\n').map(r => { const [n, a, x, y, cap, g] = r.trim().split('|'); return { n, a: a || undefined, x: x === '' || x === undefined ? undefined : +x, y: y === '' || y === undefined ? undefined : +y, cap: cap || undefined, g: g || undefined }; });
  const units = rows(`Roraima|RR|1|0|Boa Vista|North
Amapá|AP|2|0|Macapá|North
Amazonas|AM|1|1|Manaus|North
Pará|PA|2|1|Belém|North
Maranhão|MA|3|1|São Luís|Northeast
Ceará|CE|4|1|Fortaleza|Northeast
Rio Grande do Norte|RN|5|1|Natal|Northeast
Acre|AC|0|2|Rio Branco|North
Rondônia|RO|1|2|Porto Velho|North
Tocantins|TO|2|2|Palmas|North
Piauí|PI|3|2|Teresina|Northeast
Pernambuco|PE|4|2|Recife|Northeast
Paraíba|PB|5|2|João Pessoa|Northeast
Mato Grosso|MT|1|3|Cuiabá|Central-West
Goiás|GO|2|3|Goiânia|Central-West
Bahia|BA|3|3|Salvador|Northeast
Sergipe|SE|4|3|Aracaju|Northeast
Alagoas|AL|5|3|Maceió|Northeast
Mato Grosso do Sul|MS|1|4|Campo Grande|Central-West
Federal District|DF|2|4|Brasília|Central-West
Minas Gerais|MG|3|4|Belo Horizonte|Southeast
Espírito Santo|ES|4|4|Vitória|Southeast
São Paulo|SP|2|5|São Paulo|Southeast
Rio de Janeiro|RJ|3|5|Rio de Janeiro|Southeast
Paraná|PR|2|6|Curitiba|South
Santa Catarina|SC|2|7|Florianópolis|South
Rio Grande do Sul|RS|2|8|Porto Alegre|South`);
  ZBZGeo({ sets: [{ label: 'States', items: units, cols: 6, quiz: ['cap', 'cap', 'capof', 'group'], groupQ: 'Which region of Brazil is {1} in?', groupLabel: 'Region' }] });
})();
