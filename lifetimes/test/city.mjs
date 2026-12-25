import assert from 'node:assert/strict';
import { newLife, choose, birthday, encounter, carryOn, heirs, share, report } from '../life.js';
import { willChoices, distribution } from '../legacy.js';
import { worth } from '../household.js';
import { restore } from '../files.js';
import { advance } from '../ahead.js';
import {
  dishes,
  cook,
  allowed,
  recipeBox,
  districtNames,
  celebrations,
  explore,
  festive,
  publishBook,
} from '../cityLife.js';
const clone = (x) => JSON.parse(JSON.stringify(x));
const g = newLife({ seed: 1881, age: 22, bg: 'own', capital: 65000 });
const reply = (x) => {
  while (x.queue.length)
    assert(
      choose(
        x,
        encounter(x).choices.find((c) => !c.disabled)
      )
    );
};
reply(g);
let actions = 0;
for (const d of dishes) {
  assert(allowed(g, d));
  for (let i = 0; i < 3; i++) {
    const x = clone(g);
    if (i === 2) assert(choose(x, cook(x, d)[0]));
    const a = cook(x, d)[i];
    assert(!a.disabled, d.n);
    assert(choose(x, a));
    assert(recipeBox(x).includes(d.id));
    assert(x.cityBook.served > 0);
    assert(!/NaN|undefined/.test(x.log.at(-1).text));
    actions++;
  }
}
for (const h of celebrations) {
  for (let i = 0; i < h.do.length; i++) {
    const x = clone(g);
    assert(choose(x, festive(x, h)[i]));
    assert(festive(x, h)[i].disabled);
    assert(!/NaN|undefined/.test(x.log.at(-1).text));
    actions++;
  }
}
for (const d of districtNames(g)) {
  const x = clone(g);
  assert(choose(x, explore(x, d)));
  assert(explore(x, d).disabled);
  actions++;
}
const e = clone(g);
for (const dish of dishes.slice(0, 5)) {
  if (!e.actions) {
    birthday(e);
    reply(e);
  }
  assert(choose(e, cook(e, dish)[1]));
}
assert(choose(e, publishBook(e)));
assert(e.cityBook.published > 0);
advance(e, 20, 'family');
reply(e);
assert(heirs(e).length);
for (let i = 0; i < willChoices(e).length; i++) {
  const x = clone(e);
  if (i) assert(choose(x, willChoices(x)[i]));
  const d = distribution(x);
  assert.equal(d.donation + d.other + d.shares.reduce((s, z) => s + z.amount, 0), Math.max(0, worth(x)));
  advance(x, 120);
  for (const p of heirs(x)) {
    const c = carryOn(x, p.id);
    assert.equal(c.cash, share(x, p.id));
    assert.deepEqual(recipeBox(c), recipeBox(x));
    assert.deepEqual(restore(JSON.stringify(c)), clone(c));
  }
  assert.equal(x.yearbook.length, x.age - x.startAge);
  assert(report(x).summary.some((s) => s.title === 'Career history'));
}
assert.throws(() => restore('{}'));
assert.throws(() => restore('{"version":1,"__proto__":{}}'));
console.log(
  'PASS',
  actions,
  'cooking, celebration and neighborhood actions, inheritance, will, yearbook, save validation.'
);
