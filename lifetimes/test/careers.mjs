import assert from 'node:assert/strict';
import { CATALOG } from '../careerCatalog.js';
import { BACKGROUND_LIST } from '../../people/data/backgrounds.js';
import { SKILLS } from '../../people/data/skills.js';
import { careerEvent, careerInfo, careerPath, careerSummary, educationActions, initCareer, jobList, occupation,
  pickCareer, salary, tickCareer, workActions } from '../careers.js';

function player(age = 18, bg, answers = []) {
  const starter = bg?.start;
  const g = { age, year: 2026, seed: 1239, bg: bg?.id || 'birth', answers, trait: 'kind', cash: 1500, debt: 0,
    health: 60, smarts: 60, charm: 60, joy: 60, log: [], skills: { ...starter?.skills },
    papers: Object.fromEntries((starter?.papers || []).map(id => [id, 1])), stats: { earned: 0, spent: 0 } };
  initCareer(g);
  return g;
}
const copy = g => JSON.parse(JSON.stringify(g));
const jobs = g => Object.fromEntries(jobList(g).map(j => [j.id, j]));
const work = (g, label) => workActions(g).find(a => a.label === label);
const study = (g, label) => educationActions(g).find(a => a.label === label);
function act(g, action) {
  assert.ok(action?.label);
  assert.ok(!action.disabled, action.label + ' · ' + action.disabled);
  const count = g.log.length;
  action.apply();
  assert.ok(g.log.length > count, action.label + ' did not log');
  assert.ok(Number.isFinite(salary(g)));
  assert.ok(g.debt >= 0);
  assert.ok(Object.keys(g.skills).every(id => SKILLS[id]), action.label + ' used an unknown skill');
}
function ageUp(g) {
  const before = g.stats.earned;
  const projected = salary(g);
  g.age++; g.year++;
  tickCareer(g);
  assert.equal(g.stats.earned - before, projected);
}
const all = player();
assert.equal(jobList(all).length, 132);
assert.equal(CATALOG.map(j => j.ranks.length).reduce((x, y) => x + y), 542);
assert.equal(new Set(CATALOG.map(j => j.id)).size, CATALOG.length);
assert.equal(new Set(CATALOG.map(j => j.project)).size, CATALOG.length);
assert.ok(jobList(player(15)).every(j => j.disabled));
assert.ok(jobs(player(16)).police.disabled);
assert.ok(jobs(player(18)).counselor.disabled);
assert.ok(study(player(18), 'Medical school').disabled);
assert.ok(study(player(18), 'Commercial pilot school').disabled);

// Each program can be completed via the menus, respecting time and prerequisites.
all.cash = 500000;
let completed = 0;
for (;;) {
  const options = educationActions(all).filter(a => !['School', 'Independent study'].includes(a.group));
  if (!options.length) break;
  const course = options.find(a => !a.disabled);
  act(all, course);
  completed++;
  do ageUp(all); while (all.career.training);
  assert.ok(completed < 60);
}
assert.ok(all.age < 100);
assert.equal(completed, 32);
assert.equal(all.career.diplomas, 22);
assert.equal(all.debt, 0);
assert.ok(jobList(all).every(j => !j.disabled));
assert.ok(jobList(all).every(j => careerPath(all, j.id).every(r => r.title && Number.isFinite(r.pay) && r.requirement)));

// Walk every ladder. Begin at the actual first job where possible, then
// transfer earned credentials from the graduated character to test promotion.
let visited = 0;
for (const job of CATALOG) {
  const g = player();
  if (jobs(g)[job.id].disabled) g.papers = copy(all.papers);
  const offer = jobs(g)[job.id];
  act(g, offer);
  assert.equal(g.career.rank, 0, job.id);
  assert.equal(occupation(g), job.ranks[0].n);
  assert.equal(salary(g), offer.pay);
  assert.ok(jobs(g)[job.id].disabled);
  visited++;
  g.papers = copy(all.papers);
  const event = careerEvent(g, { kind: 'project', id: job.id });
  assert.match(event.text, /chance to/);
  assert.ok(event.text.includes(job.project));
  act(g, event.choices[0]);
  assert.equal(g.career.projects, 1);
  while (g.career.rank < job.ranks.length - 1) {
    assert.ok(g.age < 60, job.id + ' stuck');
    ageUp(g);
    act(g, work(g, 'Improve at work'));
    const review = work(g, 'Seek promotion');
    if (!review.disabled) {
      act(g, review);
      assert.equal(occupation(g), job.ranks[g.career.rank].n);
      visited++;
    }
  }
  assert.equal(g.career.promotions, job.ranks.length - 1);
  assert.equal(careerPath(g, job.id).filter(r => r.active).length, 1);
  act(g, work(g, 'Quit this job'));
  const rehire = jobs(g)[job.id];
  assert.equal(rehire.label, job.ranks.at(-1).n);
  act(g, rehire);
  assert.ok(careerSummary(g).length > 0);
}
assert.equal(visited, 542);

