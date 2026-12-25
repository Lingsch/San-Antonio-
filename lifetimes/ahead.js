import { plan } from './planner.js';
import { roll } from './kit.js';
import { birthday, choose, encounter, heirs } from './life.js';
import { educationActions, jobList, workActions } from './careers.js';
import { contacts, personActions, socialActions } from './relationships.js';
import { housing, business, funds } from './household.js';
import { hobby, wellness, community, travel, interests } from './activities.js';

export const routes = {
  balanced: 'A little of everything',
  family: 'Family first',
  ambition: 'Career and money',
  arts: 'Creative life',
};
const open = (list) => list.filter((x) => !x.disabled);
const first = (list, pattern) => open(list).find((c) => pattern.test(c.label));
// No special rewards for fast play. Follow the same eligibility rules and
// payment schedules as the player. Never changes a save slot or picks an heir.
export function suggested(g, mode = 'balanced') {
  let r = roll(g, 'ahead:' + mode + ':' + g.actions);
  const c = g.career,
    care = wellness(g);
  if (g.condition || g.health < 50) return care[0];
  if (g.joy < 39) return care[2];
  if (g.target && g.age >= 15 && g.age < 65) {
    const planned = plan(g, g.target).action;
    if (planned && !planned.disabled) return planned;
  }
  if (g.age < 5) return r.pick([...care, ...educationActions(g)]);
  if (g.age < 18 && c.grade < 94 && g.actions === 3) return educationActions(g)[0];
  if (g.age >= 65 && c.job && c.pension > 11000 && r.is(0.55)) return first(workActions(g), /^Retire/);
  const student =
    !g.target &&
    g.age >= 18 &&
    g.age < 24 &&
    !c.training &&
    c.diplomas === 0 &&
    (!c.job || c.hours < 25) &&
    !c.retired &&
    r.is(mode === 'ambition' ? 0.7 : 0.15);
  if (student) {
    const entry = r.pick(open(educationActions(g)).filter((x) => /College|Career training/.test(x.group)));
    if (entry) return entry;
  }
  if (g.age >= 18 && !c.job && !c.retired) {
    const jobs = open(jobList(g))
      .filter((j) => j.pay > 10500)
      .sort((a, b) => b.pay - a.pay);
    if (jobs.length) return r.pick(jobs.slice(0, mode === 'ambition' ? 4 : 35));
  }
  if (c.job && c.hours === 20 && g.age >= 18 && !c.training) return first(workActions(g), /^Work full time/);
  let work = workActions(g);
  const growth = first(work, /^Seek promotion/) || first(work, /^Negotiate/);
  if (growth && r.is(mode === 'ambition' ? 0.9 : 0.36)) return growth;
  if (c.job && c.perf < 69 && r.is(0.4)) {
    const improve = first(work, /Improve at work/);
    if (improve) return improve;
  }
  if (g.cash >= 70000 && !g.house.value && g.age < 70) return housing(g, g.area)[g.cash < 145000 ? 3 : 4];
  if (mode === 'ambition' && g.cash > 30000 && (!g.shop || g.shop.level < 5) && g.age >= 18 && g.age < 65) {
    const start = business(g);
    if (!g.shop) return r.pick(open(start));
    if (!start[0].disabled) return start[0];
  }
  const people = contacts(g).filter((p) => !p.dead),
    partner = people.find((p) => p.partner),
    social = socialActions(g);
  if (g.age >= 20 && g.age <= 55 && r.is(mode === 'family' ? 0.72 : 0.17)) {
    if (!partner) {
      const meet = r.pick(open(social).filter((x) => /^Meet /.test(x.label)));
      if (meet) return meet;
    } else {
      const date = personActions(g, partner.id),
        marry = first(date, /Propose/);
      if (marry) return marry;
      if (heirs(g).length < (mode === 'family' ? 3 : 1)) {
        const child = first(social, /Welcome a baby|Adopt a child/);
        if (child) return child;
      }
      if (!partner.spouse || partner.bond < 80) return open(date)[0];
    }
  }
  if (people.length && r.is(mode === 'family' ? 0.5 : 0.18)) {
    const a = open(personActions(g, r.pick(people).id)).filter((c) => !c.confirm);
    if (a.length) return a[0];
  }
  if (g.age >= 18 && g.cash > 60000 && r.is(0.13)) return open(funds(g))[1];
  if (r.is(mode === 'arts' ? 0.68 : 0.24)) {
    const h = hobby(g, roll(g, 'interest').is(0.12) ? r.int(interests.length) : g.seed % interests.length);
    return !h[2].disabled && r.is(0.35) ? h[2] : !h[1].disabled ? h[1] : h[0];
  }
  let a = [...care, ...travel(g), ...educationActions(g).filter((x) => !x.confirm && g.age < 18 && !x.group)];
  if (g.age >= 8) a.push(...community(g).slice(0, 4));
  return r.pick(open(a));
}
export function advance(g, years, mode = 'balanced') {
  const target = g.age + years;
  while (!g.ended && g.age < target) {
    while (g.queue.length) {
      const event = encounter(g),
        r = roll(g, 'event:' + g.queue.length + mode),
        choices = open(event.choices);
      const decision =
        g.queue[0].source === 'people' && r.is(mode === 'family' ? 0.9 : 0.63) ? choices[0] : r.pick(choices);
      if (!choose(g, decision)) throw Error('Unresolved choice in ' + event.title);
    }
    const take = roll(g, 'tempo').among(1, 3);
    for (let i = 0; i < take && g.actions > 0; i++) {
      if (!choose(g, suggested(g, mode))) break;
    }
    if (!birthday(g)) throw Error('Cannot advance this year');
  }
  return g;
}
