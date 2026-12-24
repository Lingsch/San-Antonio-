'use strict';
// ---------- the San Antonio map: roads, lots, zones, water, neighbourhoods ----------
const CH = 48;                                   // chunk size in metres
const Z = { LAND: 0, RES: 1, COM: 2, IND: 3, PARK: 4, WOOD: 5, FARM: 6, CAMPUS: 7, MIL: 8, AIR: 9, WATER: 10, DT: 11, QUARRY: 12, CEM: 13 };
const Map_ = { ready: false };
// bends in streets, creeks and rails are drawn as curves, not corners
function roundLine(P, most = 14) {
  const n = P.length / 2; if (n < 3) return P; const Q = [P[0], P[1]]; let ch = false;
  for (let j = 1; j < n - 1; j++) {
    const x = P[j * 2], z = P[j * 2 + 1], ax = x - P[j * 2 - 2], az = z - P[j * 2 - 1], bx = P[j * 2 + 2] - x, bz = P[j * 2 + 3] - z, l1 = hyp(ax, az), l2 = hyp(bx, bz); if (l1 < .6 || l2 < .6) { Q.push(x, z); continue; }
    const an = Math.acos(clamp((ax * bx + az * bz) / (l1 * l2), -1, 1)); if (an < .09) { Q.push(x, z); continue; } const d = Math.min(l1 * .47, l2 * .47, most), m = an < .25 ? 2 : an < .6 ? 3 : an < 1.1 ? 4 : 6, x0 = x - ax / l1 * d, z0 = z - az / l1 * d, x1 = x + bx / l2 * d, z1 = z + bz / l2 * d; ch = true;
    for (let k = 0; k <= m; k++) { const t = k / m, u = 1 - t; Q.push(u * u * x0 + 2 * u * t * x + t * t * x1, u * u * z0 + 2 * u * t * z + t * t * z1); }
  }
  Q.push(P[n * 2 - 2], P[n * 2 - 1]); return !ch || Q.length > 500 ? P : Float32Array.from(Q);
}
// Lists by square, kept small: add(square, id) as often as you like, then done(what an id stands for). list(square) gives them in the order they came in
class Cells {
  constructor() { this.c = new Float64Array(4096); this.v = new Int32Array(4096); this.n = 0; this.L = new Map(); }
  add(c, id) { if (c < 0) return; if (this.n === this.v.length) { const a = new Float64Array(this.n * 2), b = new Int32Array(this.n * 2); a.set(this.c); b.set(this.v); this.c = a; this.v = b; } this.c[this.n] = c * 2097152 + this.n; this.v[this.n++] = id; }
  done(of, most = 1500) { const n = this.n, k = this.c.slice(0, n).sort(), ids = new Int32Array(n), cs = new Uint32Array(n), at = new Uint32Array(n + 1); let m = 0; for (let i = 0; i < n; i++) { const c = Math.floor(k[i] / 2097152); ids[i] = this.v[k[i] - c * 2097152]; if (!m || cs[m - 1] !== c) { cs[m] = c; at[m++] = i; } } at[m] = n; this.cs = cs.slice(0, m); this.at = at.slice(0, m + 1); this.ids = ids; this.c = this.v = null; this.of = of; this.most = most; return this; }
  list(c) { let l = this.L.get(c); if (l !== undefined) return l; const S = this.cs; let a = 0, b = S.length - 1; while (a <= b) { const m = (a + b) >> 1; if (S[m] < c) a = m + 1; else if (S[m] > c) b = m - 1; else { l = []; for (let j = this.at[m]; j < this.at[m + 1]; j++) l.push(this.of(this.ids[j])); if (this.L.size > this.most) this.L.clear(); this.L.set(c, l); return l; } } return NONE; }
  get(c) { const l = this.list(c); return l === NONE ? undefined : l; }
}
const NONE = [], needScript = (src, n = 3) => new Promise((ok, no) => { const q = document.createElement('script'); q.src = src; q.onload = ok; q.onerror = () => { q.remove(); n > 0 ? setTimeout(() => needScript(src, n - 1).then(ok, no), 1200) : no(new Error('The map did not come through. Check the connection and try again.')); }; document.head.append(q); });
// a big file on its way: say so, and keep the bar moving
const fetchMap = async (src, t) => { const e = typeof UI !== 'undefined' && UI.el || {}, b = e.lbar, x = e.ltext; let v = .12; if (x) x.textContent = t; const k = setInterval(() => { v += (.88 - v) * .045; if (b) b.style.setProperty('--v', v); }, 300); try { await needScript(src); } finally { clearInterval(k); if (x) x.textContent = 'Unfolding the map'; } };
async function unpack(b64) { const s = atob(b64), raw = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) raw[i] = s.charCodeAt(i); return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
// how each map size plays: car speed on streets and highways, gas use, length of a day, words for the menu
const SIZES = {
  compact: { spd: 1, hwy: 1.12, gas: 1, day: 1, k: 1, mph: 3.05, n: 'Pocket size', d: 'About 3 miles side to side, with the big sights minutes apart.' },
  half: { spd: 1.12, hwy: 1.55, gas: .36, day: 1.6, k: 1.6, mph: 2.6, n: 'Half size', d: 'About 18 miles side to side, with most of the streets.' },
  real: { spd: 1.2, hwy: 1.9, gas: .17, day: 2.4, k: 2.2, mph: 2.237, n: 'Real size', d: 'All 37 miles of it. Every street, house and shop where it really stands.' }
};
async function loadMap(size = 'compact', city = true) {
  const Q = SIZES[size], real = size === 'real' && city; if (Map_.ready && Map_.size === size && !!Map_.city === real) return Map_; City.off();
  if (size !== 'compact') { if (!window.MAPS || !MAPS[size]) await fetchMap('js/map_' + size + '.js', 'Fetching the streets'); const b = await unpack(MAPS[size]); MAPS[size] = null; bigMap(b); if (real) { if (!MAPS.city) await fetchMap('js/map_city.js', 'Fetching every house in San Antonio'); const q = await unpack(MAPS.city); MAPS.city = null; await new Promise(r => setTimeout(r, 0)); cityMap(q); } } else await smallMap();
  Object.assign(Map_, { size, spd: Q.spd, hwy: Q.hwy, gas: Q.gas, day: Q.day, k: Q.k, mph: Q.mph }); Route.D = Route.F = null; BigMap.bg = null; return Map_;
}
async function smallMap() {
  const buf = await unpack(MAP_B64);
  const hl = new Uint32Array(buf, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  const base = (4 + hl + 3) & ~3, T = { int16: Int16Array, uint16: Uint16Array, uint8: Uint8Array, int8: Int8Array };
  const S = k => { const [o, n, t] = H.sec[k], A = T[t]; return new A(buf.slice(base + o, base + o + n * A.BYTES_PER_ELEMENT)); };
  const M = Map_; for (const k in M) delete M[k]; M.H = H; M.HALF = H.half; M.NC = Math.ceil(2 * H.half / CH);
  M.names = H.names; M.areas = H.areas; M.labels = H.labels; M.lm = H.lm.map(l => ({ key: l[0], name: l[1], x: l[2], z: l[3], w: l[4], d: l[5], a: l[6] * Math.PI / 180 }));
  M.runways = H.rw.map(r => ({ n: r[0], ax: r[1], az: r[2], bx: r[3], bz: r[4], w: r[5] })); M.bases = H.bases;
  const nx = S('nx'), nz = S('nz'), ea = S('ea'), eb = S('eb'), ek = S('ek'), ef = S('ef'), en = S('en'), eh = S('eh'), es = S('es'), ec = S('ec'), ix = S('ix'), iz = S('iz');
  M.nodes = Array.from(nx, (v, i) => ({ x: v / 8, z: nz[i] / 8, e: [] }));
  let p = 0; M.edges = [];
  for (let i = 0; i < ea.length; i++) {
    const n = ec[i] + 2, P = new Float32Array(n * 2), A = M.nodes[ea[i]], B = M.nodes[eb[i]];
    P[0] = A.x; P[1] = A.z; for (let j = 0; j < ec[i]; j++, p++) { P[2 + j * 2] = ix[p] / 8; P[3 + j * 2] = iz[p] / 8; } P[n * 2 - 2] = B.x; P[n * 2 - 1] = B.z;
    let L = 0; for (let j = 1; j < n; j++) L += hyp(P[j * 2] - P[j * 2 - 2], P[j * 2 + 1] - P[j * 2 - 1]);
    const f = ef[i], e = { i, a: ea[i], b: eb[i], P, n, k: ek[i], rural: !!(f & 1), dt: !!(f & 2), base: !!(f & 4), name: M.names[en[i]], hw: eh[i] / 10, sw: es[i] / 10, L };
    M.edges.push(e); A.e.push(i); B.e.push(i);
  }
  for (const e of M.edges) { const Q = roundLine(e.P); if (Q === e.P) continue; e.P = Q; e.n = Q.length / 2; e.L = 0; for (let j = 1; j < e.n; j++) e.L += hyp(Q[j * 2] - Q[j * 2 - 2], Q[j * 2 + 1] - Q[j * 2 - 1]); }
  // Alamo Plaza is closed to cars: end the street that would cut across it
  for (const e of M.edges) { let hit = false; for (let j = 1; j < e.n; j++) for (let t = 0; t <= 1; t += .125) if (hyp(lerp(e.P[j * 2 - 2], e.P[j * 2], t) + 11, lerp(e.P[j * 2 - 1], e.P[j * 2 + 1], t) - 5) < 7) hit = true; if (!hit) continue; let j = e.n - 1; while (j > 0 && hyp(e.P[j * 2 - 2] + 11, e.P[j * 2 - 1] - 5) > 21) j--; const ax = e.P[j * 2 - 2], az = e.P[j * 2 - 1], A = M.nodes[e.a]; A.e = A.e.filter(k => k !== e.i); const Q = Array.from(e.P).slice(j * 2); if (Q.length < 4) Q.unshift(ax, az); M.nodes.push({ x: Q[0], z: Q[1], e: [e.i] }); e.a = M.nodes.length - 1; e.P = Float32Array.from(Q); e.n = Q.length / 2; e.L = 0; for (let q = 1; q < e.n; q++) e.L += hyp(e.P[q * 2] - e.P[q * 2 - 2], e.P[q * 2 + 1] - e.P[q * 2 - 1]); }
  // spatial buckets
  const G = () => Array.from({ length: M.NC * M.NC }, () => null), put = (g, x, z, v) => { const c = M.ci(x, z); if (c >= 0) (g[c] || (g[c] = [])).push(v); };
  M.ci = (x, z) => { const i = Math.floor((x + M.HALF) / CH), j = Math.floor((z + M.HALF) / CH); return i < 0 || j < 0 || i >= M.NC || j >= M.NC ? -1 : j * M.NC + i; };
  M.segG = G(); M.nodeG = G(); M.lotG = G(); M.dtG = G(); M.opG = G();
  for (const e of M.edges) for (let j = 1; j < e.n; j++) {
    const ax = e.P[j * 2 - 2], az = e.P[j * 2 - 1], bx = e.P[j * 2], bz = e.P[j * 2 + 1], r = e.hw + e.sw + 3;
    const i0 = Math.floor((Math.min(ax, bx) - r + M.HALF) / CH), i1 = Math.floor((Math.max(ax, bx) + r + M.HALF) / CH), j0 = Math.floor((Math.min(az, bz) - r + M.HALF) / CH), j1 = Math.floor((Math.max(az, bz) + r + M.HALF) / CH);
    for (let v = Math.max(0, j0); v <= Math.min(M.NC - 1, j1); v++) for (let u = Math.max(0, i0); u <= Math.min(M.NC - 1, i1); u++) { const c = v * M.NC + u; (M.segG[c] || (M.segG[c] = [])).push(e.i * 256 + j); }
  }
  M.nodes.forEach((n, i) => put(M.nodeG, n.x, n.z, i));
  const lx = S('lx'), lz = S('lz'), la = S('la'), lt = S('lt'), lw = S('lw'), ld = S('ld'), ll = S('ll'), ls = S('ls'), lb = S('lb'), lf = S('lf'), lr = S('lr'), lo = S('lo');
  M.lots = Array.from(lx, (v, i) => ({ i, x: v / 8, z: lz[i] / 8, a: la[i] / 65535 * TAU, t: lt[i], w: lw[i] / 4, d: ld[i] / 4, lw: ll[i] / 4, sb: ls[i] / 4, bk: lb[i] / 4, fl: lf[i], seed: lr[i], off: lo[i] / 8 }));
  const mr = moreLm('compact'); M.lm = M.lm.filter(l => l.key !== 'seaworld').concat(SITES_SMALL.map(l => ({ key: l[0], name: l[1], x: l[2], z: l[3], w: l[4], d: l[5], a: l[6] * Math.PI / 180 })), mr); growVenues(M, 'compact'); const GR = M.lm.filter(l => l.grown), st0 = M.lm.slice(-SITES_SMALL.length - mr.length).concat(GR), onSite = l => st0.some(q => hyp(q.x - l.x, q.z - l.z) < 60 && boxHit(q.x, q.z, q.w / 2 + 6, q.d / 2 + 6, q.a, l.x, l.z, l.w / 2, l.d / 2, l.a));
  for (const l of M.lots) if (!onSite(l)) put(M.lotG, l.x, l.z, l);
  siteLots(L => { M.lots.push(L); put(M.lotG, L.x, L.z, L); });
  const dn = S('dn'), dt = S('dt'), df = S('df'), dr = S('dr'), de = S('de'), dx = S('dx'), dz = S('dz'); p = 0; M.dt = [];
  const poly = (n, X, Zz, o) => { const P = []; for (let j = 0; j < n; j++) P.push([X[o + j] / 8, Zz[o + j] / 8]); return P; };
  const cen = P => { let x = 0, z = 0; for (const q of P) { x += q[0]; z += q[1]; } return [x / P.length, z / P.length]; };
  for (let i = 0; i < dn.length; i++) { const P = poly(dn[i], dx, dz, p); p += dn[i]; const c = cen(P), o = { i, P, x: c[0], z: c[1], t: dt[i], fl: df[i], seed: dr[i], front: de[i] }; M.dt.push(o); if (PLAZA.compact.includes(i) || onMore(GR, P)) o.out = 1; else put(M.dtG, c[0], c[1], o); } placeMajestic(M);
  const on = S('on'), or = S('or'), ox = S('ox'), oz = S('oz'); p = 0; M.open = [];
  for (let i = 0; i < on.length; i++) { const P = poly(on[i], ox, oz, p); p += on[i]; const c = cen(P), o = { i, P, x: c[0], z: c[1], seed: or[i] }; M.open.push(o); put(M.opG, c[0], c[1], o); } for (const i of PLAZA.compact) { const o = plazaOf(M.dt[i]); M.open.push(o); put(M.opG, o.x, o.z, o); }
  M.zone = S('zone'); M.area = S('area');
  M.lakes = H.lakes.map(l => { const P = []; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 0; i < l.length; i += 2) { P.push([l[i], l[i + 1]]); x0 = Math.min(x0, l[i]); x1 = Math.max(x1, l[i]); z0 = Math.min(z0, l[i + 1]); z1 = Math.max(z1, l[i + 1]); } return { P, x0, z0, x1, z1 }; });
  const line = a => { const P = new Float32Array(a.length); for (let i = 0; i < a.length; i++) P[i] = a[i] / 4; return P; };
  M.rivers = H.rivers.map(r => ({ name: r.n, w: r.w, P: roundLine(line(r.p), 9) })); M.rails = H.rails.map(p => roundLine(line(p), 12));
  M.rivG = G(); M.rivers.forEach((r, ri) => { for (let j = 1; j < r.P.length / 2; j++) bucketSeg(M.rivG, r.P, j, r.w + 5, ri * 65536 + j); });
  M.railG = G(); M.rails.forEach((P, ri) => { for (let j = 1; j < P.length / 2; j++) bucketSeg(M.railG, P, j, 4, ri * 65536 + j); });
  function bucketSeg(g, P, j, r, v) {
    const ax = P[j * 2 - 2], az = P[j * 2 - 1], bx = P[j * 2], bz = P[j * 2 + 1];
    for (let w = Math.floor((Math.min(az, bz) - r + M.HALF) / CH); w <= Math.floor((Math.max(az, bz) + r + M.HALF) / CH); w++) for (let u = Math.floor((Math.min(ax, bx) - r + M.HALF) / CH); u <= Math.floor((Math.max(ax, bx) + r + M.HALF) / CH); u++)
      if (u >= 0 && w >= 0 && u < M.NC && w < M.NC) { const c = w * M.NC + u; (g[c] || (g[c] = [])).push(v); }
  }
  M.zoneAt = (x, z) => { const i = clamp(Math.floor((x + M.HALF) / 8), 0, 919), j = clamp(Math.floor((z + M.HALF) / 8), 0, 919); return M.zone[j * 920 + i]; };
  M.areaAt = (x, z) => M.areas[M.area[clamp(Math.floor((z + M.HALF) / 32), 0, 229) * 230 + clamp(Math.floor((x + M.HALF) / 32), 0, 229)]];
  // nearest road: {e, d, t(along), px,pz, dx,dz}
  M.roadNear = (x, z, maxd = 60, filt) => {
    let best = null, bd = maxd; const ci = Math.floor((x + M.HALF) / CH), cj = Math.floor((z + M.HALF) / CH), R = Math.ceil(maxd / CH);
    for (let v = cj - R; v <= cj + R; v++) for (let u = ci - R; u <= ci + R; u++) {
      if (u < 0 || v < 0 || u >= M.NC || v >= M.NC) continue; const l = M.segs(v * M.NC + u);
      for (const q of l) {
        const e = M.E(Math.floor(q / 256)), j = q % 256; if (filt && !filt(e)) continue; const ax = e.P[j * 2 - 2], az = e.P[j * 2 - 1], bx = e.P[j * 2] - ax, bz = e.P[j * 2 + 1] - az, L = bx * bx + bz * bz + 1e-9, t = sat(((x - ax) * bx + (z - az) * bz) / L), px = ax + bx * t, pz = az + bz * t, d = hyp(x - px, z - pz);
        if (d < bd) { bd = d; const l2 = Math.sqrt(L); best = { e, d, j, t, px, pz, dx: bx / l2, dz: bz / l2 }; }
      }
    }
    return best;
  };
  M.F = 0; M.E = i => M.edges[i]; M.V = i => M.nodes[i]; M.nE = M.edges.length; M.segs = c => M.segG[c] || NONE; M.nodesIn = c => M.nodeG[c] || NONE; M.lotsIn = c => M.lotG[c] || NONE; M.dtIn = c => M.dtG[c] || NONE; M.opIn = c => M.opG[c] || NONE; M.rivIn = c => M.rivG[c] || NONE; M.railIn = c => M.railG[c] || NONE; M.lakesIn = () => M.lakes; M.lotsNow = M.lotsIn;
  { const nV = M.nodes.length, nE = M.edges.length, W = M.raw = { nx: new Float32Array(nV), nz: new Float32Array(nV), ea: new Int32Array(nE), eb: new Int32Array(nE), ek: new Uint8Array(nE), ef: new Uint8Array(nE), len: new Float32Array(nE), vo: new Uint32Array(nV + 1), va: null }, va = []; M.nodes.forEach((n, i) => { W.nx[i] = n.x; W.nz[i] = n.z; W.vo[i] = va.length; va.push(...n.e); }); W.vo[nV] = va.length; W.va = Int32Array.from(va); for (const e of M.edges) { W.ea[e.i] = e.a; W.eb[e.i] = e.b; W.ek[e.i] = e.k; W.len[e.i] = e.L; } }
  M.lz = { randolph: [2690, -1526], lackland: [-1417, 713] }; M.starts = { randolph: [-2467, 198], lackland: [2570, -1952] };
  lakeside(M); M.ready = true; return M;
}
// do two turned rectangles overlap? (half sizes)
function boxHit(ax, az, aw, ad, aa, bx, bz, bw, bd, ba) {
  const dx = bx - ax, dz = bz - az, r2 = hyp(aw, ad) + hyp(bw, bd); if (dx * dx + dz * dz > r2 * r2) return false; const ca = Math.cos(aa), sa = Math.sin(aa), cb = Math.cos(ba), sb = Math.sin(ba), c = Math.abs(ca * cb + sa * sb), s = Math.abs(ca * sb - sa * cb);
  if (Math.abs(dx * ca - dz * sa) > aw + bw * c + bd * s || Math.abs(dx * sa + dz * ca) > ad + bw * s + bd * c) return false; return !(Math.abs(dx * cb - dz * sb) > bw + aw * c + ad * s || Math.abs(dx * sb + dz * cb) > bd + aw * s + ad * c);
}
const SITES_SMALL = [["nvc","Northwest Vista College",-2997.1,-719.8,58,46,74.3],["usaa","USAA",-1256.5,-1780.4,66,36,278.1],["stoneoak","Methodist Hospital Stone Oak",84.7,-3013.8,52,36,79.5],["seaworld","SeaWorld",-2933.0,-488.6,64,50,94.0],["rolling","Rolling Oaks Mall",1837.7,-2652.6,68,44,303.3],["costco","Costco, UTSA Blvd",-1568.3,-2438.7,50,38,103.8],["costco","Costco, Sonterra",427.2,-2874.6,50,38,341.6],["costco","Costco, West 1604",-3130.0,-178.5,50,38,17.8],["heb","H-E-B, South Flores",-312.6,201.3,40,30,67.4],["heb","H-E-B, Nogalitos",-461.0,449.7,44,32,330.1],["heb","H-E-B, Las Palmas",-1116.0,206.2,44,32,16.1],["heb","H-E-B, El Mercado",-819.9,-458.5,44,32,2.8],["heb","H-E-B, Deco District",-646.9,-789.9,44,32,9.1],["heb","H-E-B, Lincoln Heights",223.2,-1283.6,46,34,343.2],["heb","H-E-B, Alon Market",-643.1,-2122.2,46,34,292.0],["heb","H-E-B, Bandera and 1604",-2460.8,-2051.2,48,34,45.2],["heb","H-E-B, 281 and Evans",332.4,-3340.9,48,34,62.7],["heb","H-E-B, New Braunfels and Houston",621.6,-39.3,44,32,359.0],["heb","H-E-B, Foster Rd",1792.7,-847.5,44,32,26.6],["heb","H-E-B, De Zavala",-1367.8,-2083.7,46,34,359.2]];
const NICE_LM = {};
