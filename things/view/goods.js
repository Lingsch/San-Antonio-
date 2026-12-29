// What stands on the shelves of stores: thousands of single things. Close by every one is itself. A few steps away it is itself without the sides nobody sees, further on
// its picture from the front in five bands, and across the store a row of the same thing is one long box in its colors. Every shelf unit changes by itself, so a store of
// 40,000 things stays quick.
import * as THREE from '../three.js';
import { KIND } from '../kinds/index.js';
import { sells, seen } from '../plans/fill.js';
import { Pile, takeOut } from './pile.js';
import { roomMat, lightOf } from './mat.js';
import { G } from '../../engine/core.js';
// how far each level reaches (m), and how big the fields are that are drawn in one go
const FARS = [4.2, 8.5, 20, 48], PHONE = [2.8, 6, 14, 38]; export const GOODS = { get R() { return G.low ? PHONE : FARS; }, get far() { return this.R[3]; } }; const STAY = [.7, 1, 1.6, 4], FIELD = [0, 4.5, 9, 14], abs = Math.abs, min = Math.min, max = Math.max;
export const isStock = t => sells(t.k) && seen(t.k) && t.k !== 'clothing_rack';
const isBack = q => !!q && abs(q[1]) > .7 && abs(q[3]) < .2, qkey = q => q ? q.map(v => Math.round(v * 5)).join() : '';
// a point or direction as it is seen from the aisle in front of it
const eyeOf = (q, back) => { const [x, y, z, w] = q || [0, 0, 0, 1], s = back ? -1 : 1, m = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; return [s * m[0], s * m[1], s * m[2], m[3], m[4], m[5], s * m[6], s * m[7], s * m[8]]; };
const arr = (g, n) => { const a = g.attributes[n]; return a.data ? a.data.array : a.array; };
// a model without what faces the shelf or the board under it
const SLIM = new Map(); function slim(geo, key, q, back) { let r = SLIM.get(key); if (r !== undefined) return r; const N = arr(geo, 'normal'), I = geo.index.array, m = eyeOf(q, back), J = [], P = arr(geo, 'position'); for (let i = 0; i < I.length; i += 3) { let ny = 0, nz = 0; const [a, b, c] = [I[i], I[i + 1], I[i + 2]]; const u = [0, 1, 2].map(k => P[b * 3 + k] - P[a * 3 + k]), v = [0, 1, 2].map(k => P[c * 3 + k] - P[a * 3 + k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; ny = (n[0] * m[3] + n[1] * m[4] + n[2] * m[5]) / l; nz = (n[0] * m[6] + n[1] * m[7] + n[2] * m[8]) / l; if (nz < -.3 || ny < -.55) continue; J.push(a, b, c); } void N;
  if (!J.length) { SLIM.set(key, null); return null; } const map = new Map(), O = []; const ix = Uint16Array.from(J, v => { let k = map.get(v); if (k === undefined) { map.set(v, k = O.length); O.push(v); } return k; }), pick = (a, s) => { const o = new a.constructor(O.length * s); O.forEach((v, i) => { for (let k = 0; k < s; k++) o[i * s + k] = a[v * s + k]; }); return o; }; r = { attributes: { position: { array: pick(P, 3) }, normal: { data: { array: pick(arr(geo, 'normal'), 4) } }, color: { data: { array: pick(arr(geo, 'color'), 4) } }, uv: { data: { array: pick(arr(geo, 'uv'), 4) } } }, index: { array: ix } }; SLIM.set(key, r); return r; }
// the picture of a thing from the front: five bands, each with its left and right end and its color, and the color of the top
const GX = 16, GY = 15, BANDS = 5, FACE = new Map();
function faceOf(e, back, T) { const key = e.k + '|' + (e.t1 ?? '') + '|' + (e.t2 ?? '') + '|' + (back ? 'b' : '') + qkey(e.q); let f = FACE.get(key); if (f) return f; const S = T.shapeOf(e.k), [f1, f2] = T.tintOf(e), m = eyeOf(e.q, back), L = [S.geo, S.glass].filter(Boolean); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; const Q = L.map(g => { const P = arr(g, 'position'), o = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], a = x * m[0] + y * m[1] + z * m[2], b = x * m[3] + y * m[4] + z * m[5], c = x * m[6] + y * m[7] + z * m[8]; o[i] = a; o[i + 1] = b; o[i + 2] = c; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; if (c < z0) z0 = c; if (c > z1) z1 = c; } return o; });
  if (!L.length) { f = { x0: -.05, x1: .05, y0: 0, y1: .1, z0: -.05, z1: .05, b: [[0, .1, -.05, .05, 0x999999]], top: 0x888888 }; FACE.set(key, f); return f; } const W = max(1e-4, x1 - x0), H = max(1e-4, y1 - y0), depth = new Float32Array(GX * GY).fill(-1e9), col = new Float32Array(GX * GY * 3), top = [0, 0, 0, 0];
  L.forEach((g, n) => { const p = Q[n], I = g.index.array, C = arr(g, 'color'), U = arr(g, 'uv'); for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], ax = p[a * 3], ay = p[a * 3 + 1], bx = p[b * 3], by = p[b * 3 + 1], cx = p[c * 3], cy = p[c * 3 + 1], ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay), tn = U[a * 4 + 1], tf = tn === 1 ? f1 : tn === 2 ? f2 : null, rgb = k => C[a * 4 + k] * (tf ? tf[k] : 1); const az = p[a * 3 + 2], bz = p[b * 3 + 2], cz = p[c * 3 + 2], ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az); if (ny > 0) { for (let k = 0; k < 3; k++) top[k] += rgb(k) * ny; top[3] += ny; } if (ar <= 1e-10) continue; const i0 = max(0, Math.floor((min(ax, bx, cx) - x0) / W * GX - .5)), i1 = min(GX - 1, Math.ceil((max(ax, bx, cx) - x0) / W * GX - .5)), j0 = max(0, Math.floor((min(ay, by, cy) - y0) / H * GY - .5)), j1 = min(GY - 1, Math.ceil((max(ay, by, cy) - y0) / H * GY - .5)); for (let j = j0; j <= j1; j++) for (let q = i0; q <= i1; q++) { const X = x0 + (q + .5) / GX * W, Y = y0 + (j + .5) / GY * H, u = ((bx - X) * (cy - Y) - (cx - X) * (by - Y)) / ar, v = ((cx - X) * (ay - Y) - (ax - X) * (cy - Y)) / ar, w = 1 - u - v; if (u < -.001 || v < -.001 || w < -.001) continue; const d = u * az + v * bz + w * cz, o = j * GX + q; if (d <= depth[o]) continue; depth[o] = d; for (let k = 0; k < 3; k++) col[o * 3 + k] = (u * C[a * 4 + k] + v * C[b * 4 + k] + w * C[c * 4 + k]) * (tf ? tf[k] : 1); } } });
  const hex = (r, g, b) => (min(255, r) << 16) | (min(255, g) << 8) | min(255, b), out = []; for (let s = 0; s < BANDS; s++) { const a = Math.round(s * GY / BANDS), b = Math.round((s + 1) * GY / BANDS); let l = GX, r = -1, n = 0; const c = [0, 0, 0]; for (let j = a; j < b; j++) for (let q = 0; q < GX; q++) { const o = j * GX + q; if (depth[o] < -1e8) continue; n++; l = min(l, q); r = max(r, q); for (let k = 0; k < 3; k++) c[k] += col[o * 3 + k]; } if (n) out.push([y0 + a / GY * H, y0 + b / GY * H, x0 + l / GX * W, x0 + (r + 1) / GX * W, hex(c[0] / n, c[1] / n, c[2] / n)]); } f = { x0, x1, y0, y1, z0, z1, b: out.length ? out : [[y0, y1, x0, x1, 0x999999]], top: top[3] ? hex(top[0] / top[3], top[1] / top[3], top[2] / top[3]) : 0x888888 }; FACE.set(key, f); return f; }
