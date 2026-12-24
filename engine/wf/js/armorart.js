// Armour and clothing, modelled in Blender and fitted to whoever puts it on (Build 16.34; sources: wayfarer-art,
// art/studies/armoury-18). Each piece is a file in art/armor, fetched the first time it is worn. armfit.js holds the
// measuring. A person's pieces are fitted and joined into one mesh that shares their bones; the skin and clothes that
// would be underneath are left out of the body, so nothing shows through. Until a piece lands, or if it never does, the
// person keeps the plain clothes the game draws.
import * as THREE from './three.js';
import { G, S, X } from './core.js';
import { SUITS } from './suitlist.js';
import { BODY, measure, scaleTo, fromFit, lift, look, HAIRY, drape } from './armfit.js';
import { REF } from './armref.js';
import { M as MATS_ } from './toon.js';
import { unzip, openPacked } from './packed.js';
import { HAND } from './armhand.js';
import { buildWear, underWear, fetchWear, wearOf } from './folkwear.js';

const have = {}, waiting = {}, ARTV = 1;
export const hasSuit = id => !!id && SUITS.has(id);
export const suitOn = () => S.opts?.newPeople !== false;
function fetchSuit(id) { return waiting[id] || (waiting[id] = (typeof window === 'undefined' ? Promise.reject(Error('no window')) : fetch(new URL('../art/armor/' + id + '.bin?v=' + ARTV, import.meta.url))).then(r => { if (!r.ok) throw Error('armour art ' + r.status); return r.arrayBuffer(); }).then(unzip).then(b => have[id] = openPacked(b, true))
  .catch(e => { delete waiting[id]; (window.wfArtErrors ||= []).push('armor/' + id + ': ' + (e?.message || e)); return null; })); }

// ---------- one body's measure, kept as long as the body's own points are ----------
const sized = new WeakMap(), shapes = new Map(); let serial = 0;
const shapeOf = src => { const P = src.P, n = P.length, st = Math.max(1, (n / 240) | 0); let a = 0, b = 0; for (let i = 0; i < n; i += st) { a = a * 1.0003 + P[i] * ((i % 97) + 1); b += P[i]; } return n + ':' + a.toFixed(3) + ':' + b.toFixed(3) + (src.thin ? 't' : ''); };
function sizeOf(src) { let M = sized.get(src.key); if (!M) { const id = shapeOf(src); M = shapes.get(id); if (M) { shapes.delete(id); shapes.set(id, M); sized.set(src.key, M); return M; } M = scaleTo(REF, measure(src.P, src.J, src.names, src.at)); M.id = ++serial;
    if (src.thin) for (const [T, R] of [[M.trunk, REF.trunk], ...Object.keys(M.limb).map(k => [M.limb[k], REF.limb[k]])]) for (let i = 0; i < T.R.length; i++) T.R[i] = Math.max(T.R[i], R.R[i] * .84);      // plate over bones keeps the shape of the one who filled it
    sized.set(src.key, M); shapes.set(id, M); if (shapes.size > 48) shapes.delete(shapes.keys().next().value); }
  return M; }
