import assert from 'node:assert/strict';
import { isOff } from '../../people/data/calendar.js';
import { SKILLS } from '../../people/data/skills.js';
import { CATALOG } from '../careerCatalog.js';
import { salary } from '../careers.js';
import { newLife, birthday, choose, encounter } from '../life.js';
import {
  initDay,
  routines,
  routineById,
  chooseRoutine,
  advanceNeeds,
  finishRoutine,
  closePayroll,
  resetYear,
  workScene,
} from '../live/schedule.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const doctor = () => newLife({ seed: 73, bg: 'doctor', age: 26 });
const young = (age) => Object.assign(newLife({ seed: 753, bg: 'birth' }), { age });
const act = (g, id) => {
  const j = routineById(g, id);
  assert(j && !j.disabled, id + ' should be available');
  const result = finishRoutine(g, copy(j));
  assert(result, id + ' did not complete');
  return result;
};

// Fill old saves without losing the clock, needs, or the user's queue.
{
  const g = doctor();
  g.day = { minute: 0, needs: { food: 0 }, queue: [{ id: 'read' }] };
  const d = initDay(g);
  const initial = copy(g);
  assert.equal(d, initDay(g));
  assert.equal(d.needs.food, 0);
  assert.equal(d.minute, 0);
  assert.deepEqual(copy(g), initial);
  assert.deepEqual(routines(g), copy(routines(g)));
  assert.deepEqual(chooseRoutine(g), chooseRoutine(copy(g)));
  assert.deepEqual(copy(g), initial);
  const j = chooseRoutine(g);
  assert.equal(j.kind, 'eat');
  assert.deepEqual(advanceNeeds(g, j, 0), d.needs);
  const middle = advanceNeeds(g, j, j.minutes / 2);
  assert(middle.food > 0 && middle.food < advanceNeeds(g, j).food);
  assert.deepEqual(copy(g), initial);
  finishRoutine(g, j);
  assert(d.needs.food > middle.food);
  assert.deepEqual(d.queue, [{ id: 'read' }]);
}

// Externally resolved decisions consume the simulated time and needs once.
{
  const g = doctor();
  g.day.minute = 1435;
  g.day.needs.energy = 1;
  const before = copy(g);
  const j = { ...routineById(g, 'earn'), external: true, minutes: 35 };
  const expected = advanceNeeds(g, j);
  finishRoutine(g, j);
  assert.deepEqual(g.day.needs, expected);
  assert.equal(g.day.number, 2);
  assert.equal(g.day.minute, 30);
  assert.equal(g.day.actions, 0);
  assert.deepEqual(g.day.recent, []);
  const after = copy(g);
  delete before.day;
  delete after.day;
  assert.deepEqual(after, before);
}

// No yearly turn budget. Daily limits apply only to scheduled activities.
{
  const g = doctor();
  const start = g.day.minute;
  const priorReading = g.skills.reading || 0;
  for (const id of ['cook', 'eat', 'eat', 'read', 'jog', 'wash', 'dance', 'service', 'service', 'earn']) act(g, id);
  assert.equal(g.day.actions, 10);
  assert.equal(g.day.number, 1);
  assert(g.day.minute > start && g.day.minute < 1440);
  assert.equal(g.day.servings, 0);
  assert.equal(g.service, 1);
  assert(g.career.gigPay > 0);
  assert(g.skills.reading > priorReading);
  assert(g.day.needs.hygiene > 70);
  g.pets.push({ kind: 'dog', name: 'Blue' });
  assert(routineById(g, 'pet').label.includes('Blue'));
  g.condition = 'a sore knee';
  act(g, 'visit');
  assert.equal(g.condition, '');
}

// School, a part-time shift and an after-school activity fit the same day.
{
  const g = young(16);
  const prior = g.career.grade;
  Object.assign(g.career, { job: 'grocery', rank: 0, hours: 16, perf: 55 });
  const j = routineById(g, 'class');
  act(g, 'class');
  assert(g.career.grade > prior);
  assert.equal(finishRoutine(g, j), '');
  assert(routineById(g, 'class').disabled);
  act(g, 'work');
  act(g, 'study');
  assert(g.day.advanced > 0);
  assert.equal(g.day.number, 1);
  g.day.number = 6;
  assert(routineById(g, 'class').disabled);
  g.day.number = 3;
  assert(isOff(3));
  assert(routineById(g, 'class').disabled);
  assert(!routineById(g, 'work').disabled);
  g.career.job = 'office';
  assert(routineById(g, 'work').disabled);
}

// All jobs can take a useful, paid shift without applying the annual salary twice.
// Testing all rates includes salaries that round at exactly half a dollar per day.
for (const position of CATALOG) {
  const g = doctor();
  Object.assign(g.career, { job: position.id, rank: 0, hours: 40 });
  const j = routineById(g, 'work');
  assert(SKILLS[j.skill], position.id);
  assert.deepEqual(workScene(g), { kind: j.kind, place: j.place });
  const start = g.cash,
    receipts = g.stats.earned,
    full = salary(g);
  assert.equal(j.minutes, 480);
  act(g, 'work');
  assert.equal(g.cash, start + Math.round(full / 80), position.id);
  assert.equal(finishRoutine(g, j), '');
  assert.equal(closePayroll(g), full, position.id);
  assert.equal(g.cash, start + full);
  assert.equal(g.stats.earned, receipts + full);
  assert.equal(g.career.earnings, full);
  assert.equal(g.career.totalYears, 1);
  assert.equal(g.day.advanced, 0);
}

