// What is within reach of somebody, and which of it is pointed at. Everything is an upright or turned box of its kind's size; open and see-through containers show what is in them.
import { G, X, cellOf } from '../../engine/core.js';
import { City, Ents } from '../../engine/contracts.js';
import { Solid } from '../../engine/solid.js';
import { P as You } from '../../engine/walk.js';
import { KIND } from '../kinds/index.js';
import { seen } from '../plans/fill.js';
import { Houses } from '../view/rooms.js';
import { inside, loose, get } from './state.js';
import { LIVE } from './live.js';
export const REACH = 1.7; const LIFT = .045;
export const bodyOf = who => who === 'you' || who === undefined || who === You ? You : typeof who === 'object' ? who : Ents.get(who) || null;
// ---------- where a thing is in the world: its foot, its turn about the upright, and q, a turn before that ----------
export function whereIs(t) {
  if (t.car !== undefined && t.k === 'car_trunk') { const w = X.trunkAt?.(t); if (w) return w; }
  if (t.box) { const b = whereIs(t.box), c = Math.cos(b.yaw), s = Math.sin(b.yaw); let x = t.x, y = t.y, z = t.z; const L = t.part && LIVE.get(t.box.id); if (L) { const p = L.parts.find(p => p.name === t.part); if (p && p.spec.type === 'slide') { const o = (p.spec.open || 0) * L.k * p.share, a = p.spec.axis || 'z'; if (a === 'z') z += o; else if (a === 'x') x += o; else y += o; } } return { x: b.x + x * c + z * s, y: b.y + y, z: b.z - x * s + z * c, yaw: b.yaw, q: t.q || null, h: b.h, P: b.P, f: b.f }; }
  if (t.bld !== undefined && t.bld !== null) { const h = Houses.get(t.bld); if (h) { const P = h.floors[t.f || 0], [x, z] = h.from(t.x, t.z); return { x, y: h.y + (P?.y || 0) + t.y, z, yaw: h.a + (t.yaw || 0), q: t.q || null, h, P, f: t.f || 0 }; } const b = City.building(t.bld); if (b) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return { x: b.x + t.x * c + t.z * s, y: b.y + LIFT + (t.f ? 2.78 + (t.f - 1) * 2.63 : 0) + t.y, z: b.z - t.x * s + t.z * c, yaw: b.yaw + (t.yaw || 0), q: t.q || null }; } }
  return { x: t.x, y: t.y, z: t.z, yaw: t.yaw || 0, q: t.q || null };
}
// a direction or an offset into the frame of a thing (d = 1 for directions)
export function into(w, x, y, z) { const c = Math.cos(w.yaw), s = Math.sin(w.yaw); let u = x * c - z * s, v = x * s + z * c, p = [u, y, v]; if (w.q) p = spin([-w.q[0], -w.q[1], -w.q[2], w.q[3]], p); return p; }
export function outOf(w, u, y, v) { let p = [u, y, v]; if (w.q) p = spin(w.q, p); const c = Math.cos(w.yaw), s = Math.sin(w.yaw); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }
export function spin([x, y, z, w], [a, b, c]) { const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx]; }
export const quat = (ax, ay, az, a) => { const s = Math.sin(a / 2); return [ax * s, ay * s, az * s, Math.cos(a / 2)]; };
export const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
// ---------- everything near a point ----------
export function around(x, y, z, r, o = {}) { const L = []; for (const h of Houses.values()) { if (h.away(x, z) > r) continue; const [u, v] = h.to(x, z); h.floors.forEach((P, f) => { const y0 = h.y + P.y; if (y < y0 - 1.2 || y > y0 + P.h + .8) return; for (const t of P.things) { if (t.gone) continue; const m = KIND[t.k].size, e = Math.max(m[0], m[2]) / 2; if (Math.abs(t.x - u) > r + e || Math.abs(t.z - v) > r + e) continue; L.push(t); if ((t.st?.open || seen(t.k)) && o.deep !== 0) for (const c of inside(t)) L.push(c); } }); }
  if (X.openTrunks) for (const t of X.openTrunks(x, z, r)) { L.push(t); for (const c of inside(t)) L.push(c); }
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const s = loose(cellOf(x + i * r, z + j * r)); if (s) for (const id of s) { const t = get(id); if (t && !t.gone && !t.fly && !L.includes(t) && Math.abs(t.x - x) < r + 1 && Math.abs(t.z - z) < r + 1 && Math.abs(t.y - y) < 3) { L.push(t); if (t.st?.open || seen(t.k)) for (const c of inside(t)) L.push(c); } } }
  const p = X.poolBy?.(x, z, r); if (p?.poly && !p.t.gone && Math.abs(p.y - y) < 3 && !L.includes(p.t)) L.push(p.t); return L; }
