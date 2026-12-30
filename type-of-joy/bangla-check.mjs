// Every master must have the same contours, segment counts and segment types.
import { drawBangla, MASTERS } from './bangla.mjs';
const all = MASTERS.map((w) => drawBangla(w).glyphs);
const sig = (g) => g.contours.map((c) => c.segs.map((s) => (s.c1 ? 'c' : 'l')).join('')).join(' ');
let bad = 0;
for (const name of Object.keys(all[0])) {
  const sigs = all.map((m) => sig(m[name]));
  if (new Set(sigs).size > 1) { bad++; console.log(name); sigs.forEach((s, i) => console.log('  ', MASTERS[i], s)); }
}
console.log(bad ? bad + ' incompatible' : 'all ' + Object.keys(all[0]).length + ' glyphs compatible');
process.exit(bad ? 1 : 0);
