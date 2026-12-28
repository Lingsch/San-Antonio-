// Run with node tools/test-phone-view.mjs. Uses real projection and stream buffers.
import assert from 'node:assert/strict';
import { phoneGraphics } from '../lastflight/js/mobile.js';
import { G, X, runFrame } from '../engine/core.js';
import { Solid } from '../engine/solid.js';
import { cam } from '../engine/cam.js';
import * as THREE from '../engine/three.js';

function setup(ua, dpr, option) {
  const g = {}, x = {}, work = { ms: 3 };
  const slider = { add: o => option ?? o.value };
  phoneGraphics(g, x, slider, work, ua, dpr);
  return [g.maxDpr, g.noAA, work.ms, x.roomBudget];
}
assert.deepEqual(setup('iPhone', 3), [1.5, true, 1, 3]);
assert.deepEqual(setup('Android', 1), [1.5, undefined, 1, 3]);
assert.deepEqual(setup('iPhone', 3, 0), [undefined, undefined, 3, undefined]);
assert.deepEqual(setup('desktop', 2), [undefined, undefined, 3, undefined]);

G.cam = new THREE.PerspectiveCamera(62, 844 / 390, .16, 9000);
G.org = { x: 0, z: 0 };
G.player = { x: 0, y: 0, z: 0, yaw: 0 };
G.eye = {};
X.hgt = X.hill = () => 0;
G.indoors = { lid: 3.2 };
Object.assign(cam, { d: 4.1, pitch: .82, side: 0 });
runFrame(1 / 60);
assert.ok(cam.y <= G.indoors.lid - .18 + .0001, 'a quick downward tilt stays under the ceiling');
const shelf = Solid.add({ x: .24, z: -1.7, hw: .08, hd: .1, y0: 0, y1: 2, c: 1, s: 0 });
Object.assign(cam, { d: 2.9, pitch: 0 });
runFrame(1 / 60);
assert.ok(cam.z > -1.6, 'edge ray keeps the lens in front of a narrow shelf');
Solid.remove(shelf);
runFrame(1 / 60);
assert.ok(cam.d > 1.48 && cam.d < 2.9, 'smoothly return to shoulder view');
assert.equal(G.errors || 0, 0);

globalThis.location = { search: '?off=art' };
const { Models, Squares, refreshView } = await import('../engine/stream.js');
G.props = new THREE.Group();
const geo = new THREE.BoxGeometry(3, 4, 3);
geo.computeBoundingBox();
Models.set('tree', { geo });
Squares.set(1, { x: 90, z: -144, doors: [], props: [
  { n: 'tree', d: new Float32Array(new THREE.Matrix4().elements), col: new Float32Array([1, 1, 1]) }
] });
const c = G.cam;
c.position.set(0, 2, 0);
c.rotation.set(0, 0, 0);
Object.assign(G.eye, c.position);
const projection = c.projectionMatrix.clone();
refreshView();
const m = G.props.children[0];
assert.equal(m.count, 1);
const initial = m.instanceMatrix.version;
refreshView();
assert.equal(m.instanceMatrix.version, initial, 'stationary view avoids redundant uploads');
c.rotation.x = 1.3;
refreshView();
assert.equal(m.visible, false);
c.rotation.x = 0;
refreshView();
assert.equal(m.count, 1, 'pitch alone restores visible props');
assert.ok(c.projectionMatrix.equals(projection));
c.aspect = .46; c.updateProjectionMatrix(); refreshView();
assert.equal(m.visible, false);
c.aspect = 844 / 390; c.updateProjectionMatrix(); refreshView();
assert.equal(m.count, 1, 'rotation of phone restores visible props');
const root = new THREE.Group();
root.add(c);
root.position.x = -512; root.updateMatrixWorld(true);
G.org.x = 512;
X.refill();
assert.equal(m.instanceMatrix.array[12], 90 - 512);
console.log('Phone budget, camera collisions, view rotation and origin rebase passed.');