const LIMBS = { arm: 1, fore: 1, hand: 1, leg: 1, shin: 1, foot: 1 }, TRIM = { mantle: 1, collar: 1, ruff: 1, scarf: 1, satchel: 1, ember: 1, skirt: 1, apron: 1 };
const partOf = n => BODY.includes(n) ? (n === 'pelvis' || n === 'spine' ? 'T' : n === 'head' ? 'head' : n.slice(0, -1)) : HAIRY.includes(n) ? (n === 'brows' ? 'brow' : 'hair') : /^brow/.test(n) ? 'brow' : TRIM[n] ? 'trim' : n === 'pack' ? 'pack' : null;
const NEXT = { arm: 'fore', fore: 'hand', leg: 'shin', shin: 'foot' };
// what the pieces cover, by part of the body. A limb covered from end to end is left out; one that is only partly covered is
// drawn in under the glove or boot instead, so that no edge shows.
function covers(hide) { const R = {}; for (const [w, a, b] of hide) (R[w] ||= []).push([a, b]); const part = {}; for (const w in NEXT) { if (!R[w]) continue; const q = R[w].slice().sort((x, y) => x[0] - y[0]); let end = -9; if (q[0][0] <= -.02) for (const [a, b] of q) if (a <= end + .06 || end === -9) end = Math.max(end, b); if (end >= .97) R[w] = [[-9, 9]]; else { part[w] = R[w]; delete R[w]; } } R.part = part; return R; }
// which of the body's triangles stay: everything no piece covers
function keep(src, M, rules) { const { P, J, names, ix } = src, out = [], part = names.map(partOf), n = ix ? ix.length : J.length; let i = 0, i1 = 0, i2 = 0; const mid = (P, _, k) => (P[i * 3 + k] + P[i1 * 3 + k] + P[i2 * 3 + k]) / 3;      // (the monsters' bodies share their corners; people's do not)
  for (let q = 0; q + 2 < n; q += 3) { i = ix ? ix[q] : q; i1 = ix ? ix[q + 1] : q + 1; i2 = ix ? ix[q + 2] : q + 2; const nm = names[J[i]], pt = part[J[i]], R = pt && rules[pt === 'trim' ? 'T' : pt]; let gone = false;
    if (pt === 'hair' && (rules.hairb || rules.hairt)) { const x = mid(P, i, 0), y = mid(P, i, 1) - M.c[1], z = mid(P, i, 2) - M.c[2]; gone = !!rules.hairb?.some(([a]) => Math.abs(Math.atan2(x, z)) >= a) || !!rules.hairt?.some(([a]) => Math.acos(Math.max(-1, Math.min(1, -y / Math.hypot(x, y, z)))) / Math.PI >= a); }      // under a hood: what is round the back, and on top
    if (R) { const y = mid(P, i, 1); if (pt === 'T' || pt === 'trim') { const v = lift(M, REF, y); gone = R.some(([a, b]) => v >= a && v <= b); if (pt === 'trim' && !gone && nm !== 'skirt') gone = R.some(([a, b]) => b > 1); } else gone = true; }
    if (rules.cloak && (pt === 'pack' || pt === 'trim' && nm !== 'skirt' && nm !== 'apron')) gone = true;      // a cloak goes on over the bare shoulders, not over a ruff or a scarf
    if (!gone) out.push(i, i1, i2); }
  return out; }
// draw in what is under a hat's edge, a glove or a boot
function tuck(g, src, M, rules) { const v0 = rules.press?.[0][0], part = src.names.map(partOf), T = part.map(p => p === 'hair' && v0 ? 1 : rules.part[p] ? 2 : 0); if (!T.some(Boolean)) return; const P = g.attributes.position.array.slice(); let any = false;
  for (let i = 0; i < src.J.length; i++) { const j = src.J[i], t = T[j]; if (!t) continue; const o = i * 3;
    if (t === 1) { const x = src.P[o] - M.c[0], y = src.P[o + 1] - M.c[1], z = src.P[o + 2] - M.c[2], r = Math.hypot(x, y, z) || 1e-6, v = Math.acos(Math.max(-1, Math.min(1, -y / r))) / Math.PI, k = Math.max(0, Math.min(1, (v - v0 + .04) / .08)); if (!k) continue; const q = Math.min(r, look(M.skull, Math.atan2(x, z), v) + .007 * M.kh), f = (r + (q - r) * k) / r; if (f > .999) continue; any = true; P[o] = M.c[0] + x * f; P[o + 1] = M.c[1] + y * f; P[o + 2] = M.c[2] + z * f; }
    else { const nm = src.names[j], A = src.at[nm], B = src.at[NEXT[part[j]] + nm.slice(-1)], y = src.P[o + 1], v = (A[1] - y) / (A[1] - B[1]); if (!rules.part[part[j]].some(([a, b]) => v >= a - .02 && v <= b + .02)) continue; any = true; P[o] = A[0] + (src.P[o] - A[0]) * .80; P[o + 2] = A[2] + (src.P[o + 2] - A[2]) * .80; } }
  if (any) g.setAttribute('position', new THREE.BufferAttribute(P, 3)); }

