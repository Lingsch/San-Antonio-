// Plan.of(building, floor): the floor plan and everything that stands on it. The same building always gives the same plan; what players have changed is kept by use/.
import { clearSteps } from './ways.js';
import { KIND } from '../kinds/index.js';
import { houseFloors } from './house.js';
import { furnishSteps } from './furnish.js';
import { skinHome, skinShop } from './skin.js';
import { inside } from './lay.js';
import { raw, rawSteps, convert, outside, upstairs, useMaker, missing } from './ground.js';
import { rng, hashOf } from './rand.js';
import { shopfit } from './shopfit.js';
import { culture, nave } from './culture.js';
import { heightsOf, makeTower, makeNave, isChurch, closeUp } from './tower.js';
import { addGarage, addFront, frontOf, splitFront } from './garage.js';
// how high the floors of this building are, as it is drawn from outside
export const heights = (rec, B) => heightsOf(rec, B);
export { useMaker, missing, raw, rawSteps };
const kept = new Map(); export const seedOf = id => hashOf(id, 3);
let after = null; export const onPlan = f => { after = f; };      // use/state.js puts in what players have changed
// rec: the building record of the contract { id, kind, x, z, w, d, floors, area, rich }. folk: who lives there, when Chat 5 has said so
export function floorsOf(rec, folk) { let F = kept.get(rec.id); if (F) { kept.delete(rec.id); kept.set(rec.id, F); return F; } const it = floorsOf.steps(rec, folk); let s; do s = it.next(); while (!s.done); return s.value; }
// the same in bites of a few milliseconds, for while you walk past
floorsOf.steps = function* (rec, folk) { let F = kept.get(rec.id); if (F) return F; yield* rawSteps(rec); const B = raw(rec); try { F = yield* make(rec, B, folk); } catch (e) { console.error('plan', rec.id, rec.kind, e); F = []; } if (kept.has(rec.id)) return kept.get(rec.id); for (const P of F) { P.bld = rec.id; if (!P.box) P.box = inside(P.walls.filter(w => w.out)); } kept.set(rec.id, F); if (after) after(F, rec); if (kept.size > 90) for (const [id, G] of kept) { if (!floorsOf.busy?.(id)) { kept.delete(id); break; } } return F; }
floorsOf.lose = id => kept.delete(id); floorsOf.peek = id => kept.get(id); floorsOf.forget = () => kept.clear();
function* make(rec, B, folk) {
  if (!B || !B.enter || !B.units.length) return []; B.rec = rec; const id = rec.id, rich = rec.rich ?? .5;
  if (B.kind === 'house') { const W0 = outside(B), up = W0.length > 1 ? W0.slice(1) : upstairs(B) ? [upstairs(B)] : [], walls = [W0[0], ...up], H = heights(rec, B) || [], hs = walls.map((w, i) => Math.min(H[i] ?? (i ? 2.65 : 2.75), i ? 2.9 : 3.3) - (i ? .1 : .05)); yield; const fg = walls.length === 1 && !W0.garage ? frontOf(rec) : null, fs = fg && splitFront(W0[0], fg); if (fs) walls[0] = fs.main; const F = houseFloors({ walls, hs, r: rng(11, id), rich }); yield; let y = 0; F.forEach((P, i) => { P.y = y; y += (H[i] ?? (i ? 2.65 : 2.75)) + (i ? 0 : .03); P.floor = i; P.lid = i < F.length - 1; P.h -= i ? .06 : .1; }); for (const P of F) for (const l of P.links) if (l.type === 'stairs' && !l.from) l.rise = (H[P.floor] ?? 2.75) + (P.floor ? 0 : .03); if (fs && F[0]) try { addFront(F[0], fg, fs, rng(29, id)); } catch (e) { console.error('front garage', id, e); } if (W0.garage && F[0]) try { addGarage(F[0], W0, rng(29, id)); } catch (e) { console.error('garage', id, e); } skinHome(F.flatMap(P => P.rooms), { id, rich }); yield* furnishSteps(F, { id, rich, area: rec.area, folk }); for (const P of F) P.home = 1; return F; }
  if (isChurch(rec)) { const F = makeNave(rec, B, outside(B)[0]); if (F) { const P = F[0]; yield; nave(P, rec); yield; shopfit(P, B, id); skinShop(P.rooms, { id }); P.lid = false; return F; } }
  if ((rec.floors || 1) > 1) { const F = makeTower(rec, B, outside(B)[0], { folk }); if (F) return F; }
  const P = convert(B, rec); yield; const H = heights(rec, B); closeUp(P); if (H) P.h = Math.max(2.45, Math.min(H[0], P.h)); P.h -= .13; yield; try { culture(P, rec); } catch (e) { console.error('culture', id, e); } yield; shopfit(P, B, id); yield; try { yield* clearSteps(P, P.rooms.filter(q => !q.hall && !/stage|church|cine|pew/.test(q.kind))); } catch (e) { console.error('ways', id, e); } skinShop(P.rooms, { id }); P.lid = false; return [P];
}
