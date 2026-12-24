// Builds the city, one 48 m square at a time, away from the page so that the picture never waits. See stream.js for the other end.
import { maker } from './maker.js';
let M = null, past = 1, sent = new Set(); const X0 = [];
const post = (o, t) => postMessage(o, t || []);
const onTex = (name, x, y, c) => { if (!c.width || !c.height) return; const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height); post({ t: 'tex', name, x, y, w: c.width, h: c.height, data: d.data }, [d.data.buffer]); };
const bufs = (o, l) => { if (!o) return; for (const k in o) if (ArrayBuffer.isView(o[k])) l.push(o[k].buffer); };
// a mesh with its glass moved to the end, so that the page can draw panes on their own
function split(m) { const ix = m.ix, a = new ix.constructor(ix.length); let n = 0, g = []; for (let i = 0; i < ix.length; i += 3) { if (m.idf[ix[i] * 2 + 1] & 32) g.push(ix[i], ix[i + 1], ix[i + 2]); else { a[n++] = ix[i]; a[n++] = ix[i + 1]; a[n++] = ix[i + 2]; } } m.glass = n; for (const v of g) a[n++] = v; m.ix = a; return m; }
function box(m) { const p = m.pos; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } m.box = [x0, y0, z0, x1, y1, z1]; return m; }
// ids as the contract has them: lots 2e8 + cell * 32 + place, downtown outlines 3e8 + number (the maker keeps 100 and 26000 in front of them)
const pub = id => id === undefined || id === null ? id : id >= 2e8 ? id - 100 : id >= 26000 && id < 40000 ? 3e8 + id - 26000 : id;
const gam = v => Math.pow(v < 0 ? 0 : v, .4545);
function model(n) { if (sent.has(n)) return; sent.add(n); const g = M.G_(n), m = g.ni ? box(M.uploadGeo(g)) : null, l = []; bufs(m, l); post({ t: 'model', n, m }, l); }
function square(ci) {
  const W = M.World; W.past = past; const it = M.buildChunk(ci); let s; do { s = it.next(); } while (!s.done); const c = W.ch.get(ci), X = c.x, Z = c.z, out = { t: 'sq', ci, x: X, z: Z }, tr = [];
  const G = c.ground.m; if (G) { const lay = new Uint8Array(G.n); c.ground.r.forEach((q, L) => { if (q) for (let i = q[0], e = q[0] + q[1]; i < e; i++) lay[G.ix[i]] = L; }); G.lay = lay; box(G); bufs(G, tr); } out.ground = G;
  for (const k of ['solid', 'leaf']) { const m = c[k]; if (m) { if (k === 'solid') split(m); box(m); bufs(m, tr); } out[k] = m; }
  // furniture, lamps, trees: many copies of a few models
  const by = {}, put = (n, x, y, z, a, k, r, g, b) => { (by[n] || (by[n] = [])).push(x - X, y, z - Z, a, k, gam(r), gam(g), gam(b)); }; for (const p of c.props) put(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8]);
  for (const t of c.trees) { put(t[0], t[1], 0, t[2], t[3], t[4], 1, 1, 1); put(t[0] + 'L', t[1], 0, t[2], t[3], t[4], t[5], t[6], t[7]); }
  out.props = []; for (const n in by) { model(n); const l = by[n], k = l.length / 8, d = new Float32Array(k * 16), col = new Float32Array(k * 3); for (let i = 0; i < k; i++) { const o = i * 8, q = i * 16, C = Math.cos(l[o + 3]) * l[o + 4], S = Math.sin(l[o + 3]) * l[o + 4]; d[q] = C; d[q + 2] = -S; d[q + 5] = l[o + 4]; d[q + 8] = S; d[q + 10] = C; d[q + 12] = l[o]; d[q + 13] = l[o + 1]; d[q + 14] = l[o + 2]; d[q + 15] = 1; col[i * 3] = l[o + 5]; col[i * 3 + 1] = l[o + 6]; col[i * 3 + 2] = l[o + 7]; } tr.push(d.buffer, col.buffer); out.props.push({ n, d, col }); }
  out.doors = c.doors.filter(d => !d.gone).map(d => ({ key: pub(d.bid) + ':' + d.i, bid: pub(d.bid), x: d.x, z: d.z, a: d.a, w: d.w, sw: d.sw, glass: d.glass, ext: d.ext, locked: !!d.locked, open: d.tgt ? 1 : 0, hp: d.hp, col: d.col.map(gam) })); model('door'); model('doorglass');
  const N = c.cols.length, cols = new Float32Array(N * 10); c.cols.forEach((k, i) => { const o = i * 10; cols[o] = k.x - X; cols[o + 1] = k.z - Z; cols[o + 2] = k.r || k.hw; cols[o + 3] = k.r ? 0 : k.hd; cols[o + 4] = k.c; cols[o + 5] = k.s; cols[o + 6] = k.h; cols[o + 7] = k.f; cols[o + 8] = k.r ? 1 : 0; cols[o + 9] = k.bid === undefined ? -1 : 0; }); out.cols = cols; out.bids = Float64Array.from(c.cols, k => k.bid === undefined ? -1 : pub(k.bid)); tr.push(cols.buffer, out.bids.buffer);
  out.lamps = c.lamps.map(l => [l[0], l[1], l[2], l[3]]); out.cars = c.cars.map(q => ({ key: q.key, t: q.t, x: q.x, z: q.z, a: q.a, tint: q.tint.map(gam), wreck: q.wreck, burnt: q.burnt, fuel: q.fuel, L: q.L, W: q.W })); for (const q of c.cars) model(q.t);
  out.conts = c.conts.map(q => ({ key: q.key, x: q.x, z: q.z, k: q.k, type: q.type, r: q.r, bid: q.b ? pub(q.b.id) : undefined }));
  out.blds = c.blds.map(B => ({ id: pub(B.id), kind: B.kind, x: B.x, z: B.z, a: B.a, w: B.bw || (B.lot && B.lot.w) || 10, d: B.bd || (B.lot && B.lot.d) || 8, wallH: B.wallH, top: B.top || 4, enter: B.enter, fl: B.lot && B.lot.fl || 1, name: B.name || (B.lot && B.lot.nm && B.lot.nm[0] && B.lot.nm[0][0]) || '', units: B.units.map(u => ({ k: u.k, x0: u.x0, z0: u.z0, x1: u.x1, z1: u.z1 })), furn: B.furn.map(f => ({ t: f.type, x: f.x, z: f.z, a: f.a, w: f.w, d: f.d })), lights: B.lights }));
  kept.delete(ci); kept.set(ci, { B: c.blds.filter(B => B.enter), X, Z }); if (kept.size > 420) kept.delete(kept.keys().next().value);
  for (const k of c.cols) W.remCol(k); for (const d of c.doors) if (d.c) W.remCol(d.c); W.ch.delete(ci); post(out, [...new Set(tr)]);
}
// the rooms of one square, furnished: floors, inner walls, shelves, beds. Asked for when you come near
const kept = new Map(); function rooms(ci) { const k = kept.get(ci), tr = [], out = { t: 'in', ci, m: null }; if (k && k.B.length) { const P = []; for (const B of k.B) { const m = M.buildInterior(B, k.X, k.Z); if (m) P.push(m); } if (P.length) { let n = 0, ni = 0; for (const m of P) { n += m.n; ni += m.ni; } const o = { n, ni, pos: new Float32Array(n * 3), uv: new Float32Array(n * 2), col: new Uint8Array(n * 4), nrm: new Int8Array(n * 4), idf: new Uint16Array(n * 2), ix: n < 65536 ? new Uint16Array(ni) : new Uint32Array(ni) }; let a = 0, b = 0; for (const m of P) { o.pos.set(m.pos, a * 3); o.uv.set(m.uv, a * 2); o.col.set(m.col, a * 4); o.nrm.set(m.nrm, a * 4); o.idf.set(m.idf, a * 2); for (let i = 0; i < m.ni; i++) o.ix[b + i] = m.ix[i] + a; a += m.n; b += m.ni; } out.m = box(o); bufs(o, tr); } } post(out, [...new Set(tr)]); }
// the city from afar: one tile of 8 x 8 squares, or of 32 x 32 for the horizon
function farMesh(g) { if (!g || !g.ni) return null; const m = box(M.uploadGeo(g)); m.cells = g.cells.slice(0, g.n * 2); return m; }
function far(ti, tj, big) { M.World.past = past; const f = big ? M.horizonTile(ti, tj) : M.farTile(ti, tj), out = { t: 'far', ti, tj, big, solid: farMesh(f.g), leaf: farMesh(f.l), x: f.g.ox, z: f.g.oz }, tr = []; bufs(out.solid, tr); bufs(out.leaf, tr); post(out, [...new Set(tr)]); }
onmessage = async e => {
  const m = e.data; try {
    if (m.t === 'open') { M = maker({ canvas: () => new OffscreenCanvas(1, 1), onTex: m.far ? null : onTex }); await M.openMap(m.streets, m.buildings); past = m.past; M.World.stage = m.stage || 0; M.initSigns(m.sign || 2048); M.initNames(m.sign || 2048); if (m.fonts) try { for (const f of m.fonts) { const q = new FontFace(f.n, 'url(' + f.u + ')', f.o || {}); await q.load(); self.fonts.add(q); } } catch (err) { /* plain letters will do */ } post({ t: 'open', NC: M.Map_.NC }); }
    else if (m.t === 'sq') square(m.ci); else if (m.t === 'far') far(m.ti, m.tj, m.big); else if (m.t === 'in') rooms(m.ci); else if (m.t === 'model') model(m.n); else if (m.t === 'world') { past = m.past ?? past; if (m.stage !== undefined) M.World.stage = m.stage; if (m.removed) M.World.removed = new Set(m.removed); }
  } catch (err) { post({ t: 'err', at: m.t, ci: m.ci, ti: m.ti, tj: m.tj, big: m.big, msg: String(err && err.stack || err).slice(0, 900) }); }
};
