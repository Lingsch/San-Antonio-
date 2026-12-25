import assert from 'node:assert/strict';
import { rng } from '../../people/rng.js';
import { SKILLS } from '../../people/data/skills.js';
import { BACKGROUND_LIST } from '../../people/data/backgrounds.js';
import { contacts, initPeople, peopleEvent, peopleSummary, personActions, pickPeople, socialActions, tickPeople } from '../relationships.js';
import { habitCall, interests } from '../kinScenes.js';
import { joint } from '../kinProjects.js';

const copy = g => JSON.parse(JSON.stringify(g));
function start(age, seed = 10, bg = 'birth', lineage) {
  const g = { age, startAge: age, year: 2026, bg, seed, first: 'Elena', last: 'Ríos', name: 'Elena Ríos', sex: 'f',
    joy: 65, health: 79, charm: 35, smarts: 44, skills: {}, stats: { earned: 0, spent: 0 }, cash: 8000, log: [] };
  initPeople(g, lineage);
  return g;
}
function advance(g) {
  g.age++;
  g.year++;
  tickPeople(g);
}
function by(options, label) {
  const c = options.find(c => c.label === label);
  assert.ok(c, label + ' missing from ' + options.map(c => c.label).join(', '));
  return c;
}
function use(g, option, value) {
  assert.ok(!option.disabled, option.disabled);
  const before = g.log.length;
  option.apply(value);
  assert.ok(g.log.length > before, option.label);
  assert.ok(!/undefined|NaN|\[object Object\]/.test(g.log.at(-1).text), g.log.at(-1).text);
}
function held(g) {
  const before = JSON.stringify(g);
  const d = pickPeople(g);
  const event = peopleEvent(g, d);
  assert.equal(JSON.stringify(g), before);
  if (!d) return null;
  assert.deepEqual(d, copy(d));
  assert.deepEqual(copy(event), copy(peopleEvent(copy(g), copy(d))));
  assert.ok(event.title && event.text && event.choices.length > 1);
  assert.ok(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(event)), JSON.stringify(event));
  return { d, event };
}
function first(g) {
  const h = held(g);
  if (!h) return;
  use(g, h.event.choices.find(c => !c.disabled));
  assert.equal(peopleEvent(g, h.d), null);
  assert.equal(pickPeople(g), null);
}

