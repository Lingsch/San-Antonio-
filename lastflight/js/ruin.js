// What weeks and months without people do to the city: grass that nobody cuts, weeds in the cracks, paper along the curbs, what people dropped when they ran.
// Every square of the city is looked at once when it arrives (which half meter is lawn, street, sidewalk), and then the same place always grows the same things.
import * as THREE from '../../engine/three.js';
import { G, S, X, Bus, onFrame, clamp, hyp } from '../../engine/core.js';
import { Slider } from '../../engine/contracts.js';
import { cam } from '../../engine/cam.js';
import { Squares } from '../../engine/stream.js';
import { leafMat } from '../../engine/citymat.js';
import { MATS } from '../../engine/bake.js';
import { L, day, dateNow } from './state.js';
import { merge, box, tube, ball } from './kit.js';
import { PIECE } from './fort.js';
const { sin, cos, PI, min, max, abs, floor, sqrt } = Math, TAU = PI * 2;
Slider.add({ id: 'lfgrass', group: 'The city', name: 'How high the grass grows', min: 0, max: 2, step: .1, value: 1 }); Slider.add({ id: 'lfgrassn', group: 'Picture', name: 'Grass and weeds', min: 0, max: 2, step: .1, value: 1, phone: .3 }); Slider.add({ id: 'lflitter', group: 'Picture', name: 'Paper and trash in the streets', min: 0, max: 2, step: .1, value: 1, phone: .5 });
export const N = 96, C = .5, no = n => MATS[n][0] + 1;
const GREEN = new Uint8Array(256), HARD = new Uint8Array(256), ROAD = new Uint8Array(256); for (const k of ['grass', 'drygrass', 'brush', 'crops']) GREEN[no(k)] = 1; GREEN[no('drygrass')] = 2; for (const k of ['asphalt', 'sidewalk', 'slab', 'pavers', 'flagstone', 'gravel', 'polished']) HARD[no(k)] = 1; ROAD[no('asphalt')] = 1; ROAD[no('sidewalk')] = 2;
// a number between 0 and 1 for a place, always the same one
export const h2 = (a, b, k = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(k | 0, 974634973); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// ---------- what the ground is made of, half meter by half meter ----------
function raster(q) {
  const g = q.ground?.geometry, A = g?.attributes, ix = g?.index?.array, p = A?.position?.array, c = A?.aCol?.array, lay = A?.aLay?.array; if (!p || !c || !ix) return null; const top = new Uint8Array(N * N), lv = new Float32Array(N * N).fill(-1);
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t], b = ix[t + 1], d = ix[t + 2], ax = p[a * 3] / C, az = p[a * 3 + 2] / C, bx = p[b * 3] / C, bz = p[b * 3 + 2] / C, dx = p[d * 3] / C, dz = p[d * 3 + 2] / C, ar = (bx - ax) * (dz - az) - (bz - az) * (dx - ax); if (abs(ar) < 1e-6) continue;
    const i0 = max(0, Math.ceil(min(ax, bx, dx) - .5)), i1 = min(N - 1, floor(max(ax, bx, dx) - .5)), j0 = max(0, Math.ceil(min(az, bz, dz) - .5)), j1 = min(N - 1, floor(max(az, bz, dz) - .5)), l = lay ? lay[a] : 0, m = c[a * 4 + 3] + 1, s = ar > 0 ? 1 : -1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i + .5, z = j + .5; if (((bx - ax) * (z - az) - (bz - az) * (x - ax)) * s < 0 || ((dx - bx) * (z - bz) - (dz - bz) * (x - bx)) * s < 0 || ((ax - dx) * (z - dz) - (az - dz) * (x - dx)) * s < 0) continue; const k = j * N + i; if (l >= lv[k]) { lv[k] = l; top[k] = m; } }
  }
  return top;
}
Bus.on('square', q => { if (L.world?.past) return; try { q.top = raster(q); q.lfp = null; dirty = 1; } catch (e) { console.error(e); } }); Bus.on('gone', () => { dirty = 1; });
// what is under this point: the name's number, or 0 when nobody knows
export const surfaceAt = (x, z) => { for (const q of Squares.values()) if (x >= q.x && x < q.x + 48 && z >= q.z && z < q.z + 48) return q.top ? q.top[floor((z - q.z) / C) * N + floor((x - q.x) / C)] : 0; return 0; };
export const isRoad = (x, z) => ROAD[surfaceAt(x, z)] === 1, isGreen = (x, z) => GREEN[surfaceAt(x, z)] > 0;
// ---------- where things grow and lie ----------
const DENS = .42; // of all half meters, how many can carry a tuft
function points(q) {
  const T = q.top, g = [], w = [], l = [], X0 = Math.round(q.x / C), Z0 = Math.round(q.z / C); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const m = T[j * N + i]; if (!m) continue; const a = h2(X0 + i, Z0 + j); if (GREEN[m]) { if (a < DENS) g.push(i, j, a / DENS, GREEN[m] === 2 ? 1 : 0); } else if (HARD[m]) { const e = (T[j * N + max(0, i - 1)] !== m || T[j * N + min(N - 1, i + 1)] !== m || T[max(0, j - 1) * N + i] !== m || T[min(N - 1, j + 1) * N + i] !== m) ? 1 : 0; const b = h2(X0 + i, Z0 + j, 5); if (b < (e ? .11 : .006)) w.push(i, j, b / (e ? .11 : .006), 0); const d = h2(X0 + i, Z0 + j, 9); if (d < (e ? .022 : .0045)) l.push(i, j, d / (e ? .022 : .0045), m === no('asphalt') ? 0 : 1); }
  }
  // nothing grows under a roof: porches, carports
  const shut = (x, z) => { const y = X.roofTop?.(x, z); return y !== null && y !== undefined && y > X.hgt(x, z) + 1.6; };
  const put = (o, sc) => { const n = o.length / 4, f = new Float32Array(n * 6); for (let k = 0; k < n; k++) { const i = o[k * 4], j = o[k * 4 + 1], x = q.x + (i + .5 + (h2(X0 + i, Z0 + j, 1) - .5) * .9) * C, z = q.z + (j + .5 + (h2(X0 + i, Z0 + j, 2) - .5) * .9) * C; f[k * 6] = x; f[k * 6 + 1] = X.hgt(x, z); f[k * 6 + 2] = z; f[k * 6 + 3] = shut(x, z) ? 9 : o[k * 4 + 2]; f[k * 6 + 4] = h2(X0 + i, Z0 + j, 3); f[k * 6 + 5] = o[k * 4 + 3]; } void sc; return f; };
  return { g: put(g), w: put(w), l: put(l), shell: q.shell ? 1 : 0 };
}
// ---------- a tuft: three cards from the city's own sheet of leaves ----------
function tuftGeo(cell, n = 3) {
  const u0 = (cell % 4) / 4 + .004, v0 = floor(cell / 4) / 4 + .004, k = .242, P = [], U = [], Q = [], M = [], F = [], I = []; for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : i / n * PI + .3, c = cos(a) * .5, s = sin(a) * .5, ox = (i - (n - 1) / 2) * .16, oz = n === 1 ? 0 : (i % 2 ? .13 : -.12), o = P.length / 3, v = .88 + i * .08; for (const [sx, y, u, w, ao] of [[-1, 0, 0, 1, .4], [1, 0, 1, 1, .4], [1, 1, 1, 0, 1], [-1, 1, 0, 0, 1]]) { P.push(ox + c * sx + (y && n > 1 ? .1 * (i - 1) : 0), y - .02, oz + s * sx + (y && n > 1 ? -.1 : 0)); U.push(u0 + u * k, v0 + w * k); Q.push(.88 * v, .88 * v, .86 * v, y ? .17 : 0); M.push(0, .92, .38, ao); F.push(0, 1); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(Q), 4)); g.setAttribute('aNrm', new THREE.BufferAttribute(new Float32Array(M), 4)); g.setAttribute('aIdf', new THREE.BufferAttribute(new Float32Array(F), 2)); g.setAttribute('aBase', new THREE.BufferAttribute(new Float32Array(P.length / 3), 1)); g.setIndex(I); return g;
}
// ---------- what lies around ----------
const sheet = (c, w, d, up = .012) => box(c, w, .006, d, 0, up, 0), ink = (x, z, w) => box(0x4a4a48, w, .003, .012, x, .0175, z), page = (tint, w, d, head) => [sheet(tint, w, d), ...(head ? [box(0x2a2a2a, w * .8, .003, .035, 0, .0175, -d * .38)] : []), ...Array.from({ length: 6 }, (_, i) => ink(-w * .06 * (i % 3), -d * .24 + i * d * .115, w * (.78 - (i * 37 % 10) * .02)))];
const LITTER = [
  { w: 34, r: 1.05, l: () => page(0xf0ece0, .22, .29) }, { w: 16, r: 1, l: () => [...page(0xd8d2c2, .38, .56, 1), box(0x8f8a80, .13, .003, .1, .09, .0178, -.1)] }, { w: 9, r: 1, l: () => [box(0xd9a03a, .21, .006, .28, 0, .012, 0), box(0x1c1c1c, .17, .003, .05, 0, .0175, -.08), box(0xffffff, .15, .003, .02, 0, .0175, .02), box(0xffffff, .13, .003, .02, 0, .0175, .07)] },
  { w: 10, r: 1, l: () => [tube(0xe8e4da, .034, .045, .12, 0, .042, 0, PI / 2, 0, 0, 8), tube(0xc3392c, .0445, .0465, .02, 0, .042, .055, PI / 2, 0, 0, 8)] }, { w: 8, r: 1, l: () => [tube(0x3a6ab0, .033, .033, .122, 0, .033, 0, PI / 2, .4, 0, 8)] }, { w: 7, r: 1, l: () => [tube(0x5a8a5a, .036, .036, .17, 0, .036, 0, PI / 2, 0, 0, 8), tube(0x5a8a5a, .016, .013, .1, 0, .036, .13, PI / 2, 0, 0, 7)] },
  { w: 6, r: 1, l: () => [box(0x3a5c7c, .44, .02, .5, 0, .018, 0), box(0x355472, .22, .018, .17, -.29, .016, -.14, 0, .5), box(0x355472, .22, .018, .17, .28, .02, -.13, 0, -.7), box(0x40658a, .3, .03, .16, .04, .034, .12, 0, .3, .05), box(0x2c4862, .13, .012, .03, 0, .03, -.24)] }, { w: 5, r: 1.1, l: () => [ball(0x2b3036, .3, .17, .26, 0, .14, 0), ball(0x33393f, .2, .15, .2, .1, .2, .05, 0, .5), ball(0x262b30, .19, .14, .19, -.11, .19, -.04), tube(0x33393f, .1, .03, .13, .01, .36, 0, .15, 0, .1, 7), tube(0x33393f, .025, .07, .07, .02, .45, .01, .3, 0, 0, 7), box(0xc3392c, .07, .02, .07, .01, .415, 0)] }, { w: 4, r: 1.2, l: () => [box(0xb48c5a, .44, .3, .34, 0, .15, 0), box(0xa67e4e, .44, .012, .16, 0, .31, .24, .5), box(0xa67e4e, .44, .012, .16, 0, .31, -.24, -.7), box(0xd8c69a, .06, .302, .342, 0, .152, 0)] },
  { w: 3, r: 1, l: () => [ball(0x7a3a2a, .055, .05, .13, 0, .05, 0), box(0xe8e4da, .1, .022, .26, 0, .013, .01)] }, { w: 2.4, r: 1.1, l: () => [box(0x6a3430, .62, .42, .22, 0, .13, 0, PI / 2 - .12), box(0x3a1e1c, .64, .03, .23, 0, .2, .02, PI / 2 - .12), box(0x2a2a2c, .18, .03, .03, 0, .15, .26)] }
]; { let a = 0; const s = LITTER.reduce((q, o) => q + o.w, 0); for (const o of LITTER) o.to = (a += o.w) / s; }
// ---------- the meshes that are filled round you ----------
const grp = new THREE.Group(); grp.name = 'ruin'; let grass = null, dry = null, trash = null, dirty = 1, at = [1e9, 0, 0], cap = 0; const col = new THREE.Color();
// a mesh of many cards of one kind, to be filled by somebody else (the vines)
export const tuft = (cell, n, cards = 3) => { const o = new THREE.InstancedMesh(tuftGeo(cell, cards), leafMat, n); o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); o.userData.noShade = true; return o; };
function meshes() {
  cap = G.low ? 2600 : 9000; const mk = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); o.userData.noShade = true; grp.add(o); return o; };
  grass = mk(tuftGeo(7), leafMat, cap); dry = mk(tuftGeo(12), leafMat, cap >> 1); trash = LITTER.map(o => { const m = mk(merge(o.l()), X.plainMat(), G.low ? 60 : 190); m.receiveShadow = true; return m; }); (G.moving || G.root).add(grp);
}
// how high it stands after so many days: knee high in the second month, over the hip in the fifth
export const grassNow = () => { const a = max(0, (day() - 3) * (Slider.get('lfdecay') ?? 1)); return (a < 9 ? 0 : a < 60 ? (a - 9) / 51 * .52 : min(1.05, .52 + (a - 60) / 90 * .53)) * (Slider.get('lfgrass') ?? 1); };
// how green it is: spring and a wet fall, straw in August and in winter
const GREENNESS = [.35, .45, .85, 1, 1, .8, .5, .35, .55, .7, .6, .4];
function put(m, x, y, z, yaw, sx, sy, r, g, b) { const n = m.count; if (n >= m.instanceMatrix.count) return; const a = m.instanceMatrix.array, o = n * 16, c = cos(yaw) * sx, s = sin(yaw) * sx; a[o] = c; a[o + 1] = 0; a[o + 2] = -s; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = 0; a[o + 7] = 0; a[o + 8] = s; a[o + 9] = 0; a[o + 10] = c; a[o + 11] = 0; a[o + 12] = x - grp.position.x; a[o + 13] = y; a[o + 14] = z - grp.position.z; a[o + 15] = 1; const k = n * 3, q = m.instanceColor.array; q[k] = r; q[k + 1] = g; q[k + 2] = b; m.count = n + 1; }
function done(m) { m.visible = m.count > 0; if (!m.count) return; for (const [a, k] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, m.count * k); a.needsUpdate = true; } }
// nothing grows through what somebody has put up, and where people live with you the yard is kept short
let mown = new Set(), mownK = ''; const cellAt = (x, z) => (Math.round(x) + 40000) * 100003 + Math.round(z) + 40000, fortKey = () => { const F = S.lf?.fort; return F ? F.n + '.' + F.list.length : ''; };
function mow() { const k = fortKey(); if (k === mownK) return; mownK = k; mown = new Set(); for (const o of S.lf?.fort?.list || []) { const d = PIECE[o.k]; if (!d) continue; const c = cos(o.a), n = sin(o.a), a = d.s[0] / 2 + .45, b = d.s[2] / 2 + .45; for (let u = -a; u <= a + .01; u += a / Math.ceil(a / .7)) for (let v = -b; v <= b + .01; v += b / Math.ceil(b / .7)) mown.add(cellAt(o.x + u * c + v * n, o.z - u * n + v * c)); } }
export const keptAt = () => { const H = L.home, r = S.lf?.endless ? (S.lf.folk || []).filter(q => q.st === 'home').length : 0; return H && r > 1 ? { x: H.x, z: H.z, r: max(H.W || 10, H.D || 10) / 2 + 7 } : null; };
export function refill() {
  mow(); const yard = keptAt();
  if (!grass) meshes(); const H = grassNow(), nG = Slider.get('lfgrassn') ?? 1, nT = Slider.get('lflitter') ?? 1, R = min(110, (G.low ? 42 : 74) * (.6 + .4 * min(1.6, nG))), cx = cam.x, cz = cam.z, gr = GREENNESS[dateNow().getMonth()], old = L.world?.stage || 0; grp.position.set(Math.round(cx), 0, Math.round(cz)); grass.count = dry.count = 0; for (const m of trash) m.count = 0;
  const near = []; for (const q of Squares.values()) { if (!q.top) continue; const dx = max(0, abs(q.x + 24 - cx) - 24), dz = max(0, abs(q.z + 24 - cz) - 24), d = hyp(dx, dz); if (d < R) near.push([d, q]); else if (d > R + 60) q.lfp = null; } near.sort((a, b) => a[0] - b[0]);
  for (const [, q] of near) {
    if (q.lfp && !q.lfp.shell && q.shell) q.lfp = null; const p = q.lfp ||= points(q); if (H > .17 && nG > 0) for (const [f, weed] of [[p.g, 0], [p.w, 1]]) for (let i = 0; i < f.length; i += 6) { const x = f[i], z = f[i + 2], d = hyp(x - cx, z - cz); if (d > R || mown.size && mown.has(cellAt(x, z))) continue; const F = (d < 13 ? 1 : max(.07, 1 - (d - 13) / 46)) * min(1, nG) * clamp((H - .1) / .3, .25, 1), r = f[i + 3]; if (r > F) continue; const s = f[i + 4], edge = clamp((F - r) / .1, .25, 1) * clamp((R - d) / 14, 0, 1), far = 1 + min(1.3, d / 46), patch = .55 + .75 * h2(floor(x / 7), floor(z / 7), 21); let h = weed ? H * (.25 + s * .45) : H * (.6 + s * .55) * patch; if (h < .1 || weed && H < .3 && s < .8) continue; h = max(h, .22 + s * .08); if (yard && hyp(x - yard.x, z - yard.z) < yard.r) { if (s > .35) continue; h = min(h, .2 + s * .16); } const dead = f[i + 5] || s > gr + .25 * patch, w = (weed ? .16 + h * .6 : .2 + h * .85) * far, v = .8 + s * .3; if (dead) put(dry, x, f[i + 1], z, s * TAU * 3, w, h * edge * 1.05, v, v * .97, v * .8); else put(grass, x, f[i + 1], z, s * TAU * 3, w, h * edge, v * (1.06 - gr * .16), v, v * (.72 + gr * .14)); }
    if (nT > 0 && old > 0) for (let i = 0; i < p.l.length; i += 6) { const f = p.l, x = f[i], z = f[i + 2], d = hyp(x - cx, z - cz); if (d > min(R, 60)) continue; if (f[i + 3] > min(1, nT * (old < 2 ? .35 : old < 3 ? .7 : 1))) continue; const s = f[i + 4], k = LITTER.findIndex(o => s <= o.to), t = LITTER[k], v = .8 + h2(x * 10, z * 10, 4) * .32; put(trash[k], x, f[i + 1] + .012, z, h2(x * 10, z * 10, 7) * TAU, t.r * (d > 45 ? (60 - d) / 15 : 1), t.r, v, v, v); }
  }
  done(grass); done(dry); trash.forEach(done);
}
let was = ''; onFrame(() => {
  const on = L.on && L.world && !L.world.past && (L.world.stage || 0) > 0; if (!on) { grp.visible = false; was = ''; return; } grp.visible = !G.menu || G.menu !== 'loading'; const k = (grassNow() * 24 | 0) + '|' + Slider.get('lfgrassn') + '|' + Slider.get('lflitter') + '|' + dateNow().getMonth() + fortKey() + (keptAt() ? 'y' : ''), d = hyp(cam.x - at[0], cam.z - at[1]); if (!dirty && d < 5 && k === was) return; if (dirty && d < 5 && k === was && G.time - at[2] < .4) return; dirty = 0; was = k; at = [cam.x, cam.z, G.time]; refill();
}, 88);
export const Ruin = { refill, surfaceAt, grassNow, points, get grass() { return grass; }, get dry() { return dry; }, get trash() { return trash; }, group: grp };
X.surfaceAt = surfaceAt;
// the flags of Fiesta hang for three weeks more, and nobody takes them down. In April somebody hangs new ones
X.fiesta = () => !S.lf?.endless || day() < 24 || dateNow().getMonth() === 3;
