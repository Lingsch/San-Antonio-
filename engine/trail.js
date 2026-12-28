// The last stretch of the way: blue arrows on the floor from your feet to where you want to go, round walls, shelves and counters. On the street the arrows of
// the map show the way (map.js); these take over indoors and for the last 58 meters. A game can also send you somewhere near by hand:
//   X.trail.to({ x, z, y })   X.trail.to(null)        Slider 'arrows' (Arrows on the road)
import * as THREE from './three.js';
import { G, S, X, Bus, onFrame, onStep, clamp, hyp, wrapA } from './core.js';
import { City, Slider } from './contracts.js';
import { Solid } from './solid.js';
import { P, floorAt } from './walk.js';
import { work, Work } from './work.js';
const C = .5, REACH = 58, MOST = 40, BLUE = [.26, .62, 1]; let hand = null, F = null, busy = 0, path = null, mesh = null, again = 0, look = 0, was = [1e9, 1e9], n = 0;
X.trail = { to(q) { hand = q && Number.isFinite(q.x + q.z) ? q : null; if (!hand) clear(); }, get on() { return n; }, get path() { return path; }, clear };
function clear() { path = null; F = null; Work.drop?.('trail'); busy = 0; }
// ---------- how far every place around is from the goal ----------
// blocked: what a body can't get through, one byte for half a meter. A closed door is no wall, people step aside
function* field(gx, gz, gy, px, pz, py) {
  const half = Math.ceil((Math.max(Math.abs(gx - px), Math.abs(gz - pz)) / 2 + 13) / C), N = half * 2, x0 = Math.floor((gx + px) / 2 / C - half) * C, z0 = Math.floor((gz + pz) / 2 / C - half) * C, B = new Uint8Array(N * N), E = .27, level = Math.abs(py - X.hgt(px, pz)) > 1.3, list = [];
  Solid.each(x0 + half * C, z0 + half * C, half * C, c => { if (!c.door && !(c.id !== undefined && c.r) && !(c.car && c.car === P.car)) list.push(c); }); let k = 0;
  for (const c of list) { const y = level ? py : Math.max(X.hgt(c.x, c.z), X.deckAt?.(c.x, c.z) ?? -1e9); if (c.y1 <= y + .42 || c.y0 >= y + 1.55) continue; const q = Math.abs(c.c || 0), s = Math.abs(c.s || 0), ex = (c.r ? c.r : c.hw * q + c.hd * s) + E, ez = (c.r ? c.r : c.hw * s + c.hd * q) + E, i0 = Math.max(0, Math.floor((c.x - ex - x0) / C)), i1 = Math.min(N - 1, Math.floor((c.x + ex - x0) / C)), j0 = Math.max(0, Math.floor((c.z - ez - z0) / C)), j1 = Math.min(N - 1, Math.floor((c.z + ez - z0) / C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x0 + (i + .5) * C - c.x, dz = z0 + (j + .5) * C - c.z; if (c.r ? dx * dx + dz * dz < (c.r + E) ** 2 : Math.abs(dx * c.c - dz * c.s) < c.hw + E && Math.abs(dx * c.s + dz * c.c) < c.hd + E) B[j * N + i] = 1; } if (++k % 220 === 0) yield; }
  // narrow places cost a little more, so that the way keeps to the middle of an aisle
  const W = new Uint8Array(N * N); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const o = j * N + i; if (!B[o]) W[o] = B[o - 1] || B[o + 1] || B[o - N] || B[o + N] ? 6 : 0; } yield;
  const free = (x, z, r) => { const i0 = Math.floor((x - x0) / C), j0 = Math.floor((z - z0) / C); let b = -1, bd = 1e9; for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const i = i0 + u, j = j0 + v, d = u * u + v * v; if (i < 0 || j < 0 || i >= N || j >= N || d >= bd || B[j * N + i]) continue; bd = d; b = j * N + i; } return b; };
  const start = free(gx, gz, 6); if (start < 0) return null; const D = new Int32Array(N * N).fill(1e9), ring = Array.from({ length: 32 }, () => []); D[start] = 0; ring[0].push(start); let left = 1, d = 0, done = 0;
  const NB = [[1, 10], [-1, 10], [N, 10], [-N, 10], [N + 1, 14], [N - 1, 14], [-N + 1, 14], [-N - 1, 14]];
  while (left > 0) { const l = ring[d & 31]; while (l.length) { const o = l.pop(); left--; if (D[o] !== d) continue; const i = o % N, j = (o - i) / N; if (i < 1 || j < 1 || i > N - 2 || j > N - 2) continue; for (let q = 0; q < 8; q++) { const [st, w] = NB[q], t = o + st; if (B[t]) continue; if (q > 3) { const a = st > 0 ? N : -N, b = st - a; if (B[o + a] || B[o + b]) continue; } const e = d + w + W[t]; if (e < D[t]) { D[t] = e; ring[e & 31].push(t); left++; } } if (++done % 5000 === 0) yield; } d++; }
  return { N, x0, z0, B, W, D, free, gx, gz, gy, built: G.built, t: G.time };
}
// a straight line that keeps an arm's length from every wall: it never cuts the edge of a doorway, there it follows the middle
const open = (f, ax, az, bx, bz) => { const L = hyp(bx - ax, bz - az), m = Math.ceil(L / .22); for (let i = 1; i < m; i++) { const x = ax + (bx - ax) * i / m, z = az + (bz - az) * i / m, o = Math.floor((z - f.z0) / C) * f.N + Math.floor((x - f.x0) / C); if (f.B[o] || f.W[o]) return false; } return true; };
// downhill through the field, then pulled tight round the corners
function trace(f, x, z) { let o = f.free(x, z, 3); if (o < 0 || f.D[o] >= 1e9) return null; const N = f.N, L = [[x, z]]; for (let g = 0; g < 900 && f.D[o] > 0; g++) { let b = o, bd = f.D[o]; for (const st of [1, -1, N, -N, N + 1, N - 1, -N + 1, -N - 1]) { const t = o + st; if (f.D[t] < bd && !f.B[t]) { if (Math.abs(st) > 1 && Math.abs(st) !== N) { const a = st > 0 ? N : -N; if (f.B[o + a] || f.B[o + st - a]) continue; } bd = f.D[t]; b = t; } } if (b === o) break; o = b; L.push([f.x0 + (o % N + .5) * C, f.z0 + (Math.floor(o / N) + .5) * C]); } L.push([f.gx, f.gz]);
  const R = [L[0]]; let a = 0; while (a < L.length - 1) { let b = Math.min(L.length - 1, a + 60); while (b > a + 1 && !open(f, L[a][0], L[a][1], L[b][0], L[b][1])) b--; R.push(L[b]); a = b; } return R; }
