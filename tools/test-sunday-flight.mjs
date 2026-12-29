// Real city pads, seat picker, storyteller, helicopter decks and Monday handoff.
// No GPU, audio, cross-city trip, or combat. Run node tools/test-sunday-flight.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { manifest, monday, roster } from '../lastflight/js/manifest.js';

let box;
class Element {
  children = [];
  style = { setProperty() {} };
  classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } };
  setAttribute() {}
  addEventListener() {}
  append(e) { this.children.push(e); }
  remove() { if (box === this) box = null; }
  focus() {}
  querySelector(k) { return this[k] ||= new Element(); }
  querySelectorAll(k) { return k === '[data-row]' ? this.rows : []; }
  set innerHTML(s) {
    this.children = [new Element(), new Element()];
    if (s.includes('id="hSeats"')) box = this.children[0];
    this.rows = Array.from(s.matchAll(/data-row="(\d+)"/g), m =>
      Object.assign(new Element(), { dataset: { row: m[1] } }));
    if (this.rows.length) this.querySelector('.ok').disabled = /class="ok" disabled/.test(s);
  }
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
globalThis.location = { search: '?off=art,landmarks', pathname: '/lastflight/' };

const { G, S, X, setState } = await import('../engine/core.js');
const { P } = await import('../engine/walk.js');
const { Crowd, War, FX } = await import('../combat/index.js');
const { Group } = await import('../engine/three.js');
const { Stage } = await import('../lastflight/js/stage.js');
await import('../lastflight/js/weekendstage.js');
const { Game } = await import('../lastflight/js/game.js');
const { Later } = await import('../lastflight/js/later.js');
const { L } = await import('../lastflight/js/state.js');
const { HUD } = await import('../lastflight/js/hud.js');
const { Snd } = await import('../lastflight/js/snd.js');
const { default: job } = await import('../lastflight/js/story/jobs/store.js');
const { default: weekend } = await import('../lastflight/js/story/weekend.js');
const { Teller } = await import('../lastflight/js/story/run.js');
const { placeOf } = await import('../lastflight/js/sites.js');
const { FXS } = await import('../lastflight/js/effects.js');
const { decks } = await import('../lastflight/js/decks.js');
const city = await import('../engine/city.js');
// halls.js installs an ongoing renderer refresh. Do not keep the Node process open for it.
const interval = globalThis.setInterval;
globalThis.setInterval = (...args) => interval(...args).unref();
await import('../lastflight/js/pad.js');
globalThis.setInterval = interval;
const data = name => gunzipSync(readFileSync(new URL('../city/' + name + '.bin.gz', import.meta.url))).buffer;
await city.openCity(data('streets'), data('buildings'), data('land'));
G.test = G.low = true;
G.root = new Group();
Snd.play = Snd.music = Snd.bed = HUD.fade = HUD.show = HUD.card = FX.puff = () => {};
Game.save = Game.stop = Later.stand = Later.word = War.body = () => {};
X.hgt = () => 10;
Crowd.one = (kind, x, z, _, o) => {
  if (kind !== 'person') return null;
  const e = { x, z, id: o.id, name: o.name, alive: true };
  Crowd.L.push(e);
  return e;
};
const keys = ['you','kin','dav','okafor','ben','ruiz','lott','tina','pruitt','cole','renata'];
const seats = weekend.scenes.pad.find(s => s.do === 'seats');
const tap = i => box.rows[i].onclick();
const confirm = () => box.querySelector('.ok').onclick();
function start(base, n, fuel) {
  Crowd.L.length = 0;
  setState({ clock: 5400, lf: { seed: 23, stats: {} } });
  const stage = new Stage(), F = { secondflight: +fuel };
  Object.assign(L, { on: true, job, weekend, stage, F, base, seed: 23, pad: null,
    hero: { first: 'Gil', last: 'Garza', g: 'm' }, kin: { first: 'Maria', g: 'f' },
    home: { guess() { return {}; } } });
  stage.site = placeOf('pad', L);
  const h = stage.at('h');
  assert.deepEqual([h.x, h.z], city.K.Map_.lz[base]);
  Object.assign(P, stage.at('door'), { inv: {}, hp: 100, arms: [], wounds: [] });
  for (const id of keys.slice(1, n)) stage.fol(stage.cast({ id, at: 'door' }));
  const T = new Teller({ job, weekend, F, stage });
  T.part = 'weekend';
  stage.say = stage.medal = () => {};
  stage.dt = 1;
  return { stage, T, F, h };
}