// how far along a ray a thing is met, or -1
const LEGS = /table|desk|counter_stool|bench|cart|rack/; export function meets(t, w, ox, oy, oz, dx, dy, dz, pad = 0) { const s = t.size || KIND[t.k].size, p = into(w, ox - w.x, oy - w.y, oz - w.z), d = into(w, dx, dy, dz), hx = Math.max(s[0] / 2 + pad, .03), hz = Math.max(s[2] / 2 + pad, .03), h1 = Math.max(s[1] + pad, .04), h0 = -pad; let a = 0, b = 1e9; for (const [o, e, l, h] of [[p[0], d[0], -hx, hx], [p[1], d[1], h0, h1], [p[2], d[2], -hz, hz]]) { if (Math.abs(e) < 1e-7) { if (o < l || o > h) return -1; continue; } let q = (l - o) / e, r = (h - o) / e; if (q > r) [q, r] = [r, q]; if (q > a) a = q; if (r < b) b = r; if (a > b) return -1; } return a; }
const wallBetween = (ax, ay, az, bx, by, bz) => { const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); return L > .2 && !!Solid.ray(ax, ay, az, dx / L, dy / L, dz / L, L - .12, c => !c.thing && !c.stair && c.id !== 'you' && c.y1 - c.y0 > .5); };
export const boxDist = (t, w, x, y, z) => { if (t.poly) { const p = X.poolBy?.(x, z, 6); if (p?.t === t) return Math.hypot(Math.max(0, X.poolEdge(p, x, z)), Math.max(0, Math.abs(y - w.y) - .1)); } const s = KIND[t.k].size, p = into(w, x - w.x, y - w.y, z - w.z), q = [Math.max(Math.abs(p[0]) - s[0] / 2, 0), Math.max(-p[1], p[1] - s[1], 0), Math.max(Math.abs(p[2]) - s[2] / 2, 0)]; return Math.hypot(...q); };
/* what one reaches through */ const VEIL = /^shower_curtain/; export const DULL = /^(rug|area_rug|doormat|bath_mat|baseboard|ceiling_tile)/;
// what somebody points at. eye: { x, y, z, dx, dy, dz } the line of sight; free: also what is only close to it
export function pointed(b, eye, o = {}) {
  const ch = { x: b.x, y: b.y + (b.duck > .5 ? .8 : 1.2), z: b.z }, L = around(b.x, b.y + .2, b.z, REACH + .4), cos = Math.cos, t0 = Math.max(0, (ch.x - eye.x) * eye.dx + (ch.z - eye.z) * eye.dz - .25); let best = null, bt = 1e9, back = null, kt = 1e9;
  for (const t of L) { if (o.not && (t === o.not || t.box === o.not) || o.ok && !o.ok(t)) continue; const w = whereIs(t), d = meets(t, w, eye.x + eye.dx * t0, eye.y + eye.dy * t0, eye.z + eye.dz * t0, eye.dx, eye.dy, eye.dz, .012); if (d < 0) continue; const hx = eye.x + eye.dx * (t0 + d), hy = eye.y + eye.dy * (t0 + d), hz = eye.z + eye.dz * (t0 + d); if (Math.hypot(hx - ch.x, hz - ch.z) > REACH || hy > b.y + 2.45) continue; const holds = KIND[t.k].in && (t.st?.open || seen(t.k)), hollow = holds || LEGS.test(t.k) && KIND[t.k].size[1] > .4 && hy < w.y + KIND[t.k].size[1] - .1; const e = { t, w, d: t0 + d, x: hx, y: hy, z: hz }; if (hollow || DULL.test(t.k) || VEIL.test(t.k)) { if (d < kt) { kt = d; back = e; } } else if (d < bt) { bt = d; best = e; } }
  // behind the front of an open cupboard: what is in it, and only then the cupboard itself
  if (back && best && bt > kt + 1.2) best = back; if (!best) best = back; if (best && !wallBetween(ch.x, ch.y + .3, ch.z, best.x, best.y, best.z)) { best.sure = 1; return best; } if (!o.free) return null;
  let bs = 1e9; best = null; const yaw = o.yaw ?? b.yaw; for (const t of L) { if (t.box || o.not && t === o.not || o.ok && !o.ok(t) || DULL.test(t.k)) continue; const w = whereIs(t), r = boxDist(t, w, ch.x, Math.min(ch.y, Math.max(w.y, b.y + .3)), ch.z); if (r > 1.15) continue; const s = KIND[t.k].size, mid = t.poly ? X.poolNear(t, b.x, b.z) : outOf(w, 0, s[1] / 2, 0), cx = w.x + mid[0], cz = w.z + mid[2]; let a = Math.atan2(cx - b.x, cz - b.z) - yaw; a = Math.abs(a - Math.round(a / 6.2832) * 6.2832); if (r < .1) a *= .5; if (a > .95) continue; const cy = w.y + mid[1], v = Math.abs(cy - (b.y + .95)) * .22, k = r * .8 + a * .8 + v + (o.worth ? o.worth(t) : 0); if (k < bs) { bs = k; best = { t, w, d: r, x: cx, y: cy, z: cz }; } }
  return best && !wallBetween(ch.x, ch.y + .3, ch.z, best.x, best.y, best.z) ? best : null; }
void G;
