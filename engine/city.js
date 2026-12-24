// The map itself: what stands where, what it is called, how to get there. Fills in the City contract.
import { G, S, X, Bus, fail, HALF, SQ, NSQ, cellOf, hyp, clamp, hashOf, rng } from './core.js';
import { City, own } from './contracts.js';
import { maker } from './maker.js';
import { Squares } from './stream.js';
import { makeLand } from './land.js';
import { records } from './record.js';
import { FLAGS } from './flags.js';
export let K = null;                        // the city maker on this side: K.Map_, K.City, K.World answer questions about the map
const gz = async (url, on) => { const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); const n = +r.headers.get('content-length') || 0; let got = 0; const st = r.body.pipeThrough(new TransformStream({ transform(c, q) { got += c.length; on?.(got, n); q.enqueue(c); } })); const u8 = new Uint8Array(await new Response(st).arrayBuffer()); if (u8[0] !== 0x1f || u8[1] !== 0x8b) return u8.buffer; return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
export async function loadCity(on) { const base = new URL('../city/', import.meta.url).href, got = {}, tell = k => (a, n) => { got[k] = a; on?.((got.a || 0) + (got.b || 0) + (got.c || 0)); }; const [a, b, c] = await Promise.all([gz(base + 'streets.bin.gz', tell('a')), gz(base + 'buildings.bin.gz', tell('b')), FLAGS.hills ? gz(base + 'land.bin.gz', tell('c')).catch(e => { console.warn('the land stays flat:', e.message); return null; }) : null]); return [a, b, c]; }
export async function openCity(a, b, c, signs) { K = maker({ makeLand, canvas: () => document.createElement('canvas') }); await K.openMap(a, b, c); if (FLAGS.landmarks) try { K.adopt((await import(new URL('../art/landmarks.js', import.meta.url).href)).LM); } catch (e) { fail('landmarks', e); } if (signs) try { const m = await import('./signs.js'), n = await m.namer(signs, K); rc().say = X.sayName = n.say; m.renamePlaces(K, n.say); } catch (e) { fail('signs', e); } City.ready = true; X.K = K; Bus.emit('city', K); }
// ---------- how high the ground is ----------
X.hill = (x, z) => K && K.Land ? K.Land.y(x, z) : 0;      // where no square stands yet: worked out from the map
X.hgt = (x, z) => { const q = Squares.get(cellOf(x, z)); if (q && q.hgt) { const f = X.floorIn(x, z); if (f !== null) return f + .02; if (q.wet) { const b = K.Land.bedAt(x, z); if (b !== null) return b; } return K.Land.on(q.hgt, x - q.x, z - q.z); } return X.hill(x, z); };
// how deep the water is where you stand (0 on land)
X.depth = (x, z) => { if (!K || !K.Land) return 0; const w = X.waterLevel ? X.waterLevel(x, z) : K.Land.water(x, z); if (w === null) return 0; return Math.max(0, w - (K.Land.bedAt(x, z) ?? K.Land.y(x, z))); };
// ---------- buildings ----------
let REC = null; const rc = () => REC ||= records(K); export const richAt = (x, z) => rc().richAt(x, z); X.richAt = richAt; const record = (L, dt) => rc().record(L, dt);
const listIn = c => { if (c < 0) return []; const l = K.City.real(c).filter(L => L.w && !L.own).map(L => record(L)); for (const L of K.Map_.dtIn(c)) l.push(record(L, 1)); return l; };
export const buildingsIn = listIn;
const API = {
  hgt: (x, z) => X.hgt(x, z),
  building(id) { if (!K) return null; id = +id; if (id >= 3e8) return K.Map_.dt[id - 3e8] ? record(K.Map_.dt[id - 3e8], 1) : null; if (id >= 2e8) { const c = Math.floor((id - K.City.ID) / 32); return listIn(c).find(b => b.id === id) || null; } for (const q of Squares.values()) { const B = q.blds.find(b => b.id === id); if (B) return { id, kind: B.kind, x: B.x, z: B.z, yaw: B.a, w: B.w, d: B.d, floors: B.fl, y: X.hgt(B.x, B.z), name: B.name, title: B.name || K.BNAME[B.kind] || 'Building', area: K.Map_.areaAt(B.x, B.z), rich: richAt(B.x, B.z) }; } return null; },
  // near(x, z, r, kind): buildings within r meters, nearest first. kind: 'house', 'market', 'diner' ... or a test on the building
  near(x, z, r, kind) { const o = [], ok = typeof kind === 'function' ? kind : kind ? b => b.kind === kind || b.style === kind : null; for (let i = Math.floor((x - r + HALF) / SQ); i <= Math.floor((x + r + HALF) / SQ); i++) for (let j = Math.floor((z - r + HALF) / SQ); j <= Math.floor((z + r + HALF) / SQ); j++) if (i >= 0 && j >= 0 && i < NSQ && j < NSQ) for (const b of listIn(j * NSQ + i)) { const d = hyp(b.x - x, b.z - z); if (d < r && (!ok || ok(b))) o.push([d, b]); } return o.sort((a, b) => a[0] - b[0]).map(q => q[1]); },
  // which building a point is inside of, or null
  inside(x, z) { const c = cellOf(x, z); if (c < 0) return null; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) for (const b of listIn(c + v * NSQ + u)) { const dx = x - b.x, dz = z - b.z, C = Math.cos(b.yaw), s = Math.sin(b.yaw); if (Math.abs(dx * C - dz * s) < b.w / 2 && Math.abs(dx * s + dz * C) < b.d / 2) return b; } return null; },
  where(x, z) { const r = K.Map_.roadNear(x, z, 90, e => e.name), b = API.inside(x, z); return { area: K.Map_.areaAt(x, z) || 'San Antonio', street: r ? r.e.name : '', near: b ? b.title : '', building: b ? b.id : null, on: !!r && r.d < r.e.hw }; },
  // every named place of a kind: K for the letters see engine/maker/32b-find.js (r food, h hotel, H hospital, s groceries, g gas, t movies, C church ...)
  places: k => K.City.places().filter(p => !k || p.k === k),
  find(text, x = G.eye?.x || 0, z = G.eye?.z || 0) { return K.Find.query(text, x, z).map(r => ({ name: r.n, kind: r.sub || (r.k === '/' ? 'Street' : ''), x: r.x, z: r.z, far: hyp(r.x - x, r.z - z) })); },
  door(id) { for (const q of Squares.values()) { const l = q.doors.filter(d => d.bid === id && d.ext && !d.gone); if (l.length) { const d = l[0], cx = d.x + Math.cos(d.a) * d.w / 2, cz = d.z - Math.sin(d.a) * d.w / 2; return { x: cx, z: cz, y: d.y, yaw: d.a, door: d }; } } const b = API.building(id); if (!b) return null; return { x: b.x + Math.sin(b.yaw) * b.d / 2, z: b.z + Math.cos(b.yaw) * b.d / 2, y: b.y, yaw: b.yaw, door: null }; },
  road: (x, z, r = 60, ok) => K.Map_.roadNear(x, z, r, ok),
  // the quickest way along the streets: { points: [[x, z], ...], length, minutes, turns: [{ at, street, turn }] }
  route(a, b, mode = 'car') { return findWay(a.x, a.z, b.x, b.z, mode); }
};
own(City, API, 'engine');
// ---------- finding the way: nearest street corner to nearest street corner, highways are quicker, one-way streets count for cars ----------
const SPEED = [27, 17, 14, 11, 9]; let gs = null, from = null, seen = null, mark = 0;
function findWay(ax, az, bx, bz, mode) {
  const M = K.Map_, W = M.raw, car = mode !== 'foot', A = M.roadNear(ax, az, 400, e => car || e.k > 0) || M.roadNear(ax, az, 3000), B = M.roadNear(bx, bz, 400, e => car || e.k > 0) || M.roadNear(bx, bz, 3000); if (!A || !B) return { points: [[ax, az], [bx, bz]], length: hyp(ax - bx, az - bz), minutes: 0, turns: [] };
  const n = W.nx.length; if (!gs || gs.length !== n) { gs = new Float32Array(n); from = new Int32Array(n); seen = new Uint32Array(n); } mark++; const hx = [], hv = [], push = (k, v) => { let i = hx.length; hx.push(k); hv.push(v); while (i) { const p = (i - 1) >> 1; if (hx[p] <= k) break; hx[i] = hx[p]; hv[i] = hv[p]; i = p; } hx[i] = k; hv[i] = v; }, pop = () => { const v = hv[0], k = hx.pop(), w = hv.pop(), m = hx.length; if (m) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= m) break; if (c + 1 < m && hx[c + 1] < hx[c]) c++; if (hx[c] >= k) break; hx[i] = hx[c]; hv[i] = hv[c]; i = c; } hx[i] = k; hv[i] = w; } return v; };
  const v = car ? 1 / 25 : 1 / 1.6, goal = [B.e.a, B.e.b], h = i => hyp(W.nx[i] - bx, W.nz[i] - bz) * v, start = (i, d) => { gs[i] = d; from[i] = -1; seen[i] = mark; push(d + h(i), i); }; const cost = e => car ? W.len[e] / (SPEED[W.ek[e]] || 9) + 1.5 : W.ek[e] === 0 ? W.len[e] * 9 : W.len[e] / 1.6; const one = e => car && W.ef[e] & 8;
  if (!(one(A.e.i) && !(W.ef[A.e.i] & 16))) start(A.e.a, hyp(W.nx[A.e.a] - ax, W.nz[A.e.a] - az) * v); if (!(one(A.e.i) && W.ef[A.e.i] & 16)) start(A.e.b, hyp(W.nx[A.e.b] - ax, W.nz[A.e.b] - az) * v);
  let end = -1, c = 0; const shut = new Uint8Array(0); while (hx.length && c++ < 400000) { const i = pop(); if (goal.includes(i)) { end = i; break; } const g0 = gs[i]; for (let k = W.vo[i]; k < W.vo[i + 1]; k++) { const e = W.va[k], o = W.ea[e] === i ? W.eb[e] : W.ea[e]; if (one(e)) { const fw = W.ea[e] === i; if (fw === !!(W.ef[e] & 16)) continue; } const g = g0 + cost(e); if (seen[o] !== mark || g < gs[o] - 1e-4) { seen[o] = mark; gs[o] = g; from[o] = e; push(g + h(o), o); } } }
  if (end < 0) return { points: [[ax, az], [bx, bz]], length: hyp(ax - bx, az - bz), minutes: 0, turns: [], lost: true };
  const es = []; let i = end; while (from[i] >= 0) { const e = from[i]; es.push([e, W.ea[e] === i ? -1 : 1]); i = W.ea[e] === i ? W.eb[e] : W.ea[e]; } es.reverse(); const pts = [[ax, az], [A.px, A.pz]], turns = []; let len = hyp(A.px - ax, A.pz - az), name = A.e.name; for (const [e, d] of es) { const E = M.E(e), P = E.P, m = E.n; if (E.name && E.name !== name) { turns.push({ at: len, street: E.name, x: d > 0 ? P[0] : P[m * 2 - 2], z: d > 0 ? P[1] : P[m * 2 - 1] }); name = E.name; } for (let j = 0; j < m; j++) { const q = d > 0 ? j : m - 1 - j, x = P[q * 2], z = P[q * 2 + 1], l = pts[pts.length - 1]; const s = hyp(x - l[0], z - l[1]); if (s > .05) { len += s; pts.push([x, z]); } } } for (const p of [[B.px, B.pz], [bx, bz]]) { const l = pts[pts.length - 1]; len += hyp(p[0] - l[0], p[1] - l[1]); pts.push(p); }
  return { points: pts, length: len, minutes: gs[end] / 60, turns };
}