export class Goods {
  constructor(h, f, P, room, tools) { this.h = h; this.f = f; this.P = P; this.room = room; this.tools = tools; this.units = P.things.filter(t => t.room === room.id && !t.gone && isStock(t)).map(t => ({ t, lvl: -1, key: [] })); this.T = FIELD.map(() => new Map()); for (const u of this.units) { u.r = max(KIND[u.t.k].size[0], KIND[u.t.k].size[2]) / 2; for (let l = 1; l < 4; l++) { const k = u.key[l] = Math.floor(u.t.x / FIELD[l]) * 4096 + Math.floor(u.t.z / FIELD[l]); let c = this.T[l].get(k); if (!c) this.T[l].set(k, c = { L: [], mesh: null, parts: new Map(), stale: 0, key: '' }); c.L.push(u); } } this.byId = new Map(this.units.map(u => [u.t.id, u])); }
  light() { return { tex: this.h.glow[this.f].tex, map: this.h.glow[this.f].map(this.room) }; }
  mesh(p, glass) { const geo = p.geometry(); if (!geo) return null; const m = new THREE.Mesh(geo, roomMat({ glass })); m.matrixAutoUpdate = false; if (glass) m.renderOrder = 4; m.userData.noShade = true; lightOf(m, this.light()); this.h.g.add(m); m.updateMatrixWorld(true); return m; }
  // what is on a unit, as seen from the aisle: which things stand in front, and how deep the row behind them is
  rows(u) { if (u.rows) return u.rows; const L = this.tools.list(u.t).map(e => { const back = isBack(e.q) && e.z < .02, f = faceOf(e, back, this.tools), s = back ? -1 : 1; return { e, f, back, s, x0: back ? e.x - f.x1 : e.x + f.x0, x1: back ? e.x - f.x0 : e.x + f.x1, y0: e.y + f.y0, y1: e.y + f.y1, z: e.z * s + f.z1, zb: e.z * s + f.z0, hid: 0 }; }); L.sort((a, b) => b.z - a.z); for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.hid) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.hid || b.back !== a.back || b.z > a.z - .02 || abs(b.y0 - a.y0) > .05 || b.y1 > a.y1 + .04) continue; if (b.x0 > a.x0 - .035 && b.x1 < a.x1 + .035) { b.hid = 1; a.zb = min(a.zb, b.zb); } } } return u.rows = L; }
  at(t) { const c = Math.cos(t.yaw || 0), n = Math.sin(t.yaw || 0), y0 = this.P.y + t.y; return { p: (x, y, z) => [t.x + x * c + z * n, y0 + y, t.z - x * n + z * c], n: s => [n * s, 0, c * s] }; }
  // the bands of one thing, or of a whole row of it from x0 to x1
  bands(a, W, r, x0, x1, k) { const { f, s, e } = r, [nx, ny, nz] = W.n(s), z = s * r.z, X = v => s > 0 ? v : -v, wide = x0 !== undefined; void ny; const cx = r.back ? -e.x : e.x, B = f.b; for (let i = 0; i < B.length; i++) { const [y0, y1, l, q, c] = B[i], u = B[i - 1], o = B[i + 1]; let a0 = u ? (u[2] + l) / 2 : l, b0 = u ? (u[3] + q) / 2 : q, a1 = o ? (o[2] + l) / 2 : l, b1 = o ? (o[3] + q) / 2 : q; if (wide) { a0 = a1 = (s > 0 ? x0 : -x1) - cx; b0 = b1 = (s > 0 ? x1 : -x0) - cx; } const Y0 = e.y + y0, Y1 = e.y + y1; a.quad(W.p(X(cx + a0), Y0, z), W.p(X(cx + b0), Y0, z), W.p(X(cx + b1), Y1, z), W.p(X(cx + a1), Y1, z), nx, 0, nz, c, 0, 0, [k, k, k, k]); } if (r.y1 < 1.5) { const T = B[B.length - 1], L = wide ? (s > 0 ? x0 : -x1) - cx : T[2], R = wide ? (s > 0 ? x1 : -x0) - cx : T[3], zb = s * r.zb; a.quad(W.p(X(cx + L), r.y1, z), W.p(X(cx + R), r.y1, z), W.p(X(cx + R), r.y1, zb), W.p(X(cx + L), r.y1, zb), 0, 1, 0, f.top, 0, 0, [k, k, k * .6, k * .6]); } }
  // one unit into a pile, by level
  draw(a, b, u, lvl) { const t = u.t, T = this.tools; if (!u.off) this.tools.add(a, b, { ...t, y: t.y + this.P.y }, lvl > 0, 0); if (lvl === 0) { for (const e of T.list(t)) T.put(a, b, t, e, this.P.y, 0); return; } const L = this.rows(u), W = this.at(t);
    if (lvl === 1) { const c = Math.cos(t.yaw || 0), s = Math.sin(t.yaw || 0); for (const r of L) { if (r.hid) { if (r.y1 < 1.35) { const { e, f } = r, z = r.s * r.z, zb = r.s * r.zb; a.quad(W.p(r.s > 0 ? r.x0 : r.x1, r.y1, z), W.p(r.s > 0 ? r.x1 : r.x0, r.y1, z), W.p(r.s > 0 ? r.x1 : r.x0, r.y1, zb), W.p(r.s > 0 ? r.x0 : r.x1, r.y1, zb), 0, 1, 0, f.top, 0, 0, [.8, .8, .6, .6]); void e; } continue; } const e = r.e, m = T.shapeOf(e.k), [f1, f2] = T.tintOf(e), K = e.k + '|' + (r.back ? 'b' : '') + qkey(e.q); for (const [g, q] of [[m.geo, 'g'], [m.glass, 's']]) { if (!g) continue; const G = slim(g, K + q, e.q, r.back); if (G) a.add(G, t.x + e.x * c + e.z * s, this.P.y + t.y + e.y, t.z - e.x * s + e.z * c, t.yaw || 0, { f1, f2, room: 0, q: e.q, dirt: e.st?.dirt || 0 }); } } return; }
    if (lvl === 2) { for (const r of L) if (!r.hid) this.bands(a, W, r, undefined, undefined, 1); return; }
    const run = new Map(); for (const r of L) { if (r.hid) continue; const key = r.e.k + '|' + r.back + '|' + Math.round(r.y0 * 25); (run.get(key) || run.set(key, []).get(key)).push(r); } for (const R of run.values()) { R.sort((p, q) => p.x0 - q.x0); let i = 0; while (i < R.length) { let j = i, x1 = R[i].x1; while (j + 1 < R.length && R[j + 1].x0 - x1 < .06 && abs(R[j + 1].z - R[i].z) < .05) { j++; x1 = max(x1, R[j].x1); } this.bands(a, W, R[i], R[i].x0, x1, i === j ? 1 : .93); i = j + 1; } } }
  full(u) { const a = new Pile(9000), b = new Pile(900); this.draw(a, b, u, 0); u.m = [this.mesh(a, 0), this.mesh(b, 1)]; }
  // On phones a dense section may take several frames. Build off scene and
  // keep its old mesh until every shelf in the new one is ready.
  tile(c, lvl, until) {
    const job = c.job ||= { a: new Pile([0, 16000, 9000, 6000][lvl]), parts: new Map(), i: 0 };
    const { a, parts } = job;
    while (job.i < c.L.length) {
      const u = c.L[job.i++], k = a.k;
      this.draw(a, a, u, lvl); parts.set(u, [k, a.k - k]);
      if (G.low && job.i < c.L.length && performance.now() >= until) return false;
    }
    const next = this.mesh(a, 0);
    this.free(c.mesh);
    c.mesh = next; c.empty = !next; c.parts = parts; c.stale = 0; c.key = ''; c.job = null;
    c.ix = next?.geometry.index.array.slice();
    return true;
  }
  // Submit only active shelf indices. Zero-area triangles still cost vertex
  // work, especially when just one unit in a large tile changes level.
  cut(c, lvl) {
    if (!c?.mesh) return;
    const key = c.L.map(u => u.lvl === lvl ? 1 : 0).join('');
    if (key === c.key) return;
    c.key = key;
    const { index } = c.mesh.geometry;
    let left = 0;
    for (const u of c.L) if (u.lvl === lvl) {
      const [k, n] = c.parts.get(u);
      if (n) { index.array.set(c.ix.subarray(k, k + n), left); left += n; }
    }
    c.mesh.visible = left > 0;
    c.mesh.geometry.setDrawRange(0, left);
    if (left) {
      index.clearUpdateRanges(); index.addUpdateRange(0, left); index.needsUpdate = true;
    }
  }
  free(m) { if (!m) return; m.removeFromParent(); m.geometry.dispose(); }
  // (u, v) where you are in the building. Does at most a little each picture and says whether there is more
  step(u, v, dy, until) {
    if (!this.h.glow[this.f]) return 0;
    // A stationary checkout view can revisit every rack hundreds of times.
    // Only a finished pass can be reused. Stock edits invalidate it below.
    if (G.lfPhone && this.settled && u === this.lastU && v === this.lastV &&
        dy === this.lastDy && this.lastR === GOODS.R) return 0;
    this.settled = false;
    let more = 0, changed = false, first = G.low;
    // A busy frame may have spent its budget in the room pass. Always allow
    // one shelf to progress, then observe the remaining frame allowance.
    const canStart = limit => {
      if (first) { first = false; return true; }
      return performance.now() < limit;
    };
    const R = GOODS.R, hot = [], dirty = new Map();
    const ready = (q, l) => {
      const c = this.T[l].get(q.key[l]);
      if ((c.mesh || c.empty) && !c.stale) return true;
      const limit = until + (!G.low && l === 3 ? 3 : 0);
      if (!canStart(limit) || !this.tile(c, l, limit)) { more = 1; return false; }
      return true;
    };
    for (const q of this.units) {
      q.d = Math.hypot(q.t.x - u, q.t.z - v) - q.r + dy;
      let w = 0;
      while (w < 4 && q.d > R[w] + (q.lvl === w ? STAY[w] : 0)) w++;
      q.want = w;
      if (w !== q.lvl) hot.push(q);
    }
    hot.sort((a, b) => a.d - b.d);
    for (const q of hot) {
      const was = q.lvl, w = q.want;
      if (w === 0 && !q.m) {
        if (!canStart(until)) { more = 1; continue; }
        this.full(q);
      }
      if (w > 0 && w < 4 && !ready(q, w)) continue;
      if ((was >= 0 && was < 4) !== (w < 4)) changed = true;
      q.lvl = w;
      if (was === 0 && q.m) { for (const m of q.m) this.free(m); q.m = null; }
      for (const l of [was, w]) if (l > 0 && l < 4) dirty.set(this.T[l].get(q.key[l]), l);
    }
    for (const [c, l] of dirty) this.cut(c, l);
    if (changed) this.tools.updateShelves(this.f);
    for (let l = 1; l < 4; l++) for (const c of this.T[l].values()) {
      if (c.job && c.L.every(q => q.lvl !== l && q.want !== l)) c.job = null;
      if (!c.mesh && !c.empty && !c.job) continue;
      // A late replacement must never evict the tile still being displayed.
      if (l < 3 && c.L.every(q => q.lvl !== l && q.d > R[l] + 9)) {
        this.free(c.mesh); c.mesh = c.ix = c.job = null; c.empty = false; c.key = '';
      } else if (c.stale && c.L.some(q => q.lvl === l)) {
        if (!canStart(until) || !this.tile(c, l, until)) more = 1;
        else this.cut(c, l);
      }
    }
    if (!more && G.lfPhone) {
      this.lastU = u; this.lastV = v; this.lastDy = dy; this.lastR = R;
      this.settled = true;
    }
    return more;
  }
  old(u) {
    this.settled = false;
    u.rows = null;
    for (let l = 1; l < 4; l++) {
      const c = this.T[l].get(u.key[l]); c.stale = 1; c.job = null;
    }
  }
  // the shelf unit itself is drawn elsewhere (its door is open, somebody moves it), or is back
  hide(t, on) { const u = this.byId.get(t.id); if (!u || !!u.off === !!on) return; u.off = on ? 1 : 0; this.old(u); if (u.lvl < 0 || u.lvl === 4) this.tools.updateShelves(this.f); if (on && u.m) { for (const m of u.m) if (m) takeOut(m.geometry, t.id); } else this.again(t); }
  // one thing is gone from a shelf, or there is a new one
  lose(t, id) { const u = this.byId.get(t.id); if (!u) return; if (u.m) for (const m of u.m) if (m) takeOut(m.geometry, id); this.old(u); }
  again(t) { const u = this.byId.get(t.id); if (!u) return; this.old(u); if (u.m) { for (const m of u.m) this.free(m); u.m = null; this.full(u); } }
  drop() { this.settled = false; for (const u of this.units) { if (u.m) for (const m of u.m) this.free(m); u.m = null; u.lvl = -1; u.rows = null; } for (const T of this.T) for (const c of T.values()) { this.free(c.mesh); c.mesh = c.ix = c.job = null; c.empty = false; c.key = ''; } this.tools.updateShelves(this.f); }
}
