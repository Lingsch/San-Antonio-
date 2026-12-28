// Run with node tools/test-quest-auto.mjs. Real story generators, prompts,
// action timers and conveyor. Only page elements and sounds are stand-ins.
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

const { Stage } = await import('../lastflight/js/stage.js');
await import('../lastflight/js/works2.js');
const { Teller } = await import('../lastflight/js/story/run.js');
const { default: store } = await import('../lastflight/js/story/jobs/store.js');
const { G, X } = await import('../engine/core.js');
const { Group } = await import('../engine/three.js');
const { In } = await import('../engine/input.js');
const { P } = await import('../engine/walk.js');
const { Crowd } = await import('../combat/index.js');
const { L } = await import('../lastflight/js/state.js');
const { HUD } = await import('../lastflight/js/hud.js');
const { Snd } = await import('../lastflight/js/snd.js');
const { questAuto } = await import('../lastflight/js/auto.js');
let scans = 0;
Snd.play = id => { if (id === 'scan') scans++; };
G.moving = new Group();
G.menu = null;
G.shifted = true; G.org = { x: 0, z: 0 };
X.hgt = X.deckAt = () => 0;
HUD.make();
const dt = 1 / 30, auto = questAuto(), button = HUD.$.hStep;
HUD.onAuto = auto.toggle;
const near = { x: 0, y: 0, z: 0, yaw: 0 };
const site = { name: 'H-E-B, Stone Oak', lane: { X: 0, Z: 0 }, a: 0, at: () => near, w: (x, z) => [x, z] };
const st = new Stage();
Object.assign(L, { stage: st, on: true, site, job: store, F: {} });
Object.assign(P, near, { hp: 100, frozen: 0 });
const teller = new Teller({ job: store, F: L.F, stage: st });
function step(n = 1) {
  for (let i = 0; i < n; i++) {
    auto.tick(dt);
    st.step(dt);
    auto.frame(dt);
    assert(!G.errors);
  }
}
function begin(steps) {
  auto.stop();
  st.clear();
  st.run(teller.run(steps));
  step(6);
}
function press() {
  assert(!button.hidden, 'Show Auto for a supported task');
  button.onclick();
  assert(auto.active && button.textContent === 'Stop');
}

const shift = store.scenes.shift;
const basket = shift.find(s => s.kind === 'checkout');
const question = shift.find(s => s.do === 'ask' && s.id === 'party');
assert.equal(basket.items.length, 5);
begin([basket, question]);
step(60);
assert.equal(scans, 0, 'Manual by default');
press();
step(1);
assert.equal(scans, 1);
button.onclick();
step(50);
assert.equal(scans, 1, 'Stop leaves the rest on the belt');
press();
step(150);
assert.equal(scans, 5);
assert.equal(L.F.rung, 5);
assert.equal(HUD.asking.got, null);
assert(!auto.active && button.hidden);
auto.toggle();
step(6);
assert.equal(L.F.party, undefined, 'No choice or story flag was set');

const mop = shift.find(s => s.do === 'use' && s.at === 'mop');
const cleanup = shift.find(s => s.kind === 'rounds');
begin([mop, cleanup]);
press();
step(10);
assert(!auto.active && st.offers.has('r0') && !st.doing);
assert.equal(HUD.last[0], 'Clean it up');
press();
step(11);
assert(st.doing && P.frozen);
In.mx = .6;
step();
assert(!auto.active && !st.doing && !P.frozen && st.offers.has('r0'));
In.mx = 0;
step(2);
press();
step(4);
G.menu = 'pause';
auto.frame(dt);
assert(!auto.active && !st.doing && !P.frozen, 'Menus stop even while simulation is paused');
G.menu = null;
step(2);
press();
step(4);
Crowd.L.push({ dead: true, alive: true, ...near });
step(2);
assert(!auto.active && !st.doing && !P.frozen, 'No automatic combat');
Crowd.L.pop();
step(5);
press();
step(90);
assert(!auto.active && !st.offers.has('r0'));
assert(HUD.line && !HUD.line.read, 'Stop for the blood trail dialogue');

const use = { do: 'use', t: 'Work', at: near, time: .5 };
begin([use, use]);
press();
step(35);
assert(!auto.active && st.offers.has('use') && !st.doing, 'A repeated label is still a new step');
const prior = st.offers.get('use');
press();
st.offer('use', { ...prior, act: () => assert.fail('Replaced prompt') });
step();
assert(!auto.active);
begin([{ do: 'go', at: { x: 6, z: 0 }, t: 'Aisle nine', r: 2 }, use]);
press();
step(2);
P.x = 4.2;
step(10);
assert(!auto.active && st.offers.has('use') && !st.doing, 'Travel never triggers the next task');
Object.assign(P, near);
begin([{ do: 'work', kind: 'rounds', t: 'Rounds', stops: [{ at: near }, { at: near }] }]);
press();
step(10);
assert.equal(st.offers.size, 1);
assert(!auto.active);
begin([{ ...use, late: 3 }]);
assert(button.hidden, 'A timed decision stays manual');
begin([{ do: 'go', t: 'Far away', at: { x: 4000, z: 0 } }]);
assert(button.hidden, 'No city-wide autopilot');
begin([use]);
press();
step(4);
P.hp -= 1;
step();
assert(!auto.active && !P.frozen && st.offers.has('use'));
st.clear();
console.log('One-step Auto passed checkout, store cleanup, manual takeover, interruptions and task boundaries.');
