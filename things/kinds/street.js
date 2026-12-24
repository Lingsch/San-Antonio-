// What stands in streets, lots and front yards and had no kind of its own yet.
import { K, family } from './core.js';
family('prop');
const S = (id, n, s, kg, mat, p, uses, tags, more) => K(id, n, s, kg, mat, p, uses, tags, more);
S('dumpster', 'Dumpster', [2.3, 1.42, 1.3], 390, 'steel', 1200, 'open push', 'street trash', { in: { l: 2600, n: 1, door: 'lid' }, wheels: 1, tints: [0x4d7a5a, 0x3f5f8a, 0x7a4a3a] });
S('hydrant', 'Fire hydrant', [.44, .74, .36], 72, 'iron', 1900, 'hydrant', 'street', { fix: 'pipe', tints: [0xc9a227, 0xb23f3a, 0xd8d4c8] });
S('jersey_barrier', 'Concrete barrier', [3.02, .82, .62], 1700, 'stone', 420, 'sit', 'street build', { seat: [[-.8, .82, .04, 0], [0, .82, .04, 0], [.8, .82, .04, 0]] });
S('stop_sign', 'Stop sign', [.88, 2.64, .1], 13, 'steel', 140, 'read', 'street', { fix: 'floor' });
S('road_barricade', 'Road barricade', [1.96, 1.3, .64], 21, 'plywood', 180, 'look', 'street build', { lamp: [1.2, 3, 0xffa52a, .5], gives: { lumber: 2 } });
S('traffic_drum', 'Traffic drum', [.68, 1.05, .68], 7, 'plastic', 75, 'look', 'street', { stack: 1 });
S('rock', 'Rock', [.56, .32, .46], 44, 'stone', 6, 'sit', 'yard street', { seat: [[0, .31, .02, 0]] });
S('boulder', 'Boulder', [1.3, .82, 1.1], 1150, 'stone', 60, 'sit climb', 'yard street', { seat: [[0, .78, .05, 0]] });
S('tire_planter', 'Painted tire with flowers', [.82, .22, .82], 21, 'rubber', 45, 'harvest plant water', 'yard', { in: { l: 26, n: 1, door: 'open', soil: 1 }, tints: [0xf2efe6, 0x3fa0c0, 0xe8b02c, 0xd23f86] });
S('street_planter', 'Big planter', [.66, .52, .66], 58, 'clay', 129, 'harvest plant water', 'yard street', { in: { l: 60, n: 1, door: 'open', soil: 1 }, tints: [0xb9623e, 0x8a8f94, 0x3f7f9a] });
S('yard_shrine', 'Yard shrine', [1.24, 1.5, 1.24], 260, 'stone', 340, 'pray', 'yard local', { shrine: 1 });
S('paleta_cart', 'Paleta cart', [1.14, 1.24, .92], 46, 'steel', 890, 'open push', 'street store', { in: { l: 120, n: 1, door: 'lid', cold: 2 }, wheels: 1 });
S('fiesta_wreath', 'Fiesta wreath', [.68, 1.1, .16], .8, 'paper', 45, 'look', 'local decor holiday', { wall: 1.3 });
S('fiesta_umbrella', 'Fiesta umbrella', [2.9, 2.55, 2.9], 9, 'fabric', 95, 'open', 'yard street local', { shades: 1 });
S('old_cannon', 'Old cannon', [1.3, 1.08, 2.5], 920, 'iron', 9000, 'look', 'street museum', { wheels: 1 });
