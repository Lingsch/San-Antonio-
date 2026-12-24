// Elevators. One car for each shaft. The button beside the door calls it, inside you choose a floor. Without power it lets itself down to the next floor and opens.
import * as THREE from '../three.js';
import { G, S, X, Bus, onStep, onFrame, clamp } from '../../engine/core.js';
import { In } from '../../engine/input.js';
import { Solid } from '../../engine/solid.js';
import { P } from '../../engine/walk.js';
import { KIND } from '../kinds/index.js';
import { Houses, hooks } from '../view/rooms.js';
import { Live } from './live.js';
import { VERB, done } from './verbs.js';
import { feeds } from './grid.js';
const NONE = { tex: null, map: [new THREE.Vector4(0, 0, .5, .5), new THREE.Vector4(0, 0, 1, 1)] }, CAR = .05, LIFTS = new Map(); void KIND;
const saved = () => ((S.things ||= {}).lifts ||= {}); export const floorName = (i, n) => i === 0 ? 'Ground floor' : 'Floor ' + (i + 1) + (i === n - 1 && n > 3 ? ', the top' : '');
class Lift {
  constructor(h, i) { this.h = h; this.i = i; this.key = h.id + ':' + i; const L = this.L = h.floors[0].lifts[i]; this.n = h.floors.length; this.f = clamp(saved()[this.key] ?? 0, 0, this.n - 1); this.y = h.floors[this.f].y; this.to = null; this.queue = []; this.open = 0; this.want = 0; this.hold = 0; this.v = 0; const t = { id: 'lift:' + this.key, k: 'elevator_car', x: L.x, y: 0, z: L.z, yaw: L.yaw, f: 0, seed: 1 }; this.car = new Live(t, { house: h }); this.relight(this.car); this.doors = new Map(); this.solids = []; const c = Math.cos(L.yaw), s = Math.sin(L.yaw), box = (u, v, hw, hd, y0, y1, o = {}) => { const [x, z] = h.from(L.x + u * c + v * s, L.z - u * s + v * c), a = h.a + L.yaw, q = Solid.add({ x, z, hw, hd, c: Math.cos(a), s: Math.sin(a), y0: 0, y1: 0, f: 1, bid: h.id, mine: 1, ...o }); this.solids.push([q, y0, y1]); return q; }; const w = L.w / 2, d = L.d / 2; box(0, 0, w, d, -.2, CAR); box(0, 0, w, d, 2.42, 2.6, { nostand: true }); box(-w, 0, .06, d, 0, 2.5, { nostand: true }); box(w, 0, .06, d, 0, 2.5, { nostand: true }); box(0, -d, w, .06, 0, 2.5, { nostand: true }); this.gate = box(0, d + .02, w, .05, 0, 2.5, { nostand: true }); this.place(); }
  // the lamps of the car itself
  relight(L) { L.light = () => NONE; L.g.traverse(o => { if (o.isMesh) o.userData.light = NONE; }); }
  place() { const y = this.h.y + this.y; for (const [q, a, b] of this.solids) { q.y0 = y + a; q.y1 = y + b; } if (this.open > .6) this.gate.y1 = this.gate.y0; this.car.g.position.y = this.y; }
  local(x, z) { const [u, v] = this.h.to(x, z), L = this.L, c = Math.cos(L.yaw), s = Math.sin(L.yaw), dx = u - L.x, dz = v - L.z; return [dx * c - dz * s, dx * s + dz * c]; }
  has(b) { const [u, v] = this.local(b.x, b.z); return Math.abs(u) < this.L.w / 2 - .02 && Math.abs(v) < this.L.d / 2 && Math.abs(b.y - this.h.y - this.y) < 1.2; }
  call(f) { if (!this.power()) return false; if (f === this.f && this.to === null) { this.want = 1; this.hold = 5; return true; } if (this.to !== f && !this.queue.includes(f)) this.queue.push(f); return true; }
  power() { return !!feeds(this.h.id); }
  step(dt) { const F = this.h.floors, live = this.power(), you = this.has(P) && !P.car; if (this.to === null && this.queue.length && live) { if (this.want && this.hold <= 0) this.want = 0; if (!this.want && this.open < .01) this.to = this.queue.shift(); }
    if (this.to !== null && !live) { let k = 0; for (let i = 0; i < this.n; i++) if (F[i].y <= this.y + .05) k = i; this.to = k; this.queue.length = 0; this.slow = 1; }
    if (this.to !== null) { const goal = F[this.to].y, d = goal - this.y, top = this.slow ? .5 : 2.6, br = Math.sqrt(Math.abs(d) * 2 * 1.1), v = Math.sign(d) * Math.min(top, br + .04, Math.abs(this.v) + 1.1 * dt); this.v = v; if (Math.abs(d) < .012) { this.y = goal; this.v = 0; this.f = this.to; this.to = null; this.slow = 0; this.want = 1; this.hold = 5; saved()[this.key] = this.f; const [x, z] = this.h.from(this.L.x, this.L.z); Bus.emit('noise', { x, z, radius: 6, by: null, type: 'ding', snd: 'ding' }); Bus.emit('elevator', { who: you ? 'you' : null, building: this.h.id, floor: this.f }); } else this.y += v * dt; }
    if (this.want) { this.hold -= dt; if (this.hold <= 0 && live && !this.inDoor()) this.want = 0; } this.open = clamp(this.open + (this.want ? 1 : -1) * dt / .9, 0, 1); this.place();
    if (you && this.to !== null) { P.y = this.h.y + this.y + CAR; P.vy = 0; P.ground = true; const [u, v] = this.local(P.x, P.z), w = this.L.w / 2 - .36, d = this.L.d / 2 - .36, U = clamp(u, -w, w), V = clamp(v, -d, d); if (U !== u || V !== v) { const c = Math.cos(this.L.yaw), s = Math.sin(this.L.yaw), [x, z] = this.h.from(this.L.x + U * c + V * s, this.L.z - U * s + V * c); P.x = x; P.z = z; } } }
  inDoor() { const [u, v] = this.local(P.x, P.z); return Math.abs(P.y - this.h.y - this.y) < 1.5 && Math.abs(u) < .8 && v > this.L.d / 2 - .45 && v < this.L.d / 2 + .5; }
  // the doors on the floors that stand just now
  show() { const h = this.h, L = this.L, on = new Set(); for (const p of h.parts) if (p.hard) for (const f of p.idx) on.add(f); for (const f of on) if (!this.doors.has(f)) { const c = Math.cos(L.yaw), s = Math.sin(L.yaw), v = L.d / 2 + .024, t = { id: 'lift:' + this.key + ':' + f, k: 'elevator_doors', x: L.x + v * s, y: 0, z: L.z + v * c, yaw: L.yaw, f, room: L.room, seed: 1 }, D = new Live(t, { house: h }); for (const q of D.parts) q.share = 1; this.relight(D); const [x, z] = h.from(t.x, t.z), a = h.a + L.yaw, y = h.y + h.floors[f].y; D.gate = Solid.add({ x, z, hw: .62, hd: .06, c: Math.cos(a), s: Math.sin(a), y0: y, y1: y + 2.3, f: 1, bid: h.id, mine: 1, nostand: true }); D.top = y + 2.3; this.doors.set(f, D); } for (const [f, D] of this.doors) if (!on.has(f)) { Solid.remove(D.gate); D.drop(); this.doors.delete(f); } for (const [f, D] of this.doors) { const k = f === this.f && this.to === null ? this.open : 0; D.gate.y1 = k > .6 ? D.gate.y0 : D.top; if (D.k !== k) { D.k = D.want = k; D.swing(); } } }
  drop() { this.car.drop(); for (const [q] of this.solids) Solid.remove(q); for (const D of this.doors.values()) { Solid.remove(D.gate); D.drop(); } this.doors.clear(); LIFTS.delete(this.key); }
}
hooks.drop = h => { for (const L of [...LIFTS.values()]) if (L.h === h) L.drop(); };
let st = 0; onStep(dt => { if ((st -= dt) <= 0) { st = .5; for (const h of Houses.values()) { if (!h.tall || h.away(P.x, P.z) > 6) { if (h.tall && h.lifted && h.away(P.x, P.z) > 26) { hooks.drop(h); h.lifted = 0; } continue; } if (h.lifted || !h.parts.some(p => p.hard)) continue; h.lifted = 1; (h.floors[0].lifts || []).forEach((_, i) => { const k = h.id + ':' + i; if (!LIFTS.has(k)) LIFTS.set(k, new Lift(h, i)); }); } } for (const L of LIFTS.values()) L.step(dt); }, 21);
onFrame(() => { for (const L of LIFTS.values()) L.show(); }, 73);
export const liftAt = b => { for (const L of LIFTS.values()) if (L.has(b)) return L; return null; };
X.lift = (bld, i = 0) => LIFTS.get(bld + ':' + i) || null;
// ---------- the button beside the door ----------
VERB.press = { id: 'press', icon: 'press', label: t => /elevator/.test(t.k) ? 'Call the elevator' : 'Press it', run(who, t) { if (!/elevator/.test(t.k)) return done(who, t, 'press'); let best = null, bd = 9; for (const L of LIFTS.values()) if (L.h.id === t.bld) { const d = Math.hypot(L.L.x - t.x, L.L.z - t.z); if (d < bd) { bd = d; best = L; } } if (!best) return false; X.reachTo?.(who, t); if (!best.call(t.f || 0)) { if (who === 'you') X.tell?.('The elevator has no power'); return false; } return done(who, t, 'press'); } };
// ---------- inside ----------
X.offers.unshift(() => { if (G.menu || P.car || P.frozen > 0) return null; const L = liftAt(P); if (!L || L.to !== null) return null; return { label: 'Choose a floor', icon: 'press', key: 'E', top: 8, act: () => { if (!L.power()) { X.tell?.('The elevator has no power'); return; } X.pickFrom?.('Elevator', L.h.floors.map((_, i) => ({ label: floorName(i, L.n), icon: i > L.f ? 'jump' : 'down2', f: i })).filter(o => o.f !== L.f).map(o => ({ ...o, go: () => { L.want = 0; L.hold = 0; L.queue.unshift(o.f); Bus.emit('ride', { who: 'you', building: L.h.id, floor: o.f }); } }))); } }; }); void In;
