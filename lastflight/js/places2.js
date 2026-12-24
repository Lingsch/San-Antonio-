// Where things are at the eight newer places of work: the river, the airport, the streets of a patrol, a fire station, a gate of the base, a bus, the zoo, the Alamo.
import { X, hyp } from '../../engine/core.js';
import { K } from '../../engine/city.js';
import { Site, roadPoint } from './sites.js';
import { PLACES } from './places.js';
import { River, Boat, Works } from './river.js';
import { Squares } from '../../engine/stream.js';
import { L } from './state.js';
import './works3.js';
import { Leaves, Beast, tent, crate, table, flag, own, put as thing } from './sets.js';
import { box, bar, tube, ball } from './kit.js';
import { one } from './crowds.js';
import { P } from '../../engine/walk.js';
const { sin, cos, PI, atan2 } = Math, H = PI / 2;
const fn = (s, n, f) => { s.spots[n] = { fn: f, x: s.x, z: s.z, yaw: 0 }; };
// ---------- the River Walk ----------
export function river() {
  const R = River.build(), d = R.bank(468, 1, 6.6), s = new Site({ key: 'river', set: 'river', name: 'The River Walk', x: d.x, z: d.z, a: d.yaw + PI, w: 26, d: 26 }), put = (n, arc, side = 1, off = 6.7, yaw = 0) => { const q = R.bank(arc, side, off); s.spotW(n, q.x, q.z, q.yaw + yaw); }, on = n => fn(s, n, () => Boat.deck?.at(n) || null), C = () => River.C;
  put('dock', 468, 1, 6.4); put('ticket', 479, 1, 8.2, PI); put('river', 472, 1, 7.2); put('stairs', 857, 1, 7.6, PI); put('candles', 612, -1, 7.4); put('cypress', 603, 1, 7.4); put('theater', 740, 1, 8); put('patio', 520, 1, 8); put('landing', 902, 1, 6.4); put('b4', 936, 1, 7); put('basin', 990, 1, 7); put('street', 468, 1, 17); put('far', 560, 1, 20);
  const top = (n, arc, off) => fn(s, n, () => { const q = R.bank(arc, 1, off), y = X.deckAt(q.x, q.z, 60); return { x: q.x, z: q.z, yaw: q.yaw + H, y: y > -1e8 ? y : X.hgt(q.x, q.z) + 4.7, raw: 1 }; }); top('b1', 552, .5); top('b2', 640, .5); top('b3', 868, .5); top('b3top', 864.6, 1.6);
  for (const n of ['helm', 'bow', 'seat0', 'seat1', 'seat2', 'seat3', 'aisle', 'stern']) on(n); fn(s, 'water', () => Boat.deck?.at('rail') || null); fn(s, 'boat', () => Boat.deck?.at('aisle') || null);
  fn(s, 'bankL', () => { const q = R.bank((Boat.s || 468) + 5, 1, 7); return { ...q, y: X.hgt(q.x, q.z) }; }); fn(s, 'bankR', () => { const q = R.bank((Boat.s || 468) + 5, -1, 6.6); return { ...q, y: X.hgt(q.x, q.z) }; });
  const late = (n, k, side, off, yaw = 0, up = 0) => fn(s, n, () => { const q = R.bank(C() + k, side, off), m = R.bank(C() + k, side, 0); return { x: q.x, z: q.z, yaw: q.yaw + yaw, y: Math.max(X.hgt(q.x, q.z), (X.waterLevel(m.x, m.z) ?? -9) + up) }; }); late('lock', 82, 1, 7, 0, .52); late('lockwheel', 68, 1, 6.7, 0, .52); late('southdam', 102, 1, 8.4, 0, .5); 
  fn(s, 'car', () => { const q = River.branch ? R.bank(C() + 78, 1, 20) : R.bank(468, 1, 24), r = K.Map_.roadNear(q.x, q.z, 160); if (!r) return { x: q.x, z: q.z, yaw: 0, y: X.hgt(q.x, q.z) }; const p = roadPoint(r, q.x, q.z), w = (r.e?.hw || 4) - 1.4, x = p.x + cos(p.dir) * w, z = p.z - sin(p.dir) * w; return { x, z, yaw: p.dir, y: X.hgt(x, z) }; });
  s.fill = (st, q, n) => q.at === 'boat' ? (Boat.fill(n, q.mix, q.sit), 1) : 0; s.exits = ['stairs']; s.out = {}; s.depts = []; s.floating = 1;
  // the boat, and where it is when the story goes on from a later scene
  s.open = scene => { Boat.launch(); if (!scene || scene === 'dock') return; const S0 = River.stops; if (scene === 'lock' || scene === 'shop') { River.fork(scene === 'lock' ? 'north' : 'south'); s.river(River.branch); } Boat.fill(scene === 'aboard' || scene === 'fork' ? 26 : 30, 'fiesta', 1); if (scene !== 'tour') { Boat.jump({ aboard: S0.b3 + 2, fork: S0.landing + 6, lock: S0.basin + 20, shop: S0.basin + 20 }[scene] || 468); Boat.take(); } };
  // north: a lock with two gates. south: a landing of planks, and a house with a workshop where the boats are built
  s.river = way => { Works.build(way); s.shop_ = null; };
  const shop = () => { if (s.shop_ && s.shop_.n === Squares.size) return s.shop_; const q = R.bank(C() + 108, 1, 19), o = { x: q.x, z: q.z, yaw: q.yaw + PI, y: X.hgt(q.x, q.z), n: Squares.size }; let b = null, bd = 30; for (const k of Squares.values()) for (const B of k.blds) { if (B.kind !== 'house') continue; const d = hyp(B.x - q.x, B.z - q.z); if (d < bd) { bd = d; b = B; } } if (b) { let D = null, dd = 1e9; const m = R.bank(C() + 100, 1, 10); for (const k of Squares.values()) for (const d of k.doors) { if (d.bid !== b.id || !d.ext || d.gone) continue; const x = d.x + cos(d.a) * d.w / 2, z = d.z - sin(d.a) * d.w / 2, e = hyp(x - m.x, z - m.z); if (e < dd) { dd = e; D = [x, z]; } } if (D) { const a = atan2(b.x - D[0], b.z - D[1]); o.x = D[0] + sin(a) * 1.3; o.z = D[1] + cos(a) * 1.3; o.yaw = a + PI; o.y = X.hgt(o.x, o.z) + .05; } } return s.shop_ = o; };
  fn(s, 'shop', shop);
  void L; void P; void hyp; void atan2; void PLACES; return s;
}
import { SITES, snap } from './sites.js';
SITES.river = () => river();

