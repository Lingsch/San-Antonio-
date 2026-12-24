// Rooms and objects: how a kind of object is written down.
//   K(id, name, [width, height, depth] in metres, kilograms, material, dollars, 'uses', 'tags', more)
// The first use is what a quick tap does. Lifting, moving, putting down, storing and throwing belong to everything and are not listed:
// whether you need one hand, two, both arms or a push follows from size and weight (hands() below).
//
// more:
//   in     what it holds: { l: litres, n: shelves or drawers, door: 'hinge' | 'double' | 'drawer' | 'lid' | 'slide' | 'bag' | 'open', cold: 1 fridge, 2 freezer, lock: 1 }
//   top    where things can stand on it: 1 = its whole top, or [[y, x0, z0, x1, z1], ...]
//   seat   [[x, y, z, yaw], ...]      bed    [[x, y, z, yaw], ...]
//   fix    held in place: 'floor' | 'wall' | 'pipe' | 'ceil' | 'gas'. It comes loose with the right tool
//   wall   hangs on a wall, foot of the thing this high      ceil   hangs from the ceiling
//   pow    watts while it runs      plug  needs an outlet      batt  runs on this kind      gas, pipe  needs that line
//   lamp   [height, reach, colour, strength]      heat  [[x, z], ...] places to cook on      oven  1
//   food   { fill, wet, days, cold, raw, parts, salt, sour, sweet, bitter, hot, fat, crisp, kind }: see food.js
//   med    { for: [...], n: how many times }      book  { skill, hours }      tool  what kind of tool it is
//   liq    litres it can carry      full  what is in it when it is new      pcs  pieces in a pack (written n in the lists)      of  the kind each piece is
//   tints  colors it comes in (first paint of the model), tints2 (second paint)
export const KIND = {};
let pre = 'prop';
export const family = p => { pre = p; };
const words = s => (s ? s.split(' ') : []);
export function K(id, n, size, kg, mat, price, uses, tags, more) {
  if (KIND[id]) throw Error('two kinds are called ' + id);
  const { n: pcs, ...rest } = more || {}; if (pcs !== undefined) rest.pcs = pcs;      // in the lists a number of pieces is written n; here n is the name
  return KIND[id] = { id, n, model: pre + '_' + id, size, kg, mat, price, uses: words(uses), tags: words(tags), ...rest };
}

// What a thing is made of: the sound it makes, how hard it is to break (per kilo), whether it burns, floats or shatters, what is left of it
export const MAT = {
  wood: { snd: 'wood', hard: 26, burn: 1, floats: 1, left: 'scrap_wood', dust: 0xb98a5a }, plywood: { snd: 'wood', hard: 20, burn: 1, floats: 1, left: 'scrap_wood', dust: 0xc9a675 },
  iron: { snd: 'metal', hard: 90, left: 'scrap_metal', dust: 0x5a5a5e }, steel: { snd: 'metal', hard: 80, left: 'scrap_metal', dust: 0x9aa0a6 }, tin: { snd: 'tin', hard: 40, left: 'scrap_metal', dust: 0xb8bcc0 }, brass: { snd: 'metal', hard: 60, left: 'scrap_metal', dust: 0xc9a040 },
  plastic: { snd: 'plastic', hard: 24, burn: 1, floats: 1, dust: 0xd8d8d8 }, rubber: { snd: 'rubber', hard: 60, burn: 1, dust: 0x2a2a2c }, glass: { snd: 'glass', hard: 5, shatters: 1, left: 'broken_glass', dust: 0xdff0f4 }, ceramic: { snd: 'ceramic', hard: 6, shatters: 1, left: 'shards', dust: 0xf0ece2 },
  stone: { snd: 'stone', hard: 60, dust: 0xb8b0a2 }, concrete: { snd: 'stone', hard: 60, dust: 0xbdbab2 }, fabric: { snd: 'cloth', hard: 14, burn: 1, left: 'rags', dust: 0xd8cdb8 }, leather: { snd: 'cloth', hard: 22, burn: 1, left: 'rags', dust: 0x6a4426 }, foam: { snd: 'cloth', hard: 8, burn: 1, floats: 1, dust: 0xf0e8c8 },
  paper: { snd: 'paper', hard: 4, burn: 1, floats: 1, dust: 0xf4efe2 }, card: { snd: 'card', hard: 6, burn: 1, floats: 1, dust: 0xc39a63 }, wax: { snd: 'soft', hard: 10, burn: 1, floats: 1, dust: 0xf2e6c8 }, plant: { snd: 'leaf', hard: 5, burn: 1, floats: 1, dust: 0x6f9a48 },
  food: { snd: 'soft', hard: 3, floats: 1, dust: 0xc9a46a }, meat: { snd: 'soft', hard: 5, dust: 0xa84a3a }, electric: { snd: 'plastic', hard: 18, burn: 1, left: 'scrap_parts', dust: 0x3a3f46 }, machine: { snd: 'metal', hard: 45, left: 'scrap_parts', dust: 0x8a9096 }, clay: { snd: 'ceramic', hard: 9, shatters: 1, left: 'shards', dust: 0xc8784a },
};

// How it is carried. 1 one hand, 2 both hands, 3 both arms in front of you, 4 pushed or dragged, 5 more than one person or a dolly
export function hands(k, state) {
  const d = typeof k === 'string' ? KIND[k] : k, [w, h, dp] = d.size, big = Math.max(w, h, dp), kg = d.kg + (state?.load || 0), thin = Math.min(w, h, dp) < .12 || w * h * dp < .004;
  if (kg <= 4 && (big <= .5 || (thin && big <= 1.3))) return 1; if (kg <= 12 && big <= 1.25) return 2; if (kg <= 40 && big <= 2.6) return 3; return kg <= 140 ? 4 : 5;
}
export const litres = k => { const d = typeof k === 'string' ? KIND[k] : k; return Math.max(.01, d.size[0] * d.size[1] * d.size[2] * 1000 * (d.bulk ?? .8)); };
// How much it takes to break one, and what it does when you hit somebody with it (combat/ has better numbers for real weapons)
export const toughness = k => { const d = typeof k === 'string' ? KIND[k] : k, m = MAT[d.mat] || MAT.wood; return d.hp ?? Math.max(1, Math.round(m.hard * Math.pow(Math.max(.05, d.kg), .62))); };
export const blow = k => { const d = typeof k === 'string' ? KIND[k] : k, long = Math.max(...d.size), m = MAT[d.mat] || MAT.wood, hard = m.hard >= 40 || m.shatters ? 1 : m.hard >= 18 ? .8 : .35, kg = Math.min(d.kg, 14);
  return d.hit || { dmg: Math.round((6 + 15 * Math.pow(kg, .62)) * hard), time: +(.34 + .085 * Math.pow(kg, .75) + .08 * long).toFixed(2), reach: +(1.05 + Math.min(1.1, long * .62)).toFixed(2), type: 'club' }; };
