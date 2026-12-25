import assert from 'node:assert/strict';
import { newLife, choose, encounter, report } from '../life.js';
import { oddJobs } from '../activities.js';
import { salary } from '../careers.js';
import { routineById } from '../live/schedule.js';
import {
  prepare,
  preferred,
  decline,
  clock,
  duration,
  calendar,
  preview,
  dimensions,
  scene,
  next,
  order,
  complete,
  stop,
  morning,
  directChoice,
  replay,
} from '../live/director.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const load = (g) => {
  const restored = copy(g);
  prepare(restored);
  return restored;
};
const answer = (g) => {
  const event = encounter(g);
  const option = event.choices.find((c) => !c.disabled);
  const job = directChoice(g, 'story', '', option, event);
  assert(choose(g, option));
  replay(g, job);
  return job;
};
const ready = (bg = 'doctor') => {
  const g = newLife({ bg, age: 26, seed: 23, capital: 65000 });
  prepare(g);
  while (g.queue.length)
    assert(
      choose(
        g,
        encounter(g).choices.find((c) => !c.disabled),
      ),
    );
  return g;
};
const result = (g) => {
  const { cash, stats, skills, log, actions, decisions, taken, career, people, age, year } = g;
  const { needs, minute, number, shifts } = g.day;
  return copy({
    cash,
    stats,
    skills,
    log,
    actions,
    decisions,
    taken,
    career,
    people,
    age,
    year,
    needs,
    minute,
    number,
    shifts,
  });
};

assert.equal(clock(0), '12:00 AM');
assert.equal(clock(720), '12:00 PM');
assert.equal(clock(1439), '11:59 PM');
assert.equal(clock(1505), '1:05 AM');
assert.equal(duration(25), '25m');
assert.equal(duration(60), '1h');
assert.equal(duration(90), '1h 30m');
assert.equal(calendar(1), 'Mon · Winter 1');
assert.equal(calendar(29), 'Mon · Spring 1');
assert.equal(calendar(57), 'Mon · Summer 1');
assert.equal(calendar(112), 'Sun · Fall 28');
assert.equal(calendar(113), calendar(1));

// Reload an earlier annual save and keep the old story prompt intact.
{
  const g = newLife({ seed: 23, bg: 'birth' });
  delete g.day;
  const prior = copy(g);
  const d = prepare(g);
  assert.equal(d.current, null);
  assert(d.auto && !d.paused);
  assert.deepEqual(d.queue, []);
  assert.deepEqual({ ...copy(g), day: undefined }, { ...prior, day: undefined });
  d.speed = 987;
  d.progress = -1;
  assert.equal(prepare(g), d);
  assert.equal(d.speed, 1);
  assert.equal(d.progress, 0);
  assert(!next(g, true));
  assert(!morning(g));
  assert(order(g, 'blocks'));
  assert(!d.current);
  assert.equal(d.queue[0].id, 'blocks');
  const story = answer(g);
  assert(story.external && d.current.external);
  assert.equal(story.kind, 'baby');
  assert(scene(g).guest?.age >= 18, 'A caregiver should be visible in the opening scene');
  assert.equal(g.decisions, 1);
  const afterChoice = result(g);
  const restored = load(g);
  assert.deepEqual(copy(scene(g)), copy(scene(restored)));
  assert(complete(restored));
  assert.deepEqual(result(restored), afterChoice);
  assert(next(restored));
  assert.equal(restored.day.current.id, 'blocks');
  assert(complete(restored));
  assert.equal(restored.day.actions, 1);
}