const child = player(10);
while (child.age < 16) {
  act(child, study(child, 'Study after school'));
  act(child, study(child, 'Track'));
  assert.ok(study(child, 'Art room').disabled);
  ageUp(child);
}
assert.equal(child.career.awards, 1);
act(child, jobs(child).grocery);
assert.equal(child.career.hours, 12);
ageUp(child); ageUp(child);
assert.ok(child.papers.diploma);
assert.equal(child.career.hours, 40);
assert.ok(child.career.aid > 0);
const g = copy(child);
g.cash = 10000;
act(g, study(g, 'BS in engineering'));
assert.equal(g.cash, 9000);
assert.equal(g.debt, 30400 - g.career.scholarships - 1000);
assert.equal(g.career.hours, 20);
ageUp(g);
const debt = g.debt;
act(g, study(g, 'Pause BS in engineering'));
assert.equal(g.career.hours, 40);
ageUp(g);
act(g, study(g, 'Resume BS in engineering'));
assert.equal(g.career.training.left, 3);
assert.equal(g.debt, debt);
ageUp(g); ageUp(g); ageUp(g);
assert.ok(!g.career.training && g.papers.bachelor && g.papers.engineering);
assert.equal(g.career.hours, 40);
act(g, jobs(g).aerospace);
const base = salary(g);
assert.ok(work(g, 'Negotiate a raise').disabled);
ageUp(g);
act(g, work(g, 'Improve at work'));
assert.ok(work(g, 'Improve at work').disabled);
act(g, work(g, 'Work overtime'));
assert.ok(salary(g) > base);
ageUp(g);
act(g, work(g, 'Negotiate a raise'));
assert.ok(work(g, 'Negotiate a raise').disabled);
while (g.age < 58) ageUp(g);
act(g, work(g, 'Retire'));
const pension = salary(g);
ageUp(g);
assert.equal(g.career.pensionPaid, pension);
act(g, jobs(g).books);
assert.ok(!g.career.retired);
ageUp(g);
assert.equal(g.career.pensionPaid, pension);
act(g, work(g, 'Retire'));
assert.ok(salary(g) >= pension);

for (const bg of BACKGROUND_LIST) {
  const h = player(27, bg, ['biology']);
  assert.equal(h.career.job, bg.start.job || '');
  if (h.bg === 'college') assert.ok(h.papers.science);
  if (bg.start.job) assert.ok(salary(h));
  ageUp(h);
}

// Descriptors survive saves and all option branches log. Reading menus
// cannot advance randomness or alter any part of the saved game.
const kinds = new Set();
for (const state of [player(7), player(13), player(21), player(36), player(41), g]) {
  if (state.age === 36) act(state, study(state, 'BS in computing'));
  if (state.age === 41) act(state, jobs(state).cinema);
  for (let seed = 1; seed <= 90; seed++) {
    state.seed = seed;
    const snapshot = copy(state);
    const info = careerInfo(state);
    assert.ok(!info.join('').match(/undefined|NaN/));
    educationActions(state); workActions(state); careerSummary(state);
    const d = pickCareer(state);
    assert.deepEqual(state, snapshot);
    if (!d) continue;
    kinds.add(d.kind);
    assert.deepEqual(pickCareer(copy(state)), copy(d));
    const event = careerEvent(state, d);
    assert.deepEqual(state, snapshot);
    for (let i = 0; i < event.choices.length; i++) {
      const saved = copy(snapshot);
      const reopened = careerEvent(saved, copy(d));
      assert.deepEqual(saved, snapshot);
      assert.equal(reopened.text, event.text);
      act(saved, reopened.choices[i]);
      if (!i) act(state, event.choices[i]);
    }
  }
}
assert.deepEqual([...kinds].sort(), ['elementary', 'fair', 'project', 'retirement', 'secondary', 'study', 'work']);
console.log('Career checks passed · ' + CATALOG.length + ' tracks · ' + visited + ' ranks · ' + completed + ' programs · ' + kinds.size + ' event decks');
