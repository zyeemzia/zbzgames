const fs = require('fs'), path = require('path');
const window = {};
new Function('window', fs.readFileSync('C:/Users/Zoy/Desktop/ZyeemZia-Sites/zbzgames/play/world.js', 'utf8'))(window);
const W = window.ZBZ_WORLD, out = {};
for (const c of W.continents) out[c] = W.of(c).map(x => [x.cc, x.n]);
fs.writeFileSync(path.join(__dirname, 'world.json'), JSON.stringify(out));
console.log(W.continents.map(c => c + ' ' + out[c].length).join(', '));