// ---------- fitting ----------
const V = [0, 0, 0];
const lite = () => !!G.touch || (G.quality ?? 1) < 1;      // phones leave off the rivets and piping, which are kept at the end of each file
function build(src, M, list) { const few = lite(), len = s => few ? s.nl ?? s.ni : s.ni; let nv = 0, ni = 0; for (const { s } of list) { nv += s.nv; ni += len(s); } const neck = list.some(l => l.s.neck) ? 1 : 0, NK = neck ? 26 : 0, shins = bareShin(list) ? 1 : 0; nv += NK + shins * SHN * 2; ni += (neck ? 72 : 0) + shins * SHI * 2;
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), C = new Uint8ClampedArray(nv * 3), SI = new Uint8Array(nv * 4), SW = new Uint8ClampedArray(nv * 4), IX = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v0 = 0, i0 = 0;
  for (const { s, tints, slot } of list) { const top = slot === 'back' ? list.find(l => l.slot === 'chest')?.s : null, { lo, sz, q, g } = s; M.over = top?.over || null; const shl = slot === 'back' ? top ? top.sh || 0 : .022 : 0; const col = (tints || []).map(h => new THREE.Color(h ?? 0xffffff).toArray()); const under = slot === 'hands' ? list.find(l => l.slot === 'chest')?.s.sl || 0 : slot === 'feet' ? list.find(l => l.slot === 'legs')?.s.tr || 0 : 0, on = slot === 'hands' ? (under > .034 ? 0 : Math.max(0, under - .008)) : under > .0095 ? -1 : Math.max(0, under - .003), nm = slot === 'hands' ? /^fore/ : slot === 'feet' ? /^shin/ : null;
    for (let i = 0; i < s.nv; i++) { const a = i * 3, k = i * 5, o = v0 + i, m = g[k], b1 = g[k + 1]; let w = lo[2] + q[a + 2] / 65535 * sz[2]; if (on && m === 1 && nm.test(BODY[b1])) w = on < 0 ? Math.min(w, -.008) : w + on; fromFit(REF, M, m, BODY[b1], lo[0] + q[a] / 65535 * sz[0], lo[1] + q[a + 1] / 65535 * sz[1], w, V); if (shl) drape(M, V, shl);
      P[o * 3] = V[0]; P[o * 3 + 1] = V[1]; P[o * 3 + 2] = V[2]; N[o * 3] = s.n[a]; N[o * 3 + 1] = s.n[a + 1]; N[o * 3 + 2] = s.n[a + 2];
      const t = s.z[i] < 255 ? col[s.z[i]] || [1, 1, 1] : null; for (let c = 0; c < 3; c++) C[o * 3 + c] = t ? t[c] * s.c[a + c] * 2 : s.c[a + c];
      SI[o * 4] = b1; SI[o * 4 + 1] = g[k + 2]; SW[o * 4] = 255; SW[o * 4 + 1] = g[k + 4]; SW[o * 4 + 2] = g[k + 3]; }
    for (let i = 0; i < len(s); i++) IX[i0 + i] = v0 + s.ix[i]; v0 += s.nv; i0 += len(s); }
  if (neck) { const c = neckCol(src), r = .060 * M.k, y0 = M.at.head[1] - .085 * M.k, y1 = M.at.head[1] + .05 * M.k, z = M.at.head[2] * .5; for (let j = 0; j < 13; j++) for (const e of [0, 1]) { const o = v0 + j * 2 + e, a = j / 12 * Math.PI * 2; P[o * 3] = Math.sin(a) * r; P[o * 3 + 1] = e ? y1 : y0; P[o * 3 + 2] = Math.cos(a) * r + z; N[o * 3] = Math.sin(a) * 127; N[o * 3 + 2] = Math.cos(a) * 127; C.set(c.map(v => v * 255), o * 3); SI[o * 4] = e ? 2 : 1; SI[o * 4 + 1] = 1; SW[o * 4] = 255; SW[o * 4 + 2] = e ? 128 : 0; }
    for (let j = 0; j < 12; j++) { const a = v0 + j * 2; IX.set([a, a + 2, a + 1, a + 1, a + 2, a + 3], i0 + j * 6); } v0 += 26; i0 += 72; }
  if (shins) { const c = partCol(src, 'legL', .3, .95); for (const nm of ['shinL', 'shinR']) { const id = BODY.indexOf(nm), up = BODY.indexOf(nm.replace('shin', 'leg'));
    for (let b = 0; b < SHV.length; b++) for (let j = 0; j < 11; j++) { const o = v0 + b * 11 + j, a = j / 10 * Math.PI * 2; fromFit(REF, M, 1, nm, a, SHV[b], -.002 - .010 * SHV[b], V); P.set(V, o * 3); N[o * 3] = Math.sin(a) * 127; N[o * 3 + 2] = Math.cos(a) * 127; const k = (.94 + .08 * Math.sin(a + .6)) * 255; C[o * 3] = c[0] * k; C[o * 3 + 1] = c[1] * k; C[o * 3 + 2] = c[2] * k; SI[o * 4] = id; SI[o * 4 + 1] = b ? id : up; SW[o * 4] = 255; SW[o * 4 + 2] = b ? 0 : 128; }
    for (let b = 0; b < SHV.length - 1; b++) for (let j = 0; j < 10; j++) { const a = v0 + b * 11 + j; IX.set([a, a + 11, a + 1, a + 1, a + 11, a + 12], i0); i0 += 6; } v0 += SHV.length * 11; } }
  return pack(P, N, new Uint8Array(C.buffer), SI, new Uint8Array(SW.buffer), IX); }
