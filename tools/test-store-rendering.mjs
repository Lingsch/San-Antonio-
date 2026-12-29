// Exercise the actual stock meshes and index ranges without a canvas or city download.
import assert from 'node:assert/strict';
globalThis.document = globalThis.window = { addEventListener() {} };
globalThis.location = { search: '?off=art' };
const { G } = await import('../engine/core.js');
const { Group } = await import('../engine/three.js');
const { Squares } = await import('../engine/stream.js');
const { plan, build, here, Houses, inner } = await import('../things/view/rooms.js');

const b = { id: 73, x: 46, z: 0, y: 0, a: 0, w: 130, d: 60, enter: true, units: [{}] };
Squares.set(1, { x: 0, z: 0, ci: 1, blds: [b] });
G.low = true;
G.still = new Group();
G.eye = { x: 104, y: 1.6, z: 0 };
plan();
assert.ok(here(), 'At the far end of a supermarket the owner square is still in range');
build(100);
const h = Houses.get(b.id);
const room = { id: 0, doors: [], wins: [], x0: -65, x1: 65, z0: -30, z1: 30 };
const things = Array.from({ length: 80 }, (_, i) => ({
  id: 'rack' + i, k: 'gondola', room: 0, x: i * 1.5 - 60, y: 0, z: 0, yaw: 0
}));
h.floors = [{ rooms: [room], things, y: 0, h: 4, walls: [], links: [], holes: [] }];
h.glow[0] = { tex: null, map: () => [] };
h.shineSteps = function* () {};
inner.put = () => {};
const p = h.parts[0];
p.idx = [0];
h.drawFar(p);
h.drawRoom(0, room);
h.stockUp();
const g = h.goods[0];
const visible = m => m?.visible ? Math.min(m.geometry.index.count, m.geometry.drawRange.count) : 0;
const perRack = p.spans.get(things[0])[1];
assert.ok(perRack > 0);
function check() {
  // Racks use the same simple stand-in at each level. Every mesh must draw
  // exactly its active indices, with no disappeared or double-drawn units.
  let expected = 0;
  for (const u of g.units) {
    if (u.off) continue;
    if (u.lvl < 0 || u.lvl === 4) expected += perRack;
    else if (u.lvl === 0) assert.equal(visible(u.m[0]), perRack);
    else assert.ok(visible(g.T[u.lvl].get(u.key[u.lvl]).mesh));
  }
  assert.equal(visible(p.far), expected, 'distant and deferred units are still drawn');
  for (let l = 1; l < 4; l++) for (const c of g.T[l].values()) {
    const n = c.L.filter(q => q.lvl === l && !q.off).length;
    assert.equal(visible(c.mesh), perRack * n, 'only active tile indices are submitted');
  }
}
// Force an interrupted tile build even on a fast computer.
const timer = globalThis.performance;
let tick = 0, split = false;
try {
  globalThis.performance = { now: () => ++tick };
  for (let i = 0; i < 100; i++) {
    const pending = g.step(0, 0, 0, tick + 3);
    check();
    if (!pending) break;
    if (g.T.some(tile => [...tile.values()].some(c => c.job))) split = true;
  }
  assert.ok(split, 'a large tile can be divided over frames');
  assert.ok(g.units.every(u => u.lvl === u.want), 'all pending tiles finished');
} finally { globalThis.performance = timer; }
for (const low of [true, false]) {
  G.low = low;
  for (const x of [0, 1, 3, 7, 12, 24, 38, 44, 59, 19, -35, -60, 0]) {
    g.step(x, 0, 0, -Infinity); check();
    g.step(x, 0, 0, Infinity); check();
  }
  g.hide(things[0], true); check();
  g.hide(things[0], false); check();
  g.drop(); check();
}
console.log('Store shelf transitions passed on phone and desktop budgets.');

// Count rack position reads after the last outstanding tile has settled.
// Looking at the same stocked aisle must not repeat all distance checks.
G.low = G.lfPhone = true;
let reads = 0;
for (const t of things) {
  const x = t.x;
  Object.defineProperty(t, 'x', {get() { reads++; return x; }});
}
const settle = (u = 0) => {
  for (let i = 0; i < 100; i++) {
    const pending = g.step(u, 0, 0, Infinity);
    check();
    if (!pending) return;
  }
  assert.fail('racks failed to settle');
};
settle();
reads = 0;
for (let i = 0; i < 300; i++) g.step(0, 0, 0, Infinity);
assert.equal(reads, 0);
for (const change of [
  () => g.hide(things[40], true), () => g.hide(things[40], false),
  () => g.lose(things[40], 'item'), () => g.again(things[40]), () => g.drop()
]) {
  change(); reads = 0; settle();
  assert.ok(reads >= 80);
}
reads = 0; settle(.001);
assert.ok(reads >= 80);
G.lfPhone = false;
reads = 0;
for (let i = 0; i < 300; i++) g.step(.001, 0, 0, Infinity);
assert.equal(reads, 24000);
console.log('80 settled racks over 300 idle passes: 24000 position reads normally, 0 in lighter phone mode.');