// A plan runs in order even with free will off. Cancellation before
// completion leaves the life, the wallet and the clock untouched.
{
  const g = ready();
  const d = g.day;
  d.auto = false;
  assert(!next(g));
  assert(!order(g, 'missing'));
  const before = result(g);
  assert(order(g, 'work'));
  assert(order(g, 'cook'));
  assert(order(g, 'eat'));
  assert(order(g, 'walk'));
  assert.equal(d.current.id, 'work');
  assert(d.current.travel);
  assert(!next(g));
  d.progress = 0.6;
  d.speed = 8;
  d.paused = true;
  const frame = preview(g);
  assert(frame.minute > d.minute);
  assert(frame.needs.energy < d.needs.energy);
  assert(dimensions(g) > 0);
  assert.deepEqual(result(g), before);
  const restored = load(g);
  assert.deepEqual(preview(restored), frame);
  assert.deepEqual(scene(restored), scene(g));
  assert.deepEqual(restored.day.queue, d.queue);
  assert(restored.day.paused && restored.day.speed === 8);
  assert(stop(g));
  assert(!complete(g));
  assert.deepEqual(result(g), before);
  assert(complete(restored));
  assert.equal(restored.day.shifts, 1);
  assert.equal(restored.cash, before.cash + Math.round(salary(restored) / 80));
  assert.equal(restored.day.place, 'clinic');
  assert(!order(restored, 'work'));
  assert(!complete(restored));
  assert.equal(restored.day.shifts, 1);
  for (const expected of ['cook', 'eat', 'walk']) {
    assert(next(restored));
    assert.equal(restored.day.current.id, expected);
    assert(complete(restored));
  }
  assert.equal(restored.day.servings, 1);
  assert(!next(restored));
  assert(next(restored, true));
  assert(restored.day.current.automatic);
}

// A queued shift belongs to the original employer. The plan should skip
// it after a career switch and recalculate a later meal for the new time.
{
  const g = ready();
  g.day.minute = 9 * 60;
  assert(order(g, 'read'));
  assert(order(g, 'work'));
  assert(order(g, 'eat'));
  const oldMeal = g.day.queue[1].label;
  const pay = g.cash;
  Object.assign(g.career, { job: 'grocery', rank: 0 });
  assert(complete(g));
  assert(next(g));
  assert.equal(g.day.current.id, 'eat');
  assert.notEqual(g.day.current.label, oldMeal);
  assert.equal(g.day.current.label, routineById(g, 'eat').label);
  assert.equal(g.day.shifts, 0);
  assert.equal(g.cash, pay);
}

// Replacing an action now keeps the remainder of the plan intact.
// A contact who has since gone quiet must never appear as a guest.
{
  const g = ready();
  const d = g.day;
  const p = g.people.list.find((p) => routineById(g, 'meet:' + p.id));
  assert(order(g, 'read'));
  assert(order(g, 'meet:' + p.id));
  assert(order(g, 'garden'));
  p.quiet = true;
  d.paused = true;
  assert(order(g, 'wash', true));
  assert.equal(d.current.id, 'wash');
  assert(!d.paused);
  assert(complete(g));
  assert(next(g));
  assert.equal(d.current.id, 'garden');
  assert(!scene(g).guest);
  assert(d.recent.some((line) => line.includes('Skipped')));
  assert.equal(d.actions, 1);
}

// A guest initiates the invitation without a player order. Playback
// and serialization preserve the same face, job, and relationship.
{
  const g = ready();
  const d = g.day;
  d.minute = 16 * 60;
  d.done.work = d.number;
  d.needs.food = 94;
  assert(next(g));
  const j = d.current;
  assert(j.automatic && j.incoming && j.personId);
  const p = g.people.list.find((p) => p.id === j.personId);
  const before = p.bond;
  d.progress = 0.5;
  const other = load(g);
  assert(scene(g).guest);
  assert.deepEqual(scene(g), scene(other));
  assert.deepEqual(preview(g), preview(other));
  assert(complete(g));
  assert(complete(other));
  assert.deepEqual(copy(g), copy(other));
  assert(p.bond > before);
  assert.equal(d.dropins, 1);
}

// Choices commit immediately. Watching, skipping or loading the
// animation cannot issue more money or spend the same minutes twice.
{
  let g = ready('own');
  const age = g.age;
  for (let i = 0; i < 8; i++) {
    const option = oddJobs(g)[i % 5];
    const job = directChoice(g, 'gigs', '', option);
    const prior = result(g);
    assert(choose(g, option));
    assert(g.cash > prior.cash);
    const after = g.cash;
    replay(g, job);
    assert.equal(g.cash, after);
    assert.equal(g.day.minute, prior.minute + job.minutes);
    assert.equal(preview(g).minute, prior.minute);
    assert.deepEqual(preview(g).needs, prior.needs);
    g.day.progress = 1;
    assert.deepEqual(preview(g).needs, g.day.needs);
    assert.equal(preview(g).minute, g.day.minute);
    const committed = result(g);
    g = load(g);
    assert(i % 2 ? stop(g) : complete(g));
    assert(!complete(g));
    assert.deepEqual(result(g), committed);
  }
  assert.equal(g.age, age);
  assert.equal(g.actions, 8);
  assert.equal(g.taken, 8);
  assert.equal(g.day.actions, 0);
}

