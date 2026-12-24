// node things/kinds/check.mjs: is every kind written down completely, and does everything it points to exist?
import { KIND, KINDS, MAT, TAGS, hands, toughness, blow, litres } from './index.js';
const bad = [], say = (d, w) => bad.push(`${d.id}: ${w}`), DOORS = ['hinge', 'double', 'drawer', 'lid', 'slide', 'bag', 'open'];
for (const d of KINDS) {
  if (typeof d.n !== 'string' || typeof d.id !== 'string' || KIND[d.id] !== d) say(d, 'name or id ' + d.n); if (d.size.length !== 3 || d.size.some(v => !(v > 0 && v < 16))) say(d, 'size ' + d.size); if (!(d.kg > 0)) say(d, 'weight ' + d.kg); if (!(d.price >= 0)) say(d, 'price ' + d.price); if (!MAT[d.mat]) say(d, 'material ' + d.mat); if (!d.uses.length) say(d, 'no use'); if (!d.tags.length) say(d, 'no tags');
  if (d.food) for (const k of ['fill', 'wet', 'days', 'cold', 'parts']) if (typeof d.food[k] !== 'number' || isNaN(d.food[k])) say(d, 'food.' + k);
  if (d.in && (!DOORS.includes(d.in.door) || !(d.in.l > 0) || !(d.in.n > 0))) say(d, 'in ' + JSON.stringify(d.in)); if (d.uses.includes('sit') && !d.seat) say(d, 'nowhere to sit'); if (d.uses.includes('lie') && !d.bed) say(d, 'nowhere to lie'); if (d.uses.includes('open') && !d.in && !d.of && !d.gate && !d.shades && d.tool !== 'x' && !['folder', 'serving_tray', 'rice_cooker', 'slow_cooker', 'patio_umbrella', 'coin_jar'].includes(d.id)) say(d, 'opens on nothing');
  if (d.uses.includes('swing') && !(blow(d).dmg > 0)) say(d, 'blow'); if (!(toughness(d) > 0) || !(litres(d) > 0) || !hands(d)) say(d, 'numbers');
  for (const f of ['left', 'of', 'pours', 'lays', 'grows', 'ammo']) if (typeof d[f] === 'string' && !KIND[d[f]] && !['gas', 'flare', 'charge'].includes(d[f])) say(d, `${f} ${d[f]} is not a kind`); if (d.lamp && d.lamp.length !== 4) say(d, 'lamp'); if (d.tints && !d.tints.every(c => c >= 0 && c <= 0xffffff)) say(d, 'tints');
}
console.log(`${KINDS.length} kinds, ${TAGS.length} tags, ${KINDS.filter(d => d.food).length} to eat or drink, ${KINDS.filter(d => d.in).length} that hold things`); console.log(bad.length ? `${bad.length} PROBLEMS\n` + bad.join('\n') : 'kinds OK'); process.exit(bad.length ? 1 : 0);
