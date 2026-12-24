// art/index.js (Chat 2): what a game page imports. Fills in the Art contract with the real models and lays the painted surfaces over the city's own.
//   import '../art/index.js';      before or after start(), it doesn't matter
// Art.get(id, { size, tint, paint, lod, then }) -> Object3D (a box of the right size until the model is here), Art.has, Art.icon, Art.clip, Art.size, Art.load(ids), Art.geo(id, lod) for many copies, Art.info(id)
import * as THREE from '../engine/three.js';
import { G, X, Bus } from '../engine/core.js';
import { Art as Door, own, standIn } from '../engine/contracts.js';
import { FLAGS } from '../engine/flags.js';
import { toonMat, U, SKY } from '../engine/wf/js/toon.js';
import { Art as Mine } from './art.js';
import { loadSurfaces } from './surf.js';
import { glassMat } from './glass.js';
import { repaint } from './tex.js';
import { glossy, signed, whole } from './gloss.js';
import { loadLeaves, leafy, cardDepth, intoCity, SPECK, LEAF } from './leaf.js';
import { toCity, layerMeans } from './tocity.js';
import { SWAP, GREEN } from './props.js';
import { fill } from './art.js';
import { clip as motionOf, install as moveAll } from './motion.js';
import { season, lawn, follow } from './seasons.js';
import { ageGloss } from './age.js';
export const Mats = {}; let up = null;
// the painted material for models: its surfaces come once there is a picture to draw on
export function setup() { return up ||= (async () => { if (!G.renderer) await new Promise(r => { const t = setInterval(() => { if (G.renderer) { clearInterval(t); r(); } }, 40); }); const low = !!G.low, a = await loadSurfaces({ THREE, renderer: G.renderer, size: low ? 256 : 512, wait: false }); G.renderer.resetState(); U.uArr.value = a[0]; U.uArn.value = a[1]; loadLeaves({ renderer: G.renderer, low }).then(t => { if (t) { G.renderer.initTexture(t); G.renderer.resetState(); } }); return a; })(); }
// land: the walls of a landmark never open or thin out near the lens
Mats.world = leafy(signed(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 })), THREE.FrontSide); Mats.leaf = leafy(toonMat({ arr: 1, fx: 1, band: .10, soft: .14 })); Mats.land = Mats.whole = whole(leafy(signed(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 })), THREE.FrontSide)); Mats.glass = glassMat({ THREE, U, SKY }); Mats.rooms = glassMat({ THREE, U, SKY, rooms: true }); Mats.gloss = glossy(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 })); Mats.ride = whole(glossy(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 }))); Mats.car = ageGloss(glossy(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 }))); Mats.drive = ageGloss(whole(glossy(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 })))); X.artMats = Mats;
Mine.init({ THREE, low: () => !!G.low, world: Mats.world, glass: Mats.glass, rooms: Mats.rooms, gloss: Mats.gloss, car: Mats.car, leaf: Mats.leaf, leafDepth: cardDepth() }); setup();
// an id with nothing behind it yet keeps the engine's coloured box, at the size asked for
const known = id => Mine.has(id), size = (id, s) => { if (s) asked[id] = s; return Mine.info(id)?.size || asked[id]; }, asked = {};
if (FLAGS.art) own(Door, {
  get(id, o = {}) { if (known(id)) return Mine.get(id, { ...o, paint: o.paint || (o.tint !== undefined ? [o.tint] : undefined) }); const g = standIn(id, o.size || size(id) || [.5, .5, .5], o.tint); if (!Mine.data || !Object.keys(Mine.data).length) Mine.init().then(() => { if (known(id) && g.parent !== undefined) { g.clear(); g.add(Mine.get(id, o)); delete g.userData.standIn; } }); return g; },
  has: known, load: async ids => { await Mine.init(); await Promise.all([].concat(ids || []).map(i => Mine.ready(i).catch(() => 0))); return true; }, clip: n => motionOf(n) || Mine.clip(n), size, info: id => Mine.info(id), geo: (id, lod, o) => Mine.geo(id, lod, o), mats: Mats
}, 'art');
const icon0 = Door.icon; let pics = null; if (FLAGS.art) own(Door, { icon: (id, color) => pics?.url(id, color) || Mine.icon(id) || icon0.call(Door, id) }, 'art');
// 816 pictographs (icons.js): once they are here, icon('taco') of engine/icons.js knows them too
if (FLAGS.art && !X.noPictographs) Promise.all([import('./icons.js'), import('../engine/icons.js')]).then(([I, E]) => { pics = I; X.pictographs = I.teach(E); Bus.emit('icons', X.pictographs); }).catch(e => console.warn('art: pictographs,', e.message));
// the city's own walls, roofs and streets, painted: one layer a frame, once you are standing in it
Bus.once('ready', async () => { if (!FLAGS.art || X.noRepaint) return; try { const { CU } = await import('../engine/citymat.js'), { MATS } = await import('../engine/bake.js'), laid = lawn(); X.repainted = await repaint({ renderer: G.renderer, alb: CU.uAlb.value, nrm: CU.uNrm.value, MATS, avg: laid, each: X.repaintNow ? () => 0 : undefined }); let busy = null; follow(l => busy = Promise.resolve(busy).then(() => repaint({ renderer: G.renderer, alb: CU.uAlb.value, nrm: CU.uNrm.value, MATS, only: Object.keys(l), avg: l, soft: 1 })).catch(e => console.warn('art: the lawns stay,', e.message)), laid); Bus.emit('painted', X.repainted); } catch (e) { console.warn('art: the city keeps its own surfaces,', e.message); } });
// the street furniture and the trees the city maker puts down, by the hundred: each model of its own is given my shape, in place, the first time it turns up
const mine = new Set(); async function dress() { const { Models, dirtyProps } = await import('../engine/stream.js'), { CU } = await import('../engine/citymat.js'), { MATS } = await import('../engine/bake.js'); let means = null;
  // the city's leaves are cut out of a picture; from now on it is mine (leaf.js), and my trees are cards of it as well
  const CM = await import('../engine/citymat.js'); await loadLeaves({ renderer: G.renderer, low: !!G.low }); const leaves = intoCity(CM) || CM.CU.uLeaf.value === LEAF.value && !!LEAF.value;
  const lay = (g, q) => { const B = (v, k, nz) => new THREE.BufferAttribute(v, k, nz); g.setAttribute('position', B(q.pos, 3)); g.setAttribute('uv', B(q.uv, 2)); g.setAttribute('aCol', B(q.col, 4, true)); g.setAttribute('aNrm', B(q.nrm, 4, true)); g.setAttribute('aIdf', B(q.idf, 2)); g.setIndex(B(q.ix, 1)); g.boundingBox = new THREE.Box3(new THREE.Vector3(q.box[0], q.box[1], q.box[2]), new THREE.Vector3(q.box[3], q.box[4], q.box[5])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g; };
  const part = (a, ok) => { const I = []; for (let i = 0; i < a.I.length; i += 3) if (ok(a.Z[a.I[i]])) I.push(a.I[i], a.I[i + 1], a.I[i + 2]); const map = new Map(), o = []; const J = I.map(v => { let k = map.get(v); if (k === undefined) { map.set(v, k = o.length); o.push(v); } return k; }), T = (v, k, C) => { const r = new C(o.length * k); o.forEach((q, i) => { for (let c = 0; c < k; c++) r[i * k + c] = v[q * k + c]; }); return r; }; return { P: T(a.P, 3, Float32Array), N: T(a.N, 3, Float32Array), C: T(a.C, 3, Uint8Array), U: T(a.U, 2, Float32Array), F: T(a.F, 3, Float32Array), Z: T(a.Z, 1, Uint8Array), I: o.length > 65535 ? Uint32Array.from(J) : Uint16Array.from(J) }; };
  const go = async () => { const tasks = Object.entries(SWAP).map(([n, id]) => [n, id]); for (const k in GREEN) GREEN[k].forEach((id, v) => tasks.push([k + v, id, k + v + 'L']));
    for (const [n, id0, leaf] of tasks) { const m = Models.get(n), ml = leaf && Models.get(leaf); if (!m?.geo && !ml?.geo || leaf && !(Models.has(n) && Models.has(leaf)) || mine.has(n) || !Mine.has(id0)) continue; mine.add(n); try { means ||= layerMeans(G.renderer, CU.uAlb.value);
        if (leaf) { if (!leaves) continue; const q = Mine.season(id0, season()), L = await Mine.ready(q.id, G.low ? 2 : 1), a = fill(L, q.paint || Mine.info(q.id).paint?.map(p => p.c)), g = ml.geo || m.geo, ob = g.boundingBox, nb = Mine.box(id0), k = Math.max(.7, Math.min(1.5, Math.max(ob.max.x - ob.min.x, ob.max.z - ob.min.z) / Math.max(nb[1][0] - nb[0][0], nb[1][2] - nb[0][2]))); for (let i = 0; i < a.P.length; i++) a.P[i] *= k; const isLeaf = z => z > 7 && z < 16, wood = part(a, z => !isLeaf(z)), green = part(a, isLeaf); if (m.geo) lay(m.geo, toCity(wood.I.length ? wood : green, MATS, means)); if (ml.geo) { const w = green.I.length ? green : wood, c = toCity(w, MATS, {}); for (let i = 0; i < c.uv.length / 2; i++) if (w.F[i * 3] < 90) { c.uv[i * 2] = SPECK[0]; c.uv[i * 2 + 1] = SPECK[1]; } for (let i = 0; i < c.pos.length / 3; i++) c.col[i * 4 + 3] = Math.max(0, Math.min(255, c.pos[i * 3 + 1] * 16)); if (!green.I.length) c.ix = new Uint16Array(3); lay(ml.geo, c); } dirtyProps(); continue; }
        const sq = /^tree_/.test(id0) ? Mine.season(id0, season()) : null, L = await Mine.ready(sq ? sq.id : id0, G.low ? 1 : 0), tinted = m.geo.attributes.aIdf && [...m.geo.attributes.aIdf.array].some((v, i) => i % 2 && v & 1), a = fill(L, sq?.paint || Mine.info(sq?.id || id0).paint?.map(p => p.c)); if (tinted) for (let i = 0; i < a.Z.length; i++) if (a.Z[i] < 1) { const c = L.length === 1 ? L[0].C : null; if (c) for (let k = 0; k < 3; k++) a.C[i * 3 + k] = Math.min(255, c[i * 4 + k] * 2); } lay(m.geo, toCity(a, MATS, means, { tint: tinted ? 1 : 0 })); dirtyProps(); } catch (e) { console.warn('art: the city keeps its own', n, e.message); } } }; X.dressProps = go; Bus.on('season', () => { for (const k in GREEN) GREEN[k].forEach((id, v) => mine.delete(k + v)); for (const k in SWAP) if (/^tree_/.test(SWAP[k])) mine.delete(k); go(); }); if (!X.noFleet) { means ||= layerMeans(G.renderer, CU.uAlb.value); const { P } = await import('../engine/walk.js'); X.myCar ||= () => P.car; const { fleet } = await import('./fleet.js'); fleet({ Mine, MATS, means, lay, Models, Mats }); } Bus.on('square', () => { clearTimeout(go.t); go.t = setTimeout(go, 60); }); await go(); }
Bus.once('ready', () => { if (FLAGS.art && !X.noDress) dress().catch(e => console.warn('art: props', e.message)); });
// the leaf for one of a shell's doors (s.doors): it turns about its hinge at x = 0, already as wide and high as the opening, in its colours
export const doorLeaf = X.doorLeaf = d => { const o = Door.get(d.piece, { paint: d.tint }), i = Mine.info(d.piece), g = new THREE.Group(); if (i?.size) o.scale.set((d.w || i.size[0]) / i.size[0] * (d.flip ? -1 : 1), (d.h || i.size[1]) / i.size[1], 1); g.add(o); return g; };
// people in clothes of today
if (FLAGS.art && FLAGS.wear !== false && !X.noWear) import('./folk.js').then(M => M.takeOver()).catch(e => console.warn('art: clothes', e.message));
// crowds and hordes made of the same people (crowd.js), whenever Chat 4's view is loaded. Awaited, so that it is there before the first crowd is
if (FLAGS.art && !X.noCrowdArt && (FLAGS.combat || FLAGS.people)) try { const [V, R, C] = await Promise.all([import('../combat/view.js'), import('../combat/rig.js'), import('./crowd.js')]); if (!X.noMotion) X.motionIn = moveAll(R); await Promise.race([C.takeOver(V, R), new Promise(r => setTimeout(r, 6000))]); } catch (e) { console.warn('art: crowds keep their stand-ins,', e.message); }
// weapons and carried things in everybody's hands (arms.js)
if (FLAGS.art && !X.noArms && (FLAGS.combat || FLAGS.people)) Promise.all([import('../combat/arms.js'), import('../combat/fighter.js'), import('../combat/figure.js'), import('../combat/combat.js'), import('./arms.js'), import('../combat/rig.js')]).then(([arms, F, G_, C, A, rig]) => A.takeOver({ arms, rig, FighterView: F.FighterView, Figure: G_.Figure, Combat: C.Combat, Mine, Mats })).catch(e => console.warn('art: stand-ins stay in the hands,', e.message));
// the landmarks (land.js, landmarks.js): in before the first square of the city is
if (FLAGS.art && FLAGS.landmarks !== false && !X.noLand) import('./land.js').then(L => L.start({ Mine, Mats })).catch(e => console.warn('art: the small landmarks stay,', e.message));
// weather, fire and smoke (live.js, weather.js, fire.js): X.air, X.fire
if (FLAGS.art && FLAGS.effects !== false && !X.noEffects) import('./live.js').catch(e => console.warn('art: no weather of its own,', e.message));
// close somebody's hands round something: X.fists(m, right, left), m: Folk.make(...).m
import('./people.js').then(q => { X.fists = q.fists; }).catch(() => {});
export { Mine as ArtDoor };
export * from './shell.js';
