// The garage beside a two-story home, as a room: its three walls, the wide door that lifts, a window, and a door into the house where it leads somewhere sensible.
//   addGarage(P, W)   P: the ground floor just laid out, W: what winged() of ground.js said. Its room and walls carry annex: 'g'
import { mayHole, settle, HOLES } from './edit.js';
const { abs, min, max } = Math, T = .16, E = T / 2;
export const GDOOR = 491;       // the number of the lifting door among the openings of a floor
// how good it is to come in from the garage there
const INTO = { laundry: 6, pantry: 5, kitchen: 4.6, hall: 4.4, dining: 3, family: 2.8, living: 2.4, den: 2, playroom: 1.4, gameroom: 1.4, office: .8, library: .6 };
// where it stands, in the frame of the house: { side, x0, z0, x1, z1 (the middle of its walls), inner (where it leans on the house), outer, zf (its front) }
export function garageBox(W) { const G = W?.garage, m = W?.main; if (!G || !m) return null; const sg = G.x > m.x ? 1 : -1, inner = m.x + sg * m.w / 2, outer = G.x + sg * G.w / 2, a = inner + sg * .07, b = outer - sg * E; return { side: sg > 0 ? 'e' : 'w', sg, x0: min(a, b), x1: max(a, b), z0: G.z - G.d / 2 + E, z1: G.z + G.d / 2 - E, inner, outer, zb: G.z - G.d / 2, zf: G.z + G.d / 2, dx: G.door.x, dw: G.door.w, dh: G.door.h, h: G.h }; }
export function addGarage(P, W, r = () => .5) {
  const o = garageBox(W); if (!o || o.x1 - o.x0 < 2.6 || o.z1 - o.z0 < 3.6) return null; const { sg, x0, z0, x1, z1 } = o, up = 1;
  // the wall it leans on, and its windows there, which the outside doesn't have
  const w = P.walls.find(w => w.out && abs(w.x0 - w.x1) < .01 && abs(w.x0 - o.inner) < .25); if (w) { const L = abs(w.z1 - w.z0), dz = (w.z1 - w.z0) / L; w.open = w.open.filter(p => { const m = w.z0 + dz * p.at; return m < z0 - .3 || m > z1 + .3; }); }
  let best = null; if (w) for (const lo of [max(z0, z1 - 6.6), z0]) { if (best) break; for (let t = lo + .62; t <= z1 - .62; t += .2) { const m = mayHole(P, w.x0, t, 'door'); if (!m.ok || m.z < z0 + .5 || m.z > z1 - .5) continue; const q = m.A || m.B, s = (INTO[q?.kind] ?? -9) - abs(m.z - max((z0 + z1) / 2, z1 - 3.6)) * .16; if (q?.inner !== undefined || s < 0) continue; if (!best || s > best.s) best = { s, m }; } }
  const q = { id: P.rooms.length, kind: 'garage', X0: x0, Z0: z0, X1: x1, Z1: z1, x0: x0 + (sg > 0 ? 0 : E), x1: x1 - (sg > 0 ? E : 0), z0: z0 + E, z1: z1 - E, doors: [], wins: [], hh: 2.6, annex: 'g' }; P.rooms.push(q);
  // room for a car on the side away from the house: nothing is put there
  const cw = 2.5, mid = max(q.x0 + cw / 2 + .1, min(q.x1 - cw / 2 - .1, o.dx + (o.dw > 4 ? sg * 1.15 : 0))); q.lane = [{ x0: mid - cw / 2, x1: mid + cw / 2, z0: q.z0 + .75, z1: q.z1 }]; q.bay = mid;
  if (best) best.m.h.w.open.push({ id: 490, type: 'door', at: best.m.at, w: HOLES.door.w, y0: 0, y1: HOLES.door.y1, made: 'g', cut: 1 });
  for (const [k, a, b, c, d] of [['s', x0, z1, x1, z1], ['e', x1, z1, x1, z0], ['n', x1, z0, x0, z0], ['w', x0, z0, x0, z1]]) { if (k === (sg > 0 ? 'w' : 'e')) continue; const L = Math.hypot(c - a, d - b), open = []; if (k === 's') open.push({ id: GDOOR, type: 'gap', lift: 1, at: o.dx - x0, w: o.dw, y0: 0, y1: o.dh }); else if (k !== 'n' && o.zf - o.zb > 5) open.push({ id: 492, type: 'window', at: L / 2, w: .9, y0: 1.2, y1: 2.1 }); P.walls.push({ x0: a, z0: b, x1: c, z1: d, t: T, out: true, annex: 'g', h: 2.6, open }); }
  // a very deep one has another room behind the cars
  const D = z1 - z0; if (D > 10.4) { const c = max(z1 - 7.2, z0 + 3.2), n = { ...q, id: P.rooms.length, kind: D > 13 ? (r() < .5 ? 'gameroom' : 'gym') : r() < .5 ? 'gym' : 'office', Z1: c, z1: c - .06, doors: [], wins: [], lane: undefined, bay: undefined }; q.Z0 = c; q.z0 = c + .06; q.lane[0].z0 = q.z0 + .75; P.rooms.push(n); P.walls.push({ x0, z0: c, x1, z1: c, t: .12, out: false, h: 2.6, open: [{ id: 494, type: 'door', at: sg > 0 ? .75 : x1 - x0 - .75, w: HOLES.door.w, y0: 0, y1: HOLES.door.y1 }], a: q.id, b: n.id }); }
  settle(P); void up; return q; }
