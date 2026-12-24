// art/stage.js (Chat 2): a small stage to look at art on, with the painted shader, sun shadows and sky. For pictures, the style sheet and tests; the game has its own engine.
//   const s = await Stage.make({ canvas, w, h, size: 512, hour: 15 });  s.building(b, { x, z, yaw, lod })  s.model(id, { x, y, z, yaw, paint })  s.ground([...])  s.look([x, y, z], [x, y, z], fov)  s.draw()
import * as THREE from '../engine/three.js';
import * as toon from '../engine/wf/js/toon.js';
import * as glsl from '../engine/wf/js/glsl.js';
import { Light, hour } from './lib/light.js';
import { loadSurfaces, loadGround } from './surf.js';
import { paveMat, patch } from './ground.js';
import { glassMat } from './glass.js';
import { glossy, signed } from './gloss.js';
import { ageGloss } from './age.js';
import { loadLeaves, leafy, cardDepth } from './leaf.js';
import { Art } from './art.js';
import { shell, facade, loadKit } from './shell.js';
import { G } from '../engine/core.js';
import { Folk } from '../engine/folk.js';
const { U, SKY, M } = toon, BASE = new URL('./', import.meta.url).href;
export const attrs = (a, G = new THREE.BufferGeometry()) => { G.setAttribute('position', new THREE.BufferAttribute(a.P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(a.N, 3)); G.setAttribute('color', new THREE.BufferAttribute(a.C, 3, true)); if (a.U) G.setAttribute('uv', new THREE.BufferAttribute(a.U, 2)); if (a.F) G.setAttribute('aFx', new THREE.BufferAttribute(a.F, 3)); if (a.G) G.setAttribute('aG', new THREE.BufferAttribute(a.G, 4)); G.setIndex(new THREE.BufferAttribute(a.I, 1)); G.computeBoundingSphere(); return G; };
export class Stage {
  static async make(o = {}) { const s = new Stage(), R = s.R = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: o.aa !== false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); s.w = o.w || 1280; s.h = o.h || 720; R.setPixelRatio(o.dpr || 1); R.setSize(s.w, s.h, !!o.canvas && o.fit !== false); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = true; G.renderer = R; G.quality = 1; G.scene = s.scene = new THREE.Scene(); s.scene.matrixWorldAutoUpdate = true; s.sky = toon.skyMesh(); s.sky.userData.noShade = true; s.scene.add(s.sky); s.cam = new THREE.PerspectiveCamera(o.fov || 45, s.w / s.h, .1, 6000);
    const info = await fetch(BASE + 'ground/ground.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const [arr, g] = await Promise.all([loadSurfaces({ THREE, renderer: R, size: o.size || 512, wait: o.wait }), loadGround({ THREE, renderer: R, size: o.gsize || 512, only: o.grounds, wait: o.wait }), loadKit(BASE), Art.init({ THREE, base: BASE })]); s.arr = arr; s.gr = g; toon.initMaterials(arr); signed(M.world); signed(M.worldIn); leafy(M.world, THREE.FrontSide); const leaves = loadLeaves({ renderer: R, low: (o.size || 512) < 512 }); if (o.wait !== false) await leaves; U.uG.value = g[0]; U.uGn.value = g[1]; U.uGq.value.set(1, 1, 0, 0); s.M = { ...M, glass: glassMat({ THREE, U, SKY }), rooms: glassMat({ THREE, U, SKY, rooms: true }), ground: paveMat({ THREE, U, glsl, info }) }; s.M.gloss = glossy(toon.toonMat({ arr: 1, fx: 1, band: .12, soft: .03 })); s.M.car = ageGloss(glossy(toon.toonMat({ arr: 1, fx: 1, band: .12, soft: .03 }))); s.M.leaf = leafy(toon.toonMat({ arr: 1, fx: 1, band: .10, soft: .14 })); await Art.init({ THREE, base: BASE, world: M.world, glass: s.M.glass, rooms: s.M.rooms, gloss: s.M.gloss, car: s.M.car, leaf: s.M.leaf, leafDepth: cardDepth() }); M.world.side = THREE.FrontSide; s.light = new Light(R, o); s.hour(o.hour ?? 15); U.uFogNear.value = o.fog?.[0] ?? 160; U.uFogFar.value = o.fog?.[1] ?? 1400; U.uFogMax.value = .82; s.at = new THREE.Vector3(); U.uSee.value.set(0, 0, 0, 0); return s; }
  hour(h) { this.clock = h; return hour(h); }
  add(m) { this.scene.add(m); return m; }
  mesh(a, mat, o = {}) { const m = new THREE.Mesh(attrs(a), mat); if (o.x !== undefined) { m.position.set(o.x, o.y || 0, o.z); m.rotation.y = o.yaw || 0; } this.scene.add(m); return m; }
  ground(list) { return this.mesh(patch(list), this.M.ground); }
  building(b, o = {}) { const s = shell(b, { lod: o.lod ?? 2, raise: o.raise ?? true, leaf: o.leaf, walls: o.walls, poly: o.poly, front: o.front, flat: o.flat }), g = new THREE.Group(); const m = new THREE.Mesh(attrs(s.solid), this.M.world); g.add(m); if (s.glass.I.length) { const q = new THREE.Mesh(attrs(s.glass), o.open ? this.M.glass : this.M.rooms); q.userData.noShade = true; g.add(q); } g.position.set(o.x ?? b.x, o.y || 0, o.z ?? b.z); g.rotation.y = o.yaw ?? b.yaw ?? 0; g.userData = s; this.scene.add(g); return g; }
  model(id, o = {}) { const g = Art.get(id, o); g.position.set(o.x || 0, o.y || 0, o.z || 0); g.rotation.y = o.yaw || 0; if (o.s) g.scale.setScalar(o.s); this.scene.add(g); return g; }
  // a person: look and wear as in engine/folk.js. walk: metres a second
  async person(seed, o = {}) { if (!Folk.ready) await Folk.load(); const f = Folk.make(seed, o.look, o.wear); f.root.position.set(o.x || 0, o.y || 0, o.z || 0); f.root.rotation.y = o.yaw || 0; this.scene.add(f.root); for (let i = 0; i < (o.frames ?? 50); i++) f.tick(1 / 60, { speed: o.walk || 0, ...(o.st || {}) }); return f; }
  // somebody in our own clothes (people.js): { seed, look, wear, x, z, yaw, walk, st }
  async dressed(o = {}) { const { person } = await import('./people.js'), f = await person(o); f.root.position.set(o.x || 0, o.y || 0, o.z || 0); f.root.rotation.y = o.yaw || 0; this.scene.add(f.root); for (let i = 0; i < (o.frames ?? 50); i++) f.tick(1 / 60, { speed: o.walk || 0, ...(o.st || {}) }); return f; }
  look(p, t, fov) { this.cam.position.set(...p); this.cam.up.set(0, 1, 0); this.cam.lookAt(...t); if (fov) this.cam.fov = fov; this.cam.aspect = this.w / this.h; this.cam.updateProjectionMatrix(); this.at.set(...t); return this; }
  size(w, h) { this.w = w; this.h = h; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  shade(p) { this.light.update(this.scene, p || this.at); this._sh = true; }
  draw(o = {}) { if (!this._sh || o.shade) this.shade(o.at); U.uCamPos.value.copy(this.cam.position); this.sky.position.set(0, 0, 0); toon.charLight(this.cam); this.R.render(this.scene, this.cam); return this; }
  clear() { for (const c of [...this.scene.children]) if (c !== this.sky) { this.scene.remove(c); c.traverse?.(m => { m.geometry?.dispose?.(); }); } this._sh = false; }
}
export { THREE, toon, U, SKY, Art, shell, facade, patch, Folk };
