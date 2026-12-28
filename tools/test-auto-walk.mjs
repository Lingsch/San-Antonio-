// node tools/test-auto-walk.mjs. Use the normal 30 Hz physics, including
// inertia and Solid.push. No renderer, virtual keys, or scripted movement.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { G, X, runStep } from '../engine/core.js';
import { Input } from '../engine/contracts.js';
import { In } from '../engine/input.js';
import { cam } from '../engine/cam.js';
import { Solid } from '../engine/solid.js';
import { P } from '../engine/walk.js';
import { autoWalk, MAX_WALK } from '../lastflight/js/auto-walk.js';

const walk = autoWalk(), dt = 1 / 30;
const q = { x: 7, z: 0 };
const shelf = { x: 3, z: 0, hw: .4, hd: 2, c: 1, s: 0, y0: 0, y1: 2 };
function reset() {
  walk.stop();
  Solid.m.clear(); Solid.n = 0;
  Object.assign(P, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, hit: null, ground: true });
  cam.yaw = 0;
  X.hgt = () => 0;
  X.deckAt = () => -1e9;
}
function tick() {
  G.time += dt;
  runStep(dt);
  assert.equal(G.errors || 0, 0);
}
function travel(to, r, check) {
  for (let n = 0; n < 2000; n++) {
    const { x, z } = P;
    const status = walk.step(to, r, dt);
    assert.equal(In.mx, 0);
    assert.equal(In.mz, 0);
    assert(!Input.held('use') && !Input.held('run'));
    tick();
    assert(Math.hypot(P.x - x, P.z - z) < .2, 'No jumps between waypoints');
    check?.(n);
    if (status !== 'walking') return status;
  }
  assert.fail('Walk never ended');
}

reset();
assert.equal(walk.step({ x: 0, z: 0 }, .1, dt), 'arrived');
for (const bad of [null, { x: NaN, z: 0 }, { x: 0, y: 3, z: 0 }, { x: MAX_WALK + 1, z: 0 }])
  assert.equal(walk.step(bad, .5, dt), 'blocked');
for (const [obj, key] of [[P, 'car'], [P, 'act'], [P, 'frozen'], [cam, 'scene'], [G, 'menu']]) {
  const old = obj[key]; obj[key] = 1;
  assert.equal(walk.step(q, .5, dt), 'blocked');
  obj[key] = old;
}
assert.equal(travel({ x: .26, z: 0 }, .12), 'arrived');
assert(P.x > .13 && P.x < .26);

reset();
Solid.add({ ...shelf });
let detour = 0;
assert.equal(travel(q, .5, () => {
  detour = Math.max(detour, Math.abs(P.z));
  if (Math.abs(P.x - 3) < .4) assert(Math.abs(P.z) >= 2 + P.r - 1e-6);
}), 'arrived');
assert(detour >= 2 + P.r);
assert(Math.hypot(P.x - q.x, P.z) < .5);

// A new obstacle can arrive with a streamed square after route planning.
reset();
assert.equal(travel(q, .5, n => {
  if (n === 8) Solid.add({ ...shelf });
  if (n === 12) cam.yaw = -.6;
  if (n === 20) assert.equal(cam.yaw, -.6, 'Allow the player to look around');
  if (Math.abs(P.x - 3) < .4) assert(Math.abs(P.z) >= 2 + P.r - 1e-6);
}), 'arrived');

reset();
Solid.add({ ...shelf, hd: 50 });
assert.equal(travel(q, .5), 'blocked');
assert.equal(P.x, 0);
reset();
const door = Solid.add({ ...shelf, hd: 50, door: { locked: true } });
assert.equal(travel(q, .5), 'blocked');
assert(P.x > 1 && P.x < 3 && door.door.locked);
reset();
Solid.add({ ...shelf, x: .8, hw: .05, hd: 50, door: { locked: true } });
assert.equal(travel({ x: 1.5, z: 0 }, 2), 'blocked', 'No reaching through closed doors');
reset();
X.hgt = x => x > 3 ? -2 : 0;
assert.equal(travel(q, .5), 'blocked');
assert(P.ground && P.x < 3);

// A stop between the controller and physics discards even a queued direction.
// The thumbstick also wins if it changes after the controller has run.
for (const manual of [true, false]) {
  reset();
  In.lx = 4;
  for (let i = 0; i < 8; i++) assert.equal(walk.step(q, .5, dt), 'walking');
  assert.equal(cam.yaw, 0);
  In.lx = 0;
  if (manual) In.mx = .8;
  else walk.stop();
  tick();
  if (manual) {
    assert(P.x < 0);
    assert.equal(walk.step(q, .5, dt), 'blocked');
    assert.equal(In.mx, .8);
    In.mx = 0;
  } else assert.equal(P.x, 0);
}

// Resolve the campaign spots against the generated store shelves and lanes.
// Use the store floor as the local zero for the raw maker colliders.
globalThis.document = globalThis.window = { addEventListener() {} };
globalThis.location = { search: '?off=art,landmarks' };
await import('../engine/doors.js');
const city = await import('../engine/city.js');
const { siteOf, stores } = await import('../lastflight/js/sites.js');
const { CityField, War } = await import('../combat/index.js');
const data = name => gunzipSync(readFileSync(new URL('../city/' + name + '.bin.gz', import.meta.url))).buffer;
await city.openCity(data('streets'), data('buildings'), data('land'));
const { K } = city;
K.World.past = 1;
G.low = true;
const shops = stores();
assert(shops.some(s => s.name === 'H-E-B, Stone Oak'));
for (const { name } of shops) {
  reset();
  const s = siteOf({ site: { set: 'store' } }, { store: name });
  assert.equal(s.name, name);
  const ci = K.Map_.ci(s.x, s.z), build = K.buildChunk(ci);
  while (!build.next().done) {}
  const { cols } = K.World.ch.get(ci);
  assert(cols.length > 0);
  for (const c of cols) Solid.add({ ...c, y0: c.y0 > .6 ? c.y0 : -.4, y1: c.h });
  s.anchor = s.at('reg');
  Object.assign(P, s.anchor);
  War.field = new CityField().fill(P.x, P.z);
  for (const key of ['mop', 'spill', 'pharmacy']) {
    const spot = s.at(key), radius = key === 'pharmacy' ? 2 : 2.1;
    assert.equal(travel(spot, radius - .08), 'arrived', name + ' ' + key);
    assert(Math.hypot(P.x - spot.x, P.z - spot.z) < radius);
  }
}
console.log('Auto walk passed movement, cancellation, obstacles and the cleanup route in ' + shops.length + ' stores.');
