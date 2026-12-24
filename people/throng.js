// A crowd that fills a street: hundreds of figures from the crowd maker (far.js), drawn one whole shape at a time, so three hundred of them cost about as much as a handful of people with a face.
// They cheer, film, wave, stand around, or walk along with something. Nobody in here has a name: whoever you talk to is one of the real people in front of them (street.js).
//   const T = new Throng({ kids: .14 });   T.want(key, () => place)  asks once for a place, and a few places are filled in every picture; place: { x, y, z, yaw, clip | clips, rate, tick(q, dt) } or null
//   T.keep(set)  lets go of everybody whose key isn't in the set;   T.drop()  all of them.      standAt(x, z)  a free place on the ground there, or null
import * as Fig from './far.js';
import { G, S, X, onStep, clamp, hyp, hashOf } from '../engine/core.js';
import { City, Slider } from '../engine/contracts.js';
import { Solid } from '../engine/solid.js';
import { P, floorAt } from '../engine/walk.js';
import { T } from './host.js';
// slider 'throng', which the game adds that uses it (twooneoh/js/options.js)
export const howMany = () => (Slider.get('throng') ?? 1) * (G.low ? .8 : 1);
// ---------- who they are ----------
const SKIN = [[0xe6bd97, 12], [0xd6a47c, 24], [0xc28b60, 26], [0xac774e, 18], [0x8f5f3e, 8], [0xf0d2b8, 9], [0x68442c, 5], [0x4c3020, 3]], HAIR = [[0x1b1410, 46], [0x2e2018, 26], [0x4a3020, 13], [0x7a5232, 5], [0xb88c54, 4], [0x3a1c14, 4], [0x8c8a86, 4]], TOP = [0xb83a2c, 0x2f6d9c, 0x3f8a58, 0xdf9f38, 0xf0ede4, 0x2b2f38, 0x74499a, 0xd46486, 0x58a4b4, 0xe4dccb, 0x86382a, 0x44546c, 0xecc548, 0x94bc76, 0xfafaf6, 0xd47038], LEG = [0x34507a, 0x2b3a55, 0x4a6690, 0x2a2c30, 0xb4a07e, 0x6c765a, 0x8a93a0, 0x3a4a66];
const MAN = ['m_tee', 'm_tee2', 'm_shirt', 'm_shirt2', 'm_cap', 'm_cow', 'm_big'], WOMAN = ['f_tee', 'f_tee2', 'f_curly', 'f_dress', 'f_long', 'f_shirt', 'f_shorts'], MANC = ['m_hood', 'm_flannel', 'm_shirt', 'm_cap', 'm_big', 'm_cow'], WOMANC = ['f_hood', 'f_shirt', 'f_curly', 'f_long', 'f_tee2'];
const by = (L, v) => { let s = 0; for (const q of L) s += q[1]; v *= s; for (const q of L) if ((v -= q[1]) < 0) return q[0]; return L[0][0]; };
// h: any number; the same number is always the same person
export function looks(h, o = {}) { const r = k => (hashOf(h, k) >>> 0) % 1009 / 1009, kid = r('kid') < (o.kids ?? .14), f = r('sex') < .51, old = !kid && r('old') < .12, L = f ? (o.cold ? WOMANC : WOMAN) : o.cold ? MANC : MAN, body = kid ? (f ? (r('b') < .5 ? 'f_kid' : 'f_kid2') : 'kid') : old ? (f ? 'f_old' : 'm_old') : L[Math.floor(r('b') * L.length)], top = TOP[Math.floor(r('top') * TOP.length)];
  return { body, plain: body, tall: kid ? .64 + r('t') * .17 : (f ? 1.63 : 1.75) * (.94 + r('t') * .12) / 1.79, wide: 1 + (r('w') - .35) * .09, L: { skin: by(SKIN, r('skin')), hair: old ? (r('g') < .7 ? 0xc6c2ba : 0x6c6660) : by(HAIR, r('hair')), iris: r('i') < .85 ? 0x3a2a1e : 0x4a6a7a, top, tp: [0, 0, 0, 1, 1, 11, 13][Math.floor(r('tp') * 7)], top2: top === 0xf0ede4 ? 0xa83a32 : 0xe8e0d0, pants: LEG[Math.floor(r('leg') * LEG.length)], lp: r('lp') < .62 ? 0 : 1, shoes: [0x3a3230, 0xe8e4da, 0x6a4a34, 0x2a2c30][Math.floor(r('sh') * 4)], acc: 0xd8a83a, hat: [0x2a2c34, 0xe0d2b0, 0x8a3a2c, 0x2f4a78][Math.floor(r('hat') * 4)], beard: !f && !kid && r('bd') < .32 ? 2 : 0, age: old ? .8 : r('age') < .3 ? .4 : 0, lips: f ? 0xb0585a : 0xa0604e, lipk: f ? .7 : .35 } }; }
