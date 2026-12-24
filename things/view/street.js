// What stands in the streets and yards of the city (garbage carts, mailboxes, benches, smokers, trampolines, dumpsters ...) is drawn by the city itself, many copies at once.
// Each of them is a real thing here all the same: the hand finds it, it opens, one sits on it, lifts it, carries it off. As long as nobody has touched it the city's copy stays where it is;
// with the first touch the copy goes and the thing itself stands in its place, and a car that hits it sends the thing flying.
//   ids  s.<name>.<x * 10>.<z * 10>, with ~n for the second, third ... piece of a group (four folding chairs, three tires)
import { G, S, X, Bus, onStep, cellOf } from '../../engine/core.js';
import { Squares, dirtyProps } from '../../engine/stream.js';
import { Solid } from '../../engine/solid.js';
import { P as You } from '../../engine/walk.js';
import { KIND } from '../kinds/index.js';
import { hashOf } from '../plans/rand.js';
import { seedThing, unseed, db } from '../use/state.js';
import { showYard } from '../use/live.js';
import { letGo } from '../use/fall.js';
const { cos, sin, hypot, abs, round, atan2, max, min } = Math;
// name of the city's model -> what it is. paint: its color is the color of the copy; own: it belongs to the home or shop beside it; at: pieces of a group [kind, x, y, z, yaw]
const M = (k, o = {}) => ({ k, at: [[k, 0, 0, 0, 0]], ...o }), row = (k, n, d) => Array.from({ length: n }, (_, i) => [k, -(n - 1) * d / 2 + i * d, 0, 0, 0]);
export const CITY = {
  wheeliebin: M('wheelie_bin', { paint: 1, own: 1 }), trashcan: M('trash_bin', { paint: 1 }), mailbox: M('mailbox', { own: 1, t1: 0x3c4248 }), bbqpit: M('smoker', { own: 1 }), trampoline: M('trampoline', { own: 1 }), swing: M('swing_set', { own: 1, t1: 0xd8a62c }),
  tirepile: M('tire', { own: 1, at: [['tire', -.24, 0, -.08, 0], ['tire', -.22, .22, -.06, .7], ['tire', .42, 0, .34, 1.9], ['tire', .1, .06, .04, 0, [0, 0, -.52, .854]]] }), tireplant: M('tire_planter', { own: 1, t1: 0xf2efe6 }), hydrant: M('hydrant', { t1: 0xc9a227 }), dumpster: M('dumpster', { own: 1, t1: 0x2f6344 }), bench: M('bench', { t1: 0xc08a54 }),
  patiochair: M('patio_chair', { paint: 1, own: 1 }), umbrella: M('fiesta_umbrella', { own: 1 }), fchairs: M('folding_chair', { at: row('folding_chair', 4, .62), t1: 0xe9e6dc }), pallet: M('pallet', { own: 1 }), crate: M('wood_crate', { own: 1 }), ammocrate: M('ammo_crate'),
  barrel: M('barrel', { paint: 1, own: 1 }), barrier: M('jersey_barrier'), cone: M('traffic_cone'), sawhorse: M('road_barricade'), obarrel: M('traffic_drum'), stopsign: M('stop_sign'), shrine: M('yard_shrine', { own: 1 }), paletas: M('paleta_cart'),
  wreath_f: M('fiesta_wreath', { own: 1 }), plantpot: M('street_planter', { own: 1, t1: 0xb9623e, s: .78 }), gaspump: M('gas_pump', { own: 1 }), icebox: M('ice_freezer', { own: 1 }), cannon: M('old_cannon'), rock: M('boulder', { size: 1 }), generator: M('generator', { own: 1 }),
  sandbag: M('sandbag', { at: [...[-.62, 0, .62].map(x => ['sandbag', x, 0, 0, 0]), ...[-.31, .31].map(x => ['sandbag', x, .15, 0, 0]), ...[-.62, 0, .62].map(x => ['sandbag', x, .3, 0, 0])] })
};
const keyOf = (n, x, z) => 's.' + n + '.' + round(x * 10) + '.' + round(z * 10), int = c => (round(max(0, min(1, c[0])) * 255) << 16) | (round(max(0, min(1, c[1])) * 255) << 8) | round(max(0, min(1, c[2])) * 255);
// one copy of the city and the things it stands for
class Copy {
  constructor(q, p, i, id) { const o = i * 16, d = p.d; this.q = q; this.n = p.n; this.id = id; this.x = q.x + d[o + 12]; this.y = d[o + 13]; this.z = q.z + d[o + 14]; this.yaw = atan2(d[o + 8], d[o]); this.s = hypot(d[o], d[o + 8]); this.live = 0; this.things = []; this.sol = null; const C = CITY[p.n], c = cos(this.yaw), s = sin(this.yaw), t1 = C.paint ? int([p.col[i * 3], p.col[i * 3 + 1], p.col[i * 3 + 2]]) : undefined, own = C.own ? homeAt(q, this.x, this.z) : null; let moved = 0; const D = db().ch;
    C.at.forEach(([k, x, y, z, a, q], j) => { const tid = j ? id + '~' + j : id, T = KIND[k].tints, h = hashOf(tid), t = { id: tid, k, x: this.x + x * c + z * s, y: this.y + y - (KIND[k].wall !== undefined ? .77 : 0), z: this.z - x * s + z * c, yaw: this.yaw + a, seed: h }; if (C.t1 !== undefined) t.t1 = C.t1; else if (t1 !== undefined && T) t.t1 = t1; else if (T?.length > 1) t.t1 = T[(h >>> 0) % T.length]; if (own !== null) t.own = own; if (q) { const A = t.yaw / 2, sA = sin(A), cA = cos(A); t.q = [cA * q[0] + sA * q[2], cA * q[1] + sA * q[3], cA * q[2] - sA * q[0], cA * q[3] - sA * q[1]]; } if (C.s || C.size && abs(this.s - 1) > .03) t.st = { s: round((C.s || 1) * this.s * 100) / 100 }; if (D[tid]) moved = 1; if (seedThing(t)) this.things.push(t); });
    for (const t of this.things) Object.defineProperty(t, 'city', { value: this, writable: true, enumerable: false, configurable: true }); for (const k of q.solids) if (!k.door && !k.parked && k.bid === undefined && !k.mine && hypot(k.x - this.x, k.z - this.z) < .3 && k.y0 < this.y + 1) { this.sol = k; k.thing = this.things[0] || {}; break; } if (moved) this.touch(1); }
  // the city's copy goes, the things themselves stand there from now on
  touch(quiet) { if (this.live) return; this.live = 1; for (const t of this.things) t.city = null; hideCopy(this.q, this.n, this.x, this.z); if (this.sol) { Solid.remove(this.sol); const i = this.q.solids.indexOf(this.sol); if (i >= 0) this.q.solids.splice(i, 1); this.sol = null; } if (!quiet) for (const t of this.things) if (!t.gone) try { showYard(t); } catch (e) { console.warn('street', t.k, e); } }
}
const hideCopy = (q, n, x, z) => { for (const p of q.props) if (p.n === n) for (let i = 0; i < p.d.length; i += 16) if (p.d[i + 5] > .001 && abs(p.d[i + 12] + q.x - x) < .04 && abs(p.d[i + 14] + q.z - z) < .04) { p.d[i] = p.d[i + 2] = p.d[i + 5] = p.d[i + 8] = p.d[i + 10] = 0; dirtyProps(); return true; } return false; };
// whose yard is it in?
const homeAt = (q, x, z) => { let best = null, bd = 15; for (const o of near9(q)) for (const B of o.blds) { const dx = x - B.x, dz = z - B.z, c = cos(B.a), s = sin(B.a), u = max(0, abs(dx * c - dz * s) - B.w / 2), v = max(0, abs(dx * s + dz * c) - B.d / 2), d = hypot(u, v); if (d < bd) { bd = d; best = B.id; } } return best; };
const near9 = q => [...Squares.values()].filter(o => abs(o.x - q.x) < 49 && abs(o.z - q.z) < 49);
// a square near somebody: its copies become known. Farther away only those that are gone or changed matter (their copies must not be seen)
function know(q) { if (q.street) return; q.street = new Map(); for (const p of q.props) if (CITY[p.n]) for (let i = 0; i < p.d.length / 16; i++) { if (p.d[i * 16 + 5] < .001) continue; const id = keyOf(p.n, q.x + p.d[i * 16 + 12], q.z + p.d[i * 16 + 14]); if (!q.street.has(id)) q.street.set(id, new Copy(q, p, i, id)); } }
function forget(q) { if (!q.street) return; for (const c of q.street.values()) for (const t of c.things) { t.city = null; unseed(t.id); } q.street = null; }
let changed = null, from = null; const changes = () => { const D = db().ch; if (from !== D) { from = D; changed = new Set(); for (const id in D) if (id[0] === 's' && id[1] === '.') changed.add(id.split('~')[0]); } return changed; };
Bus.on('thing', e => { const id = e?.thing?.id; if (id?.[0] === 's' && id[1] === '.') changes().add(id.split('~')[0]); }); for (const n of ['take', 'put', 'gonething']) Bus.on(n, e => { const id = e?.thing?.id; if (id?.[0] === 's' && id[1] === '.') changes().add(id.split('~')[0]); });
Bus.on('square', q => { const L = changes(); if (!L.size) return; for (const p of q.props) if (CITY[p.n]) for (let i = 0; i < p.d.length; i += 16) if (L.has(keyOf(p.n, q.x + p.d[i + 12], q.z + p.d[i + 14]))) p.d[i] = p.d[i + 2] = p.d[i + 5] = p.d[i + 8] = p.d[i + 10] = 0; }, 90);
Bus.on('gone', forget); Bus.on('loaded', () => { from = null; for (const q of Squares.values()) forget(q); });
let tk = 0; onStep(dt => { if ((tk -= dt) > 0) return; tk = .35; const L = S.players?.length ? S.players : [You]; for (const q of Squares.values()) { let d = 1e9; for (const p of L) d = min(d, hypot(q.x + 24 - (p.x ?? You.x), q.z + 24 - (p.z ?? You.z))); d = min(d, hypot(q.x + 24 - You.x, q.z + 24 - You.z)); if (d < 62) know(q); else if (d > 110) forget(q); } }, 25.4);
// a car hits it: the thing itself flies, not a copy
export const copyOf = c => { for (const q of Squares.values()) if (q.street && abs(c.x - q.x - 24) < 60 && abs(c.z - q.z - 24) < 60) for (const o of q.street.values()) if (!o.live && (o.sol === c || hypot(o.x - c.x, o.z - c.z) < .3)) return o; return null; };
const knock0 = () => { const old = X.knock; if (!old || old.street) return; X.knock = (c, vx, vz, car) => { const o = copyOf(c); if (!o || !o.things.length || KIND[o.things[0].k].fix === 'pipe') { if (o) { o.live = 1; for (const t of o.things) t.city = null; } old(c, vx, vz, car); if (o) { X.burst?.(o); } return; } o.touch(); Solid.remove(c); for (const t of o.things) { const kg = KIND[t.k].kg, k = min(.8, 60 / (kg + 40)); if (kg > 260) continue; letGo(t, { x: t.x, y: t.y + .05, z: t.z, yaw: t.yaw, q: t.q }, [vx * k, 1.6 + hypot(vx, vz) * .13 * k, vz * k], { by: car?.driver }); } Bus.emit('knocked', { x: c.x, z: c.z, by: car?.driver, thing: o.things[0] }); Bus.emit('noise', { x: c.x, z: c.z, radius: 22, by: car?.driver, type: 'clang' }); }; X.knock.street = 1; }; onStep(() => { if (!X.knock?.street) knock0(); }, 99.5);
void G; void cellOf;
