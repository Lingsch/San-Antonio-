// Who works where, for the whole city at once, without a list of a million people. Every home has a number of workers and every business a number of
// places, both known from the building alone. Each square of town first matches some of its workers with some of its places, then what is left over is
// matched across a quarter of the city, and the rest across all of it. The order within a match is a shuffle that can be run backward, so
// "where does she work" and "who works here" are both answered at once, and always agree. Places nobody got are the openings you can apply for.
import { mix2 } from './rng.js';
import { NC, CELL, HALF } from './city.js';
import { firmsOf, rollOf } from './trades.js';
const TW = 52, TN = NC / TW, GN = 6, GT = TN / GN;            // a tile is 52 squares (2.5 km), a group is 4 x 4 tiles (10 km)
const SHARE1 = .34, SHARE2 = .5, SHARE3 = .965;
// ---------- a shuffle of 0..n-1 that can be undone ----------
const F = (v, key) => { let h = Math.imul(v ^ key, 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca77); return (h ^ h >>> 13) >>> 0; };
function perm(i, n, key, back) { if (n < 2) return i; let b = 32 - Math.clz32(n - 1); if (b < 2) b = 2; const a = b >> 1, c = b - a, ma = (1 << a) - 1, mc = (1 << c) - 1; do { let L = i >>> a, R = i & ma; if (!back) for (let q = 0; q < 6; q++) { if (q & 1) R ^= F(L, key + q * 7919) & ma; else L ^= F(R, key + q * 7919) & mc; } else for (let q = 5; q >= 0; q--) { if (q & 1) R ^= F(L, key + q * 7919) & ma; else L ^= F(R, key + q * 7919) & mc; } i = L * (ma + 1) + R; } while (i >= n); return i; }
// H: { homes: { isHome(type), count(k, out) } } — out gets the number of workers of each tier
export function makeMatch(C, seed, homes) {
  const n = C.n, W = [0, 1, 2].map(() => new Uint16Array(n)), tileOfCell = c => Math.floor(Math.floor(c / NC) / TW) * TN + Math.floor(c % NC / TW), cellAt = (x, z) => Math.floor((z + HALF) / CELL) * NC + Math.floor((x + HALF) / CELL);
  const extra = Array.from({ length: TN * TN }, () => []); for (let i = C.n0; i < n; i++) extra[tileOfCell(cellAt(C.x(i), C.z(i)))].push(i);
  // rows[s][t]: for each row of squares and each tile column, how many come before it in that tile. s: 0 workers, 1 places
  const rows = [0, 1].map(() => [0, 1, 2].map(() => new Uint32Array(NC * TN))), N1 = [0, 1].map(() => [0, 1, 2].map(() => new Uint32Array(TN * TN)));
  const isHome = new Uint8Array(256); for (let t = 0; t < 256; t++) isHome[t] = homes.isHome(t) ? 1 : 0;
  const out = [0, 0, 0], tally = k => { const t = C.type(k); if (isHome[t]) { homes.count(k, out); W[0][k] = out[0]; W[1][k] = out[1]; W[2][k] = out[2]; } else if (t >= 9) { let a = 0, b = 0, c = 0; for (const f of firmsOf(C, k)) { const r = rollOf(f.trade, f.n, f.army).n; a += r[0]; b += r[1]; c += r[2]; } W[0][k] = a; W[1][k] = b; W[2][k] = c; } };
  let at = 0; const M = { ready: false };
  // counted a part at a time, so a game can keep drawing while it happens. step(ms) returns how far it is, 0 to 1
  M.step = (ms = 12) => { if (M.ready) return 1; const t0 = performance.now(); while (at < n) { const to = Math.min(n, at + 4000); for (; at < to; at++) tally(at); if (performance.now() - t0 > ms) return at / n * .98; } finish(); return 1; };
  let S1, S2, S3;
  function finish() {
    for (let j = 0; j < NC; j++) for (let ti = 0; ti < TN; ti++) { const T = Math.floor(j / TW) * TN + ti, q = j * TN + ti; for (let s = 0; s < 2; s++) for (let t = 0; t < 3; t++) rows[s][t][q] = N1[s][t][T]; const c0 = j * NC + ti * TW; for (let k = C.bo[c0]; k < C.bo[c0 + TW]; k++) { const s = isHome[C.bt[k]] ? 0 : 1; N1[s][0][T] += W[0][k]; N1[s][1][T] += W[1][k]; N1[s][2][T] += W[2][k]; } }
    M.rowN = [0, 1].map(s => [0, 1, 2].map(t => N1[s][t].slice())); extra.forEach((l, T) => { for (const k of l) { const s = isHome[C.type(k)] ? 0 : 1; for (let t = 0; t < 3; t++) N1[s][t][T] += W[t][k]; } });
    const T2 = TN * TN, G = GN * GN, grp = T => Math.floor(Math.floor(T / TN) / GT) * GN + Math.floor(T % TN / GT); S1 = [0, 1, 2].map(t => Uint32Array.from({ length: T2 }, (_, T) => Math.floor(Math.min(N1[0][t][T], N1[1][t][T]) * SHARE1)));
    const order = Array.from({ length: T2 }, (_, T) => T).sort((a, b) => grp(a) - grp(b) || a - b), off2 = [0, 1].map(() => [0, 1, 2].map(() => new Uint32Array(T2))), N2 = [0, 1].map(() => [0, 1, 2].map(() => new Uint32Array(G)));
    for (const s of [0, 1]) for (let t = 0; t < 3; t++) for (const T of order) { const g = grp(T); off2[s][t][T] = N2[s][t][g]; N2[s][t][g] += N1[s][t][T] - S1[t][T]; }
    S2 = [0, 1, 2].map(t => Uint32Array.from({ length: G }, (_, g) => Math.floor(Math.min(N2[0][t][g], N2[1][t][g]) * SHARE2))); const off3 = [0, 1].map(() => [0, 1, 2].map(() => new Uint32Array(G))), N3 = [[0, 0, 0], [0, 0, 0]];
    for (const s of [0, 1]) for (let t = 0; t < 3; t++) for (let g = 0; g < G; g++) { off3[s][t][g] = N3[s][t]; N3[s][t] += N2[s][t][g] - S2[t][g]; } S3 = [0, 1, 2].map(t => Math.floor(Math.min(N3[0][t], N3[1][t]) * SHARE3));
    Object.assign(M, { ready: true, off2, off3, N2, N3, grp, tilesIn: Array.from({ length: G }, (_, g) => order.filter(T => grp(T) === g)) }); }
  const tileK = k => k < C.n0 ? tileOfCell(C.cellOf(k)) : tileOfCell(cellAt(C.x(k), C.z(k)));
  const key = (lv, u, t, s) => mix2(seed * 31 + lv * 7 + s, u * 3 + t);
  // the place in its tile's line of the first worker (or place) of building k
  const before = (k, t, s) => { if (k >= C.n0) { const T = tileK(k); let v = M.rowN[s][t][T]; for (const q of extra[T]) { if (q === k) return v; if ((isHome[C.type(q)] ? 0 : 1) === s) v += W[t][q]; } return v; } const c = C.cellOf(k), j = Math.floor(c / NC), ti = Math.floor(c % NC / TW); let v = rows[s][t][j * TN + ti]; for (let q = C.bo[j * NC + ti * TW]; q < k; q++) if ((isHome[C.bt[q]] ? 0 : 1) === s) v += W[t][q]; return v; };
  const find = (T, i, t, s) => { if (i >= M.rowN[s][t][T]) { let v = M.rowN[s][t][T]; for (const q of extra[T]) if ((isHome[C.type(q)] ? 0 : 1) === s) { if (i < v + W[t][q]) return [q, i - v]; v += W[t][q]; } return null; } const j0 = Math.floor(T / TN) * TW, ti = T % TN; let a = 0, b = TW - 1; while (a < b) { const m = a + b + 1 >> 1; if (rows[s][t][(j0 + m) * TN + ti] <= i) a = m; else b = m - 1; } let v = rows[s][t][(j0 + a) * TN + ti]; const c0 = (j0 + a) * NC + ti * TW; for (let q = C.bo[c0]; q < C.bo[c0 + TW]; q++) if ((isHome[C.bt[q]] ? 0 : 1) === s) { if (i < v + W[t][q]) return [q, i - v]; v += W[t][q]; } return null; };
  // from one side to the other: [building, which one of its tier] or null when there was nobody left (or nothing left)
  M.across = (k, i, t, s) => { const o = 1 - s, T = tileK(k), a = before(k, t, s) + i, r = perm(a, N1[s][t][T], key(1, T, t, s)); if (r < S1[t][T]) return find(T, perm(r, N1[o][t][T], key(1, T, t, o), 1), t, o);
    const g = M.grp(T), l2 = M.off2[s][t][T] + r - S1[t][T], r2 = perm(l2, M.N2[s][t][g], key(2, g, t, s)); if (r2 < S2[t][g]) return down2(g, perm(r2, M.N2[o][t][g], key(2, g, t, o), 1), t, o);
    const l3 = M.off3[s][t][g] + r2 - S2[t][g], r3 = perm(l3, M.N3[s][t], key(3, 0, t, s)); if (r3 >= S3[t]) return null; const i3 = perm(r3, M.N3[o][t], key(3, 0, t, o), 1); let gg = 0; while (gg < GN * GN - 1 && M.off3[o][t][gg + 1] <= i3) gg++; return down2(gg, perm(S2[t][gg] + i3 - M.off3[o][t][gg], M.N2[o][t][gg], key(2, gg, t, o), 1), t, o); };
  const down2 = (g, i2, t, o) => { const L = M.tilesIn[g]; let a = 0, b = L.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (M.off2[o][t][L[m]] <= i2) a = m; else b = m - 1; } const T = L[a]; return find(T, perm(S1[t][T] + i2 - M.off2[o][t][T], N1[o][t][T], key(1, T, t, o), 1), t, o); };
  M.count = (k, t) => W[t][k]; M.totals = () => ({ workers: [0, 1, 2].map(t => N1[0][t].reduce((a, b) => a + b, 0)), places: [0, 1, 2].map(t => N1[1][t].reduce((a, b) => a + b, 0)), left: M.N3.map(l => l.map((v, t) => v - S3[t])) }); M.lists = { W, N1 };
  return M; }