export const chilly = () => { const s = T.season(S.clock); return s === 0 || s === 3 && T.dayOfSeason(S.clock) > 15; };
// ---------- a free place ----------
export function standAt(x, z, y0 = City.hgt(x, z)) { if (City.inside(x, z)) return null; const p = { x, z, y: y0 + .05 }; Solid.push(p, .24, 1.6, .35); if (hyp(p.x - x, p.z - z) > .4 || City.inside(p.x, p.z)) return null; return { x: p.x, z: p.z, y: floorAt(p.x, p.z, y0 + .3, .15, .35) }; }
// On a river path, leave enough stone for both feet after somebody makes room.
// Project a small shove back to the bank. At a junction or a large jump the caller
// keeps the last safe position instead of moving the person across a channel.
export function keepToBank(p) {
  const K = X.K, r = K.World.riverAt(p.x, p.z, .4);
  if (!r) return true;
  const M = K.Map_, land = K.Land;
  if (!land) return false;
  let nearest = null;
  for (const code of M.rivIn(M.ci(p.x, p.z))) {
    if (M.rivers[Math.floor(code / 65536)] !== r) continue;
    const g = land.segAt(r.P, code % 65536, p.x, p.z);
    if (!nearest || g[0] < nearest[0]) nearest = g;
  }
  if (!nearest || nearest[0] < r.w - 1 || !nearest[0]) return false;
  const [d, , cx, cz] = nearest, scale = (r.w + .45) / d;
  const x = cx + (p.x - cx) * scale, z = cz + (p.z - cz) * scale;
  if (K.World.riverAt(x, z, .4)) return false;
  p.x = x; p.z = z; return true;
}
// ---------- the crowd ----------
export const throngs = new Set();
export class Throng {
  constructor(o = {}) { this.o = o; this.m = new Map(); this.q = []; throngs.add(this); }
  want(key, mk) { if (!this.m.has(key)) { this.m.set(key, null); this.q.push([key, mk]); } }
  keep(on) { for (const [k, q] of this.m) if (!on.has(k)) { if (q) Fig.give(q.f); this.m.delete(k); } if (this.q.length) this.q = this.q.filter(e => on.has(e[0])); }
  get n() { let n = 0; for (const q of this.m.values()) if (q) n++; return n; }
  step(n) { while (n-- > 0 && this.q.length) { const [key, mk] = this.q.shift(); if (!this.m.has(key)) continue; let p = null; try { p = mk(); } catch (e) { console.error('throng', e); } if (!p) continue; const h = hashOf(key, this.o.id || 'throng'), f = Fig.lend(looks(h, this.o)); if (!f) { this.m.delete(key); this.q.unshift([key, mk]); this.m.set(key, null); return; } this.m.set(key, { h: (h >>> 0) % 997 / 997, made: G.time, f, ...p }); } }
  // the nearest have every triangle, those further off fewer; nobody stands where you stand, and whoever walks goes around you
  draw(dt, sx, sz) { this.step(G.test ? 40 : 7); const e = G.eye, car = P.car?.s ? P.car : null, cs = car ? Math.cos(car.yaw) : 1, sn = car ? Math.sin(car.yaw) : 0, hw = car ? car.s.W / 2 + .55 : 0, hl = car ? car.s.L / 2 + .5 : 0; let fine = G.low ? 5 : 26; for (const q of this.m.values()) { if (!q || q.tick && q.tick(q, dt) === false) continue; let x = q.x, z = q.z; const dx = x - e.x, dz = z - e.z, d2 = dx * dx + dz * dz; if (d2 > 22500 || d2 > 30 && dx * sx + dz * sz < -4) continue; const px = x - P.x, pz = z - P.z, p2 = px * px + pz * pz; if (p2 < 1.1) { if (q.tick) { const p = Math.sqrt(p2) || .01; x = P.x + px * 1.05 / p; z = P.z + pz * 1.05 / p; } else if (p2 < .3) continue; } if (car) { /* and around your car */ const rx = x - car.x, rz = z - car.z, u = rx * cs - rz * sn, v = Math.abs(rx * sn + rz * cs); if (Math.abs(u) < hw && v < hl + 2.6) { const k = clamp((hl + 2.6 - v) / 2.2, 0, 1), m = ((u < 0 ? -hw : hw) - u) * k; x += m * cs; z -= m * sn; } }
      if (q.bank && (x !== q.x || z !== q.z)) {
        const p = { x, z };
        if (!keepToBank(p) || (p.x - P.x) ** 2 + (p.z - P.z) ** 2 < .3) continue;
        x = p.x; z = p.z;
      }
      const C = q.clips; Fig.show(q.f, x, q.y, z, q.yaw, C ? C[Math.floor(G.time / 6.5 + q.h * 40) % C.length] : q.clip || 'idle', q.rate ?? .85 + q.h * .3, dt, d2 < 95 && fine-- > 0 ? 0 : d2 < 1700 ? 1 : 2, d2, clamp(1 - (G.time - q.made) * 1.7, 0, 1)); } }
  drop() { for (const q of this.m.values()) if (q) Fig.give(q.f); this.m.clear(); this.q.length = 0; throngs.delete(this); }
}
// Nobody drives into a crowd: a car that heads for one brakes by itself, early enough, and stands in front of it.
let said = -99; onStep(() => { const c = P.car; if (!throngs.size || !c || !c.s || c.craft === 'boat' || (c.agl || 0) > 2.5) return; const v = hyp(c.vx, c.vz); if (v < .08) return; const ux = c.vx / v, uz = c.vz / v, half = (c.s.W || 2) / 2 + .75, nose = (c.s.L || 4.4) / 2, R = nose + 2.4 + v * v / 15; let best = 1e9; for (const T1 of throngs) for (const q of T1.m.values()) { if (!q) continue; const dx = q.x - c.x, dz = q.z - c.z, f = dx * ux + dz * uz; if (f < 0 || f > R || Math.abs(dx * uz - dz * ux) > half) continue; if (f < best) best = f; } if (best > R) return; const d = best - nose - 1.5, most = d <= 0 ? 0 : Math.sqrt(15 * d); if (v > most) { const k = most / v; c.vx *= k; c.vz *= k; c.w *= .5 + .5 * k; if (most < 1 && G.time - said > 25) { said = G.time; X.tell?.('There are people everywhere. The car stays where it is.'); } } }, 63);
