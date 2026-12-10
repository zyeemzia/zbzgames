// dump every map game's sets: node dump.js > games.json
const fs = require('fs'), path = require('path');
const G = 'C:/Users/Zoy/Desktop/ZyeemZia-Sites/zbzgames/play/games';
const out = {};
for (const f of fs.readdirSync(G)) {
  const src = fs.readFileSync(path.join(G, f), 'utf8');
  if (!src.includes('ZBZGeo(')) continue;
  let cfg = null;
  const window = { ZBZGeo: c => { cfg = c; } };
  try { new Function('window', 'ZBZGeo', 'ZBZ', src)(window, window.ZBZGeo, {}); } catch (e) { console.error(f, e.message); continue; }
  if (!cfg) continue;
  out[f.replace('.js', '')] = cfg.sets.map(s => ({ label: s.label, map: s.items.length && s.items[0].x !== undefined, n: s.items.length, items: s.items.map(i => i.n), g: s.items.map(i => i.g || ''), groups: [...new Set(s.items.map(i => i.g).filter(Boolean))] }));
}
fs.writeFileSync(path.join(__dirname, 'games.json'), JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(out)) console.log(k, v.map(s => s.label + (s.map ? '[MAP ' : '[list ') + s.n + ']').join(' | '));