for (const id of Object.keys(interests)) assert.ok(habitCall[id], id);
for (const bg of BACKGROUND_LIST) {
  const g = start(bg.start.age?.[0] ?? 18, 5, bg.id);
  const before = copy(g);
  assert.ok(contacts(g).length >= 2, bg.id);
  for (const p of contacts(g)) assert.ok(personActions(g, p.id).length);
  assert.ok(socialActions(g).length);
  assert.deepEqual(copy(g), before);
  advance(g);
  assert.ok(held(g));
}
{
  const g = start(26, 45, 'rancher');
  g.answers = ['lease', 'fight', 'burned'];
  initPeople(g);
  const ruth = contacts(g).find(p => p.first === 'Ruth');
  assert.equal(ruth.age, 28);
  assert.ok(ruth.rift);
  use(g, by(personActions(g, ruth.id), 'Make amends'));
  assert.ok(!contacts(g).find(p => p.id === ruth.id).rift);
  g.bg = 'doctor';
  g.answers = ['town', 'teacher', 'saw'];
  initPeople(g);
  assert.equal(contacts(g).find(p => p.first === 'Gloria').role, 'Mentor');
}
for (let seed = 0; seed < 150; seed++) {
  const g = start(0, seed);
  while (g.age < 6) {
    advance(g);
    const d = pickPeople(g);
    if (!d) continue;
    use(g, peopleEvent(g, d).choices.at(-1));
  }
  // No player action or accepted invitation is needed for these calls.
  assert.ok(g.people.friendCalled);
  assert.ok(g.people.list.some(p => p.kind === 'parent' && p.invites || p.kind === 'grandparent' && p.invites || p.kind === 'aunt' && p.invites));
}
{
  const g = start(0);
  for (let year = 0; year < 18; year++) {
    if (year) advance(g);
    const menu = [...socialActions(g), ...contacts(g).flatMap(p => personActions(g, p.id))];
    assert.ok(menu.some(c => !c.disabled));
    assert.ok(!menu.some(c => /date|marriage|adopt|baby|woman|meet a man|divorce/i.test(c.label)));
    const d = pickPeople(g);
    if (d) assert.ok(!['proposal', 'courtship', 'parenthood'].includes(d.kind));
    for (const p of contacts(g)) {
      for (const kind of ['courtship', 'proposal', 'parenthood', 'plans', 'anniversary']) {
        assert.equal(peopleEvent(g, { age: g.age, seq: g.people.invited, kind, id: p.id }), null);
      }
    }
    first(g);
    if (g.age >= 5) assert.ok(contacts(g).some(p => p.kind === 'friend'));
  }
  assert.ok(g.people.invited >= 9);
}
{
  const g = start(18, 77, 'own');
  use(g, by(socialActions(g), 'Meet a woman'));
  let p = contacts(g).find(p => p.partner);
  assert.ok(p.age >= 18);
  assert.ok(by(personActions(g, p.id), 'Propose marriage').disabled);
  assert.ok(by(socialActions(g), 'Welcome a baby').disabled);
  assert.ok(!socialActions(g).some(c => c.label === 'Meet a man'));
  use(g, by(personActions(g, p.id), 'Have a heart-to-heart'));
  advance(g);
  use(g, by(personActions(g, p.id), 'Propose marriage'));
  p = contacts(g).find(p => p.partner);
  assert.ok(p.spouse);
  const opt = by(socialActions(g), 'Welcome a baby');
  assert.ok(opt.namePrompt && opt.defaultName);
  use(g, opt, 'Ana Lucía');
  const q = contacts(g).find(p => p.child);
  assert.equal(q.name, 'Ana Lucía Ríos');
  assert.equal(q.age, 0);
  assert.equal(q.coParentId, p.id);
  assert.ok(by(socialActions(g), 'Adopt a child').disabled);
  use(g, by(personActions(g, q.id), 'Read together'));
  use(g, by(personActions(g, q.id), 'Set aside $250'));
  advance(g);
  const adopt = by(socialActions(g), 'Adopt a child');
  use(g, adopt);
  assert.ok(contacts(g).some(p => p.adopted && p.name.startsWith(adopt.defaultName)));
  use(g, by(personActions(g, p.id), 'Get a divorce'));
  assert.equal(contacts(g).filter(p => p.partner).length, 0);
  assert.equal(contacts(g).filter(p => p.child && p.coParentId === p.id).length, 0);
  assert.equal(contacts(g).filter(x => x.child && x.coParentId === p.id).length, 2);
  use(g, by(personActions(g, q.id), 'Read together'));
  while (g.age < 37) advance(g);
  assert.equal(g.people.list.find(x => x.id === q.id).path, 'scholarship');
  assert.ok(g.log.some(x => x.text.includes('scholarship') && x.text.includes('$250')));
  assert.ok(peopleSummary(g).some(line => line.includes('2 children')));
}
{
  const g = start(18);
  use(g, by(socialActions(g), 'Adopt a child'), '<Clara>');
  const child = contacts(g).find(p => p.child);
  assert.equal(child.name, 'Clara Ríos');
  assert.equal(child.coParentId, null);
  assert.equal(child.age, 0);
}
{
  const g = start(18, 22);
  const pal = contacts(g).find(p => p.kind === 'friend');
  use(g, by(personActions(g, pal.id), 'Take some space'));
  for (let i = 0; i < 8; i++) {
    advance(g);
    assert.notEqual(pickPeople(g)?.id, pal.id);
    first(g);
  }
  use(g, by(personActions(g, pal.id), 'Get back in touch'));
  const d = { kind: 'rift', age: g.age, seq: g.people.invited, id: pal.id, issue: 0 };
  use(g, by(peopleEvent(g, d).choices, 'End the conversation'));
  assert.ok(contacts(g).find(p => p.id === pal.id).rift);
  advance(g);
  const h = held(g);
  assert.equal(h.d.kind, 'repair');
  use(g, h.event.choices[0]);
  assert.ok(!contacts(g).find(p => p.id === pal.id).rift);
}
{
  const g = start(30, 4);
  const p = contacts(g).find(p => p.kind === 'parent');
  const d = { kind: 'outing', key: 'supper', event: '', round: 0, age: g.age, seq: 0, id: p.id };
  use(g, by(peopleEvent(g, d).choices, 'Try again next year'));
  assert.equal(g.people.went, 0);
  advance(g);
  const h = held(g);
  assert.ok(h.d.again);
  assert.equal(h.d.id, p.id);
  use(g, h.event.choices[1]);
  const member = g.people.list.find(x => x.id === p.id);
  assert.ok(member.anchor);
  member.end = member.age + 1;
  advance(g);
  const mem = contacts(g).find(x => x.id === p.id);
  assert.ok(mem.dead);
  assert.ok(mem.history[0].includes(member.anchor));
  use(g, by(personActions(g, p.id), 'Remember ' + p.first));
  assert.ok(g.log.at(-1).text.includes(member.anchor));
}
{
  const g = start(29, 9, 'own', { parentName: 'Luis Ramos', parentAge: 83, parentSex: 'm', hobby: 'chess',
    history: ['2025 · I went to a chess game with Elena.'], coParent: { name: 'Lee Mo', age: 76, sex: 'f' },
    children: [{ name: 'Marco Ríos', age: 7, sex: 'm' }], siblings: [{ name: 'Irene Ramos', age: 26, sex: 'f' }] });
  const people = contacts(g);
  assert.equal(people.filter(p => p.kind === 'parent').length, 2);
  assert.ok(people.some(p => p.kind === 'sibling' && p.name === 'Irene Ramos'));
  assert.ok(people.some(p => p.child && p.name === 'Marco Ríos'));
  const late = people.find(p => p.dead);
  assert.ok(late.history.some(line => line.includes('chess game')));
  use(g, by(personActions(g, late.id), 'Carry on a tradition'));
  assert.equal(g.skills.games, 7);
}
{
  const g = start(27, 112, 'own');
  g.career = { job: 'x', years: 1 };
  advance(g);
  const h = held(g);
  assert.equal(h.d.place, 'work');
  use(g, h.event.choices[0]);
  assert.ok(g.log.at(-1).text.includes('friend at work'));
}

