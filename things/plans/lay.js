// One floor being drawn up. Rooms are rectangles that fill the inside; walls follow from where they meet; doors are asked for with join().
// Coordinates are the building's own: x to the right as you look at the front, z towards the front, meters.
import { clamp } from './rand.js';
export const THIN = .12;                    // an inner wall
export const DOOR = .86, DOORH = 2.08;
const SIDES = ['n', 's', 'w', 'e'];
// the inside of the outside walls: { x0, z0, x1, z1 }
export function inside(walls) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, t = .2; for (const w of walls) { x0 = Math.min(x0, w.x0, w.x1); x1 = Math.max(x1, w.x0, w.x1); z0 = Math.min(z0, w.z0, w.z1); z1 = Math.max(z1, w.z0, w.z1); t = w.t || t; } return { x0: x0 + t / 2, z0: z0 + t / 2, x1: x1 - t / 2, z1: z1 - t / 2 }; }
// where an opening of a wall is: middle, and which way is in
export function spotOf(w, o) { const L = Math.hypot(w.x1 - w.x0, w.z1 - w.z0) || 1, dx = (w.x1 - w.x0) / L, dz = (w.z1 - w.z0) / L; return { x: w.x0 + dx * o.at, z: w.z0 + dz * o.at, dx, dz, nx: dz, nz: -dx }; }
export class Lay {
  constructor(walls, h, o = {}) { this.outer = walls; this.h = h; this.box = o.box || inside(walls); this.rooms = []; this.pairs = new Map(); this.links = []; this.holes = []; this.n = 0; }
  room(kind, x0, z0, x1, z1, o = {}) { const q = { id: this.rooms.length, kind, x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), doors: [], wins: [], ...o }; this.rooms.push(q); return q; }
  // type: 'door' a leaf, 'gap' a plain opening as high as a door, 'arch' a wide one, 'none' no wall at all. at: 0..1 along the shared stretch, or 'lo' | 'hi' | 'mid'
  join(a, b, type = 'door', o = {}) { if (a && b) this.pairs.set(Math.min(a.id, b.id) + ',' + Math.max(a.id, b.id), { type, ...o }); return this; }
  shared(a, b) { for (const [p, q] of [[a, b], [b, a]]) { if (Math.abs(p.x1 - q.x0) < .03) { const lo = Math.max(p.z0, q.z0), hi = Math.min(p.z1, q.z1); if (hi - lo > .05) return { up: 1, c: p.x1, lo, hi }; } if (Math.abs(p.z1 - q.z0) < .03) { const lo = Math.max(p.x0, q.x0), hi = Math.min(p.x1, q.x1); if (hi - lo > .05) return { up: 0, c: p.z1, lo, hi }; } } return null; }
  done() {
    const B = this.box, R = this.rooms, W = this.outer.map(w => ({ ...w, out: true, open: w.open.map(o => ({ ...o })) }));
    for (const w of W) for (const o of w.open) o.id = this.n++;
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const s = this.shared(R[i], R[j]); if (!s) continue; const p = this.pairs.get(i + ',' + j), L = s.hi - s.lo; if (p && p.type === 'none') { /* no wall here: nothing can hang on it */ const A = R[i], C = R[j], first = s.up ? Math.abs(A.x1 - s.c) < .03 : Math.abs(A.z1 - s.c) < .03, [u, v] = first ? [A, C] : [C, A]; (u.bare ||= []).push({ side: s.up ? 'e' : 's', a: s.lo, b: s.hi }); (v.bare ||= []).push({ side: s.up ? 'w' : 'n', a: s.lo, b: s.hi }); continue; } const w = { x0: s.up ? s.c : s.lo, z0: s.up ? s.lo : s.c, x1: s.up ? s.c : s.hi, z1: s.up ? s.hi : s.c, t: THIN, out: false, open: [], a: i, b: j };
      if (p && L > .8) { let ww = p.type === 'arch' ? Math.min(p.w || 2.2, L - .5) : p.type === 'gap' ? Math.min(p.w || .95, L - .2) : Math.min(p.w || DOOR, L - .16); if (ww > .55) { const m = ww / 2 + (p.type === 'door' ? .16 : .12), at = typeof p.at === 'number' ? clamp(p.at * L, m, L - m) : p.at === 'lo' ? m : p.at === 'hi' ? L - m : p.x !== undefined ? clamp(p.x - s.lo, m, L - m) : L / 2; w.open.push({ id: this.n++, type: p.type === 'door' ? 'door' : 'gap', at: L < m * 2 ? L / 2 : at, w: ww, y0: 0, y1: p.type === 'arch' ? Math.min(2.3, this.h - .25) : DOORH, hinge: p.hinge, into: p.into }); } }
      W.push(w); }
    // the clear floor of every room: half a wall in from where it meets another
    for (const q of R) { q.cx0 = q.x0; q.cz0 = q.z0; q.cx1 = q.x1; q.cz1 = q.z1; q.X0 = q.x0; q.Z0 = q.z0; q.X1 = q.x1; q.Z1 = q.z1; }
    for (const w of W) if (!w.out) for (const k of [w.a, w.b]) { const q = R[k], up = Math.abs(w.x0 - w.x1) < .01, c = up ? w.x0 : w.z0; if (up) { if (Math.abs(c - q.X0) < .03) q.cx0 = q.X0 + THIN / 2; else if (Math.abs(c - q.X1) < .03) q.cx1 = q.X1 - THIN / 2; } else if (Math.abs(c - q.Z0) < .03) q.cz0 = q.Z0 + THIN / 2; else if (Math.abs(c - q.Z1) < .03) q.cz1 = q.Z1 - THIN / 2; }
    for (const q of R) { q.x0 = q.cx0; q.z0 = q.cz0; q.x1 = q.cx1; q.z1 = q.cz1; }
    openings(W, R); return { walls: W, rooms: R, links: this.links, holes: this.holes };
  }
}
// tells every room where its doors and windows are: { side, a, b, c, y0, y1, id, to }. a..b runs along the side (x for n and s, z for w and e)
export function openings(W, R) {
  for (const q of R) { q.doors = []; q.wins = []; }
  W.forEach((w, wi) => { for (const o of w.open) { const s = spotOf(w, o); const hit = []; for (const e of [1, -1]) { const dp = w.near ? w.near + .06 : w.t / 2 + .12, px = s.x + s.nx * e * dp, pz = s.z + s.nz * e * dp, q = R.find(r => px > r.x0 - .1 && px < r.x1 + .1 && pz > r.z0 - .1 && pz < r.z1 + .1); if (q && !hit.includes(q)) { hit.push(q); const along = Math.abs(s.dx) > .7, side = along ? (s.z < (q.z0 + q.z1) / 2 ? 'n' : 's') : s.x < (q.x0 + q.x1) / 2 ? 'w' : 'e', c = along ? s.x : s.z; (o.type === 'window' ? q.wins : q.doors).push({ side, a: c - o.w / 2, b: c + o.w / 2, c, y0: o.y0, y1: o.y1, id: o.id, wall: wi, out: w.out, type: o.type, o }); } } o.rooms = hit.map(q => q.id); if (o.type !== 'window') { if (hit.length === 2) { hit[0].doors[hit[0].doors.length - 1].to = hit[1].id; hit[1].doors[hit[1].doors.length - 1].to = hit[0].id; } } } });
}
// moves a line that will become a wall off the windows and doors it would run into. walls: the outside ones it ends on; up: it runs along z
export function dodge(walls, c, up, reach = 1, pad = .16) { const bad = []; for (const w of walls) { const along = Math.abs(w.x1 - w.x0) > Math.abs(w.z1 - w.z0); if (along !== up) continue; for (const o of w.open) { const s = spotOf(w, o), m = up ? s.x : s.z; bad.push([m - o.w / 2 - pad, m + o.w / 2 + pad]); } } const ok = v => bad.every(b => v <= b[0] || v >= b[1]); if (ok(c)) return c; let best = c, bd = reach; for (const b of bad) for (const v of b) if (ok(v) && Math.abs(v - c) < bd) { bd = Math.abs(v - c); best = v; } return best; }
export { SIDES };
