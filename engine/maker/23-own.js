'use strict';
// ---------- landmarks drawn by the art chat, true to size (art/landmarks.js): the maker keeps their ground free and even, and knows what stands in the way ----------
// LM[key] = { name, x, z, yaw, w, d, flat: [x0, z0, x1, z1], cols: [[x, z, w, d, turn, y0, y1, kind], ...], doors, ground: 'pavers', keep: 1 } in meters round (x, z), turned by yaw.
// keep: the maker's own small one stays inside of it (its rooms), only its outside is not wanted
const Own = { list: [], gone: new Set() };
function adopt(LM) {
  const M = Map_, NC = M.NC, HF = M.HALF; for (const key in LM) {
    const q = LM[key]; let l = M.lm.find(k => k.key === key); if (!l) M.lm.push(l = { key, name: q.name || key }); Object.assign(l, { x: q.x, z: q.z, a: q.yaw || 0, w: q.w, d: q.d, art: q, bid: 61000 + M.lm.indexOf(l) * 12 + 1 }); delete l.rc; delete l.py; delete l.pcs;
    const F = q.flat || [-q.w / 2, -q.d / 2, q.w / 2, q.d / 2], c = Math.cos(l.a), s = Math.sin(l.a), x = (F[0] + F[2]) / 2, z = (F[1] + F[3]) / 2; l.flat = { x: l.x + x * c + z * s, z: l.z - x * s + z * c, a: l.a, w: F[2] - F[0], d: F[3] - F[1] }; Own.list = Own.list.filter(k => k !== l); Own.list.push(l);
    // houses and outlines on its ground go
    const R = hyp(l.w, l.d) / 2 + 70, hit = (bx, bz, bw, bd, ba) => boxHit(l.x, l.z, l.w / 2 + 1, l.d / 2 + 1, l.a, bx, bz, bw, bd, ba); for (let j = Math.max(0, Math.floor((l.z - R + HF) / CH)); j <= Math.min(NC - 1, Math.floor((l.z + R + HF) / CH)); j++) for (let i = Math.max(0, Math.floor((l.x - R + HF) / CH)); i <= Math.min(NC - 1, Math.floor((l.x + R + HF) / CH)); i++) { const ci = j * NC + i;
      if (City.on) for (const L of City.real0(ci)) if (hit(L.x, L.z, L.w / 2, L.d / 2, L.a)) Own.gone.add(L.n); const D = M.dtIn(ci); for (let k = D.length; k--;) { const P = D[k].P, n = P.filter(p => { const dx = p[0] - l.x, dz = p[1] - l.z; return Math.abs(dx * c - dz * s) < l.w / 2 && Math.abs(dx * s + dz * c) < l.d / 2; }).length; if (n > P.length * .34 || inPoly(P, l.x, l.z)) { D[k].out = 1; D.splice(k, 1); } } }
  }
  if (City.on) { City.cells.clear(); City.mix.clear(); City.pl = null; } Lots.C.clear(); if (LAND && LAND.fresh) LAND.fresh();
}
// what stands in the way, cut into pieces of at most 24 m, by square
Own.pieces = l => { if (l.pcs) return l.pcs; const m = l.pcs = new Map(), c = Math.cos(l.a), s = Math.sin(l.a), by = LAND ? LAND.pad(l.flat) : 0; for (const [x, z, w, d, t = 0, y0 = 0, y1 = 3, kind] of l.art.cols || NONE) { const nx = Math.max(1, Math.ceil(w / 24)), nz = Math.max(1, Math.ceil(d / 24)), C = Math.cos(t), S = Math.sin(t), q = l.a + t; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (i && j && i < nx - 1 && j < nz - 1) continue; const u = w * ((i + .5) / nx - .5), v = d * ((j + .5) / nz - .5), a = x + u * C + v * S, b = z - u * S + v * C, X = l.x + a * c + b * s, Zz = l.z - a * s + b * c, ci = Map_.ci(X, Zz); let g = m.get(ci); if (!g) m.set(ci, g = []); g.push({ x: X, z: Zz, hw: w / nx / 2, hd: d / nz / 2, c: Math.cos(q), s: Math.sin(q), h: y1, y0, by, f: kind === 'low' ? 3 : 1, bid: l.bid }); } } return m; };
// the part of its ground that lies in one square
Own.clip = (l, X, Zz) => { let P = boxP(l.flat, -l.flat.w / 2, -l.flat.d / 2, l.flat.w / 2, l.flat.d / 2); for (const [k, v, sg] of [[0, X, 1], [0, X + CH, -1], [1, Zz, 1], [1, Zz + CH, -1]]) { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = (a[k] - v) * sg, db = (b[k] - v) * sg; if (da >= 0) o.push(a); if (da >= 0 !== db >= 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } P = o; if (P.length < 3) return NONE; } return P; };
Own.near = (l, X, Zz) => Math.abs(l.flat.x - X - CH / 2) < CH / 2 + hyp(l.flat.w, l.flat.d) / 2 && Math.abs(l.flat.z - Zz - CH / 2) < CH / 2 + hyp(l.flat.w, l.flat.d) / 2;
Own.build = (l, c) => { const B = new Bld(l.bid, l.x, l.z, l.a, 'landmark'); B.lm = l; B.name = l.name; B.bw = l.w; B.bd = l.d; B.enter = false; B.top = Math.max(4, ...(l.art.cols || NONE).map(k => k[6] || 0)); c.blds.push(B); return B; };