// Play every fork of all seven family projects. Each stage reloads from a
// clean save and remembers the actual thing chosen on the previous call.
for (const [key, j] of Object.entries(joint)) {
  for (let route = 0; route < 8; route++) {
    let g = start(34);
    if (key === 'trip') use(g, by(socialActions(g), 'Meet a woman'));
    if (['science','stall','orchard'].includes(key)) {
      use(g, by(socialActions(g), 'Adopt a child'));
      const p = g.people.list.find(p => p.kind === 'child');
      p.age = { science: 7, stall: 13, orchard: 22 }[key];
    }
    const host = g.people.list.find(p => personActions(g, p.id).some(c => c.label === j.title));
    assert.ok(host, j.title);
    use(g, by(personActions(g, host.id), j.title));
    let memory = '';
    for (let i = 0; i < j.steps.length; i++) {
      advance(g);
      const h = held(g);
      assert.equal(h.d.kind, 'joint');
      assert.equal(h.d.step, i);
      assert.ok(h.event.text.includes(memory));
      g = copy(g);
      const index = (route >> i) & 1;
      use(g, peopleEvent(g, h.d).choices[index]);
      memory = j.steps[i].choices[index].item;
    }
    assert.equal(g.people.project, null);
    assert.equal(g.people.jointDone[key].item, memory);
    assert.ok(!personActions(g, host.id).some(c => c.label === j.title));
  }
}

// These opt-in traditions do not create any state or consume a random draw
// until the player brings an existing circle of people together.
for (const [key, label] of Object.entries({
  club: 'Start a domino club', trip: 'Take a family trip', supper: 'Start a block potluck', reunion: 'Round up old friends'
})) {
  const g = start(24, 73, 'own');
  use(g, by(socialActions(g), 'Make a friend'));
  if (key === 'reunion') {
    assert.ok(!socialActions(g).some(c => c.label === label));
    for (let i = 0; i < 3; i++) advance(g);
  }
  if (key === 'trip') {
    use(g, by(socialActions(g), 'Adopt a child'));
    g.cash = 0;
    assert.ok(by(socialActions(g), label).disabled);
    g.cash = 5000;
  }
  const save = copy(g);
  const option = by(socialActions(g), label);
  assert.deepEqual(copy(g), save);
  assert.ok(!g.people.circles);
  use(g, option);
  const t = g.people.circles[key], paid = g.cash;
  assert.ok(t.ids.length >= 2);
  assert.ok(t.ids.every(id => contacts(g).find(p => p.id === id).history.length > 0));
  if (key === 'trip') {
    assert.ok(paid < save.cash);
    assert.ok(contacts(g).some(p => p.child && p.support >= 2));
  }
  const firstMembers = [...t.ids];
  let invite;
  for (let i = 0; i < 12; i++) {
    advance(g);
    const h = held(g);
    if (!h) continue;
    if (h.d.kind === 'circle') { invite = h; break; }
    use(g, h.event.choices[0]);
  }
  assert.ok(invite, label);
  assert.equal(invite.d.group, key);
  assert.ok(firstMembers.includes(invite.d.id));
  const paused = copy(g);
  const friendCount = g.people.friends;
  use(g, invite.event.choices[1]);
  assert.equal(t.returns, 1);
  if (key === 'supper') assert.equal(g.people.friends, friendCount + 1);
  if (key === 'trip') {
    assert.equal(g.cash, paid);
    assert.equal(t.count, 1);
    assert.equal(t.next, null);
  } else {
    assert.equal(t.count, 2);
    use(paused, by(peopleEvent(paused, invite.d).choices, 'Pause these get-togethers'));
    assert.equal(paused.people.circles[key].next, null);
  }
  assert.ok(peopleSummary(g).length > 0);
}
{
  const g = start(24, 85, 'own');
  use(g, by(socialActions(g), 'Start a domino club'));
  const table = g.people.circles.club;
  const pal = g.people.list.find(p => p.kind === 'friend');
  assert.ok(table.ids.includes(pal.id));
  use(g, by(personActions(g, pal.id), 'Take some space'));
  while (g.age < table.next) advance(g);
  assert.ok(!g.people.nextGathering?.guests.includes(pal.id));
  if (g.people.nextGathering) {
    const id = g.people.nextGathering.id;
    const p = g.people.list.find(p => p.id === id);
    p.end = p.age + 1;
    advance(g);
    assert.ok(!g.people.nextGathering?.guests.includes(id));
  }
}

