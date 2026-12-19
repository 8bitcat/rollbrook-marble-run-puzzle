// Matter.js i Node: filen är UMD och repot är "type": "module", så den läses in med en egen module-variabel.
import fs from 'fs';
const src = fs.readFileSync(new URL('../js/vendor/matter.min.js', import.meta.url), 'utf8');
const m = { exports: {} };
new Function('module', 'exports', src)(m, m.exports);
export default m.exports;
