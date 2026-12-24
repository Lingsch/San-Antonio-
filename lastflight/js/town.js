// The town's own people (people/, Chat 5) belong to the days before. When the first dead walk they run, and after that nobody is out there but the ones this story knows.
// They are never bitten and never turn: they are gone before anything reaches them, and that goes for every child among them.
import { X, onStep } from '../../engine/core.js';
import { Crowd } from '../../combat/index.js';
import { Slider } from '../../engine/contracts.js';
import { L, day, dateNow } from './state.js';
const St = () => globalThis.sa?.Street; let t = 0, empty = false; X.townOff = () => empty;
export const Town = { get empty() { return empty; }, calm() { if (!L.on) return !!L.world?.past !== false && !L.world?.stage; if (!L.world?.past || (L.world.stage || 0) > 0) return false; for (const e of Crowd.L) if (e.dead && e.alive || e.state === 'turning') return false; return !L.stage?.hot; } };
// what the time does to all of the city at once: cars that nobody washes (art/age.js, Chat 2), and the season of my calendar, which counts real days
const tired = () => { const on = L.on && L.world && !L.world.past, d = on ? day() * (Slider.get('lfdecay') ?? 1) : 0, m = L.on ? dateNow().getMonth() : 3; X.carAge = d < 8 ? 0 : d < 60 ? .4 * (d - 8) / 52 : Math.min(1, .4 + .6 * (d - 60) / 305); X.artSeason = m < 2 || m > 10 ? 'winter' : m < 5 ? 'spring' : m < 9 ? 'summer' : 'fall'; };
onStep(dt => {
  X.prompts?.delete('talk'); if ((t -= dt) > 0) return; t = .3; const S = St(); if (!S) return; empty = !Town.calm(); X.ridesOff = empty ? 1 : 0; tired(); if (empty) return;
  // and never in the middle of a place a story is working in
  const D = L.on && L.site; if (D?.W) for (const a of [...S.Actors.values()]) { if (a.keep) continue; const [u, v] = D.l(a.e.x, a.e.z); if (Math.abs(u) < D.W / 2 + .5 && Math.abs(v) < D.D / 2 + .5) S.drop(a.id); }
}, 57);
