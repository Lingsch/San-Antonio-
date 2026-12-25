// Probe the actions players rarely combine, while saving at pending decisions.
import assert from 'node:assert/strict';
import { rng } from '../../people/rng.js';
import { newLife, roots, birthday, choose, encounter, report, heirs, carryOn } from '../life.js';
import { contacts, socialActions, personActions } from '../relationships.js';
import { workActions, educationActions, jobList } from '../careers.js';
import { hobby, wellness, routines, community, travel, pets, interests } from '../activities.js';
import { housing, funds, garage, business, districts, worth } from '../household.js';
import { cook, dishes, festive, celebrations } from '../cityLife.js';
import { willChoices, distribution } from '../legacy.js';
import { restore } from '../files.js';
const count = Number(process.argv[2] || 14);
let total = 0,
  actions = 0,
  invitations = 0,
  loads = 0;
for (let i = 0; i < count; i++) {
  const r = rng(7562, i, 'test'),
    mode = i % 4;
  let g = newLife({ seed: 412589 + i, bg: roots[i % roots.length].id });
  const fullHistory = () =>
    g.log.every((x) => typeof x.text === 'string' && !/undefined|NaN|\[object Object\]/.test(x.text));
  function use(c) {
    const before = g.log.length;
    assert(c && !c.disabled);
    assert(choose(g, c));
    assert(g.log.length > before, c.label + ' should have an outcome');
    assert(g.log.at(-1).text && typeof g.log.at(-1).text === 'string');
    assert(Number.isFinite(worth(g)));
    assert(g.cash >= 0 && g.debt >= 0);
    actions++;
  }
  try {
    while (!g.ended) {
      if (r.is(0.13)) {
        g = restore(JSON.stringify(g));
        loads++;
      }
      while (g.queue.length) {
        const event = encounter(g);
        if (g.queue[0].source === 'people') invitations++;
        assert(event?.text && event.title, JSON.stringify(g.queue));
        const opts = event.choices.filter((c) => !c.disabled);
        use(mode === 1 ? opts.at(-1) : r.pick(opts));
      }
      for (let j = 0; j < 3 && mode !== 3; j++) {
        const pool = [
          () => wellness(g),
          () => educationActions(g),
          () => socialActions(g),
          () => workActions(g),
          () => personActions(g, r.pick(contacts(g)).id),
        ];
        if (g.age >= 4)
          pool.push(
            () => pets(g),
            () => hobby(g, r.int(interests.length)),
            () => travel(g),
            () => festive(g, r.pick(celebrations)),
            () => cook(g, r.pick(dishes))
          );
        if (g.age >= 8)
          pool.push(
            () => community(g),
            () => routines(g)
          );
        if (g.age >= 16) pool.push(() => jobList(g));
        if (g.age >= 18)
          pool.push(
            () => business(g),
            () => garage(g),
            () => housing(g, r.pick(districts)),
            () => funds(g),
            () => willChoices(g)
          );
        if (mode === 2)
          pool.push(
            () => socialActions(g),
            () => personActions(g, r.pick(contacts(g)).id)
          );
        const actions = r
          .pick(pool)()
          .filter((a) => !a.disabled);
        if (actions.length) use(r.pick(actions));
      }
      assert(birthday(g));
      total++;
    }
    assert(fullHistory(), g.log.find((x) => !x.text || /undefined|NaN|\[object Object\]/.test(x.text))?.text);
    assert(report(g).timeline.length > 0);
    const d = distribution(g);
    assert.equal(d.other + d.donation + d.shares.reduce((a, b) => a + b.amount, 0), Math.max(0, g.estate));
    for (const p of heirs(g)) {
      const next = carryOn(g, p.id);
      assert.equal(next.generation, g.generation + 1);
      assert.equal(next.name, p.name);
    }
  } catch (err) {
    console.error({ seed: g.seed, age: g.age, mode, queue: g.queue, year: g.year, log: g.log.at(-1) });
    throw err;
  }
}
console.log(
  'PASS ' +
    count +
    ' varied lives including zero-action runs, ' +
    total +
    ' years, ' +
    actions +
    ' choices, ' +
    invitations +
    ' incoming social events, ' +
    loads +
    ' reloads.'
);