// ---------- the Alamo: the church, the long barracks with its arcade, the walled court with the oaks. The frame of the landmark itself: v is out of the church's front door ----------
function alamo() {
  const l = K.Map_.lm.find(q => q.key === 'alamo') || { x: 10, z: 0 }, A = -1.80816, s = new Site({ key: 'alamo', set: 'alamo', name: 'The Alamo', x: l.x - 8.45, z: l.z + 5.76, a: A, w: 73, d: 50, lm: l }), S = (n, u, v, y = 0, o) => s.spot(n, u, v, y, o); s.id = undefined;
  S('plaza', 3, 27, PI); S('ceno', 2, 46, PI); S('church', 0, 18.6, 0); S('churchin', 0, 9.6, 0); S('churchside', -6.1, 3, H, { raw: 1 }); S('barrack', -29, 21.4, 0); S('barrackin', -28, 6.2, PI); S('court', -30, -7, H); S('oak', -21, -4.6, 0); S('acequia', -38.6, -17.4, PI); S('gate', -45.2, 9.9, -H); S('gatein', -41, 4, H); S('northwall', -16, -23.6, PI); S('northgate', -28, -23.8, PI); S('garden', -28, -18, 0); S('shop', -43.8, 20.4, 0); S('shopin', -41, 9.9, 0, { hide: 1 }); S('cannon', 10.4, 23, PI); S('camp', -10, -14.4, -H); S('office', -41, 9.9, 0); S('bell', 8.6, 25.4, PI); S('houston', -62, 22, H); S('far', 4, 58, PI); S('street', 0, 62, PI); S('lot', 26, 44, 0);
  s.exits = ['gate', 'houston']; s.out = { gate: [[-41, 4], [-34, -4]], houston: [[-66, 26], [-74, 34]] }; s.depts = [[20, 40], [-20, 44], [40, 20], [-60, 40]]; s.stroll = [[-20, 26], [10, 30], [-40, 28]]; s.tour = ['ruth', 'amara', 'hatman'];
  s.fill = (st, q, n) => { if (q.at !== 'plaza') return 0; const c = s.at('plaza'); for (let i = 0; i < n; i++) { const a = c.yaw + PI + (i / n - .5) * 2.6, r = 2.6 + (i % 2) * 1.2, p = snap(c.x + sin(a) * r, c.z + cos(a) * r, P, { r: 4 }); if (!p) continue; const e = one(q.mix, p[0], p[1], Math.atan2(c.x - p[0], c.z - p[1]), { act: ['idle', 'text', 'crossed', 'idle2', 'hips'][i % 5] }); if (e) e.tour = 1; } return 1; };
  s.open = scene => { const [gx, gz] = s.w(-47.05, 9.9), [cx, cz] = s.w(0, 15), [fx, fz] = s.w(8.6, 27), [tx, tz] = s.w(-8, -18.4), [dx, dz] = s.w(-4.98, 3), [nx, nz] = s.w(-28.1, -26.2), late = ['siege', 'back', 'hold'].includes(scene); s.leaves = { gate: new Leaves(gx, gz, A - H, 2.7, { h: 2.9 }), northgate: new Leaves(nx, nz, A + PI, 2.6, { h: 2.7 }), churchin: new Leaves(cx, cz, A, 2.3, { h: 3.3, hp: 1600 }) }; if (late) s.leaves.gate.set(1, 1); s.flag = flag(fx, fz); if (scene && scene !== 'tour') { s.flag.k = s.flag.want = 1; } tent(tx, tz, A + H * .4, 3.4, 4); const [ax, az] = s.w(-11.6, -17), [bx, bz] = s.w(-6.4, -15); table(ax, az, A + .3); crate(bx, bz, A + .8); crate(bx + .9, bz + .3, A + .2, 0x6a5030, .6); const [mx, mz] = s.w(-41, 11.12); own([box(0x4a3826, 1.05, 2.2, .1, 0, 1.1, 0), box(0x6f573b, .92, 2.06, .12, 0, 1.05, .01), ball(0xc8a24a, .04, .04, .04, .34, 1.02, .1)], mx, mz, A + PI); own([box(0x4a3826, 1.2, 2.4, .1, 0, 1.2, 0), box(0x6f573b, 1.04, 2.24, .12, 0, 1.14, .01), ball(0x33363a, .05, .05, .05, .36, 1.06, .1)], dx, dz, A - H); };
  s.tick = () => { if (s.flag && L.F.flagup) s.flag.up(1); };
  return s;
}
SITES.alamo = () => alamo();
