import assert from 'node:assert/strict';
import { CATALOG } from '../careerCatalog.js';
import { pickMentor } from '../mentors.js';
import { newLife } from '../life.js';
import { jobList, careerInfo, careerEvent, careerSummary, tickCareer, pickCareer,
  salary, workActions, educationActions } from '../careers.js';

const copy = g => JSON.parse(JSON.stringify(g));
function start(seed, job, papers = {}) {
  const g = newLife({ seed, bg: 'own', age: 20, capital: 65000 });
  g.papers = { ...g.papers, ...papers };
  const start = jobList(g).find(a => a.id === job);
  assert.ok(start && !start.disabled);
  start.apply();
  return g;
}
function year(g) { g.age++; g.year++; tickCareer(g); }
function choose(g, d, index) {
  const snapshot = copy(g);
  const prompt = careerEvent(g, d);
  const saved = copy(g);
  const duplicate = careerEvent(saved, copy(d));
  assert.deepEqual(copy(g), snapshot);
  assert.deepEqual(copy(saved), snapshot);
  assert.equal(prompt.title, duplicate.title);
  assert.equal(prompt.text, duplicate.text);
  assert.ok(prompt.text && !/undefined|NaN/.test(prompt.text));
  assert.ok(prompt.choices[index] && !prompt.choices[index].disabled);
  const count = g.log.length;
  prompt.choices[index].apply();
  duplicate.choices[index].apply();
  assert.ok(g.log.length > count);
  assert.deepEqual(copy(saved), copy(g));
  assert.ok(!/undefined|NaN/.test(JSON.stringify(careerSummary(g))));
}
function advanceTo(g, scene) {
  for (let i = 0; i < 40; i++) {
    year(g);
    const d = pickCareer(g);
    if (!d) continue;
    if (d.kind === 'mentor' && d.scene === scene) return d;
    // Decline unsolicited transfers so the current story can finish.
    choose(g, d, d.scene === 'offer' ? 1 : 0);
  }
  assert.fail('No ' + scene + ' for ' + g.career.job);
}
const internship = start(79, 'grocery');
educationActions(internship).find(x => x.label === 'BS in computing').apply();
educationActions(internship).find(x => x.label === 'Game development internship').apply();
assert.ok(jobList(internship).find(x => x.id === 'gamedesign').disabled);
assert.ok(!educationActions(internship).some(x => x.group === 'Internships'));
for (let i = 0; i < 4; i++) year(internship);
jobList(internship).find(x => x.id === 'gamedesign').apply();
assert.equal(internship.career.rank, 1);
assert.equal(internship.career.hours, 40);
const employee = start(79, 'tech');
educationActions(employee).find(x => x.label === 'BS in computing').apply();
educationActions(employee).find(x => x.label === 'Computers internship').apply();
for (let i = 0; i < 4; i++) year(employee);
assert.equal(employee.career.rank, 1);
assert.equal(employee.career.promotions, 1);
assert.equal(employee.career.inRank, 0);

// Every track supports a recurring pair. Cover each local situation,
// every route, both choices in each assignment, and all six endings.
const credentials = { driver: 1, foodhandler: 1, guard: 1, seller: 1, medicine: 1,
  ...Object.fromEntries(CATALOG.filter(j => j.degree).map(j => [j.degree, 1])) };
const scenes = new Set(), ends = new Set();
for (let i = 0; i < CATALOG.length; i++) {
  const job = CATALOG[i];
  const g = start(317 + i, job.id, credentials);
  for (let k = 0; k < 3; k++) year(g);
  const meet = pickMentor(g, () => []);
  assert.equal(meet.scene, 'meet');
  assert.notEqual(meet.guide, meet.peer);
  choose(g, meet, i % 3);
  const record = g.career.circle.tracks[job.id];
  assert.ok(careerInfo(g).some(s => s.includes(record.name)));
  year(g);
  const assignment = pickMentor(g, () => []);
  scenes.add(careerEvent(g, assignment).title);
  choose(g, assignment, i % 2);
  assert.equal(record.stage, 2);
  year(g);
  g.career.perf = i % 4 === 0 ? 8 : 100;
  const end = pickMentor(g, () => []);
  choose(g, end, i % 2);
  assert.equal(record.stage, 3);
  assert.ok(record.outcome);
  ends.add(record.outcome);
  assert.ok(careerSummary(g).join(' ').includes(record.name));
}
assert.equal(scenes.size, 20);
assert.equal(ends.size, 7);

// Through the public API, request a referral. Pay must match the offer,
// preserve prior pension and history, and use only eligible positions.
for (const route of [0, 1, 2]) {
  const g = start(600 + route, 'grocery');
  choose(g, advanceTo(g, 'meet'), route);
  choose(g, advanceTo(g, 'assignment'), 0);
  choose(g, advanceTo(g, 'ending'), route === 1 ? 0 : 1);
  const contact = g.career.circle.tracks.grocery;
  assert.equal(contact.trust, 5);
  const refer = workActions(g).find(a => a.label.endsWith('for a referral'));
  assert.ok(refer && !refer.disabled);
  refer.apply();
  year(g);
  const d = pickCareer(g);
  assert.equal(d.scene, 'offer');
  assert.equal(d.source, contact.name);
  assert.ok(!jobList(g).find(a => a.id === d.offer.id).disabled);
  assert.ok(d.offer.id !== 'grocery');
  const pension = g.career.pension, before = g.cash;
  const same = copy(g);
  choose(same, d, 1);
  assert.equal(same.career.job, 'grocery');
  assert.ok(same.cash > before);
  const review = copy(g);
  choose(review, d, 2);
  assert.equal(review.career.job, 'grocery');
  assert.ok(review.career.perf >= g.career.perf);
  choose(g, d, 0);
  assert.equal(g.career.pension, pension);
  assert.equal(g.career.history.grocery, 0);
  assert.equal(g.career.circle.changes, 1);
  assert.equal(g.cash - before, d.offer.bonus);
  assert.equal(salary(g), d.offer.pay);
  assert.equal(g.career.circle.request, '');
  assert.ok(jobList(g).find(a => a.id === 'grocery').disabled === '');
}
const top = start(215, 'doctor', { medicine: 1 });
top.career.rank = 3;
top.career.raise = 30;
top.career.circle.request = 'doctor';
year(top);
const stay = pickCareer(top);
assert.equal(stay.scene, 'stay');
choose(top, stay, 0);
assert.equal(top.career.job, 'doctor');
console.log('Workplace stories passed · ' + CATALOG.length + ' tracks · ' + scenes.size + ' assignments · ' + ends.size + ' endings · internships and referral follow-ups');
