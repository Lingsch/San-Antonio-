// One bag. What you take out of a real cupboard, a real trunk or off a real shelf (things/) goes into the pack of this game, and the builder of things/ finds the boards you carry.
import { G, S, X, Bus, onFrame, onStep, rng, hashOf } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { nearestCar } from '../../engine/cars.js';
import { Player } from '../../engine/contracts.js';
import { KIND } from '../../things/kinds/index.js';
import { bagOf, destroy, inside, make, get } from '../../things/use/state.js';
import { roomFor } from '../../things/use/place.js';
import { cargo, refill } from '../../things/view/carbody.js';
import { ITEM, adopt, lend, lentBack, give, roll, kindOf } from './items.js';
import { pass } from './needs.js';
import { HUD } from './hud.js';
import { L } from './state.js';
// things with a story of their own stay as they are, unless they are something you wear, fight with or treat a wound with
export function tidy() { adopt(P); for (const t of bagOf('you')) { const to = kindOf(t.k), it = to && ITEM[to[0]]; if (!it || !(it.slot || it.arm || it.treats || it.ammo) || t.inner && inside(t).length || S.things?.ch?.[t.id]?.at?.worn) continue; destroy(t, 'taken'); give(P, to[0], to[1]); } }
export const own = () => bagOf('you').filter(t => !S.things?.ch?.[t.id]?.at?.worn);
// Both systems write to the same bag. A restored inventory is a full snapshot.
export function link() {
  const you = Player('you');
  if (you) you.inv = P.inv ||= {};
  return you;
}
// The house builder counts planks and nail boxes. Checkpoints and loot always
// count individual materials. Convert a copy without interrupting a build.
export function bagSnapshot() {
  const copy = { inv: { ...P.inv }, lent: P.lent };
  if (copy.lent) lentBack(copy);
  return copy.inv;
}
Bus.on('saving', () => {
  if (!L.on || !S.lf) return;
  const you = link();
  if (!you) return;
  // The live engine slot needs the remainder, even when it is zero.
  if (P.lent) you.lfLent = { ...P.lent };
  else delete you.lfLent;
});
Bus.on('loaded', () => {
  if (!S.lf) return;
  const you = Player('you'), me = S.lf.me;
  if (!you) return;
  // Older slots may only have one copy. Keep the story checkpoint independent.
  P.inv = you.inv ??= { ...me?.inv };
  if (you.lfLent) {
    P.lent = you.lfLent;
    lentBack(P);
    delete you.lfLent;
  }
  if (me && !me.inv) me.inv = { ...P.inv };
  building = false;
  delete P.lent;
  soon = every = 0;
});
let soon = 0, building = false; Bus.on('take', d => { if (L.on && (d.who === 'you' || d.who === P.id)) soon = Math.max(soon, .05); });
let every = 0; onFrame(dt => { if (!L.on) return; link(); if (!building && (every += dt) > 2.5) { every = 0; soon = .01; } if (soon > 0 && (soon -= dt) <= 0 && !building) tidy(); const b = G.menu === 'building'; if (b !== building) { building = b; if (b) { tidy(); lend(P); } else lentBack(P); } }, 58);
// nobody sells anything any more, and nobody asks whose wall that is
X.lawless = () => !!(L.on && S.lf && (S.lf.endless || (L.world?.stage || 0) >= 2));
// a wall takes an hour or two, and you feel it
X.buildTime = (who, min) => { if (!L.on || who !== 'you' || !(min > 0)) return; S.clock += min; pass(P, min / 60, false); HUD.tally(min >= 55 ? Math.round(min / 60 * 2) / 2 + (min < 80 ? ' hour of work' : ' hours of work') : Math.round(min / 5) * 5 + ' minutes of work', 'hammer'); };
// ---------- the trunk ----------
// it is a real one. What this game wants to be in there lies in it when the lid comes up
const LIST = { police: 'police', ambulance: 'ambulance', humvee: 'humvee', armytruck: 'humvee', mrap: 'humvee' }, NOT = new Set(['tireiron', 'fuel', 'blanket', 'flare']);      // these are in there already
export const realTrunk = c => { try { return !!cargo({ model: String(c.model).replace(/^(car_|veh_)/, ''), s: c.s }); } catch (e) { return false; } };
let t = 0; onStep(dt => { if (!L.on || !L.stage || P.car || (t -= dt) > 0) return; t = .1; const n = nearestCar(P.x, P.z, 1.8), c = n?.car, id = c?.parts?.trunk; if (!id || c.own === 'you') return; const T = S.lf.taken ||= {}, key = 't' + (c.key || c.id); if (T[key]) return; T[key] = 1; const box = get(id); if (!box) return; const r = rng(S.lf.seed || 1, hashOf(key), 77); for (const [i, m] of roll(LIST[c.model] || 'trunk', r, 1.1, 1)) { if (NOT.has(i)) continue; const k = ITEM[i]?.ammo ? { a9: 'ammo_9mm', a357: 'ammo_357', a12: 'ammo_12ga', a30: 'ammo_308', a556: 'ammo_556', arrow: 'arrows' }[i] : ITEM[i]?.k; if (!k || !KIND[k]) continue; const count = ITEM[i].ammo ? 1 : Math.min(3, m); for (let j = 0; j < count; j++) { const at = roomFor(box, { k }); if (at) make(k, at, { own: null }); } } refill(c); Bus.emit('looted', { key, got: [], model: c.model }); }, 57);
