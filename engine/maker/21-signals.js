'use strict';
// ---------- who waits where: lanes, traffic lights and stop signs. The square maker sets them up, the traffic obeys them ----------
// offsets of the lanes from the middle line (plus is right of a->b), as they are painted; f: driving a->b, r: driving b->a, each from the left lane to the right one
function lanesOf(e) {
  if (e.ln) return e.ln; const f = [], r = []; if (e.one) { const d = e.dir || 1, ln = Math.max(1, Math.floor((e.hw * 2 - (e.k === 0 ? 2 : .8)) / (e.k === 0 ? 3.1 : 2.9))), in0 = e.k === 0 ? Math.min(1.4, e.hw - ln * 1.55) : .45, wd = (e.hw * 2 - in0 * 2) / ln, n = e.ramp || e.turn || e.k > 3 ? 1 : ln; for (let q = 0; q < n; q++) { const o = n === 1 ? 0 : -e.hw + in0 + wd * (q + .5); if (d > 0) f.push(o); else r.unshift(o); } }
  else { const o = e.k === 0 ? [2.4, 5.2, 8] : e.k === 1 ? e.dt ? [e.hw / 4, e.hw * .75] : [2.85, (4.2 + e.hw) / 2] : e.k === 2 ? !e.dt && !e.rural ? [1.4, Math.min(4.3, (2.7 + e.hw) / 2)] : [(e.hw - .75) / 2] : e.k === 3 ? [e.hw * .5] : [e.hw * .46]; for (const x of o) { f.push(x); r.push(-x); } }
  return e.ln = { f, r };
}
const Sig = { C: new Map(), S: new Map() };
// one street end at a crossing; dx dz points along the street towards the crossing
Sig.arm = function (n, k) { const e = edgeGeo(Map_.E(k)), atA = e.a === n, m = e.n, P = e.P, i = atA ? 0 : m - 1, D = Math.min(14, e.L * .5); let j = i, x = P[i * 2], z = P[i * 2 + 1], l = 0; while (l < D && (atA ? j < m - 1 : j > 0)) { j += atA ? 1 : -1; l = hyp(P[j * 2] - x, P[j * 2 + 1] - z); } const dx = (x - P[j * 2]) / (l || 1), dz = (z - P[j * 2 + 1]) / (l || 1), L = lanesOf(e); return { e, i: k, atA, dx, dz, in: atA ? L.r.length : L.f.length, out: atA ? L.f.length : L.r.length, cut: atA ? e.ca : e.cb }; };
Sig.arms = function (n) { return Map_.V(n).e.map(k => this.arm(n, k)); };
const sigRoad = a => { const e = a.e; return e.k > 0 && !e.ramp && !e.turn && !e.rural && e.k <= (e.dt ? 4 : 3); };
Sig.raw = function (n) { const V = Map_.V(n); if (V.sg !== undefined) return V.sg; if (V.e.length < 3) return V.sg = false; if (Map_.sigs) return V.sg = Map_.sigs.has(n); const A = this.arms(n).filter(sigRoad); let on = false; for (let i = 0; i < A.length && !on; i++) for (let j = i + 1; j < A.length; j++) if (Math.abs(A[i].dx * A[j].dx + A[i].dz * A[j].dz) < .72 && Math.min(A[i].e.k, A[j].e.k) <= (A[i].e.dt ? 3 : 2) && (A[i].e.name !== A[j].e.name || Math.min(A[i].e.k, A[j].e.k) < 2)) { on = true; break; } return V.sg = on; };
// crossings that belong together (a divided road, a frontage road and its bridge) run on one clock
Sig.of = function (n) {
  let p = this.C.get(n); if (p !== undefined) return p; if (!this.raw(n)) { this.C.set(n, null); return null; } const M = Map_, set = new Set([n]), q = [[n, 0]]; while (q.length) { const [v, d] = q.pop(); for (const k of M.V(v).e) { const e = M.E(k), o = e.a === v ? e.b : e.a; if (d + e.L > 46 || set.has(o) || !this.raw(o)) continue; set.add(o); q.push([o, d + e.L]); } }
  const lead = Math.min(...set), V0 = M.V(lead); let ax = null; for (const a of this.arms(lead).filter(sigRoad).sort((a, b) => a.e.k - b.e.k || b.e.hw - a.e.hw)) { ax = a; break; } const A = this.arms(n).map(a => { const o = a.atA ? a.e.b : a.e.a, inner = set.has(o) && o !== n; return { ...a, inner, grp: ax && Math.abs(a.dx * ax.dx + a.dz * ax.dz) > .72 ? 0 : 1 }; });
  const all = []; for (const v of set) for (const a of v === n ? A : this.arms(v)) if (a.in) all.push({ g: ax && Math.abs(a.dx * ax.dx + a.dz * ax.dz) > .72 ? 0 : 1, a }); const both = g => all.some(p => p.g === g && all.some(q => q.g === g && p.a.dx * q.a.dx + p.a.dz * q.a.dz < -.5)), big = g => all.some(p => p.g === g && p.a.e.k <= 1);
  p = { n, x: M.V(n).x, z: M.V(n).z, lead, set, A, T: [both(0) && big(0) ? 5 : 0, big(0) ? 19 : 14, both(1) && big(1) ? 5 : 0, all.some(p => p.g === 1) ? big(1) ? 15 : 11 : 0], off: hash2(lead, 4711) % 60 }; p.len = p.T[0] + p.T[1] + 4.8 + (p.T[3] ? p.T[2] + p.T[3] + 4.8 : 0); this.C.set(n, p); return p;
};
// what the light shows at second T: { grp, k: 'l' left arrow | 'g' | 'y' | 'r' everybody waits, left: seconds }
Sig.at = function (p, T) { let t = (T + p.off) % p.len; const s = [[0, 'l', p.T[0]], [0, 'g', p.T[1]], [0, 'y', 3.6], [0, 'r', 1.2]]; if (p.T[3]) s.push([1, 'l', p.T[2]], [1, 'g', p.T[3]], [1, 'y', 3.6], [1, 'r', 1.2]); for (const q of s) { if (t < q[2]) return { grp: q[0], k: q[1], left: q[2] - t }; t -= q[2]; } return { grp: 0, k: 'r', left: 1 }; };
// streets that have to stop at a crossing without a light: Set of street numbers
Sig.stops = function (n) {
  const V = Map_.V(n); if (V.st !== undefined) return V.st; if (V.e.length < 3 || this.raw(n)) return V.st = null; const A = this.arms(n).filter(a => a.in && !a.e.ramp && !a.e.turn), out = new Set(); if (A.length < 2) return V.st = null; const k0 = Math.min(...this.arms(n).filter(a => !a.e.turn && !a.e.ramp).map(a => a.e.k)); if (k0 === 0) return V.st = null;
  for (const a of A) if (a.e.k > k0) out.add(a.i); if (!out.size) { const st = A.filter(a => !A.some(b => b !== a && a.dx * b.dx + a.dz * b.dz < -.8)); if (A.length >= 4 || st.length !== 1) { if (A.length >= 4) for (const a of A) out.add(a.i); else for (const a of st) out.add(a.i); } else out.add(st[0].i); } return V.st = out.size ? out : null;
};
// masts at a crossing: [{ a, x, z, rx, rz (right), dx, dz, len, heads: [[x, z]] }]; heads hang over the lanes on the far side and look at who comes
Sig.gear = function (n) {
  const p = this.of(n); if (!p) return []; if (p.gear) return p.gear; const V = Map_.V(n), out = p.gear = []; for (const a of p.A) { if (!a.in || a.inner ||  a.e.turn) continue; const { dx, dz, e } = a, rx = -dz, rz = dx, L = lanesOf(e), off = (a.atA ? L.r.map(o => -o) : L.f); if (!off.length) continue; let R = 3; for (const b of p.A) if (Math.abs(a.dx * b.dx + a.dz * b.dz) < .72) R = Math.max(R, b.e.hw); const right = e.hw + 1.3; let far = R + 1.8, px = V.x + dx * far + rx * right, pz = V.z + dz * far + rz * right, ok = false; for (let k = 0; k < 14; k++) { const t = k * .5; const x = px + rx * t, z = pz + rz * t; if (!World.inStreet(x, z, .5)) { px = x; pz = z; ok = true; break; } }
    if (!ok) { far = -a.cut - 1.2; px = V.x + dx * far + rx * right; pz = V.z + dz * far + rz * right; if (World.inStreet(px, pz, .3)) continue; } const lat = (px - V.x) * rx + (pz - V.z) * rz, len = Math.min(17, lat - off[0] + .5), h = off.filter(o => lat - o < 17.2); out.push({ a, x: px, z: pz, rx, rz, dx, dz, len, heads: h.map(o => [V.x + dx * far + rx * o, V.z + dz * far + rz * o]) }); }
  return out;
};
// steel, housings and dark lamps; what burns is drawn by the traffic
Sig.build = function (n, s, X, Zz, cc) {
  for (const g of this.gear(n)) { const x = g.x - X, z = g.z - Zz, H = 5.75, ex = x - g.rx * g.len, ez = z - g.rz * g.len; s.id = 0; s.mat('plain', 0x8f9498, VF.METAL); s.cyl(x, 0, z, .24, .22, .3, 8); s.bar([x, .2, z], [x, H + .55, z], .15, .1, 8); s.bar([x, H - .05, z], [ex, H + .12, ez], .085, .05, 6); cc(g.x, g.z, .22, 6);
    for (const [hx, hz] of g.heads) { s.push().at(hx - X, H, hz - Zz, Math.atan2(-g.dx, -g.dz)); s.mat('plain', 0x17181a); s.box(0, -.34, .0, 1.42, .68, .04); s.mat('plain', 0xc9a227); s.box(0, .3, .025, 1.42, .04, .01); s.box(0, -.34, .025, 1.42, .04, .01); s.mat('plain', 0x0e0f10); s.box(0, -.32, -.03, 1.38, .64, .02); s.mat('plain', 0xd8a51d); s.bbox(0, -.2, .1, 1.12, .4, .18, .04); for (const o of [-.36, 0, .36]) { s.mat('plain', 0x101012); s.box(o, .13, .27, .27, .02, .18); s.box(o - .135, -.05, .25, .02, .19, .14); s.box(o + .135, -.05, .25, .02, .19, .14); s.col(o < 0 ? 0x260b0a : o > 0 ? 0x0a1c10 : 0x2a220a); s.quad([o - .12, -.12, .2], [o + .12, -.12, .2], [o + .12, .12, .2], [o - .12, .12, .2]); } s.pop(); } }
};