// Calculate a separate walkable trail for a scene without changing the player's navigation.
export function* floorRoute(from, to) {
  const f = yield* field(to.x, to.z, to.y, from.x, from.z, from.y);
  return f ? trace(f, from.x, from.z) : null;
}
// ---------- which way it is just now ----------
function aim() { const M = X.map, g = hand || M?.goal; if (!g) return null; const d = hyp(g.x - P.x, g.z - P.z), home = G.indoors && d < 180 && X.sameHouse(g.x, g.z); /* across a big store the way stays inside */ if (G.indoors && d > REACH && !home) { const q = City.door(G.indoors.id); return q && Math.abs((q.y ?? P.y) - P.y) < 1.6 ? { x: q.x + Math.sin(q.yaw || 0) * 1.2, z: q.z + Math.cos(q.yaw || 0) * 1.2, y: q.y ?? P.y, walk: 1 } : null; } if (P.car || d > REACH && !home) return null; if (g.y !== undefined && Math.abs(g.y - P.y) > 1.7) return null; return { x: g.x, z: g.z, y: g.y ?? P.y, walk: 1 }; }
onStep(dt => {
  if ((look -= dt) > 0) return; look = .18; const on = G.ready && !G.menu && Slider.get('arrows') !== 0 && !X.noTrail, g = on ? aim() : null; if (!g) { path = null; F = null; return; }
  if (hyp(g.x - P.x, g.z - P.z) < 1.5) { path = null; return; } again -= .18; const old = F && (hyp(F.gx - g.x, F.gz - g.z) > .8 || P.x < F.x0 + 1.5 || P.z < F.z0 + 1.5 || P.x > F.x0 + F.N * C - 1.5 || P.z > F.z0 + F.N * C - 1.5 || again < 0 && (F.built !== G.built || G.time - F.t > 5));
  if ((!F || old) && !busy) { busy = 1; again = 1.6; work(() => field(g.x, g.z, g.y, P.x, P.z, P.y), { order: 2, key: 'trail' }).then(f => { busy = 0; F = f || null; was = [1e9, 1e9]; if (!f) again = 3; }, () => { busy = 0; }); }
  if (F && hyp(was[0] - P.x, was[1] - P.z) > .3) { was = [P.x, P.z]; path = trace(F, P.x, P.z); }
}, 72);
// ---------- the arrows ----------
function make() { const g = new THREE.BufferGeometry(), V = [], I = [], K = []; for (const [w, h, t, e, y, c] of [[.6, .4, .48, .09, -.006, .1], [.5, .34, .3, 0, 0, 1]]) { const b = V.length / 3; V.push(-w, y, -h - e, 0, y, h - t, 0, y, h + e, -w, y, -h + t, w, y, -h - e, w, y, -h + t); I.push(b, b + 3, b + 2, b, b + 2, b + 1, b + 4, b + 1, b + 2, b + 4, b + 2, b + 5); for (let i = 0; i < 6; i++) K.push(c, c * .8, c * .5 + (c === 1 ? .5 : 0)); } for (let i = 18; i < 36; i++) K[i] = 1; /* a dark rim under the gold: it shows on pale floors too */ g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); const m = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: .92, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); mesh = new THREE.InstancedMesh(g, m, MOST); mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.userData.noShade = true; mesh.name = 'trail'; G.root.add(mesh); }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3();
let made = null, spots = [];
// where they lie is worked out once for every new path; the glow that runs along them, for every picture
function lay() { spots = []; if (!path || path.length < 2) return; let y = P.y, skip = .95; for (let i = 1; i < path.length && spots.length < 34; i++) { const [ax, az] = path[i - 1], [bx, bz] = path[i], L = hyp(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az); let t = skip; while (t < L - .1 && spots.length < 34) { const x = ax + (bx - ax) * t / L, z = az + (bz - az) * t / L; y = floorAt(x, z, y + .55, .1, .4); spots.push([x, y + .035, z, yaw, .5]); t += .86; } skip = t - L; }
  for (let i = 0; i < spots.length; i++) { const a = spots[i], b = spots[Math.min(spots.length - 1, i + 1)], c = spots[Math.max(0, i - 1)], d = hyp(b[0] - c[0], b[2] - c[2]); a[5] = d > .1 && Math.abs(b[1] - c[1]) < d ? -Math.atan2(b[1] - c[1], d) : 0; } }
onFrame(() => { if (path !== made) { made = path; lay(); } n = spots.length; if (!mesh) { if (!n || !G.root) return; make(); } mesh.visible = n > 0; if (!n) return; mesh.count = n; const T = G.time * 7, I = mesh.instanceColor.array, night = .82 + .18 * (1 - (G.env?.night || 0));
  for (let i = 0; i < n; i++) { const q = spots[i], near = clamp((hyp(q[0] - P.x, q[2] - P.z) - .7) / .8, 0, 1), end = clamp((n - i) / 5, .25, 1), k = near * end; _e.set(q[5], q[3], 0); _q.setFromEuler(_e); _p.set(q[0], q[1], q[2]); _s.setScalar(q[4] * (.35 + .65 * k)); _m.compose(_p, _q, _s); _m.toArray(mesh.instanceMatrix.array, i * 16); const w = (.78 + .3 * Math.max(0, Math.sin(T - i * .8))) * night; I[i * 3] = BLUE[0] * w; I[i * 3 + 1] = BLUE[1] * w; I[i * 3 + 2] = BLUE[2] * w; } mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; }, 74);
Bus.on('loaded', clear); Bus.on('fresh', clear); void S; void wrapA;
