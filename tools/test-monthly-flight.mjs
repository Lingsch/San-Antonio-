// Run with node tools/test-monthly-flight.mjs. Exercise real offers, choices,
// the landing and departure, replacing combat, audio and the 3D models.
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

const { G, S, X, Bus, setState } = await import('../engine/core.js');
const { P } = await import('../engine/walk.js');
const { Crowd } = await import('../combat/index.js');
const { Stage } = await import('../lastflight/js/stage.js');
await import('../lastflight/js/weekendstage.js');
const { Game } = await import('../lastflight/js/game.js');
const { Later } = await import('../lastflight/js/later.js');
const { After } = await import('../lastflight/js/after.js');
const { live } = await import('../lastflight/js/crew.js');
const { L } = await import('../lastflight/js/state.js');
const { HUD } = await import('../lastflight/js/hud.js');
const { Snd } = await import('../lastflight/js/snd.js');
const { default: job } = await import('../lastflight/js/story/jobs/store.js');

const h = { x: 100, y: 10, z: 80 }, pad = { at: () => h }, home = {};
const sunday = { aboard: ['kin', 'you'], seats_: { all: true, flights: [['kin'], ['you']] }, left: true };
const at = hour => 31 * 1440 + hour * 60;
let stage, here, choices, seats, reports, saves, endings, shown;
G.test = true;
X.hgt = () => h.y;
X.map = { marks: new Map(), mark(k, v) { this.marks.set(k, v); }, unmark(k) { this.marks.delete(k); } };
Snd.play = Snd.music = () => {};
HUD.make();
HUD.show = v => { shown = v; };
HUD.tally = () => {};
const ask = HUD.ask.bind(HUD);
HUD.ask = (t, opts, o) => { choices = opts.map(q => q.t); return ask(t, opts, o); };
Bus.on('flown', q => reports.push(q.n));
Game.save = k => saves.push([k, structuredClone(S.lf.after.lastFlight)]);
Crowd.one = () => ({ key: 'you', alive: true });
function start() {
  live.clear(); Crowd.L.length = 0; X.map.marks.clear();
  seats = []; reports = []; saves = []; endings = []; shown = true;
  Game.onEnd = id => { assert.equal(P.frozen, 0); assert.equal(stage.eventOn, 0); endings.push(id); };
  setState({ clock: at(7), lf: { endless: 1, after: { ship: 32 }, folk: [], stats: { flown: 2 } } });
  Object.assign(P, h, { hp: 100, frozen: 0, car: null, inv: {} });
  stage = new Stage();
  stage.site = home;
  Object.assign(L, { on: true, hot: false, job, stage, pad, tell2: null, F: structuredClone(sunday) });
  stage.watch = stage.shotOf = stage.bub = () => {};
  stage.beat = s => { assert.equal(s.waves, 3); };
  stage.cast = s => { stage.who.set(s.id, { ...h, key: s.id, alive: true }); };
  stage.fx = s => {
    const f = () => {};
    if (s.n === 'heli') {
      f.h = f.heli = { position: h, rotation: { y: 0 } };
      f.down = true;
      f.deck = { seats: [{}], free: () => ({}), board() {}, sit(e) { seats.push(e.key); } };
    }
    stage.effects.push(f);
  };
  here = S.lf.after;
  Later.checkFlight();
  return stage.offers.get('ship');
}
function add(id, extra = {}, st = 'with') {
  const r = { id, first: id, n: id + ' Hill', st, hp: 80 };
  const e = { ...h, hp: 80, alive: true, key: id, folk: r, follow: st === 'with', ...extra };
  S.lf.folk.push(r); live.set(id, e); Crowd.L.push(e);
  return e;
}
function tick(dt = .1) {
  stage.step(dt);
  assert.equal(G.errors || 0, 0);
}
function land(offer) {
  assert.ok(offer.ok());
  offer.act(); offer.act();
  assert.equal(stage.tasks.length, 1);
  assert.equal(here.shipDone, 32);
  assert.equal(X.map.marks.has('ship'), false);
  tick(); tick(4); tick(.6);
  assert.equal(here.flights, 1);
}
function choose(text) {
  assert.ok(HUD.asking);
  const i = choices.findIndex(t => t.startsWith(text));
  assert.notEqual(i, -1, text + ' in ' + choices.join(', '));
  HUD.pick(i);
  tick();
}
function finish(action, passengers = []) {
  const clock = S.clock;
  for (let i = 0; i < 20; i++) tick(1);
  Later.checkFlight();
  assert.equal(S.clock, clock);
  assert.equal(stage.tasks.length, 0);
  assert.equal(stage.eventOn, 0);
  assert.notEqual(stage.askId, '_ship');
  assert.equal(stage.effects.length, 0);
  assert.equal(stage.site, home);
  assert.equal(stage.who.has('pilot'), false);
  assert.equal(stage.offers.has('ship'), false);
  assert.equal(HUD.asking, null);
  assert.equal(P.frozen, 0); assert.equal(P.unseen, 0); assert.equal(shown, true);
  assert.equal(here.lastFlight.action, action);
  assert.equal(here.lastFlight.day, 32);
  assert.deepEqual(here.lastFlight.passengers.map(r => r.id), passengers);
  assert.deepEqual(seats, passengers);
  assert.deepEqual(saves, action === 'go' ? [] : [['flight', here.lastFlight]]);
  for (const [k, v] of Object.entries(sunday)) assert.deepEqual(L.F[k], v);
}

