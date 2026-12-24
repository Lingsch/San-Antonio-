// Plan.of(building, floor): the floor plan and everything that stands on it. The same building always gives the same plan; what players have changed is kept by use/.
import { KIND } from '../kinds/index.js';
import { houseFloors } from './house.js';
import { furnishHouse } from './furnish.js';
import { skinHome, skinShop } from './skin.js';
import { inside } from './lay.js';
import { raw, convert, outside, upstairs, useMaker, missing } from './ground.js';
import { rng, hashOf } from './rand.js';
import { shopfit } from './shopfit.js';
import { heightsOf, makeTower, closeUp } from './tower.js';
// how high the floors of this building are, as it is drawn from outside
export const heights = (rec, B) => heightsOf(rec, B);
export { useMaker, missing, raw };
const kept = new Map(); export const seedOf = id => hashOf(id, 3);
let after = null; export const onPlan = f => { after = f; };      // use/state.js puts in what players have changed
// rec: the building record of the contract { id, kind, x, z, w, d, floors, area, rich }. folk: who lives there, when Chat 5 has said so
export function floorsOf(rec, folk) { let F = kept.get(rec.id); if (F) { kept.delete(rec.id); kept.set(rec.id, F); return F; } const B = raw(rec); try { F = make(rec, B, folk); } catch (e) { console.error('plan', rec.id, rec.kind, e); F = []; } for (const P of F) { P.bld = rec.id; if (!P.box) P.box = inside(P.walls.filter(w => w.out)); } kept.set(rec.id, F); if (after) after(F, rec); if (kept.size > 90) for (const [id, G] of kept) { if (!floorsOf.busy?.(id)) { kept.delete(id); break; } } return F; }
floorsOf.peek = id => kept.get(id); floorsOf.forget = () => kept.clear();
function make(rec, B, folk) {
  if (!B || !B.enter || !B.units.length) return []; B.rec = rec; const id = rec.id, rich = rec.rich ?? .5;
  if (B.kind === 'house') { const W0 = outside(B), up = W0.length > 1 ? W0.slice(1) : upstairs(B) ? [upstairs(B)] : [], walls = [W0[0], ...up], H = heights(rec, B) || [], hs = walls.map((w, i) => Math.min(H[i] ?? (i ? 2.65 : 2.75), i ? 2.9 : 3.3) - (i ? .1 : .05)); const F = houseFloors({ walls, hs, r: rng(11, id), rich }); let y = 0; F.forEach((P, i) => { P.y = y; y += (H[i] ?? (i ? 2.65 : 2.75)) + (i ? 0 : .03); P.floor = i; P.lid = i < F.length - 1; P.h -= i ? .06 : .1; }); for (const P of F) for (const l of P.links) if (l.type === 'stairs' && !l.from) l.rise = (H[P.floor] ?? 2.75) + (P.floor ? 0 : .03); skinHome(F.flatMap(P => P.rooms), { id, rich }); furnishHouse(F, { id, rich, area: rec.area, folk }); for (const P of F) P.home = 1; return F; }
  if ((rec.floors || 1) > 1) { const F = makeTower(rec, B, outside(B)[0], { folk }); if (F) return F; }
  const P = convert(B, rec), H = heights(rec, B); closeUp(P); if (H) P.h = Math.max(2.45, Math.min(H[0], P.h)); P.h -= .13; shopfit(P, B, id); skinShop(P.rooms, { id }); P.lid = false; return [P];
}
