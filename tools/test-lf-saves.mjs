// Run with node tools/test-lf-saves.mjs. Use the engine's in-memory save store.
// No browser, WebGL, audio, background workers or access to player saves.
import assert from 'node:assert/strict';

class Element {
  children = [];
  style = { setProperty() {} };
  classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } };
  setAttribute() {}
  addEventListener() {}
  append(e) { this.children.push(e); }
  remove() {}
  querySelector() { return new Element(); }
  querySelectorAll() { return []; }
  set innerHTML(s) { this.children = [new Element(), new Element()]; }
  get content() { return this; }
  get firstChild() { return this.children[0] ?? new Element(); }
  get lastChild() { return this.children.at(-1) ?? new Element(); }
}
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = globalThis.window = Object.assign(new Element(), {
  body: new Element(), head: new Element(), documentElement: new Element(),
  createElement: () => new Element(), getElementById: () => new Element()
});
globalThis.addEventListener = () => {};
globalThis.location = { search: '?off=art', pathname: '/lastflight/' };

const { G, S, X, setState } = await import('../engine/core.js');
const { Player, Save, Cars } = await import('../engine/contracts.js');
const { Group } = await import('../engine/three.js');
const { P } = await import('../engine/walk.js');
const { putCars } = await import('../engine/save.js');
const { Game } = await import('../lastflight/js/game.js');
const { link } = await import('../lastflight/js/bag.js');
const { lend, lentBack } = await import('../lastflight/js/items.js');
const { L } = await import('../lastflight/js/state.js');
const { Later } = await import('../lastflight/js/later.js');
const { Crew } = await import('../lastflight/js/crew.js');
const { War, Crowd } = await import('../combat/index.js');
const { HUD } = await import('../lastflight/js/hud.js');
const { Snd } = await import('../lastflight/js/snd.js');
const { search } = await import('../lastflight/js/loot.js');
const { make, inside, give } = await import('../things/use/state.js');

G.scene = new Group();
G.ready = false;
G.test = true;
setState({ seed: 19, clock: 650, players: [{ id: 'you' }], lf: { v: 1, hero: L.hero, part: 'job' } });
Object.assign(L, { on: true, job: (await import('../lastflight/js/story/jobs/store.js')).default, F: { aboard: ['you', 'kin'] } });
const inventory = { wood: 34, nails: 121 };
Object.assign(P, { inv: { ...inventory }, x: 0, y: 0, z: 0, yaw: 0, hp: 72, arms: [{ id: 'pistol', mag: 6 }], wear: { back: 'pack1' } });
P.hand = P.arms[0];
link();
const car = Cars.spawn('sedan', 4, 7, 0, { id: 'mine', own: 'you', y: 0 });
const trunk = make('car_trunk', { held: 'car:' + car });
Cars.get(car).parts.trunk = trunk.id;
const tool = make('plank', { in: trunk.id });
Crew.put('beans', 3);
const fort = { n: 3, list: [{ id: 1, k: 'chest', hp: 100 }, { id: 2, k: 'wall', hp: 82 }], day: 1 };
S.lf.fort = structuredClone(fort);
for (const key of ['kin','renata']) Crowd.L.push({ key, alive: true, follow: true });
Game.mark();

function checkStock() {
  assert.deepEqual(P.inv, inventory);
  assert.equal(Player('you').inv, P.inv);
  assert.deepEqual(inside(Cars.get(car).parts.trunk).map(t => t.id), [tool.id]);
  assert.deepEqual(Crew.stock(), { beans: 3 });
  assert.deepEqual(S.lf.fort, fort);
  assert.deepEqual(S.lf.F.aboard, ['you', 'kin']);
  assert.deepEqual(S.lf.with, ['kin','renata']);
}
for (let i = 0; i < 10; i++) {
  assert.equal(await Save.store('raw'), 'raw');
  Cars.remove(car);
  assert.ok(await Save.load('raw'));
  putCars();
  link();
  checkStock();
}

// Exercise Game.save, Game.load and Game.resume with world streaming and
// presentation disabled. Resume must prefer the story's last quiet moment.
HUD.$.hAsk = new Element();
X.moved = HUD.hold = HUD.obj = HUD.hush = HUD.fade = HUD.tally = Snd.play = War.body = () => {};
War.field = { fill() {} };
Object.assign(Game, {
  setup(o) { L.F = o.F; L.hero = o.hero; L.site = { name: 'H-E-B' }; },
  world() { putCars(); Crowd.L.length = 0; },
  tell() {
    return {
      site: L.site, cast({ id }) { return { key: id, alive: true }; },
      fol(e) { e.follow = true; Crowd.L.push(e); }
    };
  },
  on() { L.on = true; }, air() {}, peace() {}
});
const resume = async id => {
  Cars.remove(car);
  assert.ok(await Game.load({ id }));
  assert.equal(P.inv, Player('you').inv);
};
for (let i = 0; i < 10; i++) {
  assert.equal(await Game.save('test', 'story'), 'story');
  P.inv.wood = P.hand.mag = 0;
  P.wear = {};
  await resume('story');
  checkStock();
  assert.deepEqual(Crowd.L.map(e => e.key), ['kin','renata']);
  assert.equal(P.hand, P.arms[0]);
  assert.deepEqual(P.hand, { id: 'pistol', mag: 6 });
  assert.deepEqual(P.wear, { back: 'pack1' });
  assert.deepEqual(L.F.aboard, ['you', 'kin']);
}