const SHV = [-.10, .12, .45, .80], SHN = SHV.length * 11, SHI = (SHV.length - 1) * 60, bareShin = list => list.some(l => l.slot === 'feet') && !list.some(l => l.slot === 'legs' || l.s.hide?.some(h => h[0] === 'shin' && h[1] < -1 && l.slot !== 'feet'));
const rulesOf = list => covers([...list.flatMap(l => l.s.hide || []), ...(bareShin(list) ? [['shin', -9, 9]] : [])]);
function partCol(src, name, a, b) { const j = src.names.indexOf(name), A = src.at[name], B = src.at[NEXT[name.slice(0, -1)] + name.slice(-1)], s = [0, 0, 0]; let n = 0; for (let i = 0; i < src.J.length; i++) if (src.J[i] === j) { const v = (A[1] - src.P[i * 3 + 1]) / (A[1] - B[1]); if (v < a || v > b) continue; for (let k = 0; k < 3; k++) s[k] += src.C[i * 3 + k]; n++; } return n ? s.map(v => v / n) : [.35, .33, .3]; }
// the skin at the bottom of the head, for the bit of neck a collar leaves showing
function neckCol(src) { let lo = 9, c = [.8, .6, .5]; for (let i = 0; i < src.J.length; i++) if (src.names[src.J[i]] === 'head') { const y = src.P[i * 3 + 1]; if (y < lo - 1e-4) { lo = y; c = [src.C[i * 3], src.C[i * 3 + 1], src.C[i * 3 + 2]]; } } return c; }

