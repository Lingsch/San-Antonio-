// The city as people need it: every building's kind, size and place in a few plain lists, read from city/buildings.bin.gz. It is the same file the engine
// reads, but nothing here draws or places anything, so a test in Node, a worker, or either game can ask "who lives there" without the engine.
//   k: a building's number, 0 to n-1 in the order of the file. id: the number the contracts use for a building, 2e8 + cell * 32 + place in the cell.
//   The 379 downtown blocks with true outlines come after the others (k from N0) and have ids from 3e8.
import { mix2 } from './rng.js';
export const NC = 1248, CELL = 48, HALF = 29952, ID0 = 200000000, IDT = 300000000;
const FLR = { 9: [2, 3], 24: [8, 16], 28: [4, 8], 32: [2, 2], 49: [3, 5], 54: [3, 5], 55: [2, 3], 56: [2, 5], 69: [2, 2], 72: [3, 4], 73: [1, 2], 76: [2, 3], 82: [3, 4] };
const dim = v => v <= 160 ? v / 4 : 40 + (v - 160) * 92 / 95;
export const KINDNAME = { 1: 'bungalow', 2: 'ranch', 3: 'twostory', 4: 'shotgun', 5: 'spanish', 6: 'victorian', 7: 'mobile', 8: 'farmhouse', 9: 'apartments', 10: 'stripmall', 11: 'gas', 12: 'taqueria', 13: 'grocery', 14: 'pharmacy', 15: 'autoshop', 16: 'motel', 17: 'bar', 18: 'church', 19: 'school', 20: 'office', 21: 'pawn', 22: 'hospital', 23: 'station', 24: 'tower', 25: 'deco', 26: 'historic', 27: 'garage', 28: 'hotel', 29: 'warehouse', 30: 'shed', 31: 'containers', 32: 'barracks', 33: 'hangar', 34: 'miladmin', 35: 'armory', 36: 'messhall', 37: 'pavilion', 38: 'storage', 39: 'cornerstore', 40: 'diner', 41: 'fastfood', 42: 'cafe', 43: 'pub', 44: 'fuel', 45: 'market', 46: 'bigbox', 47: 'drug', 48: 'shop', 49: 'inn', 50: 'cine', 51: 'gymb', 52: 'lanes', 53: 'kirk', 54: 'ward', 55: 'campus', 56: 'hq', 57: 'strip', 58: 'range', 59: 'gallery', 60: 'stacks', 61: 'garage', 62: 'club', 63: 'firehouse', 64: 'mall', 65: 'sanct', 66: 'fun', 67: 'bigshop', 68: 'minimart', 69: 'lodge', 70: 'hut', 72: 'flats', 73: 'closed', 74: 'roofed', 75: 'tank', 76: 'hwing', 77: 'stage', 78: 'clinicb', 79: 'officeb', 80: 'bankb', 81: 'laundryb', 82: 'deck', 83: 'classb', 84: 'smallfun' };
export const NUMBER = Object.fromEntries(Object.entries(KINDNAME).map(([a, b]) => [b, +a]).reverse());
async function bytes(src) { if (src instanceof ArrayBuffer) return src; if (ArrayBuffer.isView(src)) return src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength); const r = await fetch(src); if (!r.ok) throw Error('the city file did not come through: ' + r.status); return r.arrayBuffer(); }
const ungzip = async buf => { const h = new Uint8Array(buf, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : buf; };
// src: an address, or the bytes of the file
export async function readCity(src) {
  const buf = await ungzip(await bytes(src)), hl = new Uint32Array(buf, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), base = 4 + hl;
  const T = { int32: Int32Array, int16: Int16Array, uint32: Uint32Array, uint16: Uint16Array, uint8: Uint8Array }, S = k => { const [o, n, t] = H.sec[k], A = T[t], a = base + o; return a % A.BYTES_PER_ELEMENT ? new A(buf.slice(a, a + n * A.BYTES_PER_ELEMENT)) : new A(buf, a, n); };
  const bc = S('bc'), pb = S('pb'); const bo = new Uint32Array(bc.length + 1); { let s = 0; for (let i = 0; i < bc.length; i++) bo[i + 1] = s += bc[i]; }
  // names: which buildings have one, and what kind of place it says it is
  const nk = new Uint32Array(pb.length); { let s = 0; for (let i = 0; i < pb.length; i++) nk[i] = s += pb[i]; }
  // downtown
  const D = S('dn').length, dt = { x: S('dx'), z: S('dz'), n: S('dn'), u: S('du'), v: S('dv'), t: S('dt'), f: S('df') }, DX = new Float32Array(D), DZ = new Float32Array(D), DA = new Float32Array(D);
  { let q = 0; for (let i = 0; i < D; i++) { let a = 0, cx = 0, cz = 0, P = []; for (let j = 0; j < dt.n[i]; j++, q++) { const x = dt.x[i] / 4 + dt.u[q] / 8, z = dt.z[i] / 4 + dt.v[q] / 8; P.push([x, z]); cx += x; cz += z; } for (let j = 0; j < P.length; j++) { const p = P[j], r = P[(j + 1) % P.length]; a += p[0] * r[1] - r[0] * p[1]; } DX[i] = cx / P.length; DZ[i] = cz / P.length; DA[i] = Math.abs(a) / 2; } }
  return answers({ bx: S('bx'), bz: S('bz'), ba: S('ba'), bw: S('bw'), bd: S('bd'), bt: S('bt'), bf: S('bf'), bo, nk, pi: S('pi'), pk: S('pk'), names: H.names, an: H.an, al: H.al, DX, DZ, DA, dtT: dt.t, dtF: dt.f, dtN: i => (H.dnm[i] || []).map(q => [q[1], q[0]]).concat(H.dtt[i] ? [[H.dtt[i], '*']] : []) }); }
// the same from the lists the engine has already unpacked (Chat 1's maker, X.K), so nothing is read or kept twice
export function cityOf(K) { const Q = K.City, b = Q.b, L = K.Map_.dt || [], D = L.length, f = g => Float32Array.from(L, g); return answers({ ...b, bo: Q.bo, nk: Q.pb, pi: Q.pi, pk: Q.pk, names: Q.names, an: [], al: K.Map_.labels || [], DX: f(q => q.x), DZ: f(q => q.z), DA: f(q => { let a = 0; q.P.forEach((p, j) => { const r = q.P[(j + 1) % q.P.length]; a += p[0] * r[1] - r[0] * p[1]; }); return Math.abs(a) / 2; }), dtT: Uint8Array.from(L, q => q.t), dtF: Uint8Array.from(L, q => q.fl), dtN: i => (L[i].nm || []).concat(L[i].title ? [[L[i].title, '*']] : []) }); }
function answers({ bx, bz, ba, bw, bd, bt, bf, bo, nk, pi, pk, names, an, al, DX, DZ, DA, dtT, dtF, dtN }) {
  const N0 = bt.length, D = DX.length, N = N0 + D, H = { names, an, al }, dt = { t: dtT, f: dtF };
  const first = k => { let a = 0, z = nk.length; while (a < z) { const m = a + z >> 1; if (nk[m] < k) a = m + 1; else z = m; } return a; };
  const cellOf = k => { let a = 0, z = NC * NC; while (a < z) { const m = a + z + 1 >> 1; if (bo[m] <= k) a = m; else z = m - 1; } return a; };
  const C = {
    n: N, n0: N0, bo, bt, names: H.names, areaNames: H.an, labels: H.al, NC,
    type: k => k < N0 ? bt[k] : dt.t[k - N0], cellOf,
    x: (k, c = cellOf(k)) => k < N0 ? (c % NC) * CELL - HALF + bx[k] * 48 / 255 : DX[k - N0], z: (k, c = cellOf(k)) => k < N0 ? Math.floor(c / NC) * CELL - HALF + bz[k] * 48 / 255 : DZ[k - N0],
    foot: k => k < N0 ? dim(bw[k]) * dim(bd[k]) : DA[k - N0], w: k => k < N0 ? dim(bw[k]) : Math.sqrt(DA[k - N0]), d: k => k < N0 ? dim(bd[k]) : Math.sqrt(DA[k - N0]), yaw: k => k < N0 ? ba[k] / 256 * Math.PI * 2 : 0,
    floors: k => { const t = C.type(k), f = k < N0 ? bf[k] : dt.f[k - N0]; if (f) return t < 9 && t !== 3 && t !== 6 ? Math.min(f, 2) : f; if (t === 3 || t === 6) return 2; const q = FLR[t]; return q ? q[0] + mix2(k, 77) % (q[1] - q[0] + 1) : 1; },
    id: k => k < N0 ? ID0 + (c => c * 32 + (k - bo[c]))(cellOf(k)) : IDT + (k - N0),
    k: id => { if (id >= IDT) { const i = id - IDT; return i < D ? N0 + i : -1; } if (!(id >= ID0)) return -1; const q = id - ID0, c = Math.floor(q / 32), k = bo[c] + q % 32; return c >= 0 && c < NC * NC && k < bo[c + 1] ? k : -1; },
    // names on the map: [name, what kind of place]
    named: k => { if (k >= N0) return dtN(k - N0); const l = []; for (let j = first(k); j < nk.length && nk[j] === k; j++) l.push([H.names[pi[j]], String.fromCharCode(pk[j])]); return l; },
    // every building in the squares around a place
    near(x, z, r, want) { const out = [], i0 = Math.max(0, Math.floor((x - r + HALF) / CELL)), i1 = Math.min(NC - 1, Math.floor((x + r + HALF) / CELL)), j0 = Math.max(0, Math.floor((z - r + HALF) / CELL)), j1 = Math.min(NC - 1, Math.floor((z + r + HALF) / CELL)), r2 = r * r; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = j * NC + i; for (let k = bo[c]; k < bo[c + 1]; k++) { if (want && !want(bt[k], k)) continue; const q = (C.x(k, c) - x) ** 2 + (C.z(k, c) - z) ** 2; if (q <= r2) out.push([q, k]); } }
      if (Math.hypot(x, z) < r + 2600) for (let i = 0; i < D; i++) { const k = N0 + i; if (want && !want(dt.t[i], k)) continue; const q = (DX[i] - x) ** 2 + (DZ[i] - z) ** 2; if (q <= r2) out.push([q, k]); } return out.sort((a, b) => a[0] - b[0]).map(o => o[1]); },
    nearest(x, z, want, far = 12000) { for (let r = 200; r <= far; r *= 2) { const l = C.near(x, z, r, want); if (l.length) return l[0]; } return -1; },
  };
  return C;
}