// A cached click and a partially lit flare cannot start a second or late flight.
let offer = start();
S.clock = at(6.99); Later.checkFlight(); offer.act();
assert.equal(stage.tasks.length, 0);
S.clock = at(7); Later.checkFlight();
offer = stage.offers.get('ship');
stage.start(offer, h);
S.clock = at(20); Later.checkFlight(); offer.act();
assert.equal(P.frozen, 0); assert.equal(stage.doing, null);
assert.equal(stage.tasks.length, 0); assert.equal(stage.offers.size, 0); assert.equal(X.map.marks.size, 0);
offer = start();
S.clock += 1440; Later.checkFlight(); offer.act();
assert.equal(stage.tasks.length, 0); assert.equal(X.map.marks.size, 0);
offer = start();
P.x += 35; offer.act(); Later.checkFlight();
assert.equal(stage.tasks.length, 0); assert.equal(stage.offers.size, 0);
Object.assign(P, h); Later.checkFlight();
stage.eventOn = 'trail'; Later.checkFlight();
assert.equal(stage.offers.size, 0);

// Skip to the next radio announcement. The previous flare cannot trigger this one.
offer = start();
delete S.lf.after;
S.clock += 28 * 1440;
After.hour(7);
assert.equal(S.lf.after.ship, 60);
assert.match(S.lf.log[0].t, /Five seats/);
Later.checkFlight();
assert.ok(stage.offers.get('ship').ok());
offer.act();
assert.equal(S.lf.after.shipDone, undefined);

// A waiting passenger physically on the pad can go, a remote one cannot.
offer = start();
add('Jo'); add('Kay', {}, 'wait');
add('Remote', { x: 88 }, 'wait'); add('Hidden', { hidden: 1 }); add('Dead', { dead: 1 });
add('Vehicle', { car: {} }); add('Down', { downT: 4 }); add('Above', { y: h.y + 6 }); add('Gone', { gone: true }); add('Absent');
live.delete('Absent');
land(offer);
assert.equal(choices[0], 'Take my people. Jo, Kay');
choose('Take my');
finish('send', ['Jo', 'Kay']);
assert.deepEqual(reports, [2]);
assert.equal(S.lf.stats.flown, 4);
assert.equal(live.has('Jo'), false);
assert.equal(S.lf.folk[0].flown, 32);
assert.equal(S.lf.folk[1].st, 'gone');
assert.equal(S.lf.folk[2].st, 'wait');
assert.ok(here.lastFlight.stayed.some(r => r.id === 'Remote'));

// The sixth person is selectable. Nobody boards just because they were first.
offer = start();
for (const id of 'ABCDEF') add(id);
land(offer);
choose('Choose'); choose('No');
for (let i = 0; i < 5; i++) choose('Yes');
choose('Send');
finish('send', [...'BCDEF']);
assert.deepEqual(reports, [5]);
assert.equal(live.get('A').folk.st, 'with');
assert.equal(S.lf.stats.flown, 7);

// A name shown on an old prompt is not an authorization to move an absent survivor.
offer = start();
const stale = add('Stale');
land(offer); stale.hidden = 1; choose('Take my');
assert.equal(choices.length, 3);
choose('We need'); finish('crate');
assert.deepEqual(reports, []);
assert.deepEqual(P.inv, { ration: 8, antibio: 3, medkit: 2, a556: 60, battery: 6, fuel: 4 });
assert.equal(stale.folk.st, 'with');

// The second prompt shares the four-minute clock. Time is measured from landing.
offer = start();
land(offer); tick(235); choose('I’m coming'); tick(4);
assert.ok(HUD.asking); tick(1);
finish('timeout');
assert.deepEqual(endings, []); assert.deepEqual(P.inv, {});
offer = start(); offer.act(); P.x += 60;
tick(); tick(4); tick(.6); tick(240);
assert.equal(HUD.asking, null);
finish('timeout');
offer = start(); land(offer); choose('I’m coming'); choose('No.'); finish('no');
offer = start(); land(offer); choose('Nothing'); finish('no');
offer = start();
const stay = add('Stay', { x: 150 });
land(offer); choose('I’m coming'); choose('I’m sure');
finish('go', ['you']);
assert.deepEqual(endings, ['flew']);
assert.equal(stay.x, 150); assert.equal(stay.follow, true);
assert.deepEqual(here.lastFlight.passengers, [{ id: 'you', n: 'Gil Garza' }]);
offer = start(); Game.onEnd = null;
land(offer); choose('I’m coming'); choose('I’m sure'); finish('go', ['you']);
console.log('Monthly flight passed: dates, stale offers, presence, seating, countdown, supplies, departure and Sunday data.');
