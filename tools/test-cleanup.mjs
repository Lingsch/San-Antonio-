// Run with node tools/test-cleanup.mjs. Use the real route, actor registry and meshes without a GPU.
import assert from 'node:assert/strict';
globalThis.document = globalThis.window = { addEventListener() {} };
globalThis.location = { search: '?off=art' };
const { cleanup } = await import('../lastflight/js/cleanup.js');
const { Group, Line3, PerspectiveCamera, Vector3 } = await import('../engine/three.js');
const { cam } = await import('../engine/cam.js');
const { Solid } = await import('../engine/solid.js');
const { P } = await import('../engine/walk.js');
const { Slider } = await import('../engine/contracts.js');
const { bite, Work } = await import('../engine/work.js');
const { G, X, runFrame } = await import('../engine/core.js');
const { War } = await import('../combat/index.js');

G.root = new Group();
G.org = { x: 4096, z: -8192 };
G.root.position.set(-G.org.x, 0, -G.org.z);
G.moving = new Group();
G.root.add(G.moving);
const q = { x: 4045, y: 165.14, z: -8102 };
const mop = { x: q.x + 5, y: q.y, z: q.z + 7 }, pharmacy = { x: q.x + 71, y: q.y, z: q.z - 6 };
const st = { site: { a: 0 }, effects: [], at: key => ({ mop, pharmacy })[key] };
Object.assign(X, { hgt: () => q.y, deckAt: () => 0 });
Solid.add({ x: q.x + 10, z: q.z, y0: q.y, y1: q.y + 2, c: 1, s: 0, hw: .8, hd: 7 });
const handR = new Group();
G.moving.add(handR);
handR.position.set(q.x - .26, q.y + .94, q.z - .2);
War.fighters.set('you', { fig: { f: { m: { B: { handR } } } } });
Object.assign(P, { ...q, z: q.z - .8, yaw: 0 });
const step = () => { st.cleanup(1 / 30); runFrame(1 / 30, 1); };
const phase = phase => cleanup(st, q, { phase });

for (const choice of ['clean', 'follow', 'abort']) {
  phase();
  const group = G.moving.getObjectByName('Store cleanup');
  assert(group);
  if (choice === 'abort') {
    st.cleanup.end();
    await Promise.resolve();
    assert.equal(Work.left, 0);
    assert.equal(group.parent, null);
    break;
  }
  bite(1, true);
  await Promise.resolve();
  const trail = group.getObjectByName('Blood trail'), food = group.getObjectByName('Spilled salsa and greens');
  const shaft = group.getObjectByName('Mop handle'), head = group.getObjectByName('Mop head');
  assert.equal(group.children.length, 5);
  trail.geometry.computeBoundingBox();
  assert(trail.geometry.boundingBox.max.x > 69 && trail.geometry.boundingBox.min.z < -7, 'Drops reach the counter around the shelf');
  assert.equal(shaft.position.x, mop.x);
  phase('carry');
  step();
  assert(Math.abs(shaft.position.x - q.x) < .5);
  st.doing = { o: { at: 'spill' }, t: .2, T: 2.4 };
  step();
  const x = head.position.x;
  st.doing.t = .6;
  step();
  assert(Math.abs(x - head.position.x) > .6, 'Mop sweeps across the spill');
  const end = new Vector3(0, 1.64, 0).applyQuaternion(shaft.quaternion).add(shaft.position);
  const grip = new Line3(shaft.position, end).closestPointToPoint(handR.position, true, new Vector3());
  assert(grip.distanceTo(handR.position) < 1e-6, 'Handle reaches the hand after the origin shift');
  assert(food.scale.x < .9 && trail.visible);
  st.doing = null;
  step();
  assert.equal(food.scale.x, 1, 'Interrupted mopping can be retried');
  phase('blood');
  step();
  assert(!food.visible && trail.visible);
  Slider.set('blood', 0);
  step();
  assert(!trail.visible);
  Slider.set('blood', 1);
  step();
  assert(trail.visible);
  if (choice === 'clean') {
    st.doing = { o: { at: 'spill' }, t: .7, T: 1.4 };
    step();
    assert(trail.geometry.drawRange.count < trail.geometry.index.count);
    st.doing = null;
    step();
    assert.equal(trail.geometry.drawRange.count, trail.geometry.index.count);
    phase('clean');
  } else {
    phase('follow');
    step();
    assert.equal(shaft.position.x, mop.x);
    assert(trail.visible);
    st.cleanup.end();
  }
  assert.equal(st.cleanup, null);
  assert.equal(group.parent, null);
  assert.equal(G.errors || 0, 0);
}
// Keep the point of contact out of the HUD bands, from directly on the spill
// to the edge of the action prompt, looking from either camera.
G.cam = new PerspectiveCamera(62, 844 / 390, .16, 9000);
G.root.add(G.cam);
G.eye = {};
G.indoors = { lid: q.y + 4.5 };
for (const first of [false, true]) for (const distance of [0, .3, .8, 1.5, 2.1]) {
  phase();
  bite(1, true);
  await Promise.resolve();
  const group = G.moving.getObjectByName('Store cleanup'), shaft = group.getObjectByName('Mop handle');
  P.z = q.z - distance;
  handR.position.z = P.z + .38;
  Object.assign(cam, { first, yaw: 0, pitch: .18, d: 2.9 });
  phase('carry');
  step();
  st.doing = { o: { at: 'spill' }, t: 0, T: 2.4 };
  for (let k = 0; k < 21; k++) {
    st.doing.t += 1 / 30;
    step();
    G.root.updateMatrixWorld(true);
    const handle = new Line3(shaft.getWorldPosition(new Vector3()), shaft.localToWorld(new Vector3(0, 1.64, 0)));
    const grip = handR.getWorldPosition(new Vector3());
    assert(handle.closestPointToPoint(grip, true, new Vector3()).distanceTo(grip) < 1e-5);
  }
  for (const name of ['Spilled salsa and greens', 'Mop head']) {
    const p = group.getObjectByName(name).getWorldPosition(new Vector3()).project(G.cam);
    assert(Math.abs(p.x) < .7 && Math.abs(p.y) < .67 && Math.abs(p.z) < 1, name + ' is in view');
  }
  st.cleanup.end();
  st.doing = null;
}
console.log('Cashier spill, mop movement, framing, trail, interruptions, choices and teardown passed.');
