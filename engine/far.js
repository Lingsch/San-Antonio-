// The city beyond the squares round you: tiles of 384 m with every house, street and tree in a few faces each, and beyond those tiles of 1.5 km with
// houses as plain blocks, out to the horizon. A second worker makes them. Where something finer stands, the coarser one steps aside (see FARV in citymat.js).
import * as THREE from './three.js';
import { G, S, X, Bus, HALF, onFrame, fail, damp } from './core.js';
import { U } from './wf/js/toon.js';
import { FLAGS } from './flags.js';
import { CU, farMat, farLeafMat, horizonMat } from './citymat.js';
import { geoOf, Squares, Stream } from './stream.js';
const T1 = 384, T2 = 1536, tiles = new Map(), asked = new Map(); let W = null, open = false, near = null, tile = null, t = 0; export const Far = { tiles, most: 1750, on: true };
const mask = n => { const x = new THREE.DataTexture(new Uint8Array(n * n), n, n, THREE.RedFormat, THREE.UnsignedByteType); x.minFilter = x.magFilter = THREE.NearestFilter; x.unpackAlignment = 1; x.needsUpdate = true; return x; };
Bus.on('square', q => { if (!near) near = CU.uNearM.value = mask(128); const i = (q.x + HALF) / 48 & 127, j = (q.z + HALF) / 48 & 127; near.image.data[j * 128 + i] = 255; near.needsUpdate = true; }); Bus.on('gone', q => { const i = (q.x + HALF) / 48 & 127, j = (q.z + HALF) / 48 & 127; near.image.data[j * 128 + i] = 0; near.needsUpdate = true; });
const key = (i, j, b) => (b ? 'h' : 't') + i + ',' + j;
function mesh(m, mat, i0, j0, g) { const c = m.cells; for (let k = 0; k < c.length; k += 2) { c[k] = c[k] + i0 & 127; c[k + 1] = c[k + 1] + j0 & 127; } const geo = geoOf(m); const a = new THREE.BufferAttribute(c, 2); a.onUpload(function () { this.array = null; }); geo.setAttribute('aCell', a); geo.boundingSphere.radius += 30; const o = new THREE.Mesh(geo, mat); o.matrixAutoUpdate = false; o.renderOrder = 2; o.userData.noShade = true; g.add(o); }
function heard(e) { const m = e.data; if (m.t === 'open') { open = true; return; } if (m.t === 'err') { console.error('far worker', m.msg); G.errors = (G.errors || 0) + 1; asked.delete(key(m.ti, m.tj, m.big)); tiles.set(key(m.ti, m.tj, m.big), { bad: 1, i: m.ti, j: m.tj, big: m.big }); return; } if (m.t !== 'far') return; const k = key(m.ti, m.tj, m.big); if (!asked.delete(k)) return;
  try { const g = new THREE.Group(), n = m.big ? 32 : 8; g.position.set(m.x, 0, m.z); g.matrixAutoUpdate = false; g.updateMatrix(); if (m.solid) mesh(m.solid, m.big ? horizonMat : farMat, m.ti * n & 127, m.tj * n & 127, g); if (m.leaf) mesh(m.leaf, farLeafMat, m.ti * n & 127, m.tj * n & 127, g); G.farG.add(g); tiles.set(k, { g, i: m.ti, j: m.tj, big: m.big }); if (!m.big) mark(m.ti, m.tj, 255); } catch (err) { fail('far', err); } }
function mark(i, j, v) { if (!tile) tile = CU.uTileM.value = mask(16); tile.image.data[(j & 15) * 16 + (i & 15)] = v; tile.needsUpdate = true; }
function drop(k, q) { if (q.g) { q.g.removeFromParent(); for (const o of q.g.children) o.geometry.dispose(); if (!q.big) mark(q.i, q.j, 0); } tiles.delete(k); }
export function openFar(streets, buildings, o, land) { if (!FLAGS.far || W) return; G.farG = new THREE.Group(); G.farG.matrixAutoUpdate = false; G.root.add(G.farG); if (!near) near = CU.uNearM.value = mask(128); mark(0, 0, 0); W = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); W.onmessage = heard; W.postMessage({ t: 'open', streets, buildings, land, past: o.past ?? 1, stage: o.stage || 0, sign: 64, far: 1, signs: o.signs, shells: FLAGS.art && FLAGS.shells ? 1 : 0 }, [streets, buildings, land].filter(Boolean)); }
export const farBusy = () => !W || !open ? 1 : asked.size + (Far.left || 0);
export function farAgain(o) { if (!W) return; W.postMessage({ t: 'world', ...o }); for (const [k, q] of [...tiles]) drop(k, q); asked.clear(); }
// nearest first; both kinds take turns, so that there is a skyline soon
export function farTick() {
  if (!open) return; const x = G.eye.x + HALF, z = G.eye.z + HALF, V = G.viewNow || G.farView || 1600, R1 = Math.min(V, Far.most), want = []; Far.left = 0;
  for (const [T, R, big] of [[T1, R1, 0], [T2, V > Far.most ? V : 0, 1]]) { if (!R) continue; const i0 = Math.floor((x - R) / T), i1 = Math.floor((x + R) / T), j0 = Math.floor((z - R) / T), j1 = Math.floor((z + R) / T), N = Math.ceil(2 * HALF / T); for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) { const cx = Math.max(i * T - x, x - (i + 1) * T, 0), cz = Math.max(j * T - z, z - (j + 1) * T, 0), d = Math.sqrt(cx * cx + cz * cz); if (d > R) continue; const k = key(i, j, big); if (!tiles.has(k) && !asked.has(k)) want.push([big ? d * .35 + 500 : d, i, j, big, k]); } }
  Far.left = want.length; if (want.length && asked.size < 2) { want.sort((a, b) => a[0] - b[0]); for (const q of want.slice(0, 2 - asked.size)) { asked.set(q[4], 1); W.postMessage({ t: 'far', ti: q[1], tj: q[2], big: q[3] }); } }
  for (const [k, q] of [...tiles]) { const T = q.big ? T2 : T1, R = (q.big ? V : R1) + T * .7, cx = Math.max(q.i * T - x, x - (q.i + 1) * T, 0), cz = Math.max(q.j * T - z, z - (q.j + 1) * T, 0); if (cx * cx + cz * cz > R * R || q.big && V <= Far.most) drop(k, q); }
}
// from the air you see further
onFrame(dt => { const base = G.farView || 1600, high = Stream.high || 0, want = high > 25 ? Math.max(base, Math.min(G.low ? 4200 : 9000, base * .7 + high * (G.low ? 12 : 24))) : base; if (Math.abs((G.viewNow || 0) - want) > 20) { G.viewNow = G.viewNow ? damp(G.viewNow, want, .6, dt) : want; if (high > 25 || G.viewUp) { G.viewUp = high > 25 || Math.abs(G.viewNow - base) > 40; U.uFogFar.value = Math.max(600, G.viewNow * 1.02); } } if ((t -= dt) > 0) return; t = .12; farTick(); }, 85);