async function check(base, n, fuel, variant) {
  const { stage, T, F, h } = start(base, n, fuel);
  const go = T.step(seats);
  let r = go.next();
  if (n > 5) {
    assert.equal(r.done, false);
    for (let i = 0; i < 5; i++) tap(i);
    assert.equal(box.querySelector('.ok').disabled, true);
    confirm();
    assert.equal(r.value(), false);
    for (let i = 0; i < 5; i++) tap(i);
    if (variant) { tap(0); tap(5); }
    confirm();
    if (fuel) {
      assert.equal(box.rows.length, n - 5);
      box.querySelector('.back').onclick();
      assert.equal(box.rows.length, n);
      confirm();
      if (variant === 'stay') { tap(0); tap(5); }
      confirm();
    }
    assert.ok(r.value());
    r = go.next();
  }
  assert.ok(r.done);
  assert.ok(!box);
  const plan = JSON.parse(JSON.stringify(F.seats_));
  assert.equal(plan.flights.length, fuel && n > 5 ? 2 : 1);
  assert.equal(plan.aboard.length, Math.min(n, fuel ? 10 : 5));
  assert.deepEqual(plan.aboard, F.aboard);
  assert.deepEqual([...plan.aboard, ...plan.waiting].sort(), keys.slice(0,n).sort());
  const actual = [];
  stage.cast({ id: 'pilot', at: 'ramp' });
  if (!variant) FXS.heli_(stage, h)(13); // variants resume without the model
  const board = stage.board_.bind(stage);
  stage.board_ = (f, ...args) => {
    board(f, ...args);
    const seated = [...f.deck.on.keys()].map(e => e.key || 'you');
    assert.equal(seated.shift(), 'pilot');
    actual.push(seated);
  };
  const lift = T.tell('weekend','lift');
  for (let i=0; i<100; i++) {
    r = lift.next();
    if (r.done) break;
    for (const f of stage.effects) f(1);
  }
  assert.ok(r.done);
  assert.deepEqual(actual, plan.flights);
  assert.equal(decks.size, 0);
  assert.equal(stage.effects.length, 0);
  const how = variant === 'stay' ? 'gave' : n > (fuel ? 10 : 5) ? 'some' : 'all';
  assert.equal(r.value, how);
  assert.equal(F.left, plan.waiting.length);
  assert.equal(F.gave, +(how === 'gave'));
  assert.equal(P.unseen, 0);
  L.F = structuredClone(F);
  await Later.endless(how);
  const stayed = S.lf.folk.map(q => q.src);
  if (L.hero.rec?.src) stayed.unshift(L.hero.rec.src);
  assert.deepEqual(stayed, plan.waiting.filter(k => k !== 'you'));
  if (how === 'gave') assert.equal(L.hero.first, 'Gil');
}
for (const base of ['randolph', 'lackland']) {
  for (const n of [1,5,6,10,11]) for (const fuel of [false,true]) await check(base,n,fuel);
  await check(base,6,false,'stay');
  await check(base,6,true,'second');
  await check(base,11,true,'stay');
}
const { stage, T, h } = start('lackland',1,false);
const scene = weekend.scenes.parade;
const rescue = scene.find(s => s.do === 'ask' && s.id === 'lost');
const before = stage.cast(scene.find(s => s.do === 'cast' && s.id === 'renata'));
stage.ask = s => s.opts.find(o => o.v === 'in');
stage.use = stage.send = () => {};
stage.quick(T.step(rescue));
assert.equal(stage.body('renata'), before);
assert.equal(before.name, 'Renata');
assert.deepEqual(stage.followers().map(e => e.key), ['renata']);
assert.deepEqual(monday(L.F, 'stayed'), ['kin','renata']);
const near = { ...h, alive: true, id: 3, name: 'A' };
const people = roster('Gil', [near, near, { ...near, id: 4, dead: true },
  { ...near, id: 5, gone: true }, { ...near, id: 6, x: h.x + 26 }], h);
assert.deepEqual(people.map(p => p.id), ['you','3','6']);
for (const trips of [[[]], [['3','3']], [['3'],['3']], [['6']], [['4']], [['you'],['3'],['6']]])
  assert.equal(manifest(people, trips, true), null);
assert.equal(manifest(people, [['you'],['3']], false), null);
assert.deepEqual(manifest(people,[['you','3']],false).waiting, ['6']);
console.log('Sunday passed: 20 pad/party/fuel cases, 6 alternate rescues, actual deck IDs, Monday and Renata.');