// Called by buildHuman (chars.js) once the body is made and still standing at rest.
// src: { key, P, J, names, C, at, thin }; skin: the body's own mesh; gear: the looks being worn
const PIECES = ['chest', 'legs', 'feet', 'hands', 'head', 'back'];
export const suitsOf = gear => suitOn() ? PIECES.filter(k => hasSuit(gear?.[k]?.art)).map(k => ({ slot: k, id: gear[k].art, tints: [gear[k].col, gear[k].col2, gear[k].trim, gear[k].orb] })) : [];
export function wearSuits(root, B, mat, skin, gear, src) { const want = suitsOf(gear); if (!skin || !want.length && !src.folk) return null;
  const skel = new THREE.Skeleton(BODY.map(n => B[n])), slot = { mesh: null, ids: want.map(w => w.id), ready: false };      // taken now, at rest, whenever the art lands
  Promise.all(want.map(w => src.folk ? wearOf(w.id) || fetchWear(w.id) : have[w.id] || fetchSuit(w.id))).then(done => { const list = want.map((w, i) => ({ s: done[i], tints: w.tints, id: w.id, slot: w.slot })).filter(l => l.s); if (!list.length && !src.folk || root.userData.gone) return;
    const J = root.userData.dress = { root, src, list, skin, slot, skel, mat, lod: null }, e = G.ents.find(q => q.model?.root === root); if (!e || e === G.player || !X.dressLoop) fitOne(J, 1); else wait = 0; });      // the player at once; everybody else in turn, nearest first
  return slot; }
// Fit one person. near: 1 = every rivet; 0 = the simpler copy that is drawn from more than a few steps away
function fitOne(J, near) { if (J.src.folk) return fitFolk(J, near); const { src, list, skin, slot } = J, M = sizeOf(src), key = M.id + '|' + (lite() ? 'l' : '') + list.map(l => l.id + (l.s.tinted ? l.tints.join() : '')).join('|') + (list.some(l => l.s.neck) ? neckCol(src).map(v => Math.round(v * 99)).join() : '') + (bareShin(list) ? partCol(src, 'legL', .3, .95).map(v => Math.round(v * 99)).join() : '');
  let g = near ? FULL.get(key) : FAR.get(key); if (!g) { const full = FULL.get(key) || build(src, M, list); g = near ? full : coarse(full.attributes, full.index.array); if (near) FULL.put(key, g); else { FAR.put(key, g); if (!FULL.has(key)) full.dispose(); } }
  if (!J.mesh) { const sk = putOn(J, g);
    const rules = rulesOf(list), body = J.body = skin.geometry; body.setIndex(keep(src, M, rules)); tuck(body, src, M, rules); for (const l of list) for (const [pt, hex] of l.s.dye || []) dye(body, src, pt, hex); slot.mesh = sk; J.root.userData.suit = sk; }
  J.mesh.geometry = g; if (!near && !J.bodyFar) J.bodyFar = coarse(J.body.attributes, J.body.index.array, 255); skin.geometry = near ? J.body : J.bodyFar; J.lod = near; if (!slot.ready) { slot.ready = true; slot.done?.(); } }
function putOn(J, g) { const { skin } = J, sk = J.mesh = new THREE.SkinnedMesh(g, J.mat); sk.bind(J.skel, new THREE.Matrix4()); sk.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 2.6); sk.boundingBox = new THREE.Box3(new THREE.Vector3(-2, -1, -2), new THREE.Vector3(2, 2.8, 2)); sk.castShadow = skin.castShadow; sk.visible = skin.visible; sk.layers.mask = skin.layers.mask; J.root.add(sk); return sk; }
// the new people (Build 16.48, folkwear.js): the cloth is tied to the skin, whatever the body, so there is nothing to measure
const rgb3 = h => new THREE.Color(h ?? 0xffffff).toArray();
function fitFolk(J, near) { const { src, list, skin, slot } = J, NB = src.folk, key = NB.fk.sid + '|' + (lite() ? 'l' : '') + list.map(l => l.id + (l.s.tinted ? l.tints.join() : '')).join('|');
  if (list.length) { let g = near ? FULL.get(key) : FAR.get(key); if (!g) { let full = FULL.get(key); if (!full) { const q = buildWear(NB.fk, list, lite(), rgb3); full = pack(q.P, q.N, q.C, q.SI, q.SW, q.IX); } g = near ? full : coarse(full.attributes, full.index.array, 2); if (near) FULL.put(key, g); else { FAR.put(key, g); if (!FULL.has(key)) full.dispose(); } }
    if (!J.mesh) { const sk = putOn(J, g), u = underWear(NB, list, rgb3), body = J.body = skin.geometry; body.setIndex(u.index); if (u.P) body.setAttribute('position', new THREE.BufferAttribute(u.P, 3)); if (u.C) body.setAttribute('color', new THREE.BufferAttribute(u.C, 3, true)); slot.mesh = sk; J.root.userData.suit = sk; } J.mesh.geometry = g; } else J.body ||= skin.geometry; { const u = J.mat.uniforms, on = k => list.some(l => l.slot === k); if (u?.uUa) { const b = NB.R?.under?.bare; u.uUa.value.w = on('legs') || b ? 0 : Math.min(1, u.uUa.value.w); u.uUb.value.w = on('chest') || b ? 0 : Math.min(1, u.uUb.value.w); } }      // what stood in for the clothes until they came
  if (!near && !J.bodyFar) J.bodyFar = coarse(J.body.attributes, J.body.index.array, 3, NB.headJoints); skin.geometry = near ? J.body : J.bodyFar; J.lod = near; if (!slot.ready) { slot.ready = true; slot.done?.(); } }
