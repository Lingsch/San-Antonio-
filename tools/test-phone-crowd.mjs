// Run with node tools/test-phone-crowd.mjs. Measure geometry submitted by
// War.frame and the real crowd buffers, without a renderer or an FPS estimate.
import assert from 'node:assert/strict';
globalThis.document = globalThis.window = { addEventListener() {} };
globalThis.location = { search: '?off=art' };
const { Group, PerspectiveCamera } = await import('../engine/three.js');
const { G } = await import('../engine/core.js');
const { cam } = await import('../engine/cam.js');
const { P } = await import('../engine/walk.js');
const { War, Crowd, Body, FX } = await import('../combat/index.js');
const { CrowdView } = await import('../combat/view.js');

const view = new CrowdView({ cap: 300 });
Crowd.use({ view });
G.menu = true; // freeze simulation for identical draws
Object.assign(War, { on: true, held: { group: new Group() }, boards() {} });
FX.draw = () => {};
const c = G.cam = new PerspectiveCamera(62, 844 / 390, .16, 9000);
const root = G.root = new Group();
root.add(c, view.group);
const x = 4045, z = -8102;
Object.assign(P, { x, y: 0, z });
Object.assign(cam, { x, y: 1, z, yaw: Math.PI });
c.position.set(x, 1, z);
function shift(ox, oz) {
  G.org = { x: ox, z: oz };
  root.position.set(-ox, 0, -oz);
  root.updateMatrixWorld(true);
}
shift(4096, -8192);
const add = (dx, dz) => Crowd.add(new Body(x + dx, z + dz, { look: { L: {}, body: 'm_apron' } }));
function draw(phone = true) {
  G.lfPhone = phone;
  War.frame(1 / 60);
  return [view.drawn, view.tris];
}

const forward = add(0, -80), side = add(80, -3), near = add(44, -2);
side.held = 'hammer';
const edge = add(80 * Math.tan(c.fov * Math.PI / 360) * c.aspect + 2, -80);
const posed = add(90, -4), figure = add(100, -4), custom = add(110, -4);
posed.pose0 = () => [x, 0, z - 90, 0];
figure.fig = { show: () => false, free() {} };
custom.own = new Float32Array(180);
const baseline = draw(false);
assert.equal(baseline[0], 7);
assert.equal(draw()[0], 6);
assert.equal(side.seen, 0, 'hidden actor does not leave held gear in the draw list');
for (const e of [forward, near, edge, posed, figure, custom]) assert.equal(e.seen, 1);
shift(4608, -7680);
assert.equal(draw()[0], 6);
assert.equal(forward.seen, 1, 'visible after floating-origin shift');
c.rotation.y = -Math.PI / 2;
cam.yaw = Math.PI / 2;
draw();
assert.equal(side.seen, 1, 'turns restore actors in the same frame');
c.rotation.y = 0;
cam.yaw = Math.PI;
c.aspect = 390 / 844;
c.updateProjectionMatrix();
draw();
assert.equal(edge.seen, 0, 'portrait projection drops actors far off the side');
c.aspect = 844 / 390;
c.updateProjectionMatrix();
draw();
assert.equal(edge.seen, 1);
c.rotation.x = -1;
draw();
assert.equal(forward.seen, 0, 'looking down drops distant actors above the frame');
c.rotation.x = 0;
forward.x += 180; // simulation is ahead of the interpolated draw position
Crowd.alpha = .1;
draw();
assert.equal(forward.seen, 1, 'interpolation keeps a visible actor in the draw list');
Crowd.alpha = 1;
draw();
assert.equal(forward.seen, 0);
forward.x = forward.px;
cam.scene = {};
assert.deepEqual(draw(), baseline, 'scripted cameras use the old path');
cam.scene = null;
G.cam = null;
assert.deepEqual(draw(), baseline, 'no camera falls back safely');
G.cam = c;

Crowd.clear();
for (const radius of [20, 55, 90, 140]) for (let i = 0; i < 60; i++) {
  const angle = i * Math.PI / 30;
  add(radius * Math.sin(angle), radius * Math.cos(angle));
}
const before = draw(false), after = draw();
assert.equal(Crowd.L.length, 240);
assert.ok(after[0] < before[0] && after[1] < before[1]);
assert.deepEqual(draw(false), before, 'switching back restores the original buffers');
console.log(`240-person ring fixture, landscape: ${before[0]} -> ${after[0]} instances and ${before[1]} -> ${after[1]} triangles per draw.`);
