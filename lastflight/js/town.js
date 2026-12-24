// The town's own people (people/, Chat 5) belong to the days before. When the first dead walk they run, and after that nobody is out there but the ones this story knows.
// They are never bitten and never turn: they are gone before anything reaches them, and that goes for every child among them.
import { G, X, onStep, hyp, hashOf } from '../../engine/core.js';
import { Slider } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { Crowd } from '../../combat/index.js';
import { L } from './state.js';
const St = () => globalThis.sa?.Street, get0 = Slider.get; let t = 0, empty = false, since = 0;
Slider.get = id => empty && id === 'people' ? 0 : get0.call(Slider, id);
export const Town = { get empty() { return empty; }, calm() { if (!L.on) return !!L.world?.past !== false && !L.world?.stage; if (!L.world?.past || (L.world.stage || 0) > 0) return false; for (const e of Crowd.L) if (e.dead && e.alive || e.state === 'turning') return false; return !L.stage?.hot; } };
onStep(dt => {
  X.prompts?.delete('talk'); if ((t -= dt) > 0) return; t = .3; const S = St(); if (!S) return; const calm = Town.calm(); if (calm === empty) { empty = !calm; since = G.time; if (empty) for (const a of S.Actors.values()) { a.from = { x: P.x, z: P.z }; a.path = null; a.flee = 9 + hashOf(a.id) % 40 / 10; } }
  for (const a of [...S.Actors.values()]) { const e = a.e, d = hyp(e.x - P.x, e.z - P.z); if (empty) { if (d > 46 || G.time - since > 8 || a.kid && d > 16) S.drop(a.id); continue; } const D = L.on && L.site; if (D?.W && !a.keep) { const [u, v] = D.l(e.x, e.z); if (Math.abs(u) < D.W / 2 + .5 && Math.abs(v) < D.D / 2 + .5) S.drop(a.id); } }
}, 57);