// the last so many used are kept, and the rest let go of
const shelf = n => { const m = new Map(); return { has: k => m.has(k), get(k) { const v = m.get(k); if (v) { m.delete(k); m.set(k, v); } return v; }, put(k, v) { m.set(k, v); if (m.size > n) { const o = m.keys().next().value; m.get(o).dispose(); m.delete(o); } }, size: () => m.size }; };
const FULL = shelf(28), FAR = shelf(220);
// ---------- from further off ----------
// Points that fall in the same small cell are brought together, and triangles that close up are left out. Colours and the way
// a surface faces are kept apart, so it is the same person with a quarter of the lines.
function coarse(A, IX, unit = 1, heads = null) { const P = A.position.array, N = A.normal.array, C = A.color.array, SI = A.skinIndex.array, SW = A.skinWeight.array, nk = N instanceof Int8Array ? 1 : 127, ck = C instanceof Uint8Array ? 1 : 255, wk = SW instanceof Uint8Array ? 1 : 255;
  const nv = P.length / 3, to = new Int32Array(nv).fill(-1), cells = new Map(), verts = new Map(), cp = [], vc = [], src = [], out = [];
  for (let t = 0; t + 2 < IX.length; t += 3) { let a = -1, b = -1, c = -1;
    for (let k = 0; k < 3; k++) { const i = IX[t + k]; let v = to[i]; if (v < 0) { const o = i * 3, y = P[o + 1], j0 = SI[i * 4], hd = unit === 3 ? heads[j0] : y > 1.02 && j0 === (unit < 3 ? 2 : -1) ? 1 : 0, sz = hd ? unit === 3 ? .026 : unit === 2 ? .034 : .040 : unit === 1 ? .056 : unit === 2 ? .046 : unit === 3 ? .044 : .036, ky = ((Math.round(P[o] / sz) + 90) * 181 + Math.round(y / sz) + 60) * 181 + Math.round(P[o + 2] / sz) + 90; let ci = cells.get(ky); if (ci === undefined) { ci = cp.length / 4; cells.set(ky, ci); cp.push(0, 0, 0, 0); } const q = ci * 4; cp[q] += P[o]; cp[q + 1] += y; cp[q + 2] += P[o + 2]; cp[q + 3]++;
        const hue = ((C[o] * ck) >> 5) * 64 + ((C[o + 1] * ck) >> 5) * 8 + ((C[o + 2] * ck) >> 5), face = (N[o] > 0 ? 1 : 0) + (N[o + 1] > 0 ? 2 : 0) + (N[o + 2] > 0 ? 4 : 0), vk = (ci * 512 + hue) * 8 + face; v = verts.get(vk); if (v === undefined) { v = src.length; verts.set(vk, v); src.push(i); vc.push(ci); } to[i] = v; } if (k === 0) a = v; else if (k === 1) b = v; else c = v; }
    if (vc[a] !== vc[b] && vc[b] !== vc[c] && vc[a] !== vc[c]) out.push(a, b, c); }
  const n = src.length, p = new Float32Array(n * 3), no = new Int8Array(n * 3), co = new Uint8Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  for (let v = 0; v < n; v++) { const i = src[v], q = vc[v] * 4, m = cp[q + 3]; for (let k = 0; k < 3; k++) { p[v * 3 + k] = cp[q + k] / m; no[v * 3 + k] = Math.max(-127, Math.min(127, N[i * 3 + k] * nk)); co[v * 3 + k] = Math.min(255, C[i * 3 + k] * ck); } for (let k = 0; k < 4; k++) { si[v * 4 + k] = SI[i * 4 + k]; sw[v * 4 + k] = Math.min(255, SW[i * 4 + k] * wk); } }
  const Q = pack(p, no, co, si, sw, new (n > 65535 ? Uint32Array : Uint16Array)(out)); if (A.aPt) { const f = A.aPt.array, t = new Float32Array(n * 2); for (let v = 0; v < n; v++) { t[v * 2] = f[src[v] * 2]; t[v * 2 + 1] = f[src[v] * 2 + 1]; } Q.setAttribute('aPt', new THREE.BufferAttribute(t, 2)); } return Q; }
