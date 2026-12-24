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
import { glossy, signed } from './gloss.js';
import { toCity, layerMeans } from './tocity.js';
import { SWAP } from './props.js';
import { fill } from './art.js';
export const Mats = {}; let up = null;
// the painted material for models: its surfaces come once there is a picture to draw on
export function setup() { return up ||= (async () => { if (!G.renderer) await new Promise(r => { const t = setInterval(() => { if (G.renderer) { clearInterval(t); r(); } }, 40); }); const low = !!G.low, a = await loadSurfaces({ THREE, renderer: G.renderer, size: low ? 256 : 512, wait: false }); G.renderer.resetState(); U.uArr.value = a[0]; U.uArn.value = a[1]; return a; })(); }
Mats.world = signed(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 })); Mats.glass = glassMat({ THREE, U, SKY }); Mats.rooms = glassMat({ THREE, U, SKY, rooms: true }); Mats.gloss = glossy(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 })); X.artMats = Mats;
Mine.init({ THREE, world: Mats.world, glass: Mats.glass, gloss: Mats.gloss }); setup();
// an id with nothing behind it yet keeps the engine's coloured box, at the size asked for
const known = id => Mine.has(id), size = (id, s) => { if (s) asked[id] = s; return Mine.info(id)?.size || asked[id]; }, asked = {};
if (FLAGS.art) own(Door, {
  get(id, o = {}) { if (known(id)) return Mine.get(id, { ...o, paint: o.paint || (o.tint !== undefined ? [o.tint] : undefined) }); const g = standIn(id, o.size || size(id) || [.5, .5, .5], o.tint); if (!Mine.data || !Object.keys(Mine.data).length) Mine.init().then(() => { if (known(id) && g.parent !== undefined) { g.clear(); g.add(Mine.get(id, o)); delete g.userData.standIn; } }); return g; },
  has: known, load: async ids => { await Mine.init(); await Promise.all([].concat(ids || []).map(i => Mine.ready(i).catch(() => 0))); return true; }, clip: n => Mine.clip(n), size, info: id => Mine.info(id), geo: (id, lod, o) => Mine.geo(id, lod, o), mats: Mats
}, 'art');
const icon0 = Door.icon; if (FLAGS.art) own(Door, { icon: id => Mine.icon(id) || icon0.call(Door, id) }, 'art');
// the city's own walls, roofs and streets, painted: one layer a frame, once you are standing in it
Bus.once('ready', async () => { if (!FLAGS.art || X.noRepaint) return; try { const { CU } = await import('../engine/citymat.js'), { MATS } = await import('../engine/bake.js'); X.repainted = await repaint({ renderer: G.renderer, alb: CU.uAlb.value, nrm: CU.uNrm.value, MATS, each: X.repaintNow ? () => 0 : undefined }); Bus.emit('painted', X.repainted); } catch (e) { console.warn('art: the city keeps its own surfaces,', e.message); } });
// the street furniture the city maker puts down, by the hundred: each model of its own is given my shape, in place, the first time it turns up
const mine = new Set(); async function dress() { const { Models, dirtyProps } = await import('../engine/stream.js'), { CU } = await import('../engine/citymat.js'), { MATS } = await import('../engine/bake.js'); let means = null; const go = async () => { for (const [n, id] of Object.entries(SWAP)) { const m = Models.get(n); if (!m?.geo || mine.has(n) || !Mine.has(id)) continue; mine.add(n); try { means ||= layerMeans(G.renderer, CU.uAlb.value); const L = await Mine.ready(id, G.low ? 1 : 0), tinted = m.geo.attributes.aIdf && [...m.geo.attributes.aIdf.array].some((v, i) => i % 2 && v & 1), a = fill(L, Mine.info(id).paint?.map(p => p.c)); if (tinted) for (let i = 0; i < a.Z.length; i++) if (a.Z[i] < 1) { const c = L.length === 1 ? L[0].C : null; if (c) for (let k = 0; k < 3; k++) a.C[i * 3 + k] = Math.min(255, c[i * 4 + k] * 2); } const q = toCity(a, MATS, means, { tint: tinted ? 1 : 0 }), g = m.geo, B = (v, k, nz) => new THREE.BufferAttribute(v, k, nz); g.setAttribute('position', B(q.pos, 3)); g.setAttribute('uv', B(q.uv, 2)); g.setAttribute('aCol', B(q.col, 4, true)); g.setAttribute('aNrm', B(q.nrm, 4, true)); g.setAttribute('aIdf', B(q.idf, 2)); g.setIndex(B(q.ix, 1)); g.boundingBox = new THREE.Box3(new THREE.Vector3(q.box[0], q.box[1], q.box[2]), new THREE.Vector3(q.box[3], q.box[4], q.box[5])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); dirtyProps(); } catch (e) { console.warn('art: the city keeps its own', n, e.message); } } }; X.dressProps = go; Bus.on('square', () => { clearTimeout(go.t); go.t = setTimeout(go, 60); }); await go(); }
Bus.once('ready', () => { if (FLAGS.art && !X.noDress) dress().catch(e => console.warn('art: props', e.message)); });
export { Mine as ArtDoor };
export * from './shell.js';