// Late decisions and ordinary bedtimes both cross midnight exactly
// once. Previewing a birthday never ages the player or settles wages.
for (const external of [false, true]) {
  const g = ready();
  const d = g.day,
    age = g.age;
  d.number = 112;
  d.minute = 1435;
  if (external) {
    const option = oddJobs(g)[0];
    const job = directChoice(g, 'gigs', '', option);
    assert(choose(g, option));
    replay(g, job);
  } else assert(order(g, 'sleep'));
  const expectedMinute = (1435 + d.current.minutes) % 1440;
  d.progress = 1;
  assert.equal(preview(g).number, 113);
  assert.equal(preview(g).minute, expectedMinute);
  assert.equal(g.age, age);
  const restored = load(g);
  assert(external ? stop(restored) : complete(restored));
  assert.equal(restored.age, age + 1);
  assert.equal(restored.day.number, 1);
  assert.equal(restored.day.minute, expectedMinute);
  assert.equal(restored.career.totalYears, 1);
  assert.equal(restored.day.current, null);
  assert(!complete(restored));
  assert(!next(restored, true));
  assert.equal(restored.age, age + 1);
}

// Sampling multiple backgrounds through all four seasons also exercises
// the actual decision prompts and the end-of-life report's save data.
{
  const g = ready('own'),
    d = g.day;
  d.minute = 18 * 60;
  d.repeat = [{ id: 'music', hour: 16, days: 'weekend' }];
  const base = routineById(g, 'read');
  assert.equal(preferred(g, base).id, 'read');
  d.number = 6;
  assert.equal(preferred(g, base).id, 'music');
  assert.equal(preferred(g, routineById(g, 'eat')).id, 'eat');
  d.done.music = 6;
  assert.equal(preferred(g, base).id, 'read');
  d.askVisits = true;
  d.number = 1;
  d.minute = 15 * 60 + 10;
  Object.assign(d.needs, { food: 94, energy: 90, hygiene: 80 });
  next(g);
  assert(d.invitation);
  assert.equal(scene(g).job.kind, 'phone');
  const count = d.dropins;
  decline(g);
  assert.equal(d.done.guest, 1);
  assert.equal(d.dropins, count);
  next(g);
  assert(!d.invitation);
}
let completed = 0;
for (const bg of ['birth', 'doctor', 'musician', 'pilot']) {
  let g = ready(bg);
  const start = g.age;
  const initialSalary = salary(g);
  g.day.paused = true;
  for (let day = 1; day <= 112; day++) {
    assert.equal(g.day.number, day);
    assert(morning(g));
    assert(g.day.paused);
    if (day % 28 === 0) g = load(g);
  }
  assert.equal(g.age, start + 1);
  assert.equal(g.day.number, 1);
  assert.equal(g.day.advanced, 0);
  assert.equal(g.career.earnings, initialSalary);
  assert(g.day.actions > 800 && g.day.dropins > 0);
  completed += g.day.actions;
  assert(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(report(g))));
  while (g.queue.length) {
    assert(!morning(g));
    assert(answer(g));
    assert(complete(g));
  }
  assert(next(g));
  assert(g.day.current);
}

// Natural death stops automation and all input, including forced actions.
{
  const g = ready('own');
  g.age = 105;
  g.day.number = 112;
  g.day.minute = 1390;
  assert(morning(g));
  assert(g.ended);
  assert.equal(g.age, 106);
  const after = copy(g);
  assert(!next(g, true));
  assert(!order(g, 'read', true));
  assert(!morning(g));
  assert(!complete(g));
  assert.deepEqual(copy(g), after);
  assert(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(report(g))));
}

console.log('PASS live playback, saved plans, interrupted choices, birthdays and', completed, 'activities');