function pack(P, N, C, SI, SW, IX) { const Q = new THREE.BufferGeometry(), A = (a, n, z) => new THREE.BufferAttribute(a, n, z); Q.setAttribute('position', A(P, 3)); Q.setAttribute('normal', A(N, 3, true)); Q.setAttribute('color', A(C, 3, true)); Q.setAttribute('skinIndex', A(SI, 4)); Q.setAttribute('skinWeight', A(SW, 4, true)); Q.setIndex(A(IX, 1)); return Q; }
// ---------- who needs fitting ----------
// Called every frame (game.js). A few times a second it looks for people who have walked near or gone far, or whose clothes have
// just arrived, and then fits them a few thousandths of a second at a time, the nearest first.
let wait = 0, todo = [];
X.dressTick = () => { X.dressLoop = 1; const cam = G.cam?.position; if (!cam) return; const t0 = performance.now();
  if (--wait <= 0) { wait = 14; todo = []; const R = (lite() ? 9 : 17); for (const e of G.ents) { const J = e.model?.root?.userData.dress; if (!J || e.far) continue; const d = Math.hypot(e.x - cam.x, (e.y || 0) + 1 - cam.y, e.z - cam.z), want = e === G.player || d < R + (J.lod === 1 ? 2.5 : 0) ? 1 : 0; if (J.lod !== want) todo.push([d, J, want]); } todo.sort((a, b) => a[0] - b[0]); }
  while (todo.length && performance.now() - t0 < 6) { const [, J, want] = todo.shift(); if (!J.root.userData.gone && J.lod !== want) fitOne(J, want); } };
// gloves that are only a colour: the hand keeps its own shape, claws and all
function dye(g, src, part, hex) { const c = new THREE.Color(hex).toArray(), C = g.attributes.color.array.slice(), l = v => v[0] * .3 + v[1] * .59 + v[2] * .11; let mx = .05; const at = []; for (let i = 0; i < src.J.length; i++) if (partOf(src.names[src.J[i]]) === part) { at.push(i); mx = Math.max(mx, l([C[i * 3], C[i * 3 + 1], C[i * 3 + 2]])); }
  for (const i of at) { const k = .62 + .42 * l([C[i * 3], C[i * 3 + 1], C[i * 3 + 2]]) / mx; for (let q = 0; q < 3; q++) C[i * 3 + q] = Math.min(1, c[q] * k); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); }
