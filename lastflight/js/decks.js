// Floors that travel: the river barge, the city bus, the little train. Whoever stands or sits on one goes along with it, and can walk about on it.
import { X, G, onStep, clamp, wrapA, hyp } from '../../engine/core.js';
import { Solid } from '../../engine/solid.js';
import { P } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { Crowd } from '../../combat/index.js';
const { sin, cos, max, min, abs, atan2 } = Math, M = .24;
export const decks = new Set();
export class Deck {
  // c: a car or a boat. o: { y: the floor over the car's own height, box: [u0, v0, u1, v1], seats: [[u, v, yaw, up]], stand: [[u, v, yaw]], spots: { name: [u, v, yaw] }, gap: how far one may step over the side when it is open }
  constructor(c, o = {}) { Object.assign(this, { c, y: .5, box: [-1, -3, 1, 3], seats: [], stand: [], spots: {}, gap: .9, open: 0, on: new Map(), me: 0 }, o); this.ox = c.x; this.oz = c.z; this.oa = c.yaw; decks.add(this); if (c.solid) { Solid.remove(c.solid); c.solid = null; } c.box = () => { }; }
  w(u, v) { const a = this.c.yaw, C = cos(a), Z = sin(a); return [this.c.x + u * C + v * Z, this.c.z - u * Z + v * C]; }
  l(x, z) { const a = this.c.yaw, C = cos(a), Z = sin(a), dx = x - this.c.x, dz = z - this.c.z; return [dx * C - dz * Z, dx * Z + dz * C]; }
  get fy() { return this.c.y + this.y; }
  has(x, z, m = 0) { const [u, v] = this.l(x, z), b = this.box; return u > b[0] - m && u < b[2] + m && v > b[1] - m && v < b[3] + m; }
  // a named place on it, wherever it is just now
  at(name) { const q = this.spots[name]; if (!q) return null; const [x, z] = this.w(q[0], q[1]); return { x, z, y: this.fy + (this.lift?.(q[0], q[1]) || 0), yaw: this.c.yaw + (q[2] || 0), deck: this, u: q[0], v: q[1], a: q[2] || 0, up: q[3] || 0, sit: q[4], raw: 1 }; }
  free(list = this.seats) { const b = [...this.on.values()]; return list.find(s => !b.some(o => hyp(o.u - s[0], o.v - s[1]) < .4)); }
  // somebody takes a place on it
  board(e, u, v, a = 0, o = {}) { this.on.set(e, { u, v, a, up: o.up || 0, act: o.act }); e.deck = this; e.fixed = 1; e.path = null; e.follow = o.follow ? 1 : e.follow; if (o.act) e.act = o.act; const [x, z] = this.w(u, v); if (hyp(e.x - x, e.z - z) > 6 || o.now) { e.x = e.px = x; e.z = e.pz = z; e.y = e.py = this.fy + (o.up || 0); } else { const q = this.on.get(e), [eu, ev] = this.l(e.x, e.z); q.gu = u; q.gv = v; q.u = eu; q.v = ev; } return e; }
  sit(e, s = this.free(), o = {}) { if (!s) return this.standing(e); return this.board(e, s[0], s[1], s[2], { act: 'sit', up: s[3] || 0, now: 1, ...o }); }
  standing(e, o = {}) { const s = this.free(this.stand) || [0, 0, 0]; return this.board(e, s[0], s[1], s[2], { up: s[3] || 0, act: Math.random() < .5 ? 'idle' : 'idle2', now: 1, ...o }); }
  leave(e) { if (!this.on.delete(e)) return; e.deck = null; e.pose0 = null; e.fixed = 0; e.sit = 0; if (/^sit/.test(e.act || '')) e.act = null; }
  // from one place on it to another, on foot
  go(e, u, v, a = 0, then) { let q = this.on.get(e); if (!q) { this.board(e, ...this.l(e.x, e.z), 0, { now: 1 }); q = this.on.get(e); } Object.assign(q, { gu: u, gv: v, ga: a, then, up: 0 }); }
  empty() { for (const e of [...this.on.keys()]) if (e.gone || !e.alive || e.dead) this.leave(e); return !this.on.size; }
  step(dt) {
    const c = this.c, da = wrapA(c.yaw - this.oa), C = cos(da), Z = sin(da), ox = this.ox, oz = this.oz, carry = p => { const dx = p.x - ox, dz = p.z - oz; p.x = c.x + dx * C + dz * Z; p.z = c.z - dx * Z + dz * C; }, b = this.box; this.ox = c.x; this.oz = c.z; this.oa = c.yaw; const moved = abs(da) > 1e-5 || hyp(c.x - ox, c.z - oz) > 1e-5;
    // you
    if (!P.car) { const y = P.y, up = abs(y - this.fy) < 1; if (this.me) { if (moved) { carry(P); P.yaw += da; cam.yaw += da * (this.turnCam ?? 1); } if (this.pin) { const [x, z] = this.w(this.pin[0], this.pin[1]); P.x = x; P.z = z; P.y = this.fy; P.vx = P.vz = 0; } else { let [u, v] = this.l(P.x, P.z); if (!this.open) { const u1 = clamp(u, b[0] + M, b[2] - M), v1 = clamp(v, b[1] + M, b[3] - M); if (u1 !== u || v1 !== v) { [P.x, P.z] = this.w(u1, v1); } } else if (u < b[0] - this.gap || u > b[2] + this.gap || v < b[1] - this.gap || v > b[3] + this.gap) this.me = 0; } if (this.me) { const [u, v] = this.l(P.x, P.z); if (!this.open || u > b[0] - .05 && u < b[2] + .05 && v > b[1] - .05 && v < b[3] + .05) P.y = this.fy + (this.lift?.(u, v) || 0); } } else if (up && this.has(P.x, P.z, this.open ? 0 : -.1)) this.me = 1; }
    // who has a place on it
    for (const [e, q] of this.on) {
      if (e.gone || !e.alive || e.dead || e.state === 'turning' || e.state === 'fall') { this.on.delete(e); e.deck = null; e.fixed = 0; e.loose = this; continue; } let a = q.a; if (q.gu !== undefined) { const du = q.gu - q.u, dv = q.gv - q.v, d = hyp(du, dv), s = min(d, dt * (q.fast ? 3.4 : 1.25)); if (d < .03) { q.u = q.gu; q.v = q.gv; q.a = q.ga ?? q.a; q.gu = undefined; e.act = q.act ?? 'idle'; const f = q.then; q.then = null; f?.(e); } else { q.u += du / d * s; q.v += dv / d * s; a = atan2(du, dv); e.act = q.fast ? 'run' : 'walk'; } }
      const [x, z] = this.w(q.u, q.v); e.x = x; e.z = z; e.y = this.fy + (q.gu === undefined ? q.up : 0) + (this.lift?.(q.u, q.v) || 0); e.vx = e.vz = 0; e.face = c.yaw + a; if (moved) e.yaw += da; e.fixed = 1;
    }
    // whoever is loose on it: the dead, and those who fell
    for (const e of Crowd.L) { if (this.on.has(e) || e.gone || e.deck && e.deck !== this) continue; const near = hyp(e.x - ox, e.z - oz) < 9; if (!near || abs(e.y - this.fy) > .9 && e.loose !== this) { if (e.loose === this && !near) e.loose = null; continue; } if (e.loose !== this) { const dx = e.x - ox, dz = e.z - oz, a = this.oa - da, u = dx * cos(a) - dz * sin(a), v = dx * sin(a) + dz * cos(a); if (u > b[0] - .1 && u < b[2] + .1 && v > b[1] - .1 && v < b[3] + .1) e.loose = this; else continue; } if (moved) { carry(e); e.yaw += da; } if (!this.open || e.state === 'corpse' || e.state === 'dying') { const [u, v] = this.l(e.x, e.z), u1 = clamp(u, b[0] + .1, b[2] - .1), v1 = clamp(v, b[1] + .1, b[3] - .1); if (u1 !== u || v1 !== v) [e.x, e.z] = this.w(u1, v1); e.y = this.fy + (this.lift?.(u1, v1) || 0); } else if (this.edge !== undefined && this.has(e.x, e.z, this.edge)) { const [u, v] = this.l(e.x, e.z); e.y = this.fy + (this.lift?.(u, v) || 0); } }
  }
  end() { decks.delete(this); for (const e of [...this.on.keys()]) { e.deck = null; e.fixed = 0; } this.on.clear(); this.me = 0; for (const e of Crowd.L) if (e.loose === this) e.loose = null; }
}
// floors that stand still but climb: the steps up to an airplane, a ramp. { x, z, yaw, hw, hd, y0, y1 }: y0 at the back end, y1 at the front end
export const slopes = new Set();
const climbed = (x, z, y, v) => { for (const s of slopes) { const C = cos(s.yaw), Z = sin(s.yaw), dx = x - s.x, dz = z - s.z, a = dx * C - dz * Z, b = dx * Z + dz * C; if (abs(a) > s.hw || abs(b) > s.hd) continue; const h = s.y0 + (s.y1 - s.y0) * min(1, max(0, (b + s.hd) / (2 * s.hd) * (s.k || 1))); if (y >= h - .75) v = max(v, h); } return v; };
const deck0 = X.deckAt, deep0 = X.depth; if (deck0) X.deckAt = (x, z, y) => { const v = slopes.size ? climbed(x, z, y, deck0(x, z, y)) : deck0(x, z, y); for (const d of decks) if (y >= d.fy - (d.step_ ?? .15) && d.has(x, z, d.edge ?? (d.open ? d.gap : .3))) { const [a, b] = d.l(x, z); return max(v, d.fy + (d.lift?.(a, b) || 0)); } return v; };
if (deep0) X.depth = (x, z) => { for (const d of decks) if (d.has(x, z, d.edge ?? (d.open ? d.gap : 0))) return 0; return deep0(x, z); };
onStep(dt => { for (const d of decks) d.step(dt); }, 62);
export const onDeck = p => { for (const d of decks) if (d.on.has(p) || p === P && d.me) return d; return null; };
void G;