// After a resume, live pickups and gear use must not mutate the checkpoint.
P.hand.mag--;
delete P.wear.back;
give('you', 'wood', 5);
assert.equal(P.inv.wood, 39);
assert.equal(S.lf.me.inv.wood, 34);
assert.equal(S.lf.me.arms[0].mag, 6);
assert.deepEqual(S.lf.me.wear, { back: 'pack1' });
await Game.save('keep', 'later');
await Save.load('later');
link();
assert.equal(P.inv.wood, 39);
await resume('later');
assert.equal(P.inv.wood, 34);
assert.equal(P.hand.mag, 6);
assert.deepEqual(P.wear, { back: 'pack1' });

// The house builder uses planks and boxes of 20 nails. Saving mid-build
// must keep the loose nail and charged materials without closing the builder.
lend(P);
give('you', 'plank', -2);
give('you', 'nails', -1);
assert.deepEqual(P.inv, { plank: 32, nails: 5 });
await Game.save('test', 'builder');
assert.deepEqual(P.inv, { plank: 32, nails: 5 });
assert.equal(P.inv, Player('you').inv);
lentBack(P);
assert.deepEqual(P.inv, { wood: 32, nails: 101 });
await Save.load('builder');
assert.deepEqual(P.inv, { wood: 32, nails: 101 });
await resume('builder');
assert.deepEqual(P.inv, { wood: 32, nails: 101 });
give('you', 'nails', -1);
lend(P);
await Save.store('full-boxes');
await Save.load('full-boxes');
assert.deepEqual(P.inv, { wood: 32, nails: 100 });
assert.equal(P.lent, undefined);
await resume('story');

// Legacy slots with only one of the two copies, including an empty bag.
L.on = false;
delete Player('you').inv;
await Save.store('checkpoint-only');
await resume('checkpoint-only');
assert.deepEqual(P.inv, inventory);
L.on = false;
delete S.lf.me.inv;
Player('you').inv = { nails: 7 };
await Save.store('player-only');
Player('you').inv = {};
await Save.store('empty');
await resume('player-only');
assert.deepEqual(P.inv, { nails: 7 });
await resume('empty');
assert.deepEqual(P.inv, {});

// A seventh death evicts only the oldest record. Each death owns a snapshot.
L.home = { guess() { return { x: 0, z: 0 }; } };
Object.assign(S.lf, { endless: 1, stats: {} });
for (let i = 1; i <= 7; i++) {
  L.hero = { first: 'Old', last: String(i) };
  P.inv = { wood: i, nails: 3 * i };
  P.arms = [{ id: 'pistol', mag: i }];
  P.wear = { back: 'pack1', chest: 'jacket' };
  const { inv, arms } = P;
  const successor = { id: 'next' + i, n: 'Next Hero', first: 'Next', role: 'nurse', g: 'f', hp: 70 };
  S.lf.folk = [successor];
  await Later.become(successor);
  assert.deepEqual(P.wear, {});
  inv.wood = arms[0].mag = 0;
}
await Game.save('test', 'seventh');
await resume('seventh');
assert.deepEqual(S.lf.old.map(o => o.n), ['Old 2', 'Old 3', 'Old 4', 'Old 5', 'Old 6', 'Old 7']);
assert.deepEqual(P.inv, { bandage: 1, water: 1 });
const old = S.lf.old.at(-1);
Crowd.L.push({ id: 'old', old });
search({ key: 'bold' });
search({ key: 'bold' });
assert.equal(old.done, 1);
assert.deepEqual(P.inv, { bandage: 1, water: 1, wood: 7, nails: 21, pack1: 1, jacket: 1 });
assert.deepEqual(P.arms, [{ id: 'pistol', mag: 7 }]);
await Game.save('test', 'recovered');
await resume('recovered');
assert.equal(S.lf.old.at(-1).done, 1);
assert.deepEqual(P.inv, { bandage: 1, water: 1, wood: 7, nails: 21, pack1: 1, jacket: 1 });
assert.deepEqual(P.arms, [{ id: 'pistol', mag: 7 }]);
assert.equal(G.errors || 0, 0);
console.log('Last Flight saves passed: 10 engine and 10 story reloads, builder and legacy bags, seven deaths and one recovery.');