// ---------- put down ----------
// A piece nobody is wearing: shaped on the body it was made for, then laid out flat (a cloak on its face, so that the back
// shows), or stood up if it is a hat or a pair of boots
const LAID = new Map();
function layOut(s, slot, tints, stand) { const M = scaleTo(REF, structuredClone(REF)); let g = build(null, M, [{ s: { ...s, neck: 0, over: null }, tints, id: '', slot: 'laid' }]); if (slot === 'hands' && (s.dye?.some(d => d[0] === 'hand') || s.hide?.some(h => h[0] === 'hand'))) g = withHands(g, s.dye?.find(d => d[0] === 'hand')?.[1] ?? 0x3f342c); const P = g.attributes.position.array, N = g.attributes.normal.array, flat = !stand && slot !== 'head' && slot !== 'feet', over = slot === 'back' ? -1 : 1, pair = slot === 'hands' ? .105 : slot === 'feet' ? .082 : 0; let mx = 0, n = 0;
  if (pair) { for (let i = 0; i < P.length; i += 3) if (P[i] > 0) { mx += P[i]; n++; } mx /= n || 1; }
  const lo = [9, 9, 9], hi = [-9, -9, -9], thin = slot === 'back' ? .30 : .42; for (let i = 0; i < P.length; i += 3) { if (pair) P[i] -= Math.sign(P[i]) * (mx - pair); if (flat) { const y = P[i + 1], z = P[i + 2], a = N[i + 1], b = N[i + 2]; P[i + 1] = z * thin * over; P[i + 2] = -y; N[i + 1] = b * over; N[i + 2] = -a; if (over < 0) { P[i] = -P[i]; N[i] = -N[i]; } } for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); } }
  for (let i = 0; i < P.length; i += 3) { P[i] -= (lo[0] + hi[0]) / 2; P[i + 1] -= lo[1] - .004; P[i + 2] -= (lo[2] + hi[2]) / 2; } g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
function withHands(g, col) { const n = HAND.v.length / 3, P = g.attributes.position.array, nv = P.length / 3, m = HAND.i.length, p = new Float32Array((nv + m * 2) * 3), no = new Int8Array((nv + m * 2) * 3), c = new Uint8Array((nv + m * 2) * 3), ix = new Uint32Array(g.index.count + m * 2), rgb = new THREE.Color(col).toArray(); p.set(P); no.set(g.attributes.normal.array); c.set(g.attributes.color.array); ix.set(g.index.array); const a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3();
  for (const sd of [1, -1]) for (let t = 0; t < m; t += 3) { const o = nv + (sd > 0 ? 0 : m) + t, k = sd > 0 ? [0, 1, 2] : [0, 2, 1]; for (let j = 0; j < 3; j++) { const v = HAND.i[t + k[j]] * 3; p[(o + j) * 3] = HAND.v[v] / 1000 * sd; p[(o + j) * 3 + 1] = HAND.v[v + 1] / 1000; p[(o + j) * 3 + 2] = HAND.v[v + 2] / 1000; ix[g.index.count + (sd > 0 ? 0 : m) + t + j] = o + j; }
    a.fromArray(p, (o + 1) * 3); b.fromArray(p, (o + 2) * 3); q.fromArray(p, o * 3); a.sub(q); b.sub(q); a.cross(b).normalize(); for (let j = 0; j < 3; j++) for (let e = 0; e < 3; e++) { no[(o + j) * 3 + e] = a.getComponent(e) * 127; c[(o + j) * 3 + e] = rgb[e] * 255 * (.86 + .14 * a.y); } }
  g.dispose(); return pack(p, no, c, new Uint8Array((nv + m * 2) * 4), new Uint8Array((nv + m * 2) * 4), ix); }
X.lyingSuit = (it, plain) => { const id = it.look?.art; if (!hasSuit(id) || !suitOn()) return null; const tints = [it.look.col, it.look.col2, it.look.trim, it.look.orb], key = id + tints.join(), box = new THREE.Group();
  const show = s => { let g = LAID.get(key); if (!g) { g = layOut(s, it.slot, tints); LAID.set(key, g); if (LAID.size > 40) { const k = LAID.keys().next().value; LAID.get(k).dispose(); LAID.delete(k); } } box.clear(); box.add(new THREE.Mesh(g, MATS_.char)); box.userData.onArt?.(); };
  if (have[id]) show(have[id]); else { box.add(plain()); fetchSuit(id).then(s => s && show(s)); } return box; };

X.suitTest = { layOut, have, sizeOf, suitsOf, SUITS, fetchSuit, FULL, FAR, fitOne, coarse, left: () => todo.length };
