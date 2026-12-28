// Rooms and objects (Chat 3), plugged into the engine: import '../things/index.js' before start(). Fills in the Plan and Things contracts.
import { X, Bus, onFrame, G, fail } from '../engine/core.js';
import { FLAGS } from '../engine/flags.js';
import { own, Plan, City } from '../engine/contracts.js';
import { floorsOf, useMaker } from './plans/index.js';
import { loadManifest, want } from './models/load.js';
import { startRooms, plan, build, here, Houses, houseAt, stats, lamps } from './view/rooms.js';
import './view/outside.js';
import './view/built.js';
import './view/doors.js';
import { burns } from './use/power.js';
import { inner } from './view/rooms.js';
import { inside, forgetAll } from './use/state.js';
import { putIn, LIVE } from './use/live.js';
import { useInfo } from './plans/fill.js';
import { work } from '../engine/work.js';
import { renew } from '../engine/stream.js';
import { surfaceSteps, surfaces } from './view/surf.js';
import { manifest } from './models/load.js';
import './use/act.js';
import './use/shop.js';
import './use/lift.js';
import './use/water.js';
import { liquid } from './use/cook.js';
import './use/cookbook.js';
import './use/openings.js';
import './use/breaking.js';
import './use/builder.js';
import './view/garage.js';
import './use/garden.js';
import './view/pool.js';
import './view/street.js';
import './use/swim.js';
import './view/screens.js';
import './use/shows.js';
import './use/sway.js';
import './view/carbody.js';
import './use/trunk.js';
import './use/carwork.js';
import { lookIn } from './use/panel.js';
import { KIND } from './kinds/index.js';
import { useShapes } from './view/icon.js';
import { shapeOf, tintOf } from './view/rooms.js';
const rec = b => typeof b === 'object' ? b : City.building(b);
own(Plan, { of(b, floor = 0) { const r = rec(b); if (!r) return null; if (X.K) useMaker(X.K); const F = floorsOf(r, X.folkOf?.(r.id)); return F[floor] || null; }, floors(b) { const r = rec(b); if (!r) return 0; if (X.K) useMaker(X.K); return floorsOf(r).length; },
  // a plan costs 10 to 50 ms: ready says whether it is there, ask has it made in small bites while the game goes on
  ready(b) { return !!floorsOf.peek(+(b?.id ?? b)); }, ask(b, order = 8) { const r = rec(b); if (!r) return Promise.resolve(null); if (X.K) useMaker(X.K); return work(() => floorsOf.steps(r, X.folkOf?.(r.id)), { key: 'plan' + r.id, order }); } }, 'things');
useShapes(shapeOf, tintOf); lamps.on = burns; inner.list = t => { const w = liquid(t); return w.length ? (KIND[t.k].in ? [...inside(t), ...w] : w) : inside(t); }; inner.put = putIn; useInfo(m => manifest()?.[m]); floorsOf.busy = id => Houses.has(id); let on = false, t = 0, lt = 0; let models = null; const papers = work(surfaceSteps, { order: 1 }).catch(e => fail('surfaces', e));
// ten megabytes: they come after the map, so that the first picture stands sooner
let Fell = 0; const fetchModels = () => models ||= want('all').catch(e => { Fell = 1; fail('models', e); }); Bus.on('fetched', () => { if (FLAGS.rooms) fetchModels(); });
async function begin() { if (on || !FLAGS.rooms) return; await fetchModels(); await Promise.race([papers, new Promise(r => setTimeout(r, 1500))]); surfaces(); startRooms(); on = true; plan(); }
Bus.on('ready', begin); if (G.ready) begin();
// while a place is being loaded: the house around you is finished before the curtain goes up (engine/boot.js, arrive)
(X.hurry ||= []).push(ms => { if (!on) return FLAGS.rooms && !!models && !Fell; plan(); build(ms); return here(); });
onFrame(dt => { if (!on) return; if ((t -= dt) <= 0) { t = .3; plan(); } if ((lt -= dt) <= 0) { lt = 1.1; for (const h of Houses.values()) h.ask = 1; } const t0 = performance.now(), n = build(G.test ? 60 : here() ? 11 : (X.roomBudget ?? 5)); if (n) { stats.ms = performance.now() - t0; stats.list++; } }, 72);
export { Houses, houseAt, stats, begin, plan, build, lookIn, KIND };
export { aim } from './use/act.js';
// another save, or a new game: everything is read again from the seed and what has changed
export function reset() { for (const L of [...LIVE.values()]) L.drop(); for (const h of [...Houses.values()]) { h.drop(); h.B.took = 1; } floorsOf.forget(); forgetAll(); if (on) plan(); }
Bus.on('fresh', reset); Bus.on('loaded', () => { if (!on || !G.ready) return; reset(); /* what stands in the squares (rooms added, pools, gardens, benches) comes with them */ renew(() => true); });
