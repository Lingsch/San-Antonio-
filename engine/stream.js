// Keeps the city round you: asks the worker for squares, puts them on the graphics card, lets go of what is far behind.
import * as THREE from './three.js';
import { G, S, X, Bus, HALF, SQ, NSQ, cellOf, onFrame, clamp, fail } from './core.js';
import { FLAGS } from './flags.js';
import { cityMat, glassMat, groundMat, leafMat, depthCity, depthLeaf, CU } from './citymat.js';
import { Solid } from './solid.js';
export const Squares = new Map();           // cell -> square, once it stands
const asked = new Map(), ready = []; let W = null, opened = null; export const Models = new Map();
export const Stream = { near: 5, flight: 6, up: 2, busy: () => asked.size + ready.length, stats: { built: 0 } };
const attr = (a, n, norm) => { const b = new THREE.BufferAttribute(a, n, norm); b.onUpload(function () { this.array = null; }); return b; };
export function geoOf(m, keep) { const g = new THREE.BufferGeometry(), A = keep ? (a, n, k) => new THREE.BufferAttribute(a, n, k) : attr; g.setAttribute('position', A(m.pos, 3)); g.setAttribute('uv', A(m.uv, 2)); g.setAttribute('aCol', A(m.col, 4, true)); g.setAttribute('aNrm', A(m.nrm, 4, true)); g.setAttribute('aIdf', A(m.idf, 2)); if (m.lay) g.setAttribute('aLay', A(m.lay, 1)); if (m.base) g.setAttribute('aBase', A(m.base, 1)); g.setIndex(A(m.ix, 1)); const b = m.box; g.boundingBox = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g; }
// ---------- lettering: signs and street names are painted by the worker and patched in ----------
export const SheetsDbg = {}; const Sheets = SheetsDbg; function sheets(S2) { const gl = G.renderer.getContext(); for (const [n, w, h, u] of [['sign', S2, S2 * 2, 'uSign'], ['name', S2, S2 * 1.25, 'uName']]) { const t = gl.createTexture(), x = new THREE.DataTexture(null, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); const p = G.renderer.properties.get(x); p.__webglTexture = t; p.__webglInit = true; CU[u].value = x; Sheets[n] = { t, q: [], mip: 0 }; } G.renderer.resetState(); }
export function patch() { let did = false; const gl = G.renderer.getContext(), now = performance.now(); for (const n in Sheets) { const s = Sheets[n]; if (!s.q.length && !(s.mip && now > s.mip)) continue; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.t); if (!did) { gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); } did = true; for (let k = 0; k < 40 && s.q.length; k++) { const m = s.q.shift(); gl.texSubImage2D(gl.TEXTURE_2D, 0, m.x, m.y, m.w, m.h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(m.data.buffer)); s.mip = s.mip || now + 160; s.n = (s.n || 0) + 1; } if (s.mip && now > s.mip && !s.q.length) { gl.generateMipmap(gl.TEXTURE_2D); s.mip = 0; } } if (did) G.renderer.resetState(); }
// ---------- many copies of a few models ----------
const Inst = new Map(); let instDirty = true;
const instAt = new THREE.Vector3(1e9, 0, 0), instLook = new THREE.Quaternion();
let instFov = 0, instAspect = 0; export const dirtyProps = () => { instDirty = true; };
function instOf(n) { let i = Inst.get(n); if (i) return i; const m = Models.get(n); if (!m) return null; i = { n, mesh: null, cap: 0, k: 0, geo: m.geo, leaf: /\dL$/.test(n) }; Inst.set(n, i); return i; }
function grow(i, need) { const cap = Math.max(16, Math.ceil(need * 1.5)); if (i.mesh) { i.mesh.removeFromParent(); i.mesh.dispose(); } const o = i.mesh = new THREE.InstancedMesh(i.geo, i.leaf ? leafMat : cityMat, cap); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); o.instanceColor.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.matrixAutoUpdate = false; o.userData.depth = i.leaf ? depthLeaf : depthCity; i.cap = cap; G.props.add(o); }
const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), bx = new THREE.Box3(), extra = []; export const moreProps = fn => extra.push(fn);
// fill the copies for what the lens sees (all: everything round you, for the shadow maps)
export function fillProps(all, reach) {
  for (const i of Inst.values()) i.k = 0;
  const cam = G.cam, ox = G.org.x, oz = G.org.z;
  if (!all) {
    instDirty = false;
    instAt.copy(cam.position); instLook.copy(cam.quaternion);
    instFov = cam.fov; instAspect = cam.aspect;
    cam.updateMatrixWorld();
    // A conservative border covers small turns and steps between refills.
    // Use a scratch projection, leaving the actual camera unchanged.
    pm.copy(cam.projectionMatrix);
    pm.elements[0] *= .84;
    pm.elements[5] *= .84;
    fr.setFromProjectionMatrix(pm.multiply(cam.matrixWorldInverse));
  }
  const cx = G.eye.x, cz = G.eye.z, far = reach || Stream.propFar || 260, list = [];
  for (const q of Squares.values()) { const dx = q.x + 24 - cx, dz = q.z + 24 - cz, d = Math.sqrt(dx * dx + dz * dz); if (d > far + 34) continue; if (!all) { const gy = q.gy ??= X.hill(q.x + 24, q.z + 24); bx.min.set(q.x - ox - 6, gy - 14, q.z - oz - 6); bx.max.set(q.x - ox + 54, gy + 34, q.z - oz + 54); if (d > 60 && !fr.intersectsBox(bx)) continue; } list.push(q); q.d = d; for (const p of q.props) { const i = instOf(p.n); if (i && i.geo && !(d > 130 && small(i))) i.k += p.d.length / 16; } }
  for (const q of list) if (q.d < 170) for (const d of q.doors) if (!d.gone && !d.leaf) { const i = instOf(d.glass ? 'doorglass' : 'door'); if (i && i.geo) i.k++; }
  for (const i of Inst.values()) { if (i.k > i.cap) grow(i, i.k); if (i.mesh) { i.mesh.count = i.k; i.mesh.visible = i.k > 0; } i.k = 0; }
  for (const q of list) for (const p of q.props) { const i = Inst.get(p.n); if (!i || !i.mesh || !i.geo || q.d > 130 && small(i)) continue; const a = i.mesh.instanceMatrix.array, n = p.d.length / 16, o = i.k * 16; a.set(p.d, o); const x = q.x - ox, z = q.z - oz; for (let k = 0; k < n; k++) { a[o + k * 16 + 12] += x; a[o + k * 16 + 14] += z; } i.mesh.instanceColor.array.set(p.col, i.k * 3); i.k += n; }
  for (const q of list) if (q.d < 170) for (const d of q.doors) if (!d.gone && !d.leaf) { const i = Inst.get(d.glass ? 'doorglass' : 'door'); if (!i || !i.mesh) continue; const a = doorAt(d), o = i.k * 16, A = i.mesh.instanceMatrix.array, C = Math.cos(a) * d.w, S1 = Math.sin(a) * d.w, k = i.k * 3, c3 = i.mesh.instanceColor.array; A.fill(0, o, o + 16); A[o] = C; A[o + 2] = -S1; A[o + 5] = 1.02; A[o + 8] = S1; A[o + 10] = C; A[o + 12] = d.x - ox; A[o + 13] = d.y; A[o + 14] = d.z - oz; A[o + 15] = 1; c3[k] = d.col[0]; c3[k + 1] = d.col[1]; c3[k + 2] = d.col[2]; i.k++; }
  for (const i of Inst.values()) if (i.mesh && i.k) { const M = i.mesh.instanceMatrix, C = i.mesh.instanceColor; M.clearUpdateRanges(); C.clearUpdateRanges(); M.addUpdateRange(0, i.k * 16); C.addUpdateRange(0, i.k * 3); M.needsUpdate = C.needsUpdate = true; }
}
const small = i => i.sm ??= (() => { const b = i.geo.boundingBox; return !i.leaf && b.max.y - b.min.y < 1.25 && b.max.x - b.min.x < 2.6; })();
// ---------- doors ----------
const doorAt = d => { const a = d.a - (d.va ?? d.open) * d.sw * 1.75; return a; };
export function doorSolid(d) { if (d.solid) { Solid.remove(d.solid); d.solid = null; } if (d.gone) return; const a = d.a + (d.open > .5 ? -d.sw * 1.75 : 0), cx = d.x + Math.cos(a) * d.w / 2, cz = d.z - Math.sin(a) * d.w / 2; d.solid = Solid.add({ x: cx, z: cz, hw: d.w / 2 - .02, hd: .06, c: Math.cos(a), s: Math.sin(a), y0: d.y, y1: d.y + 2.2, f: 1, door: d, bid: d.bid, off: d.open > .5, nostand: true }); }
// ---------- squares ----------
function stand(m) {
  { const old = Squares.get(m.ci); if (old) drop(old); }
  const g = new THREE.Group(); g.position.set(m.x, 0, m.z); g.matrixAutoUpdate = false; g.updateMatrix(); const q = { ci: m.ci, x: m.x, z: m.z, g, props: m.props, doors: m.doors, lamps: m.lamps, blds: m.blds, cars: m.cars, conts: m.conts, wet: m.wet, hgt: m.hgt, solids: [] };
  const mesh = (geo, mat, depth, order) => { const o = new THREE.Mesh(geo, mat); o.matrixAutoUpdate = false; o.userData.depth = depth; o.userData.static = 1; o.renderOrder = order; g.add(o); return o; };
  if (m.ground) q.ground = mesh(geoOf(m.ground), groundMat, null, -10); if (m.solid) { const geo = geoOf(m.solid); q.solid = mesh(geo, cityMat, depthCity, 0); const n = m.solid.ix.length, gl_ = m.solid.glass; if (gl_ < n) { const pane = new THREE.BufferGeometry(); for (const k in geo.attributes) pane.setAttribute(k, geo.attributes[k]); pane.setIndex(geo.index); pane.boundingSphere = geo.boundingSphere; pane.setDrawRange(gl_, n - gl_); const o = mesh(pane, glassMat, null, 5); o.userData.noShade = true; q.pane = o; geo.setDrawRange(0, gl_); } } if (m.leaf) q.leaf = mesh(geoOf(m.leaf), leafMat, depthLeaf, 1);
  floorsIn(q); decksIn(q, m.deck); const c = m.cols, n = c.length / 12; for (let i = 0; i < n; i++) { const o = i * 12, x = c[o] + m.x, z = c[o + 1] + m.z, y = c[o + 10], k = { x, z, c: c[o + 4], s: c[o + 5], y0: c[o + 11] > .6 ? y + c[o + 11] : y - .4, y1: y + c[o + 6], f: c[o + 7] }; if (c[o + 8]) k.r = c[o + 2]; else { k.hw = c[o + 2]; k.hd = c[o + 3]; } if (m.bids[i] >= 0) k.bid = m.bids[i]; q.solids.push(Solid.add(k)); }
  for (const d of q.doors) { d.va = d.open; const s = S.city?.doors?.[d.key]; if (s) Object.assign(d, s); doorSolid(d); }
  if (m.shell) dressUp(q, m.shell); G.near.add(g); Squares.set(m.ci, q); instDirty = true; Stream.stats.built++; Bus.emit('square', q);
}
// floors of houses, and bridges to stand on, in lists by square
const Floors = new Map(), Decks = new Map(), into = (M, x, z, r, v, q) => { for (let i = Math.floor((x - r + HALF) / 48); i <= Math.floor((x + r + HALF) / 48); i++) for (let j = Math.floor((z - r + HALF) / 48); j <= Math.floor((z + r + HALF) / 48); j++) { const k = j * NSQ + i, l = M.get(k); l ? l.push(v) : M.set(k, [v]); (q.lists ||= []).push([M, k, v]); } };
function floorsIn(q) { if (q.hgt) for (const b of q.blds) into(Floors, b.x, b.z, Math.hypot(b.w, b.d) / 2, { x: b.x, z: b.z, c: Math.cos(b.P ? 0 : b.a), s: Math.sin(b.P ? 0 : b.a), hw: b.w / 2, hd: b.d / 2, y: b.y, P: b.P }, q); }
function decksIn(q, l) { for (const d of l || []) { const dx = d[2] - d[0], dz = d[3] - d[1], L = Math.hypot(dx, dz) || 1; into(Decks, (d[0] + d[2]) / 2, (d[1] + d[3]) / 2, L / 2 + d[4], { x: d[0], z: d[1], dx: dx / L, dz: dz / L, L, W: d[4], y0: d[5], y1: d[6] }, q); } }
const inP = (P, x, z) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
// the level of the house you are in, or null; the bridge under your feet (not higher than top), or -1e9
X.floorIn = (x, z) => { const l = Floors.get(cellOf(x, z)); if (l) for (const f of l) { const dx = x - f.x, dz = z - f.z; if (Math.abs(dx * f.c - dz * f.s) < f.hw && Math.abs(dx * f.s + dz * f.c) < f.hd && (!f.P || inP(f.P, x, z))) return f.y; } return null; };
X.deckAt = (x, z, top = 1e9) => { const l = Decks.get(cellOf(x, z)); let b = -1e9; if (l) for (const d of l) { const u = x - d.x, v = z - d.z, t = u * d.dx + v * d.dz; if (t < -.35 || t > d.L + .35 || Math.abs(u * -d.dz + v * d.dx) > d.W) continue; const y = d.y0 + (d.y1 - d.y0) * Math.min(1, Math.max(0, t / d.L)); if (y <= top && y > b) b = y; } return b; };
// the leaves of the doors about you, as the art chat makes them; further off the plain ones do
function looks(q, l) { if (l && l.length) for (const d of q.doors) { if (!d.ext) continue; let b = null, bd = .8; for (const e of l) { if (e.bid !== d.bid) continue; const k = Math.hypot(e.x - d.x, e.z - d.z); if (k < bd) { bd = k; b = e; } } d.look = b; } }
const unleaf = d => { if (d.leaf) { d.leaf.removeFromParent(); d.leaf = null; instDirty = true; } }; let lt = 0; function leafTick(dt) { const e = G.eye; if ((lt -= dt) <= 0) { lt = .25; let n = 0; for (const q of Squares.values()) { const far = Math.abs(q.x + 24 - e.x) > 70 || Math.abs(q.z + 24 - e.z) > 70; for (const d of q.doors) { if (!d.look) continue; const r = far ? 1e9 : (d.x - e.x) ** 2 + (d.z - e.z) ** 2; if (d.leaf ? d.gone || r > 1500 : false) unleaf(d); else if (!d.leaf && !d.gone && r < 1000 && n < 4 && X.doorLeaf) { n++; try { const o = X.doorLeaf({ ...d.look, w: d.w }); o.position.set(d.x, d.y, d.z); o.rotation.y = doorAt(d); d.leaf = o; (G.still || G.root).add(o); o.updateMatrixWorld(true); instDirty = true; } catch (err) { d.look = null; fail('door leaf', err); } } } } } for (const q of Squares.values()) if (Math.abs(q.x + 24 - e.x) < 70 && Math.abs(q.z + 24 - e.z) < 70) for (const d of q.doors) if (d.leaf) { const a = doorAt(d); if (a !== d.leafA) { d.leafA = a; d.leaf.rotation.y = a; d.leaf.updateMatrixWorld(true); G.built++; } } }
function drop(q) { roofOut(q); for (const d of q.doors) unleaf(d); if (q.shell) for (const o of [q.shell.solid, q.shell.glass]) if (o) { o.geometry.dispose(); o.removeFromParent(); } if (q.lists) for (const [M, k, v] of q.lists) { const l = M.get(k), i = l ? l.indexOf(v) : -1; if (i >= 0) { l.splice(i, 1); if (!l.length) M.delete(k); } } q.g.removeFromParent(); if (q.pane) q.pane.geometry.dispose(); for (const o of q.g.children) if (o !== q.pane) o.geometry.dispose(); for (const s of q.solids) Solid.remove(s); for (const d of q.doors) if (d.solid) { Solid.remove(d.solid); d.solid = null; } Squares.delete(q.ci); instDirty = true; Bus.emit('gone', q); }
export const askFirst = () => { for (const k of ['sedan', 'suv', 'pickup', 'hatch', 'van', 'police']) { askModel('cb_' + k); askModel('cw_' + k); } for (const k of ['truck', 'bus', 'semi', 'ambulance', 'humvee']) askModel('car_' + k); };
function heard(e) { const m = e.data; if (m.t === 'far' || m.t === 'err' && m.at === 'far') { Stream.farMail?.(e); return; } if (m.t === 'sq') { if (asked.has(m.ci)) ready.push(m); } else if (m.t === 'in') furnish(m); else if (m.t === 'shell') { const q = Squares.get(m.ci); if (q) { q.asked = 0; if (m.m) { dressUp(q, m.m); for (const k of m.m.cols || []) { if (k.y0 > 2.2 && k.kind !== 'floor') continue; q.solids.push(Solid.add({ x: k.x, z: k.z, hw: k.hw, hd: k.hd, c: Math.cos(k.a), s: Math.sin(k.a), y0: k.y0 > .6 ? k.y + k.y0 : k.y - .4, y1: k.y + k.y1, f: k.y1 > 1.3 ? 1 : 2, bid: k.bid })); } } } } else if (m.t === 'model') { Models.set(m.n, m.m ? { geo: geoOf(m.m, true) } : { geo: null }); instDirty = true; } else if (m.t === 'tex') Sheets[m.name]?.q.push(m); else if (m.t === 'open') { askFirst(); opened(m); } else if (m.t === 'err') { asked.delete(m.ci); console.error('worker', m.at, m.ci, m.msg); G.errors = (G.errors || 0) + 1; bad.add(m.ci); } }
// outsides of buildings: finer ones within reach of the eye, simpler ones further off
const SA = [['position', 'pos', 3], ['normal', 'nrm', 4, 1], ['color', 'col', 3, 1], ['uv', 'uv', 2], ['aFx', 'fx', 3]], shellGeo = m => { const g = new THREE.BufferGeometry(); for (const [n, k, s, z] of SA) g.setAttribute(n, attr(m[k], s, !!z)); g.setIndex(attr(m.ix, 1)); const b = m.box; g.boundingBox = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g; };
// walls stay whole however near the lens comes (things between you and the camera thin out, walls must not)
let walls = null; if (FLAGS.art) Promise.all([import('../art/gloss.js'), import('./wf/js/toon.js')]).then(([g, t]) => { walls = g.whole(g.signed(t.toonMat({ arr: 1, fx: 1, band: .12, soft: .03 }))); }).catch(e => fail('walls', e));
// roofs to stand on. X.roofTop(x, z): the height of the roof (awning, porch, canopy) over a place, or null
const Roofs = new Map(); function roofIn(q, l) { q.roofs = l; for (const r of l) { r.at = []; const R = Math.hypot(Math.max(Math.abs(r.x0), Math.abs(r.x0 + r.nx * r.s)), Math.max(Math.abs(r.z0), Math.abs(r.z0 + r.nz * r.s))); for (let i = Math.floor((r.x - R + HALF) / SQ); i <= Math.floor((r.x + R + HALF) / SQ); i++) for (let j = Math.floor((r.z - R + HALF) / SQ); j <= Math.floor((r.z + R + HALF) / SQ); j++) { const c = j * NSQ + i, a = Roofs.get(c); r.at.push(c); a ? a.push(r) : Roofs.set(c, [r]); } } }
const roofOut = q => { for (const r of q.roofs || []) for (const c of r.at) { const a = Roofs.get(c), i = a ? a.indexOf(r) : -1; if (i >= 0) a.splice(i, 1); if (a && !a.length) Roofs.delete(c); } q.roofs = null; };
X.roofTop = (x, z) => { const l = Roofs.get(cellOf(x, z)); if (!l) return null; let t = null; for (const r of l) { const dx = x - r.x, dz = z - r.z, u = (dx * r.c - dz * r.n - r.x0) / r.s - .5, v = (dx * r.n + dz * r.c - r.z0) / r.s - .5; if (u < -.6 || v < -.6 || u > r.nx - .4 || v > r.nz - .4) continue; const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j; let s = 0, w = 0; const near = r.h[clamp(Math.round(v), 0, r.nz - 1) * r.nx + clamp(Math.round(u), 0, r.nx - 1)]; if (near < 0) continue; for (const [a, b, k] of [[i, j, (1 - fu) * (1 - fv)], [i + 1, j, fu * (1 - fv)], [i, j + 1, (1 - fu) * fv], [i + 1, j + 1, fu * fv]]) { if (a < 0 || b < 0 || a >= r.nx || b >= r.nz) continue; const h = r.h[b * r.nx + a]; if (h < 0 || Math.abs(h - near) > 60) continue; s += h * k; w += k; } const h = r.y + (w > .01 ? s / w : near) / 100; if (t === null || h > t) t = h; } return t; };
function dressUp(q, s) { if (s.roofs?.length) { roofOut(q); roofIn(q, s.roofs); } const M = X.artMats; if (!M) return; const old = q.shell, put = (m, mat, glass) => { if (!m) return null; const o = new THREE.Mesh(shellGeo(m), mat); o.matrixAutoUpdate = false; o.userData.static = 1; if (glass) { o.userData.noShade = true; o.renderOrder = 4; } q.g.add(o); o.matrixWorld.copy(q.g.matrixWorld); return o; }; q.shell = { lod: s.lod, solid: put(s.solid, walls || M.world), glass: put(s.glass, M.rooms, 1), lights: s.lights }; looks(q, s.doors); if (q.g.parent) q.g.updateMatrixWorld(true); if (old) for (const o of [old.solid, old.glass]) if (o) { o.removeFromParent(); o.geometry.dispose(); } G.built++; if (s.bad?.length) console.warn('shell', s.bad.join(' | ')); }
Stream.fine = 62; let st0 = 0; function shellTick(dt) { if ((st0 -= dt) > 0) return; st0 = .2; const e = G.eye; let n = 0; const l = []; for (const q of Squares.values()) { if (!q.shell) continue; const dx = Math.max(q.x - e.x, e.x - q.x - 48, 0), dz = Math.max(q.z - e.z, e.z - q.z - 48, 0), d = G.indoors && G.indoors.b && q.blds.includes(G.indoors.b) ? 0 : Math.sqrt(dx * dx + dz * dz); if (q.asked) n++; else { const mid = Stream.mid ?? 175, w = d < Stream.fine ? 2 : d < Stream.fine + 26 && q.shell.lod === 2 ? 2 : d < mid ? 1 : d < mid + 26 && q.shell.lod === 1 ? 1 : 0; if (w !== q.shell.lod) l.push([d, q, w]); } const c = X.artMats && (d < (Stream.clear ?? 40) ? X.artMats.glass : X.artMats.rooms); if (q.shell.glass && c && q.shell.glass.material !== c) q.shell.glass.material = c; } l.sort((a, b) => a[0] - b[0]); for (const [, q, w] of l.slice(0, Math.max(0, 2 - n))) { q.asked = 1; W.postMessage({ t: 'shell', ci: q.ci, lod: w }); } }
// rooms: the furniture of a square comes when you are close, and goes when you have left
function furnish(m) { const q = Squares.get(m.ci); if (!q || q.inn !== 1) return; q.inn = 2; if (!m.m) return; const o = new THREE.Mesh(geoOf(m.m), cityMat); o.matrixAutoUpdate = false; o.userData.depth = depthCity; o.userData.static = 1; q.inner = o; q.g.add(o); o.updateMatrixWorld(true); }
let it = 0; function roomsTick(dt) { if ((it -= dt) > 0) return; it = .25; const e = G.eye, R = Stream.rooms || 72; let n = 0; for (const q of Squares.values()) if (q.inn === 1) n++; const l = []; for (const q of Squares.values()) { const dx = Math.max(q.x - e.x, e.x - q.x - 48, 0), dz = Math.max(q.z - e.z, e.z - q.z - 48, 0), d = Math.sqrt(dx * dx + dz * dz); if (d < R && !q.inn && q.blds.some(B => B.enter)) l.push([d, q]); else if (d > R + 34 && q.inn === 2) { q.inn = 0; if (q.inner) { q.inner.removeFromParent(); q.inner.geometry.dispose(); q.inner = null; } } } l.sort((a, b) => a[0] - b[0]); for (const [, q] of l) { if (n++ >= 3) break; q.inn = 1; W.postMessage({ t: 'in', ci: q.ci }); } }
const bad = new Set(); let last = -1, want = [];
export function openStream(streets, buildings, o = {}, land) { sheets(o.sign || 2048); W = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); W.onmessage = heard; W.onerror = e => { console.error('worker did not start', e.message); G.errors = (G.errors || 0) + 1; }; return new Promise(r => { opened = r; W.postMessage({ t: 'open', low: !!G.low, landmarks: FLAGS.landmarks, signs: o.signs, shells: o.shells ? 1 : 0, rooms: o.rooms ? 1 : 0, streets, buildings, land, past: o.past ?? 1, stage: o.stage || 0, sign: o.sign || 2048 }, [streets, buildings, land].filter(Boolean)); streets = buildings = land = null; }); }
// a phone has one worker for near and far (each keeps the whole map in memory)
Stream.share = on => { Stream.farMail = on; return W; };
// Only redraw squares containing a renamed shop. Loading a different life can remove a name.
let shopSigns = {};
Bus.on('shopSigns', names => {
  const changed = new Set();
  for (const k in { ...shopSigns, ...names }) if (shopSigns[k] !== names[k]) changed.add(+k.split(':')[0]);
  if (!changed.size || !W) return;
  shopSigns = names;
  W.postMessage({ t: 'world', shopSigns });
  renew(q => q.blds.some(b => changed.has(b.id)));
});
export const askModel = n => { if (!Models.has(n)) W?.postMessage({ t: 'model', n }); };
// squares once more, one after the other, each old one standing until the new one is there
export function renew(ok) { for (const q of [...Squares.values()].sort((a, b) => hyp2(a) - hyp2(b))) if (!ok || ok(q)) { asked.set(q.ci, performance.now()); W.postMessage({ t: 'sq', ci: q.ci }); } } const hyp2 = q => (q.x + 24 - G.eye.x) ** 2 + (q.z + 24 - G.eye.z) ** 2;
// Fiesta week hangs flags over the streets and puts out chairs, floats and booths. X.fiesta(): is it on? (a game sets it; it is asked every hour)
let fiesta = true; const askFiesta = () => { const on = X.fiesta ? !!X.fiesta() : true; if (on === fiesta || !W) return; fiesta = on; W.postMessage({ t: 'world', fiesta: on }); renew(); }; Bus.on('hour', askFiesta); Bus.on('ready', askFiesta); Bus.on('again', askFiesta);
export function setWorld(o) { W?.postMessage({ t: 'world', ...o }); for (const q of [...Squares.values()]) drop(q); asked.clear(); ready.length = 0; last = -1; }
// which squares ought to stand, nearest first, those ahead of you before those behind
export function follow(x, z, dx = 0, dz = 0) { if (!Number.isFinite(x + z)) return;
  const hi = Stream.high || 0, i0 = Math.floor((x + HALF) / SQ), j0 = Math.floor((z + HALF) / SQ), here = j0 * NSQ + i0, R = hi > 260 ? 1 : hi > 130 ? Math.min(2, Stream.near) : hi > 70 ? Math.min(3, Stream.near) : Stream.near; if (here !== last || want.R !== R) { last = here; want = []; want.R = R; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const d = Math.sqrt(u * u + v * v); if (d > R + .5) continue; const i = i0 + u, j = j0 + v; if (i < 0 || j < 0 || i >= NSQ || j >= NSQ) continue; const c = j * NSQ + i; if (!Squares.has(c) && !asked.has(c) && !bad.has(c)) want.push([c, d - (u * dx + v * dz) * .3 / (d + 1)]); } want.sort((a, b) => b[1] - a[1]); for (const q of [...Squares.values()]) { const u = Math.abs(Math.round((q.x + HALF) / SQ) - i0), v = Math.abs(Math.round((q.z + HALF) / SQ) - j0); if (u * u + v * v > (R + 1.8) ** 2) drop(q); } for (const c of asked.keys()) { const u = c % NSQ - i0, v = Math.floor(c / NSQ) - j0; if (u * u + v * v > (R + 2) ** 2) asked.delete(c); } }
  while (want.length && asked.size < Stream.flight) { const [c] = want.pop(); if (Squares.has(c) || asked.has(c)) continue; asked.set(c, performance.now()); W.postMessage({ t: 'sq', ci: c }); }
}
export function landSquares(max = Stream.up) { let n = 0; while (ready.length && n < max) { const m = ready.shift(); if (!asked.has(m.ci)) continue; asked.delete(m.ci); try { stand(m); } catch (e) { fail('square', e); } n++; } return n; }
// Snapshot on a slow trip only. No extra allocations during ordinary streaming.
Stream.pending = () => ({ asked: [...asked.keys()], want: want.map(q => q[0]), ready: ready.map(q => q.ci) });
export const settled = () => !want.length && !asked.size && !ready.length;
// Instanced props are outside the moving root. Rebase them in the same frame
// even with shadows disabled and a stationary camera.
X.refill = () => { if (G.cam && G.props && G.eye) fillProps(false); };
export function refreshView() {
  const c = G.cam;
  // Look up/down, zoom, and rotation of a phone also change the visible city.
  // A quaternion dot product measures both yaw and pitch without angle wrap.
  if (instDirty || instAt.distanceToSquared(c.position) > 16 ||
      Math.abs(instLook.dot(c.quaternion)) < .9994 ||
      Math.abs(c.fov - instFov) > 2 || c.aspect !== instAspect) fillProps(false);
}
onFrame(dt => {
  if (!W || !G.renderer) return;
  patch(); landSquares(); roomsTick(dt); shellTick(dt); leafTick(dt);
  refreshView();
}, 80);