// Soak from birth to 106 with varied reply patterns. Exercise every enabled
// answer against its own copy at least once, including rejection and repair.
const kinds = new Set(), answers = new Set();
let invitations = 0, kinCalls = 0, friendCalls = 0, childrenCalling = 0;
for (let seed = 0; seed < 48; seed++) {
  const g = start(0, seed);
  const r = rng(seed, 'kin-test');
  for (let age = 1; age <= 106; age++) {
    advance(g);
    const d = pickPeople(g);
    if (d) {
      kinds.add(d.kind);
      const host = g.people.list.find(p => p.id === d.id);
      if (host) {
        assert.ok(!host.dead && !host.quiet);
        if (host.kind === 'friend') friendCalls++;
        if (['sibling','parent','cousin','grandparent'].includes(host.kind)) kinCalls++;
        if (host.kind === 'child') childrenCalling++;
      }
      const e = peopleEvent(g, d);
      assert.ok(e);
      assert.ok(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(e)), JSON.stringify(e));
      const available = e.choices.filter(c => !c.disabled);
      assert.ok(available.length);
      for (const c of available) {
        const signature = d.kind + c.label;
        if (answers.has(signature)) continue;
        const temp = copy(g);
        const opt = by(peopleEvent(temp, copy(d)).choices, c.label);
        use(temp, opt);
        assert.equal(peopleEvent(temp, d), null);
        answers.add(signature);
      }
      use(g, seed % 5 === 0 ? available[0] : r.pick(available));
      invitations++;
    }
    if (age === 18 && seed % 2 === 0) {
      const opt = socialActions(g).find(c => c.label === 'Meet a man');
      if (opt) use(g, opt);
    }
    if (age === 21 && seed % 3 === 0) {
      const opt = by(socialActions(g), 'Adopt a child');
      if (!opt.disabled) use(g, opt);
    }
    if (age === 30) g.cash = -900;
    if (age === 35) g.career = { training: { id: 'x', left: 3 } };
    if (age === 38) g.career = null;
    if (age % 5 === 0) {
      const live = contacts(g).filter(p => !p.dead);
      if (live.length) {
        const p = r.pick(live);
        const opts = personActions(g, p.id).filter(c => !c.disabled && !c.confirm);
        use(g, r.pick(opts));
      }
    }
    assert.ok(g.people.list.filter(p => p.kind === 'partner' && !p.dead).length <= 1);
    assert.ok(g.people.list.every(p => p.bond >= 0 && p.bond <= 100 && !Number.isNaN(p.age)));
    assert.ok(g.people.list.every(p => !p.dead || p.age >= 75));
  }
  assert.ok(g.people.invited >= 50 && g.people.invited <= 100);
  assert.ok(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(g.log)));
  for (const key of Object.keys(g.skills)) assert.ok(SKILLS[key], key);
  assert.ok(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(peopleSummary(g))));
}
for (const kind of ['young','birthday','outing','courtship','repair','plans','proposal','parenthood','favor','anniversary','comfort','help','habit']) assert.ok(kinds.has(kind), kind);
assert.ok(kinCalls > 300 && friendCalls > 100 && childrenCalling > 100);
console.log('Kin OK', { invitations, kinCalls, friendCalls, childrenCalling, eventTypes: kinds.size, distinctChoices: answers.size });
