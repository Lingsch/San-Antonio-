// Houses: rooms that a family can live in, fitted to the outside walls they are given. The same house always gets the same rooms.
//   houseFloors({ walls: [outside walls of each floor], hs: [height of each floor], r, beds }) -> [{ walls, rooms, links, holes }, ...]
// Four ways to build, by how wide the house is: a shotgun house with one room behind the other, a bungalow in two columns, a ranch with a hall,
// and two or three floors round a staircase. u runs from the side where the front door is to the quiet side, v from the back to the front.
import { Lay, inside, dodge, spotOf } from './lay.js';
import { clamp, lerp } from './rand.js';
const HALL = 1.06, STAIR = 1, RUN = 3.4;
export function sidesOf(walls) { const b = inside(walls), S = { f: [], b: [], l: [], r: [] }; for (const w of walls) { const along = Math.abs(w.x1 - w.x0) > Math.abs(w.z1 - w.z0); if (along) (w.z0 > (b.z0 + b.z1) / 2 ? S.f : S.b).push(w); else (w.x0 > (b.x0 + b.x1) / 2 ? S.r : S.l).push(w); } return S; }
const doorsOn = ws => ws.flatMap(w => w.open.filter(o => o.type === 'door' && o.kind !== 'garage').map(o => ({ ...spotOf(w, o), w: o.w })));
class Draw {
  constructor(walls, h, m) { this.L = new Lay(walls, h); const b = this.b = this.L.box; this.m = m; this.W = b.x1 - b.x0; this.D = b.z1 - b.z0; this.S = sidesOf(walls); this.bad = 0; }
  X(u) { return this.m ? this.b.x1 - u : this.b.x0 + u; } U(x) { return this.m ? this.b.x1 - x : x - this.b.x0; } Z(v) { return this.b.z0 + v; }
  // lines that will be walls, moved off windows. fb: 'f' it reaches the front wall, 'b' the back wall, 'fb' both
  u(u, fb = 'fb', reach = .8) { const ws = [...(fb.includes('f') ? this.S.f : []), ...(fb.includes('b') ? this.S.b : [])]; return this.U(dodge(ws, this.X(u), true, reach)); }
  v(v, lr = 'lr', reach = .7) { const L = this.m ? this.S.r : this.S.l, R = this.m ? this.S.l : this.S.r, ws = [...(lr.includes('l') ? L : []), ...(lr.includes('r') ? R : [])]; return dodge(ws, this.Z(v), false, reach) - this.b.z0; }
  rm(k, u0, v0, u1, v1, o) { return this.L.room(k, this.X(u0), this.Z(v0), this.X(u1), this.Z(v1), o); }
  join(a, b, t, o = {}) { if (this.m && o.at === 'lo' || this.m && o.at === 'hi') { const s = a && b && this.L.shared(a, b); if (s && !s.up) o = { ...o, at: o.at === 'lo' ? 'hi' : 'lo' }; } this.L.join(a, b, t, o); return this; }
  // how well it fits: the front door has to open into a living room or hall, the back door not into a bath or bedroom
  score() { const R = this.L.rooms, at = d => R.find(q => d.x + d.nx * .3 > q.x0 && d.x + d.nx * .3 < q.x1 && d.z + d.nz * .3 > q.z0 && d.z + d.nz * .3 < q.z1); let s = -this.bad; for (const d of doorsOn(this.S.f)) { const q = at(d); s += !q ? -6 : /living|hall|den|foyer/.test(q.kind) ? 6 : /dining|kitchen/.test(q.kind) ? 1 : /bed/.test(q.kind) ? -5 : -12; } for (const d of [...doorsOn(this.S.b), ...doorsOn(this.S.l), ...doorsOn(this.S.r)]) { const q = at(d); s += !q ? -3 : /kitchen|dining|laundry/.test(q.kind) ? 3 : /hall|living|den/.test(q.kind) ? 2 : /bed/.test(q.kind) ? -2 : -9; }
    for (const q of R) { const w = q.x1 - q.x0, d = q.z1 - q.z0, a = Math.min(w, d); if (/bed|living|kitchen/.test(q.kind)) s -= Math.max(0, 2.5 - a) * 6; if (/bath/.test(q.kind)) s -= Math.max(0, 1.5 - a) * 9 + (a > 2.9 ? 2 : 0); } return s; }
}
// one room behind the other
function shotgun(D, r, o) {
  const { W } = D, L = D.D, side = W >= 4.7, dk = clamp(L * .24, 2.6, 4), dl = clamp(L * .3, 3.1, 5); let M = L - dk - dl;
  if (M < 2.9) { const db = clamp(L * .44, 2.6, 3.6), vb = D.v(db), ub = D.u(Math.min(1.75, W * .42), 'b'); const day = D.rm('living', 0, vb, W, L, { open: 1, cook: 1 }), bath = D.rm('bath', 0, 0, ub, vb), bed = D.rm('bedroom', ub, 0, W, vb, { who: 0 }); D.join(day, bath, 'door', { at: 'hi' }).join(day, bed, 'door', { at: 'lo' }); return; }
  const v1 = D.v(dk), v2 = D.v(L - dl), kit = D.rm('kitchen', 0, 0, W, v1), liv = D.rm('living', 0, v2, W, L); M = v2 - v1;
  const rows = M >= 8.2 ? [(M - 1.8) / 2, 1.8, (M - 1.8) / 2] : M >= 4.6 ? [M - 1.75, 1.75] : [M];
  if (side) { const hall = D.rm('hall', 0, v1, .98, v2); D.join(hall, kit, 'gap').join(hall, liv, 'gap'); let v = v2; rows.forEach((d, i) => { const q = D.rm(i === 1 ? 'bath' : 'bedroom', .98, v - d, W, v, { who: i ? 1 : 0 }); D.join(hall, q, 'door', { at: 'mid' }); v -= d; }); if (rows.length === 1) { D.bad += 1; const q = D.L.rooms.find(q => q.kind === 'kitchen'); const ub = W - 1.7; cut(D, q, ub, 0, W, Math.min(v1, 1.9), 'bath'); } }
  else { let v = v2, was = liv; rows.forEach((d, i) => { if (i === 1) { const pass = D.rm('hall', 0, v - d, .95, v), bath = D.rm('bath', .95, v - d, W, v); D.join(was, pass, 'gap').join(pass, bath, 'door'); was = pass; } else { const q = D.rm('bedroom', 0, v - d, W, v, { who: i ? 1 : 0 }); D.join(was, q, 'door', { at: 'lo' }); was = q; } v -= d; }); D.join(was, kit, was.kind === 'hall' ? 'gap' : 'door', { at: 'lo' }); if (rows.length === 1) cut(D, kit, W - 1.65, 0, W, Math.min(v1, 1.9), 'bath'); }
}
// takes a corner out of a room: what is left of it stays one room, with the corner standing in it
function cut(D, q, u0, v0, u1, v1, kind, o = {}) { const n = D.rm(kind, u0, v0, u1, v1, { inner: q.id, ...o }); (q.bites ||= []).push(n.id); D.L.bite = 1; return n; }
// two columns: by day on one side, by night on the other
function bungalow(D, r, o) {
  const { W } = D, L = D.D; const fu = Math.max(...doorsOn(D.S.f).map(d => D.U(d.x)), 0); const wl = D.u(clamp(Math.max(W * .55, fu + .75), 3.3, W - 2.75)), wq = W - wl; const three = L > 11.2, dk = D.v(clamp(L * (three ? .27 : .38), 2.6, 4), 'l');
  const kit = D.rm('kitchen', 0, 0, wl, dk); let liv; if (three) { const vd = D.v(dk + clamp(L * .24, 2.6, 3.6), 'l'); const din = D.rm('dining', 0, dk, wl, vd); liv = D.rm('living', 0, vd, wl, L); D.join(kit, din, 'arch', { w: 1.7 }).join(din, liv, 'arch', { w: 2.3 }); } else { liv = D.rm('living', 0, dk, wl, L); D.join(kit, liv, r() < .4 ? 'none' : 'arch', { w: 2, at: .4 }); }
  if (L < 8.1) { const db = 1.85, vb = D.v(db, 'r', .3); const bath = D.rm('bath', wl, 0, W, vb), bed = D.rm('bedroom', wl, vb, W, L, { who: 0 }); const wet = D.L.shared(bath, kit); D.join(kit, bath, 'door', { at: 'mid' }).join(liv, bed, 'door', { at: 'lo' }); if (!wet) D.bad += 9; return; }
  const n = L > 14.2 ? 3 : 2, bd = 1.82, each = (L - bd) / n, v1 = D.v(L - each, 'r'), v0 = v1 - bd; const b1 = D.rm('bedroom', wl, v1, W, L, { who: 1 }), nook = D.rm('hall', wl, v0, wl + 1.02, v1), bath = D.rm('bath', wl + 1.02, v0, W, v1); const vm = n === 3 ? D.v(v0 / 2, 'r') : 0, b0 = D.rm('bedroom', wl, vm, W, v0, { who: 0 });
  const next = D.L.rooms.filter(q => q.x0 !== undefined && [kit, liv, ...D.L.rooms.filter(z => z.kind === 'dining')].includes(q)).map(q => [q, D.L.shared(q, nook)]).filter(q => q[1]).sort((a, b) => (b[1].hi - b[1].lo) - (a[1].hi - a[1].lo))[0]; if (next) D.join(next[0], nook, 'gap', { w: 1.0 }); else D.bad += 9; D.join(nook, b1, 'door').join(nook, b0, 'door').join(nook, bath, 'door');
  if (n === 3) { const b3 = D.rm('bedroom', wl, 0, W, vm, { who: 2 }); D.join(kit, b3, 'door', { at: 'mid' }); }
}
// a day block and a night block with a hall down the middle. Very wide ones have the parents on the other side
function ranch(D, r, o) {
  const { W } = D, L = D.D, fu = Math.max(...doorsOn(D.S.f).map(d => D.U(d.x)), 0); const wide = W >= 17.6 && fu > 5.4, wa = wide ? D.u(clamp(fu - 2.4, 3.6, 4.8)) : 0; const wp = D.u(clamp(Math.max(W * (wide ? .72 : .5), fu + .9), wa + 4.8, W - 4.1)) - wa, U = wa + wp, wq = W - U;
  const single = L < 6.9, db = single ? 0 : D.v(clamp((L - HALL) * .47, 2.75, 5), 'r'), h0 = single ? 0 : db, h1 = h0 + HALL; const lau = wp >= 7.6 && L > 8;
  const vk = single ? D.v(L * .45, wide ? '' : 'l') : h0, liv = D.rm('living', wa, vk, U, L); let kit, u0 = wa;
  if (lau) { const ul = D.u(wa + 1.85, 'b'); const w = D.rm('laundry', wa, 0, ul, vk); u0 = ul; kit = 0; D.lau = w; }
  if (U - u0 >= 5.4) { const us = D.u(u0 + (U - u0) * .52, 'b'); kit = D.rm('kitchen', u0, 0, us, vk); const din = D.rm('dining', us, 0, U, vk); D.join(kit, din, 'none').join(din, liv, 'arch', { w: 2.4 }).join(kit, liv, 'gap', { at: 'lo', w: 1.1 }); } else { kit = D.rm('kitchen', u0, 0, U, vk); D.join(kit, liv, r() < .35 ? 'none' : 'arch', { w: 2.2, at: .4 }); }
  if (D.lau) D.join(D.lau, kit, 'door', { at: 'mid' });
  // the night side
  const hall = D.rm('hall', U, h0, W, h1); { const by = D.L.rooms.filter(q => q !== hall).map(q => [q, D.L.shared(q, hall)]).filter(q => q[1] && q[1].up && q[1].hi - q[1].lo > .9).sort((a, b) => (b[0].kind === 'living') - (a[0].kind === 'living'))[0]; if (by) D.join(by[0], hall, 'gap', { w: .98 }); else D.bad += 20; } const two = wq >= 6.1; let end = W;
  if (two) { const um = D.u(U + wq * .5, 'f'); const a = D.rm('bedroom', U, h1, um, L, { who: 1 }), b = D.rm('bedroom', um, h1, W, L, { who: 2 }); D.join(hall, a, 'door', { at: 'hi' }).join(hall, b, 'door', { at: 'lo' }); } else { const a = D.rm('bedroom', U, h1, W, L, { who: 1 }); D.join(hall, a, 'door', { at: 'hi' }); }
  if (single) { D.bad += 2; const ub = W - 1.9, q = D.L.rooms[D.L.rooms.length - 1]; cut(D, q, ub, L - 2.1, W, L, 'bath'); } else {
    const ub = D.u(U + clamp(wq * .3, 1.75, 2.5), 'b'), bath = D.rm('bath', U, 0, ub, h0); D.join(hall, bath, 'door'); const own = !wide && W - ub > 5.4 && L > 8; const ue = own ? D.u(W - 1.95, 'b') : W; const mas = D.rm('bedroom', ub, 0, ue, h0, { who: wide ? 3 : 0 }); D.join(hall, mas, 'door', { at: 'lo' }); if (own) { const mb = D.rm('bath', ue, 0, W, h0, { own: mas.id }); D.join(mas, mb, 'door', { at: 'mid' }); } }
  if (wide) { const vb = D.v(clamp(L * .3, 2, 2.9), 'l'), mas = D.rm('bedroom', 0, vb, wa, L, { who: 0 }), mb = D.rm('bath', 0, 0, wa, vb, { own: mas.id }); D.join(liv, mas, 'door', { at: 'lo' }).join(mas, mb, 'door', { at: 'hi' }); }
}
// ground floor of a house with a staircase
function below(D, r, o, K) {
  const { W } = D, L = D.D, { vc } = K; const fu = Math.max(...doorsOn(D.S.f).map(d => D.U(d.x)), 0); const wl = W < 8 ? W : D.u(clamp(Math.max(W * .58, fu + .9), 5.5, W - 2.6)); const liv = D.rm('living', 0, vc, wl, L, { stair: 1 }); let kit;
  if (wl >= 7.2) { const us = D.u(wl * .5, 'b'); kit = D.rm('kitchen', 0, 0, us, vc); const din = D.rm('dining', us, 0, wl, vc); D.join(kit, din, 'none').join(din, liv, 'arch', { w: 1.9, at: 'hi' }); if (wl === W) cut(D, kit, 0, 0, 1.45, Math.min(1.75, vc - 1), 'halfbath'); } else { kit = D.rm('kitchen', 0, 0, wl, vc); D.join(kit, liv, 'gap', { at: 'hi', w: 1.1 }); if (W < 8) cut(D, kit, 0, 0, 1.45, Math.min(1.75, vc - 1), 'halfbath'); }
  if (wl < W) { const vb = D.v(Math.min(1.9, vc * .5), 'r'), den = D.rm(L * (W - wl) > 34 || r() < .4 ? 'bedroom' : 'office', wl, vc, W, L, { who: 3 }), lau = D.rm('laundry', wl, vb, W, vc), hb = D.rm('halfbath', wl, 0, W, vb); D.join(liv, den, 'door', { at: 'mid' }); const n = D.L.rooms.find(q => q.kind === 'dining') || kit; D.join(n, lau, 'door', { at: 'hi' }).join(lau, hb, 'door', { at: 'mid' }); }
}
// the floors above: a hall past the staircase, bedrooms to the front and the back
function above(D, r, o, K, last) {
  const { W } = D, L = D.D, { vc, us, ue } = K, vh = vc - HALL, land = ue + 1.0; const hall = D.rm('hall', 0, vh, W, vc, { rail: 1 }); const front = W >= land + 2.6; const well = D.rm('stairwell', 0, vc, front ? land : W, vc + STAIR); D.join(hall, well, 'none');
  const uf = front ? D.u(land, 'f', .5) : W; const A = D.rm('bedroom', 0, vc + STAIR, uf, L, { who: front ? 2 : 0 }); if (front) well.x0 = Math.min(D.X(0), D.X(uf)), well.x1 = Math.max(D.X(0), D.X(uf)); D.join(well, A, 'door', { x: D.X(land - .52) }); if (front) { const B = D.rm('bedroom', uf, vc, W, L, { who: 1 }); D.join(hall, B, 'door', { at: 'mid' }); }
  const n = W >= 11 ? 4 : W >= 7.4 ? 3 : 2; const ub = D.u(clamp(W * .24, 1.8, 2.4), 'b'); const bath = D.rm('bath', 0, 0, ub, vh); D.join(hall, bath, 'door'); if (n === 2) { const b = D.rm('bedroom', ub, 0, W, vh, { who: 3 }); D.join(hall, b, 'door'); return; }
  const wm = W - ub, own = wm > 5; const ux = own ? D.u(W - 1.95, 'b') : W; if (n === 4 && ux - ub > 6.2) { const m = D.u((ub + ux) / 2, 'b'), c = D.rm('bedroom', ub, 0, m, vh, { who: 3 }), a = D.rm('bedroom', m, 0, ux, vh, { who: 0 }); D.join(hall, c, 'door').join(hall, a, 'door', { at: 'lo' }); if (own) { const q = D.rm('bath', ux, 0, W, vh, { own: a.id }); D.join(a, q, 'door'); } } else { const a = D.rm('bedroom', ub, 0, ux, vh, { who: 0 }); D.join(hall, a, 'door', { at: 'lo' }); if (own) { const q = D.rm('bath', ux, 0, W, vh, { own: a.id }); D.join(a, q, 'door'); } }
}
// rooms with a corner taken out: the doors of the corner room open into the room round it, and the furniture keeps clear of it
function bites(P) { for (const q of P.rooms) if (q.inner !== undefined) { const big = P.rooms[q.inner]; (big.keep ||= []).push({ x0: q.x0 - .07, z0: q.z0 - .07, x1: q.x1 + .07, z1: q.z1 + .07 }); } }
function corner(D) { // walls round a bitten corner, with a door on its long free side
  const L = D.L, R = L.rooms; return P => { for (const q of R) if (q.inner !== undefined) { const big = R[q.inner], T = .12, e = .03, S = []; if (q.X0 - big.X0 > e) S.push([q.X0, q.Z0, q.X0, q.Z1]); if (big.X1 - q.X1 > e) S.push([q.X1, q.Z0, q.X1, q.Z1]); if (q.Z0 - big.Z0 > e) S.push([q.X0, q.Z0, q.X1, q.Z0]); if (big.Z1 - q.Z1 > e) S.push([q.X0, q.Z1, q.X1, q.Z1]); S.sort((a, b) => Math.hypot(b[2] - b[0], b[3] - b[1]) - Math.hypot(a[2] - a[0], a[3] - a[1])); S.forEach((s, i) => { const len = Math.hypot(s[2] - s[0], s[3] - s[1]); P.walls.push({ x0: s[0], z0: s[1], x1: s[2], z1: s[3], t: T, out: false, a: q.id, b: big.id, open: i ? [] : [{ id: L.n++, type: 'door', at: len / 2, w: Math.min(.76, len - .3), y0: 0, y1: 2.05 }] }); if (Math.abs(s[0] - s[2]) < e) { if (Math.abs(s[0] - q.X0) < e) q.x0 = q.X0 + T / 2; else q.x1 = q.X1 - T / 2; } else if (Math.abs(s[1] - q.Z0) < e) q.z0 = q.Z0 + T / 2; else q.z1 = q.Z1 - T / 2; }); } }; }
