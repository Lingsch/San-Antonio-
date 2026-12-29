// Count actual engine submissions and budget changes, without a GPU or a simulated FPS claim.
import assert from 'node:assert/strict';
import { phoneGraphics } from '../lastflight/js/mobile.js';
globalThis.document = globalThis.window = { hidden: false, addEventListener() {} };
globalThis.location = { search: '?off=art' };

const device = { ready: true, time: 5, scaleBy: .8, stat: {} };
let toggle = 1, sized = 0;
const hooks = { resize() { sized++; } };
phoneGraphics(device, hooks, { add: s => s.value, get: k => { assert.equal(k,'auto'); return toggle; } }, {}, 'iPhone', 3);
const play = (fps, sec) => {
  device.stat.fps = fps;
  for (let i = 0; i < sec * fps; i++) hooks.autoTick(1 / fps);
};
play(30, 45);
assert.equal(sized, 0, 'stable 30 fps leaves sharpness alone');
device.menu = true; play(12, 12); device.menu = false;
document.hidden = true; play(14, 8); document.hidden = false;
play(15, 1); play(60, 1);
assert.equal(sized, 0, 'menus, hidden tabs and brief stalls do not lower quality');
play(20, 2); assert.equal(device.maxDpr, 1.25);
play(20, 8); assert.equal(device.maxDpr, 1);
play(60, 8); assert.equal(device.maxDpr, 1);
play(60, 19); assert.equal(device.maxDpr, 1.5);
assert.equal(sized, 4);
play(16, 10); toggle = 0; play(16, 5);
assert.equal(device.maxDpr, 1.5);
toggle = 1; device.scaleBy = .5; play(17, 15);
assert.equal(device.maxDpr, 1.5, 'do not stack a reduction on low manual sharpness');
assert.equal(device.scaleBy, .5);

const { G, X, runFrame, Bus } = await import('../engine/core.js');
const THREE = await import('../engine/three.js');
const { light, lightAgain, Shadow } = await import('../engine/light.js');
const { Squares, Models } = await import('../engine/stream.js');
let moving = 0;
Object.assign(G, {
  low: true, time: 0, built: 0, org: { x: 0, z: 0 }, eye: { x: 0, y: 1, z: 0 },
  still: new THREE.Group(), moving: new THREE.Group(), props: new THREE.Group(),
  cam: new THREE.PerspectiveCamera(), scene: new THREE.Scene(), root: new THREE.Group(),
  env: { sunny: 1, night: 0 },
  renderer: { setRenderTarget() {}, clear() {}, render(scene, c) {
    if (c.far === 700 && scene.children.includes(actor)) moving++;
  } }
});
const actor = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
G.moving.add(actor);
const passes = (phone, fps) => {
  G.lfPhone = phone;
  lightAgain(); moving = 0;
  for (let i = 0; i < fps; i++) { G.time += 1 / fps; light(); }
  return moving;
};
assert.equal(passes(false, 60), 60);
for (const fps of [20, 30, 60, 120]) assert.equal(passes(true, fps), Math.min(fps, 30));
G.time += .001; light(); assert.equal(moving, 30);
lightAgain(); light(); assert.equal(moving, 31, 'origin shift refreshes immediately');
G.eye.x += 5; light(); assert.equal(moving, 32, 'camera cuts never reuse old shadows');
G.env.sunny = 0; light(); G.env.sunny = 1; light(); assert.equal(moving, 33);
Shadow.move = [11, 512]; light(); assert.equal(moving, 34, 'freshly allocated targets are drawn');
console.log('Adaptive rendering, opt-out, recovery and invalidation passed. Moving shadows over 60 frames at 60 Hz: 60 to 30.');

X.offers = [];
await import('../engine/cars.js');
const car = {x: 70, y: 0, z: 0, a: 0, model: 'sedan'};
const geo = new THREE.BoxGeometry();
X.carGeo = n => n === 'cf_sedan' ? geo : undefined;
Squares.set(1, {x:0,z:0,doors:[],props:[],park:[car]});
G.player = null; G.renderer.domElement = {height: 390};
G.eye.x = 0;
const ticks = n => { for (let i=0;i<n;i++) runFrame(1/60, 1); };
const orig = G.props.children.length;
G.lfPhone = false; ticks(1);
const far = G.props.children[orig];
assert.ok(far?.visible);
const version = far.instanceMatrix.version;
ticks(60); assert.equal(far.instanceMatrix.version - version, 60);
G.lfPhone = true; ticks(1);
const readyVersion = far.instanceMatrix.version;
ticks(60); assert.equal(far.instanceMatrix.version, readyVersion);
Bus.emit('origin'); ticks(1);
assert.equal(far.instanceMatrix.version, readyVersion+1);
G.eye.x = 69; ticks(1);
assert.equal(far.visible, false);
Models.set('cb_sedan', {geo}); ticks(1);
assert.equal(G.props.children.at(-1).count, 1);
Models.set('cw_sedan', {geo}); ticks(1);
assert.equal(G.props.children.at(-1).count, 4, 'wait for the actual missing wheel model');
assert.equal(G.errors || 0, 0);
console.log('Parked car buffer updates over 60 stationary frames: 60 to 0. Origin shifts and delayed wheels passed.');
