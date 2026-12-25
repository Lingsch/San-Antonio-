import assert from 'node:assert/strict';
import { newLife, roots, encounter, choose, birthday, report, heirs, carryOn, share } from '../life.js';
import { advance, routes } from '../ahead.js';
import { contacts } from '../relationships.js';
import { housing, garage, funds, business, worth } from '../household.js';
import { oddJobs, hobby, pets, travel, community, wellness, routines } from '../activities.js';
const copy = (x) => JSON.parse(JSON.stringify(x));
const resolve = (g) => {
  while (g.queue.length) {
    const e = encounter(g);
    assert(e?.choices);
    assert(
      choose(
        g,
        e.choices.find((c) => !c.disabled)
      )
    );
  }
};
const finish = (g) => {
  resolve(g);
  assert(birthday(g));
  resolve(g);
};
let generations = 0,
  years = 0,
  incoming = 0,
  total = Number(process.argv[2] || 84);
for (let i = 0; i < total; i++) {
  const seed = (7919 * i + 901247) >>> 0,
    bg = roots[i % roots.length].id;
  let g = newLife({ seed, bg });
  assert(encounter(g).choices.length);
  assert.equal(birthday(g), false);
  assert.deepEqual(copy(g), copy(newLife(g.setup)));
  const mode = Object.keys(routes)[i % 4];
  const d = copy(g);
  advance(g, 5, mode);
  advance(d, 5, mode);
  assert.deepEqual(copy(d), copy(g));
  const end = advance(copy(g), 121, mode);
  assert(end.ended);
  assert(!birthday(end));
  assert(!end.queue.length);
  const text = JSON.stringify(report(end));
  assert(!/undefined|NaN|\[object Object\]/.test(text), i + ' ' + bg);
  for (const k of ['cash', 'health', 'joy', 'charm', 'smarts', 'debt'])
    assert(Number.isFinite(end[k]) && end[k] >= 0);
  assert(end.age > g.startAge && end.age <= 106);
  assert.equal(end.estate, worth(end));
  assert(end.log.every((x) => x.age <= end.age && x.text && x.year - x.age === end.year - end.age));
  const child = heirs(end)[0];
  if (child) {
    const next = carryOn(end, child.id);
    generations++;
    assert.equal(next.year, end.year);
    assert.equal(next.age, child.age);
    assert.equal(next.cash, share(end));
    assert(contacts(next).some((p) => p.dead && p.name === end.name));
    assert.equal(next.generation, 2);
    assert.equal(next.ancestors[0].name, end.name);
    if (i % 5 === 0) assert(advance(next, 121, mode).ended);
  }
  years += end.age - end.startAge;
  incoming += end.people.invited;
}
let g = newLife({ seed: 8393, bg: 'own', age: 20, capital: 65000 });
resolve(g);
assert(choose(g, housing(g, 'Southtown')[3]));
assert.equal(g.area, 'Southtown');
assert.equal(worth(g), 65000);
assert(choose(g, business(g)[0]));
assert(choose(g, funds(g)[0]));
assert(choose(g, hobby(g, 0)[0]));
assert.equal(g.actions, 4);
finish(g);
assert(g.house.loan && g.savings > 1000);
assert(choose(g, garage(g)[0]));
assert(choose(g, pets(g)[0], 'Blue'));
assert.equal(g.pets[0].name, 'Blue');
assert(choose(g, hobby(g, 0)[0]));
finish(g);
if (g.cash < 360) {
  assert(choose(g, oddJobs(g).at(-1)));
  finish(g);
}
for (let j = 0; j < 3; j++) assert(choose(g, hobby(g, 0)[1]));
assert.equal(g.completed.length, 1);
finish(g);
assert(choose(g, community(g)[0]));
assert(choose(g, routines(g)[1]));
assert(choose(g, travel(g)[0]));
for (let j = 0; j < 25; j++) {
  finish(g);
  assert(choose(g, wellness(g)[0]));
}
assert.equal(g.house.loan, 0);
assert.equal(g.petHistory[0], 'Blue');
console.log(
  'PASS',
  total,
  'lives,',
  years,
  'years,',
  incoming,
  'invitations,',
  generations,
  'youngest generation starts. Home, workshop, vehicle, hobbies, pets, saving, trips, care, repeatability and report checked.'
);