export function houseFloors(o) {
  const { walls, hs, r } = o, nf = walls.length, B = inside(walls[0]), W = B.x1 - B.x0, L = B.z1 - B.z0; const fd = doorsOn(sidesOf(walls[0]).f)[0], mid = (B.x0 + B.x1) / 2, side = fd ? fd.x > mid + .4 : r() < .5;
  const tall = nf > 1 && L >= 7.2 && W >= 5.7, out = []; const mirror = fd && Math.abs(fd.x - mid) < 1.6 ? [side, !side] : [side];
  const ways = tall ? [below] : W < 6.2 ? [shotgun] : W < 10.4 ? [bungalow] : W < 12 ? [ranch, bungalow] : [ranch]; let best = null;
  for (const way of ways) for (const m of mirror) { const D = new Draw(walls[0], hs[0], m); const vc = tall ? D.v(clamp(L * .46, HALL + 2.7, L - STAIR - 2.7), 'l') : 0, K = { vc, us: .95, ue: .95 + RUN }; way(D, r, o, K); const s = D.score() + (way === ways[0] ? 1 : 0) + (m === side ? .5 : 0); if (!best || s > best.s) best = { s, D, K, m }; }
  const finish = (D, f) => { const fix = corner(D), P = D.L.done(); fix(P); openingsAgain(P); bites(P); P.h = hs[f]; P.floor = f; return P; };
  const { D, K, m } = best; const g = finish(D, 0); out.push(g);
  if (tall) { const X = u => D.X(u), Z = v => D.Z(v), dir = m ? -Math.PI / 2 : Math.PI / 2; for (let f = 0; f < nf - 1; f++) { const st = { type: 'stairs', x: X((K.us + K.ue) / 2), z: Z(K.vc + STAIR / 2 + .03), yaw: dir, w: STAIR - .06, d: K.ue - K.us, up: f + 1, down: f }; if (f === 0) out[0].links.push(st); else out[f].links.push(st);
      const E = new Draw(walls[f + 1], hs[f + 1], m); above(E, r, o, K, f + 1 === nf - 1); const P = finish(E, f + 1); P.holes.push({ x0: Math.min(X(K.us), X(K.ue)), x1: Math.max(X(K.us), X(K.ue)), z0: Z(K.vc) + .02, z1: Z(K.vc + STAIR) - .02, open: m ? 'w' : 'e' }); P.links.push({ ...st, from: 1 }); out.push(P); } }
  return out;
}
import { openings } from './lay.js';
function openingsAgain(P) { openings(P.walls, P.rooms.filter(q => q.inner === undefined).concat([])); const inn = P.rooms.filter(q => q.inner !== undefined); if (!inn.length) return; const ord = [...inn, ...P.rooms.filter(q => q.inner === undefined)]; openings(P.walls, ord); }
