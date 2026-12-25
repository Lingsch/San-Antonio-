import assert from 'node:assert/strict';
import { plan } from '../planner.js';
import { CATALOG } from '../careerCatalog.js';
import { educationActions, initCareer, jobList, occupation, tickCareer, workActions } from '../careers.js';

function player(age = 18, cash = 0) {
  const g = { age, year: 2026, seed: 340, bg: 'birth', trait: 'kind', cash, debt: 0,
    health: 65, smarts: 55, charm: 57, joy: 52, log: [], skills: {}, papers: {}, stats: { earned: 0, spent: 0 } };
  initCareer(g);
  return g;
}
function year(g) { g.age++; g.year++; tickCareer(g); }
function act(g, a) {
  assert.ok(a && !a.disabled, JSON.stringify(a));
  const count = g.log.length;
  a.apply();
  assert.ok(g.log.length > count);
}
function school(g, id) { act(g, educationActions(g).find(a => a.courseId === id)); }
function job(g, id) { act(g, jobList(g).find(a => a.id === id)); }
function work(g, label) { act(g, workActions(g).find(a => a.label === label)); }
function read(g, id) {
  const before = JSON.stringify(g);
  const p = plan(g, id);
  assert.equal(JSON.stringify(g), before, 'reading a plan must be pure');
  assert.ok(p.name && p.role && p.steps.length);
  for (const s of p.steps) {
    assert.equal(typeof s.done, 'boolean');
    assert.ok(s.title && s.detail && !/undefined|NaN|\[object Object\]/.test(s.title + s.detail));
  }
  if (p.action) {
    assert.equal(typeof p.action.apply, 'function');
    assert.ok(!p.action.disabled);
  }
  return p;
}

let paid = 0, placements = 0, courses = 0, promotions = 0;
for (const target of CATALOG) {
  const g = player(15);
  assert.equal(read(g, target.id).action, null);
  for (;g.age < 55;) {
    for (let moves = 0; moves < 3; moves++) {
      const p = read(g, target.id);
      const a = p.action;
      if (!a) break;
      if (a.courseId) courses++;
      if (a.internshipFor) placements++;
      if (a.group === 'Seasonal jobs') paid++;
      if (a.label === 'Seek promotion') promotions++;
      act(g, a);
    }
    if (g.career.job === target.id && g.career.rank === target.ranks.length - 1) break;
    year(g);
  }
  const p = read(g, target.id);
  assert.equal(g.career.job, target.id);
  assert.equal(occupation(g), p.role, target.id + ' stalled ' + JSON.stringify(p.steps));
  assert.equal(p.action, null);
  assert.ok(p.steps.every(s => s.done), target.id + ' unfinished ' + JSON.stringify(p.steps));
}
assert.ok(paid > 0 && placements > 0 && courses > 0 && promotions > 0);

const child = player(16, 200);
assert.equal(read(child, 'grocery').action.id, 'grocery');
assert.equal(read(child, 'police').action.courseId, 'driver');
assert.equal(read(child, 'doctor').action, null);
act(child, read(child, 'grocery').action);
assert.ok(read(child, 'grocery').steps.some(s => s.title.includes('18')));
assert.equal(read(child, 'grocery').action.label, 'Improve at work');

const college = player(20, 24000);
assert.equal(read(college, 'doctor').action.courseId, 'science');
school(college, 'arts');
assert.ok(read(college, 'doctor').steps.some(s => s.title.includes('fine arts')));
assert.equal(read(college, 'doctor').action, null);
year(college);
act(college, educationActions(college).find(a => a.label.startsWith('Pause ')));
assert.equal(read(college, 'doctor').action.courseId, 'arts');
act(college, read(college, 'doctor').action);
for (let i = 0; i < 3; i++) year(college);
assert.equal(read(college, 'doctor').action.courseId, 'medicine');
assert.equal(read(college, 'lawyer').action.id, 'lawyer');
school(college, 'law');
while (college.career.training) year(college);
assert.equal(read(college, 'lawyer').action.label, 'Associate');

const advanced = player(18, 3500);
school(advanced, 'computing');
assert.equal(read(advanced, 'gamedesign').action.internshipFor, 'gamedesign');
act(advanced, read(advanced, 'gamedesign').action);
assert.ok(read(advanced, 'gamedesign').steps.some(s => s.title === 'Apply as Gameplay programmer'));
assert.ok(!read(advanced, 'data').steps.some(s => s.title.includes('internship')));
while (advanced.career.training) year(advanced);
assert.equal(read(advanced, 'gamedesign').action.label, 'Gameplay programmer');
act(advanced, read(advanced, 'gamedesign').action);
work(advanced, 'Quit this job');
assert.equal(read(advanced, 'gamedesign').action.label, 'Gameplay programmer');

const completed = player();
job(completed, 'grocery');
assert.equal(read(completed, 'grocery').action.label, 'Improve at work');
year(completed);
work(completed, 'Improve at work');
assert.equal(read(completed, 'grocery').action.label, 'Seek promotion');
assert.equal(plan(completed, 'missing').action, null);
console.log('Career plans passed · ' + CATALOG.length + ' careers from age 15 · ' + courses + ' courses · ' + placements + ' internships · ' + promotions + ' promotions · ' + paid + ' tuition-funding jobs');