for (const next of ['retire', 'quit', 'transfer']) {
  const g = doctor(),
    start = g.cash;
  const j = routineById(g, 'work');
  act(g, 'work');
  const advance = g.day.advanced;
  g.day.number++;
  Object.assign(g.career, {
    job: next === 'transfer' ? 'grocery' : '',
    rank: 0,
    retired: next === 'retire',
    pension: 8000,
  });
  assert.equal(finishRoutine(g, j), '');
  const rate = salary(g);
  const earned = advance + rate - Math.round(rate / 80);
  assert.equal(closePayroll(g), earned);
  assert.equal(g.cash, start + earned);
  assert.equal(g.career.earnings + g.career.pensionPaid, earned);
}

// An annual jump from the UI cannot pay for a completed shift a second time.
{
  const g = doctor();
  while (g.queue.length)
    assert(
      choose(
        g,
        encounter(g).choices.find((c) => !c.disabled)
      )
    );
  const baseline = copy(g);
  act(g, 'work');
  assert(birthday(g));
  assert(birthday(baseline));
  assert.equal(g.cash, baseline.cash);
  assert.equal(g.stats.earned, baseline.stats.earned);
  assert.equal(g.career.earnings, baseline.career.earnings);
  assert.equal(g.day.minute, 420);
  assert.equal(g.day.number, 1);
  assert.equal(g.day.shifts, 1);
}

// Contacts reach out first. Stale or paused contacts stay off the schedule.
{
  const g = doctor();
  const d = g.day;
  d.minute = 17 * 60;
  d.done.work = 1;
  d.needs.food = 90;
  const j = chooseRoutine(g);
  assert(j.incoming && j.personId);
  const p = g.people.list.find((p) => p.id === j.personId);
  const bond = p.bond;
  finishRoutine(g, j);
  assert(p.bond > bond);
  assert.equal(d.dropins, 1);
  for (const field of ['quiet', 'rift', 'dead']) {
    p[field] = true;
    assert(!routineById(g, j.id));
    assert.equal(finishRoutine(g, j), '');
    delete p[field];
  }
  d.number = 3;
  d.minute = 17 * 60;
  act(g, 'festival:christmas');
  assert.equal(g.cityBook.holidays.christmas.count, 1);
  assert(!routineById(g, 'festival:christmas'));
}

{
  const g = young(1);
  for (const id of ['cuddle', 'story', 'blocks']) assert(routineById(g, id).personId);
  for (const id of ['cook', 'earn', 'work', 'class', 'jog']) assert(!routineById(g, id));
  g.people.list = [];
  g.day.needs.social = 0;
  g.day.needs.food = 99;
  g.day.minute = 600;
  const j = chooseRoutine(g);
  assert.equal(j.id, 'group');
  finishRoutine(g, j);
  assert(g.day.needs.social > 0);
}

let total = 0;
for (const age of [0, 3, 5, 10, 16, 26, 75]) {
  const g = age === 26 ? doctor() : young(age);
  const d = g.day;
  const start = g.cash,
    annual = salary(g),
    logs = g.log.length;
  const kinds = new Set();
  while (d.number <= 112) {
    const j = chooseRoutine(g);
    assert(j && !j.disabled && Number.isInteger(j.minutes) && j.minutes > 0);
    if (d.actions % 200 === 0) assert.deepEqual(j, chooseRoutine(copy(g)));
    const prior = d.number * 1440 + d.minute;
    assert(finishRoutine(g, j));
    assert.equal(d.number * 1440 + d.minute, prior + j.minutes);
    assert(d.minute >= 0 && d.minute < 1440);
    for (const value of Object.values(d.needs)) assert(Number.isFinite(value) && value >= 0 && value <= 100);
    assert(d.actions < 4500, 'clock stopped');
    kinds.add(j.kind);
  }
  assert(d.actions > 800 && d.dropins > 0);
  assert(kinds.has('eat') && kinds.has('wash') && kinds.has('sleep'));
  if (age >= 5 && age < 18) assert.equal(d.classes, 71);
  if (age === 26) {
    assert.equal(d.shifts, 80);
    assert(d.outings >= 10);
    assert.equal(g.cash, start + annual);
    assert.equal(closePayroll(g), annual);
    assert.equal(g.cash, start + annual);
  }
  assert.equal(g.age, age);
  assert.equal(d.recent.length, 12);
  assert(g.log.length - logs < 15);
  assert(g.people.list.every((p) => p.history.length <= 12));
  const minute = d.minute;
  resetYear(g);
  assert.equal(d.number, 1);
  assert.equal(d.minute, minute);
  assert.deepEqual(d.done, {});
  total += d.actions;
  g.ended = true;
  assert.deepEqual(routines(g), []);
  assert.equal(chooseRoutine(g), null);
}

console.log('PASS', total, 'autonomous activities across 7 full years and', CATALOG.length, 'career payroll checks');
