// Family, friends and the people who remember to call first.
// All durable state lives in g.people. A pending card stores identifiers,
// never functions. Reopening a save leaves the invitation on the same page.
import { firstName, randomName, isKnown } from '../people/names.js';
import { WRITTEN } from '../people/data/written.js';
import { BACKGROUNDS } from '../people/data/backgrounds.js';
import { HOBBY } from '../people/data/likes.js';
import { SKILLS } from '../people/data/skills.js';
import { OUTINGS, outingFor } from '../twooneoh/js/outingdata.js';
import { change, clamp, log, money, roll } from './kit.js';
import { small, early, youngsters, teens, baby, plans, favors, disagreements, interests, birthdayIdeas, milestones, habitCall } from './kinScenes.js';
import { joint, jointIdea, projectScene } from './kinProjects.js';
import { groupActions, tickGroups, groupEvent, groupSummary } from './kinGroups.js';

const familiar = {
  airforce: { danny_ruiz: 'friend', mrs_alderete: 'neighbor' },
  newintown: { cousin_beto: 'cousin', mrs_zepeda: 'neighbor' },
  college: { mom_celia: 'parent', dad_arturo: 'parent' },
  prison: { dina: 'friend' },
  heir: { brother_rene: 'sibling', chole: 'friend' },
  rookie: { partner_vic: 'colleague' },
  doctor: { nurse_gloria: 'colleague' },
  musician: { tia_connie: 'aunt', chema: 'mentor' },
  rancher: { sister_ruth: 'sibling' },
  organizer: { sister_pilar: 'mentor' },
  pilot: { old_betty: 'mentor' },
  driver: { suzy: 'friend', marisol_vega: 'neighbor' }
};
const roles = {
  grandparent: ['Grandmother', 'Grandfather'], parent: ['Mother', 'Father'],
  sibling: ['Sister', 'Brother'], nibling: ['Niece', 'Nephew'], cousin: ['Cousin'],
  aunt: ['Aunt', 'Uncle'], child: ['Daughter', 'Son'], grandchild: ['Granddaughter', 'Grandson'],
  neighbor: ['Neighbor'], friend: ['Friend'], partner: ['Partner'], ex: ['Former partner'],
  mentor: ['Mentor'], colleague: ['Colleague'], guardian: ['Guardian']
};
const jobWords = {
  garden: 'garden center', reading: 'library', writing: 'newspaper', games: 'computer shop',
  music: 'record shop', photos: 'photo studio', dogs: 'animal shelter', sewing: 'tailor shop',
  trains: 'railroad museum', cooking: 'bakery', cars: 'garage', hiking: 'parks office',
  painting: 'art studio', grilling: 'barbecue stand', basketball: 'rec center', birds: 'nature center'
};
const job = p => jobWords[p.hobby] || 'community center';
const hobbies = Object.keys(interests);
const kidsHobbies = ['dogs', 'painting', 'reading', 'basketball', 'birds', 'chess', 'games', 'trains', 'music', 'garden', 'writing'];
const family = p => ['parent', 'grandparent', 'guardian', 'aunt', 'cousin', 'sibling', 'nibling', 'partner', 'child', 'grandchild'].includes(p.kind);
const category = p => family(p) ? 'family' : 'people';
const living = g => g.people.list.filter(p => !p.dead);
const byId = (g, id) => g.people.list.find(p => p.id === id);
const partner = g => living(g).find(p => p.kind === 'partner');
const pals = g => living(g).filter(p => p.kind === 'friend');
const together = (g, p) => g.age - (p.married ?? p.since);
const young = (g, p) => Math.min(g.age, p.age);
const years = n => n === 1 ? '1 year' : n + ' years';
const count = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
const named = p => p.nickname || p.first;
const groupTools = { family, named, record, makeFriend };
const role = p => {
  if (p.kind === 'partner' && p.married != null) return p.sex === 'f' ? 'Wife' : 'Husband';
  if (p.kind === 'friend' && p.bond >= 80 && !p.rift) return 'Close friend';
  if (p.kind === 'ex' && p.married != null) return 'Former spouse';
  const pair = roles[p.kind];
  return pair[p.sex === 'f' ? 0 : 1] || pair[0];
};
const who = p => family(p) ? 'my ' + role(p).toLowerCase() + ' ' + named(p) : named(p);
const skill = (key, amount = 3) => ({ skills: { [key]: amount } });
const skillName = key => SKILLS[key]?.n || key;
const pick = (label, desc, apply, disabled = '', confirm) => ({ label, desc, disabled, apply, ...(confirm ? { confirm } : {}) });
const canPay = (g, dollars) => g.cash < dollars ? 'Needs ' + money(dollars) + ' in cash.' : '';

function record(g, p, line) {
  p.history.push(g.year + ' · ' + line);
  if (p.history.length > 12) p.history.splice(1, 1);
}

function note(g, p, text, major = false) {
  record(g, p, text);
  log(g, category(p), text, major);
}

function add(g, kind, age, given = {}) {
  const s = g.people;
  const id = 'p' + (s.list.length + 1);
  const r = roll(g, 'kin:' + id + ':' + kind);
  const sex = given.sex || r.pick(['f', 'm']);
  let first = given.first || given.name?.split(' ')[0];
  let last = given.last || given.name?.slice(first.length + 1);
  if (!first) {
    const n = randomName(r, sex);
    last ||= n.last;
    for (let i = 0; i < 60; i++) {
      first = firstName(n.b, sex, age, r);
      if (first !== g.first && !isKnown(first, last) && !s.list.some(p => p.first === first && (p.last === last || i < 24))) break;
      if (i === 59) { first = n.first; last = n.last; }
    }
  }
  const hobby = Object.hasOwn(interests, given.hobby) ? given.hobby : r.pick(age < 16 ? kidsHobbies : hobbies);
  const p = {
    id, kind, first, last: last || '', name: given.name || (first + ' ' + (last || '')).trim(), sex,
    age, met: g.age, bond: given.bond ?? r.among(54, 72), hobby, visits: 0, invites: 0,
    history: [], lastVisit: g.age, support: given.support || 0, end: Math.max(age + r.among(4, 10), r.among(75, 102)),
    ...given
  };
  p.hobby = hobby;
  if (given.history) p.history = given.history.slice().reverse().slice(-12);
  if ((kind === 'sibling' || kind === 'child') && age < 35) p.familyAt = r.is(.72) ? r.among(Math.max(23, age + 1), 38) : 0;
  if (kind === 'friend') s.friends++;
  s.list.push(p);
  return p;
}

function makeFriend(g, options = {}) {
  const r = roll(g, 'pal:' + g.people.list.length);
  const age = g.age < 18 ? g.age : clamp(g.age + r.among(-7, 7), 18, 104);
  return add(g, 'friend', age, { bond: r.among(42, 54), peer: true, ...options });
}

export function initPeople(g, lineage = null) {
  const s = g.people = { list: [], tick: g.age, invited: 0, went: 0, meetings: 0, friends: 0,
    weddings: 0, reunions: 0, yearsPaired: 0, visits: 0, helped: 0, given: 0,
    firstCall: g.age + 1, lastCall: g.age - 2, nextSibling: 0, nextFamilyPlan: 0 };
  const r = roll(g, 'household');
  if (lineage) {
    const p = add(g, 'parent', lineage.parentAge, { name: lineage.parentName, sex: lineage.parentSex,
      dead: true, bond: lineage.bond ?? 84, lost: g.age, hobby: lineage.hobby, inherited: true,
      history: (lineage.history || []).map(line => 'From ' + lineage.parentName + '’s journal · ' + line) });
    record(g, p, 'I carry a little of ' + named(p) + ' with me.');
    const other = lineage.coParent;
    if (other) add(g, 'parent', other.age, { name: other.name, sex: other.sex, dead: !!other.dead, bond: 76, hobby: other.hobby });
    for (const sib of lineage.siblings || []) add(g, 'sibling', sib.age, { name: sib.name, sex: sib.sex || r.pick(['m', 'f']), bond: sib.bond ?? 68, hobby: sib.hobby });
    for (const child of lineage.children || []) if (!child.dead) {
      add(g, 'child', child.age, { name: child.name, sex: child.sex || r.pick(['m', 'f']), bond: 79,
        support: child.support || 0, hobby: child.hobby, adopted: !!child.adopted });
    }
    if (g.age < 18 && (!other || other.dead)) add(g, 'aunt', r.among(34, 58), { bond: 85, guardian: true, last: g.last });
    add(g, 'cousin', Math.max(0, g.age + r.among(-3, 5)), { bond: 68 });
  } else {
    // Keep the original cast and the history chosen on the background form.
    // The same named person can be a teacher, a close friend or a coworker.
    const answers = (BACKGROUNDS[g.bg]?.sections || []).map((section, i) => section.answers.find(a => a.id === g.answers?.[i]));
    for (const [key, kind] of Object.entries(familiar[g.bg] || {})) {
      const w = WRITTEN[key];
      if (key === 'dina' && !g.answers?.includes('dina')) continue;
      const age = kind === 'parent' ? Math.max(g.age + 18, w.age) : key === 'sister_ruth' ? g.age + 2 : w.age;
      const bonus = answers.reduce((sum, a) => sum + (a?.fx?.like?.[key] || 0), 0);
      const connection = key === 'nurse_gloria' && g.answers?.includes('friend') ? 'friend' :
        key === 'nurse_gloria' && g.answers?.includes('teacher') ? 'mentor' :
        key === 'marisol_vega' && g.answers?.includes('brother') ? 'guardian' : kind;
      const nickname = w.nick?.replace(/^Tía /, '') || '';
      const name = (nickname ? w.first + ' “' + nickname + '”' : w.first) + ' ' + w.last;
      const p = add(g, connection, age, { name, first: w.first, last: w.last, nickname, sex: w.sex, hobby: w.likes?.hobby, original: key,
        bond: clamp((kind === 'parent' ? 76 : r.among(58, 74)) + bonus) });
      if (key === 'sister_ruth' && g.answers?.includes('fight')) {
        p.rift = { age: g.age, issue: 2 };
        record(g, p, 'Ruth and I only talked through notes on the refrigerator.');
      }
      if (key === 'marisol_vega' && connection === 'guardian') record(g, p, 'Marisol took me in when I was eleven. She still sets my place at the table.');
      if (key === 'nurse_gloria' && connection === 'mentor') record(g, p, 'Gloria taught me half of what I know.');
    }
    if (!s.list.some(p => p.kind === 'parent') && g.age <= 62 && !['heir', 'rancher'].includes(g.bg)) {
      const age = g.age + r.among(22, 32);
      add(g, 'parent', age, { sex: 'f', last: g.last, bond: 84 });
      add(g, 'parent', age + r.among(-3, 5), { sex: 'm', last: g.last, bond: 80 });
    }
    if (!s.list.some(p => p.kind === 'sibling') && r.is(.62)) add(g, 'sibling', g.age + r.among(1, 6), { last: g.last });
    if (!s.list.some(p => p.kind === 'cousin')) add(g, 'cousin', g.age + r.among(0, 4), { bond: 63 });
    if (g.age < 18) {
      add(g, 'grandparent', g.age + r.among(49, 62), { last: g.last, bond: 76 });
      add(g, 'aunt', g.age + r.among(20, 36), { bond: 66 });
      if (r.is(.67)) s.nextSibling = g.age + r.among(2, 6);
    }
  }
  if (g.age >= 5 && !pals(g).length) makeFriend(g, { bond: 66 });
  return s;
}

function spend(g, p, points, deltas = {}, support = 1) {
  const s = g.people;
  p.lastVisit = g.age;
  p.visits++;
  s.visits++;
  p.bond = clamp(p.bond + points + (g.trait === 'kind' ? 2 : 0));
  if (p.kind === 'child' && p.age < 18) p.support = clamp(p.support + support);
  change(g, deltas);
}

function remember(g, p, outcome, preface) {
  const was = p.bond;
  spend(g, p, 10, { joy: 4, ...skill(outcome.skill, 4) });
  p.memory = outcome.memory;
  p.lastLine = outcome.line;
  p.follow = outcome.follow || '';
  p.callbackAfter = g.age + 1;
  p.anchor ??= outcome.memory;
  note(g, p, preface + ' ' + outcome.line, p.kind === 'friend' && was < 80 && p.bond >= 80);
}

function crowd(g, p, reunion = false, relativesOnly = reunion) {
  const s = g.people;
  if (reunion) s.reunions++;
  for (const q of living(g)) {
    if (q.id === p?.id || q.kind === 'ex' || q.rift || q.quiet || (relativesOnly && !family(q))) continue;
    q.bond = clamp(q.bond + 5);
    q.lastVisit = g.age;
    if (q.kind === 'child' && q.age < 18) q.support++;
  }
}

function farewell(g, p) {
  p.dead = true;
  p.lost = g.age;
  delete p.rift;
  delete p.later;
  const was = p.kind === 'partner';
  const active = g.people.project?.id === p.id;
  const memory = p.anchor ? ' I keep thinking about ' + p.anchor + '.' :
    active ? ' I kept the notes from the project we started.' : '';
  if (active) g.people.project = null;
  const text = 'I said goodbye to ' + who(p) + ', who died peacefully at ' + p.age + '.' + memory;
  change(g, { joy: was ? -8 : p.bond >= 70 ? -4 : -2 });
  note(g, p, text, true);
  if (was || p.bond >= 60) g.people.loss = p.id;
}

function parenthood(g, p) {
  const kind = p.kind === 'child' ? 'grandchild' : 'nibling';
  const youngest = add(g, kind, 0, { last: p.last, parent: p.id, bond: 62 });
  note(g, p, named(p) + ' welcomed a baby. I met my new ' + role(youngest).toLowerCase() + ', ' + named(youngest) + '.', true);
  record(g, youngest, 'We met on the day ' + named(p) + ' brought the baby home.');
  change(g, { joy: 4 });
}

function milestone(g, p) {
  const n = named(p);
  let line;
  if (p.age === 1) line = n + ' learned to wave. Now we wave from opposite ends of the couch.';
  if (p.age === 5) line = 'I walked ' + n + ' into kindergarten. The name on the cubby was spelled right.';
  if (p.age === 10) line = 'I helped ' + n + ' set up a display about ' + interests[p.hobby][0].toLowerCase() + ' for the school fair.';
  if (p.age === 16) line = n + ' got a first Saturday job at the ' + job(p) + '. I got to see the first pay stub.';
  if (p.age === 18) {
    p.path = p.support >= 8 ? 'scholarship' : p.support >= 4 || p.savings ? 'college' : 'apprenticeship';
    const path = p.path === 'scholarship' ? 'a scholarship letter came in the mail' :
      p.path === 'college' ? 'we picked out classes at the community college' : 'an apprenticeship starts on Monday';
    line = 'I watched ' + n + ' graduate. A week later, ' + path + '.' + (p.savings ? ' We put ' + money(p.savings) + ' in a new account for ' + n + '.' : '');
  }
  if (p.age === 22 && p.path) line = p.path === 'apprenticeship' ? 'I helped ' + n + ' get ready for a first full day on the job after finishing training.' :
    'I got a front row seat at ' + n + '’s college graduation.';
  if (p.age === 30) line = n + ' moved into a place with a little yard. I had a hand in planting the first tree.';
  if (p.age === 45) line = n + ' took on a new hire at the ' + job(p) + '. I heard my own advice coming back to me.';
  if (p.age === 65) line = 'I got to help ' + n + ' carry a retirement cake out to the car.';
  if (line) {
    note(g, p, line, [5, 18, 22, 65].includes(p.age));
    change(g, { joy: 2 });
  }
}

function progress(g, p) {
  if (g.age > p.lastVisit + 1 && p.age >= 5 && p.kind !== 'ex') {
    // Routine contact keeps a family from forgetting each other. Deliberate
    // visits make the difference between cordial and very close.
    const floor = p.kind === 'partner' || p.kind === 'child' ? 52 : family(p) ? 40 : 25;
    if (p.bond > floor) p.bond = Math.max(floor, p.bond - (p.rift ? 3 : 1));
  }
  if (p.age === p.familyAt) parenthood(g, p);
  if (p.kind === 'child' || (['grandchild', 'nibling', 'sibling'].includes(p.kind) && p.age === 18)) milestone(g, p);
  if (p.kind === 'partner') {
    g.people.yearsPaired++;
    if (p.married != null && together(g, p) === 1) note(g, p, 'I spent my first wedding anniversary with ' + named(p) + '. We saved the two cards together.', true);
  }
}

// Greetings can arrive even on a year with no decision. The note is tied
// to something this person actually did, or to news of their own.
function hello(g, r) {
  const known = living(g).filter(p => p.kind !== 'ex' && !p.quiet && !p.rift && p.age >= 8 && p.bond >= 38);
  if (!known.length) return;
  const callbacks = known.filter(p => p.follow && g.age >= p.callbackAfter);
  let p, text;
  if (callbacks.length && r.is(.76)) {
    p = r.pick(callbacks);
    text = 'I got a note from ' + named(p) + '. “' + p.follow + '”';
    p.follow = '';
  } else {
    p = r.pick(known);
    const n = named(p);
    const lines = [
      n + ' saved me the last piece of pan dulce. I ate it on the steps.',
      n + ' came by to show me a picture of the biggest dog I’ve ever seen.',
      n + ' remembered my birthday. I got a card with a drawing of my street on the front.',
      n + ' waved me over at the parade. I got a spot right up against the rail.',
      n + ' brought a bag of oranges to share. I kept one in my pocket all afternoon.'
    ];
    if (p.age >= 18 && g.age >= 12) lines.push(
      n + ' called to tell me about a new volunteer shift at the library. I got the full tour over the phone.',
      n + ' came by with a stack of old pictures. I kept the one with the crooked porch.',
      n + ' called just as I sat down for supper. By the time we hung up my beans were cold.'
    );
    if (p.memory) lines.push(n + ' called to ask if I remembered ' + p.memory + '. I did.');
    text = r.pick(lines.filter(line => !g.people.greetings?.includes(line)));
    if (!text) return;
    g.people.greetings = [...(g.people.greetings || []).slice(-6), text];
  }
  p.bond = clamp(p.bond + 3);
  p.lastVisit = g.age;
  note(g, p, text);
}

export function tickPeople(g) {
  const s = g.people;
  if (s.tick >= g.age) return;
  s.tick = g.age;
  s.loss = null;
  const r = roll(g, 'circle');
  const people = living(g);
  for (const p of people) p.age++;
  const oldest = people.filter(p => p.age >= p.end).sort((a, b) => b.age - a.age);
  if (oldest.length) farewell(g, oldest[0]);
  for (const p of people) if (!p.dead) progress(g, p);
  if (s.nextSibling === g.age) {
    const p = add(g, 'sibling', 0, { last: g.last, bond: 70 });
    note(g, p, 'I met my baby ' + role(p).toLowerCase() + ', ' + named(p) + '. The whole family took turns holding the baby.', true);
    s.nextSibling = 0;
  }
  if (g.age === 5 && !pals(g).length) {
    const p = makeFriend(g);
    note(g, p, 'I made a friend at school. ' + named(p) + ' saved me a seat at lunch.', true);
  }
  if (g.age >= 3 && !s.loss && r.is(.28)) hello(g, r);
  tickGroups(g);
}

export function contacts(g) {
  return g.people.list.map(p => {
    const spouse = p.kind === 'partner' && p.married != null;
    const detail = [p.dead ? 'Remembered' : p.age < 3 ? 'Little one' : interests[p.hobby][0]];
    if (p.guardian) detail.push('Guardian');
    if (p.kind === 'partner') detail.push((spouse ? 'Married ' : 'Together ') + (together(g, p) ? years(together(g, p)) : 'this year'));
    if (p.adopted) detail.push('Adopted');
    if (p.kind === 'child' && p.age < 18 && p.savings) detail.push(money(p.savings) + ' set aside');
    if (p.path && p.age >= 18 && p.age < 22) detail.push(p.path === 'apprenticeship' ? 'Apprentice' : 'College');
    if (p.rift) detail.push('Falling out');
    if (p.quiet) detail.push('Calls paused');
    if (g.people.project?.id === p.id) detail.push(joint[g.people.project.key].title + ' · ' + g.people.project.choices.length + '/3');
    if (p.parent) detail.push('Parent is ' + named(byId(g, p.parent)));
    if (p.kind === 'friend' && g.age > p.met) detail.push('Friends for ' + years(g.age - p.met));
    return { id: p.id, name: p.name, first: p.first, last: p.last, hobby: p.hobby, parentId: p.parent || null,
      role: role(p), sex: p.sex, age: p.age, bond: p.bond,
      dead: !!p.dead, kind: p.kind, child: p.kind === 'child', partner: p.kind === 'partner', spouse,
      adopted: !!p.adopted, coParentId: p.coParentId || null, support: p.support, detail: detail.join(' · '),
      history: p.history.slice().reverse(), family: family(p), rift: !!p.rift };
  }).sort((a, b) => Number(a.dead) - Number(b.dead) || Number(b.partner) - Number(a.partner) || b.bond - a.bond);
}

function askOut(g, p) {
  return g.age >= 18 && p.age >= 18 && p.kind === 'friend' && p.peer && !p.rift &&
    !p.quiet && !p.declined && (p.met >= 18 || p.age === g.age) && !partner(g);
}

function date(g, p) {
  p.kind = 'partner';
  p.since = g.age;
  g.people.nextFamilyPlan = g.age + 2;
  spend(g, p, 9, { joy: 7, charm: 2, ...skill('talking') });
  note(g, p, 'I started seeing ' + p.name + '. ' + roll(g, 'meet:' + p.id).pick([
    'We stayed until the café closed and then talked another hour on the sidewalk.',
    'We took the river path twice, once in each direction.',
    'We split an order of enchiladas and each got a dessert.',
    'We both got to the park early. We’d brought the very same paperback.'
  ]), true);
}

function proposeReason(g, p) {
  if (p.rift) return 'Talk things over first.';
  if (g.age <= p.since) return 'Spend a year together first.';
  if (p.bond < 65) return 'Needs a bond of 65.';
  return '';
}

function marry(g, p, invited = false) {
  if (proposeReason(g, p)) return;
  p.married = g.age;
  g.people.weddings++;
  spend(g, p, 12, { joy: 9, charm: 2 });
  crowd(g, p);
  note(g, p, (invited ? 'I said yes. ' : '') + 'I married ' + p.name + '. ' +
    roll(g, 'wedding:' + p.id).pick([
      'There were folding chairs in the yard and a whole table of cakes.',
      'We stepped out of the courthouse into a rain shower. One umbrella was plenty.',
      'We had a little ceremony under a live oak. I kept a leaf in my pocket.',
      'The neighbors strung lights between the houses and we danced in the driveway.'
    ]), true);
}

function part(g, p) {
  const married = p.married != null;
  const shared = living(g).some(q => q.coParentId === p.id && q.age < 18);
  p.kind = 'ex';
  p.split = g.age;
  p.bond = clamp(p.bond - 30);
  delete p.rift;
  delete p.later;
  if (g.people.project?.id === p.id) g.people.project = null;
  change(g, { joy: married ? -6 : -3 });
  note(g, p, ('I ' + (married ? 'divorced ' : 'parted ways with ') + p.name + ' after ' + years(g.age - p.since) + '.').replace(' after 0 years', ' this year') +
    (shared ? ' We worked out a schedule for the kids.' : ' We gave each other some room.'), true);
}

function childReason(g, p, adopted) {
  if (g.age < 18 || (p && p.age < 18)) return 'For adults.';
  if (!adopted && !p) return 'Needs a partner.';
  if (p?.rift) return 'Talk things over first.';
  if (p && g.age === p.since) return 'Spend a year together first.';
  if (p && p.bond < 60) return 'Needs a bond of 60.';
  if (g.people.lastChild === g.age) return 'One new arrival at a time.';
  if (living(g).filter(q => q.kind === 'child' && q.age < 18).length >= 6) return 'Six children still at home.';
  return '';
}

function parentChoice(g, p, adopted) {
  const preview = { ...g, people: { ...g.people, list: g.people.list.slice() } };
  const next = newChild(preview, p, adopted);
  const option = pick(adopted ? 'Adopt a child' : 'Welcome a baby',
    (p ? 'With ' + named(p) : 'As a single parent') + ' · $1,800 a year until age 18',
    first => welcome(g, p, adopted, first), childReason(g, p, adopted),
    (adopted ? 'Adopt a child' : 'Welcome a baby') + (p ? ' with ' + named(p) : ' on your own') + '?');
  option.namePrompt = 'What’s your ' + role(next).toLowerCase() + '’s first name?';
  option.defaultName = next.first;
  return option;
}

function newChild(g, p, adopted) {
  const r = roll(g, 'child:' + g.people.list.length);
  const age = adopted ? r.among(0, clamp(Math.min(g.age, p?.age || g.age) - 18, 0, 9)) : 0;
  return add(g, 'child', age, { adopted, coParentId: p?.id ?? null, last: g.last, bond: 84 });
}

function welcome(g, p, adopted, first) {
  if (childReason(g, p, adopted)) return;
  const q = newChild(g, p, adopted);
  const age = q.age;
  if (typeof first === 'string') {
    const clean = first.normalize('NFC').replace(/[^\p{L}\p{M} '’-]/gu, '').trim().slice(0, 28).trim();
    if (/\p{L}/u.test(clean) && !isKnown(clean, q.last)) {
      q.first = clean;
      q.name = clean + ' ' + q.last;
    }
  }
  g.people.lastChild = g.age;
  g.people.nextFamilyPlan = g.age + 5;
  if (p) spend(g, p, 9, { joy: 3 });
  change(g, { joy: 8 });
  const line = (p ? named(p) + ' and I ' : 'I ') + (adopted ? 'adopted ' : 'welcomed ') + q.name +
    (age ? ', age ' + age : '') + '. ' + (age >= 3 ? 'We put a drawing on the fridge before the day was out.' :
      'I counted every finger on a little hand wrapped around mine.');
  if (p) record(g, p, line);
  note(g, q, line, true);
}

function patch(g, p, reason) {
  delete p.rift;
  p.bond = Math.max(43, p.bond);
  spend(g, p, 14, { joy: 4, charm: 1, ...skill('listening', 5) });
  note(g, p, 'I made up with ' + named(p) + '. ' + reason, true);
}

function host(g, relatives) {
  const s = g.people;
  const r = roll(g, 'party:' + s.reunions);
  const p = r.pick(relatives);
  crowd(g, p, true);
  spend(g, p, 8, { joy: 5, charm: 2, ...skill('planning', 4) });
  const scene = outingFor('picnic', { role: p.kind, event: 'reunion', round: s.reunions }).scene;
  const outcome = r.pick(scene.choices);
  p.memory = outcome.memory;
  p.anchor ??= outcome.memory;
  p.follow = outcome.follow;
  p.callbackAfter = g.age + 1;
  p.lastLine = outcome.line;
  note(g, p, 'I got the family together at the park. ' + named(p) + ' came early to help. ' + outcome.line, s.reunions === 1);
  s.hosted = g.age;
}

export function socialActions(g) {
  const s = g.people;
  const options = [];
  const relatives = living(g).filter(p => family(p) && p.age >= 12 && !p.rift);
  if (g.age < 3) {
    options.push(pick('Story time', 'A visit to the library with family.', () => {
      crowd(g, null, false, true);
      change(g, { joy: 3, smarts: 2, ...skill('reading') });
      log(g, 'family', 'I had a front row seat for story time. I clapped whenever the duck came back.');
    }));
  }
  if (g.age >= 3) {
    options.push(pick(g.age < 5 ? 'Join a playgroup' : 'Make a friend', g.age < 18 ? 'Meet someone your age.' : 'Get to know someone in the neighborhood.', () => {
      const p = makeFriend(g);
      const intro = roll(g, 'new-pal:' + p.id).pick(g.age < 18 ? [
        'We traded stickers on the playground.', 'We made a fort out of two big boxes.', 'We sat together at the library.',
        'We took turns reading the funny pages.', 'We both knew the shortcut across the park.'
      ] : [
        'We both volunteered to bring ice to the neighborhood picnic.', 'We got to talking at the bus stop and nearly missed our ride.',
        'We got paired up at a domino tournament.', 'We reached for the same book at the library.',
        'We got put to work folding chairs after the block party.'
      ]);
      change(g, { joy: 3, charm: 2, ...skill('talking', 4) });
      note(g, p, 'I made a friend, ' + p.name + '. ' + intro, true);
      s.met = g.age;
    }, s.met === g.age ? 'You’ve made a new friend this year.' : ''));
    if (g.age >= 12 && relatives.length >= 2) options.push(pick('Host a family reunion', 'Bring everyone a little closer.', () => host(g, relatives),
      s.hosted === g.age ? 'You’ve hosted this year.' : ''));
  }
  if (g.age < 18) return [...options, ...groupActions(g, groupTools)];
  const p = partner(g);
  if (!p) {
    for (const sex of ['f', 'm']) {
      const label = sex === 'f' ? 'Meet a woman' : 'Meet a man';
      options.push(pick(label, 'Go on a first date and start a relationship.', () => {
        const r = roll(g, 'coffee:' + s.list.length + sex);
        const q = add(g, 'partner', clamp(g.age + r.among(-4, 5), 18, 105), { sex, bond: r.among(48, 62) });
        date(g, q);
      }));
    }
  }
  if (p) options.push(parentChoice(g, p, false));
  options.push(parentChoice(g, p, true));
  return [...options, ...groupActions(g, groupTools)];
}

function sceneGroup(g, p) {
  if (g.age < 3) return small;
  if (p.age < 3) return baby;
  if (young(g, p) < 6) return early;
  if (young(g, p) < 13) return youngsters;
  if (young(g, p) < 18) return teens;
  return null;
}

function visit(g, p) {
  const r = roll(g, 'visit:' + p.id + ':' + p.visits);
  const group = sceneGroup(g, p);
  if (group) {
    const c = r.pick(group);
    const outcome = r.pick(c.options);
    return pick(outcome.label, c.title + ' · ' + skillName(outcome.skill), () => remember(g, p, outcome, 'I spent time with ' + named(p) + '.'));
  }
  const dateNight = p.kind === 'partner';
  const key = r.pick(Object.keys(OUTINGS).filter(k => k !== p.lastOuting));
  const { activity, scene } = outingFor(key, { role: p.kind, visits: p.visits, round: r.int(3) }, p.lastLine);
  const outcome = r.pick(scene.choices);
  return pick((dateNight ? 'Date · ' : '') + activity.n, outcome.t + ' · ' + skillName(outcome.skill), () => {
    p.lastOuting = key;
    remember(g, p, outcome, 'I ' + (dateNight ? 'went on a date with ' : 'spent the afternoon with ') + named(p) + '.');
  });
}

function memorial(g, p) {
  const n = named(p);
  if (g.age < 5) return [pick('Look at a family photo', 'Hear a story about ' + n + '.', () => {
    change(g, { joy: 3, ...skill('listening', 4) });
    note(g, p, 'I heard a family story about ' + n + ' and looked at an old photograph.');
  })];
  const options = [pick('Remember ' + n, 'Save a page in the family album.', () => {
    change(g, { joy: 3, ...skill('writing', 4) });
    p.remembered = g.age;
    const line = p.anchor ? 'I wrote about ' + p.anchor + ' on the page I saved for ' + n + '.' :
      'I spent the afternoon putting together a page of memories of ' + n + '.';
    note(g, p, line);
  }, p.remembered === g.age ? 'A page is already in the album this year.' : '')];
  if (p.inherited && g.age >= 5) {
    const key = HOBBY[p.hobby].skill;
    const interest = interests[p.hobby][0].toLowerCase();
    options.push(pick('Carry on a tradition', 'Keep up your interest in ' + interest + ' · ' + skillName(key), () => {
      p.tradition = g.age;
      change(g, { joy: 5, ...skill(key, 7) });
      note(g, p, 'I took up ' + interest + ' again. I found a page about it in ' + n + '’s journal.', !p.inspired);
      p.inspired = true;
    }, p.tradition === g.age ? 'You’ve kept up the tradition this year.' : ''));
  }
  if (g.age >= 12) options.push(pick('Share a story', 'Gather the family to remember ' + n + '.', () => {
    for (const q of living(g)) if (family(q)) q.bond = clamp(q.bond + 3);
    change(g, { charm: 1, ...skill('storytelling', 4) });
    note(g, p, 'I told a story about ' + n + '. ' + (p.anchor ? 'I started with ' + p.anchor + '.' : 'I felt close to ' + n + ' again for a little while.'));
  }));
  return options;
}

function helpOptions(g, p, actions) {
  const n = named(p);
  if (p.age < 18 && g.age >= 18 && p.kind === 'child') {
    actions.push(pick(p.age < 5 ? 'Read together' : 'Help with school', p.support >= 8 ? 'A scholarship is within reach.' : 'Add 3 support · 8 earns a scholarship at 18.', () => {
      spend(g, p, 8, { joy: 3, smarts: 2, ...skill('reading', 4) }, 3);
      note(g, p, p.age < 5 ? 'I read to ' + n + ' until the words ran together. We picked out a new book for tomorrow.' :
        'I sat beside ' + n + ' at the kitchen table. By supper I was the one asking for help with the homework.');
    }));
    actions.push(pick('Set aside $250', 'A gift when ' + n + ' turns 18.', () => {
      spend(g, p, 5, { joy: 2, cash: -250 }, 2);
      p.savings = (p.savings || 0) + 250;
      note(g, p, 'I set aside $250 for ' + n + '. The account is up to ' + money(p.savings) + '.');
    }, canPay(g, 250)));
  } else if (g.age >= 18 && p.age >= 18 && p.kind !== 'ex') {
    if (g.cash < 250 && p.bond >= 68 && !p.spotted) actions.push(pick('Ask for a hand', n + ' can help once with $200.', () => {
      p.spotted = true;
      spend(g, p, 2, { cash: 200, joy: 2 });
      note(g, p, 'I asked ' + n + ' for a little help. I came home with $200 and a bag of groceries.');
    }));
    actions.push(pick('Lend a hand', 'Give ' + n + ' a day of help.', () => {
      const outcome = roll(g, 'help:' + p.id + p.visits).pick(favors);
      remember(g, p, roll(g, 'what:' + p.id).pick(outcome.options), 'I gave ' + n + ' a hand.');
      g.people.helped++;
    }));
    actions.push(pick('Give $100', 'Help with a bill.', () => {
      spend(g, p, 11, { cash: -100, joy: 3 });
      g.people.given += 100;
      note(g, p, 'I put $100 toward a bill for ' + n + '. We settled on lunch as payment in full.');
    }, canPay(g, 100)));
  }
}

export function personActions(g, id) {
  const p = byId(g, id);
  if (!p) return [];
  if (p.dead) return memorial(g, p);
  const n = named(p);
  const actions = [];
  if (p.quiet) return [pick('Get back in touch', 'Welcome invitations again.', () => {
    p.quiet = false;
    note(g, p, 'I called ' + n + '. We picked up right where we’d left off.');
  })];
  if (p.rift) {
    actions.push(pick('Make amends', 'Talk through what happened.', () => patch(g, p, disagreements[p.rift.issue][2])));
    actions.push(pick('Offer a fresh start', 'Listen first and let ' + n + ' set the pace.', () => patch(g, p, 'We sat out on the steps and talked about the year we’d had.')));
  } else {
    actions.push(visit(g, p));
    if (young(g, p) >= 5) {
      const key = HOBBY[p.hobby].skill;
      const [title, story] = interests[p.hobby];
      actions.push(pick(title, 'Share a favorite pastime · ' + skillName(key), () => {
        spend(g, p, 8, { joy: 3, ...skill(key, 6) }, 2);
        note(g, p, 'I joined ' + n + ' for a favorite pastime. ' + story);
      }));
    }
    if (young(g, p) >= 3) {
      actions.push(pick(p.anchor ? 'Reminisce' : 'Have a heart-to-heart', p.anchor ? 'Remember ' + p.anchor + '.' : 'Get a little closer.', () => {
        spend(g, p, 13, { joy: 4, charm: 1, ...skill('listening', 5) });
        note(g, p, p.anchor ? n + ' and I got to talking about ' + p.anchor + '. I had forgotten the best part.' :
          'I told ' + n + ' something I’d been keeping to myself. It felt good to say it out loud.');
      }));
    } else actions.push(pick('Cuddle up', 'Sit close and look at a picture book.', () => {
      spend(g, p, 10, { joy: 4, ...skill('reading', 3) });
      note(g, p, 'I curled up with ' + n + ' and a picture book about trains.');
    }));
    if (askOut(g, p)) actions.push(pick('Ask for a date', 'Start seeing ' + n + '.', () => date(g, p),
      p.bond < 58 ? 'Needs a bond of 58.' : ''));
    if (p.kind === 'partner' && p.married == null) actions.push(pick('Propose marriage', 'Get married in a small ceremony.', () => marry(g, p), proposeReason(g, p), 'Marry ' + n + '?'));
    const key = jointIdea(g, p);
    if (key) actions.push(pick(joint[key].title, 'Make a plan with ' + n + '. Three visits over the next few years.', () => {
      g.people.project = { key, id: p.id, choices: [], due: g.age + 1 };
      spend(g, p, 6, { joy: 3, ...skill('planning') });
      note(g, p, 'I sat down with ' + n + '. ' + joint[key].opening);
    }));
    helpOptions(g, p, actions);
  }
  if (p.kind === 'partner' && g.age >= 18 && p.age >= 18) {
    const married = p.married != null;
    actions.push(pick(married ? 'Get a divorce' : 'Break up', 'End your relationship with ' + n + '.', () => part(g, p), '', 'End your relationship with ' + n + '?'));
  }
  if (p.kind === 'friend' && g.age >= 12) actions.push(pick('Take some space',
    'Pause calls and invitations from ' + n + '.', () => {
      p.quiet = true;
      delete p.later;
      if (g.people.project?.id === p.id) g.people.project = null;
      note(g, p, 'I asked ' + n + ' for some time to myself.');
    }));
  return actions;
}

// The person calling is chosen before the activity. Recent hosts take a
// turn off when they can, so a spouse can't crowd out siblings and friends.
const occasions = {
  supper: 'Supper’s nearly ready. Come eat with me?',
  picnic: 'I packed a lunch for two. Meet me at the park?',
  catch: 'I’ve got a ball and a patch of shade. Want a game?',
  workshop: 'Could you come over for a bit? I could use a second pair of hands.',
  stroll: 'I’m heading down to the river. Want some company?',
  breakfast: 'I put on extra potatoes. Come have breakfast?',
  game: 'We’re short one for game night. You in?',
  photos: 'I’m taking my camera to the river. Want to take some pictures together?',
  music: 'Come over for a while? I found something you’ll like.'
};

function caller(g, candidates, r) {
  const fresh = candidates.filter(p => p.id !== g.people.lastHost);
  return r.weigh(fresh.length ? fresh : candidates, p => {
    const priority = p.kind === 'child' || p.kind === 'partner' ? 1.55 : p.kind === 'friend' ? 1.3 : 1;
    return (24 + p.bond) * priority / (1 + p.invites * .35);
  });
}

function plan(g, p, r, force = '') {
  const group = sceneGroup(g, p);
  if (group && !force) {
    const round = r.pick(group.map((_, i) => i).filter(i => group[i].title !== g.people.lastYoung));
    return { kind: 'young', round };
  }
  const key = force ? 'picnic' : r.pick(Object.keys(OUTINGS).filter(k =>
    k !== p.lastOuting && k !== g.people.lastActivity && (k !== 'catch' || Math.max(g.age, p.age) < 72)));
  const event = force || '';
  const size = event ? 2 : OUTINGS[key].scenes.length;
  const index = event || key;
  const next = g.people.rounds?.[index];
  return { kind: 'outing', key, event, round: next ?? r.int(size) };
}

export function pickPeople(g) {
  const s = g.people;
  if (g.age < s.firstCall || s.lastCall === g.age) return null;
  const r = roll(g, 'ring:' + s.invited);
  const active = living(g).filter(p => p.kind !== 'ex' && !p.quiet);
  const eligible = active.filter(p => !p.rift && (p.age >= (g.age < 3 ? 14 : 3) || (g.age >= 18 && ['child','grandchild','nibling'].includes(p.kind))));
  const adults = eligible.filter(p => p.age >= 18);
  const other = partner(g);
  const card = (p, data) => ({ age: g.age, seq: s.invited, id: p?.id || null, ...data });
  if (s.loss && g.age >= 6 && adults.length) return card(caller(g, adults, r), { kind: 'comfort', loss: s.loss });
  if (other && !other.rift && other.married != null && together(g, other) > 0 && together(g, other) % 5 === 0) {
    return card(other, { kind: 'anniversary' });
  }
  const waiting = active.find(p => p.rift && p.rift.age < g.age);
  if (waiting) return card(waiting, { kind: 'repair' });
  const again = eligible.find(p => p.later && p.later < g.age);
  if (again) return card(again, { ...plan(g, again, r), again: true });
  const project = s.project;
  if (project && project.due <= g.age) {
    const host = eligible.find(p => p.id === project.id);
    if (host) return card(host, { kind: 'joint', project: project.key, step: project.choices.length });
  }
  const birthday = [5, 10, 16, 18, 21, 30, 40, 50, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105].indexOf(g.age);
  if (birthday >= 0 && adults.length && (g.age <= 65 || g.age % 10 === 0 || r.is(.4))) {
    const host = caller(g, adults, r);
    const index = birthday % (birthdayIdeas.length + 2);
    return card(host, index < birthdayIdeas.length ? { kind: 'birthday', round: index } : plan(g, host, r, 'mine'));
  }
  if (other && !other.rift && other.married == null && !other.keepDating && g.age >= (other.askAgain || 0) &&
    !proposeReason(g, other) && (together(g, other) >= 3 || r.is(.38))) return card(other, { kind: 'proposal' });
  if (other && !s.noMore && s.nextFamilyPlan <= g.age && !childReason(g, other, false) &&
    s.list.filter(p => p.coParentId === other.id).length < 3 &&
    g.age > other.since + 1 && g.age < 66 && (r.is(.32) || g.age === s.nextFamilyPlan + 2)) {
    return card(other, { kind: 'parenthood' });
  }
  if (g.age >= 18 && (!s.introduced || s.introduced < g.age - 4)) {
    if (g.career?.job && g.career.years === 1) return card(null, { kind: 'new', place: 'work' });
    if (g.career?.training && r.is(.38)) return card(null, { kind: 'new', place: 'class' });
  }
  // Give a first school friend and a newly independent little one a turn
  // before the ordinary weighted draw. A large extended family should never
  // mean waiting half a lifetime to be asked over by a friend.
  const firstPal = !s.friendCalled && g.age >= 6 && g.age > s.firstCall &&
    eligible.find(p => p.kind === 'friend' && p.met < g.age);
  const little = eligible.find(p => p.kind === 'child' && p.age >= 4 && p.age <= 12 && !p.invites);
  if (firstPal || little) {
    const host = firstPal || little;
    return card(host, plan(g, host, r));
  }
  if (s.nextGathering && g.age > (s.lastGroupCall || 0) + 1) {
    return card(byId(g, s.nextGathering.id), s.nextGathering);
  }
  if (s.lastCall === g.age - 1 && !r.is(.52)) return null;
  if (!eligible.length) return card(null, { kind: 'new' });
  if (g.age >= 18) {
    const mightHelp = adults.filter(p => p.bond >= 58 && !p.spotted);
    if ((g.cash < 0 || (g.cash < 250 && g.debt > 0)) && mightHelp.length && r.is(.55)) return card(caller(g, mightHelp, r), { kind: 'help' });
    if (!s.project && g.age >= (s.nextProject || 0)) {
      const hosts = eligible.filter(p => jointIdea(g, p));
      const children = hosts.filter(p => p.kind === 'child' && [7, 14].includes(p.age));
      if (children.length || (hosts.length && r.is(.17))) {
        const host = caller(g, children.length ? children : hosts, r);
        return card(host, { kind: 'joint', project: jointIdea(g, host), step: 0 });
      }
    }
    const canDate = adults.filter(p => askOut(g, p) && p.bond >= 60 && !p.quiet);
    if (canDate.length && r.is(.13)) return card(caller(g, canDate, r), { kind: 'courtship' });
    if (adults.length) {
      const close = adults.filter(p => p.bond >= 45);
      if (close.length && r.is(.09)) return card(caller(g, close, r), { kind: 'rift', issue: r.int(disagreements.length) });
      const relatives = adults.filter(p => family(p));
      if (relatives.length >= 2 && r.is(.16)) {
        const p = caller(g, relatives, r);
        return card(p, plan(g, p, r, 'reunion'));
      }
      const celebrating = adults.filter(p => p.age % 10 === 0 || [18,21,65,75,85,95].includes(p.age));
      if (celebrating.length && r.is(.28)) {
        const p = caller(g, celebrating, r);
        return card(p, plan(g, p, r, 'birthday'));
      }
      if (pals(g).filter(p => !p.quiet && !p.rift).length < 5 && r.is(.14)) {
        const p = caller(g, adults, r);
        return card(p, plan(g, p, r, 'meet'));
      }
      if (other && !other.rift && r.is(.24)) return card(other, { kind: 'plans', round: r.int(plans.length) });
    }
  }
  const p = caller(g, eligible, r);
  if (p.age >= 18 && g.age >= 18) {
    if (r.is(.28)) return card(p, { kind: 'habit' });
    if (r.is(.15)) return card(p, { kind: 'favor', round: r.int(favors.length) });
    if (r.is(.09)) return card(p, plan(g, p, r, 'block'));
  }
  return card(p, plan(g, p, r));
}

function later(g, p, again) {
  const opts = [];
  if (!again && young(g, p) >= 5) opts.push(pick('Try again next year', 'Ask ' + named(p) + ' to call back.', () => {
    p.later = g.age;
    note(g, p, 'I asked ' + named(p) + ' for a rain check. We made plans for next year.');
  }));
  opts.push(pick(g.age < 3 ? 'Time for a nap' : 'Pass this time', 'No hard feelings.', () => {
    note(g, p, g.age < 3 ? 'I fell asleep while ' + named(p) + ' was still talking.' :
      'I thanked ' + named(p) + ' for inviting me. I needed a little time to myself.');
  }));
  return opts;
}

function callScene(g, p, d) {
  const n = named(p);
  const source = d.kind === 'birthday' ? birthdayIdeas : d.kind === 'plans' ? plans : d.kind === 'favor' ? favors : sceneGroup(g, p);
  const c = source[d.round % source.length];
  const text = (d.again ? 'Just as promised, ' : '') + n + ' ' + c.invite;
  const options = c.options.map(a => pick(a.label, skillName(a.skill), () => {
    remember(g, p, a, d.kind === 'birthday' ? 'I celebrated my birthday with ' + n + '.' : 'I spent time with ' + n + '.');
    if (d.kind === 'young') g.people.lastYoung = c.title;
    if (d.kind === 'birthday') crowd(g, p, false, true);
    if (d.kind === 'favor') g.people.helped++;
  }));
  return { title: c.title, text, options, skip: later(g, p, d.again || d.kind === 'birthday') };
}

function previewFriend(g) {
  return makeFriend({ ...g, people: { ...g.people, list: g.people.list.slice() } });
}

function outing(g, p, d) {
  const n = named(p);
  const event = d.event === 'mine' ? 'birthday' : d.event;
  const guest = event === 'meet' ? previewFriend(g) : null;
  const intro = {
    mine: 'I got everybody together for your birthday. Can you come down to the park?',
    birthday: 'I’m turning ' + p.age + '. How about a little picnic to celebrate?',
    reunion: 'I’ve got the family coming to the park. Can you make it?',
    block: 'Everyone on the block is bringing a dish. Can I count you in?',
    meet: 'Come meet my friend ' + guest?.first + '. I think the two of you would get along.'
  }[d.event] || occasions[d.key];
  const details = { event, mine: d.event === 'mine', round: d.round, role: p.kind, visits: p.visits, regular: true };
  const { activity, scene, talk } = outingFor(d.key, details, p.lastLine);
  const title = d.event === 'mine' ? 'A birthday invitation' : activity.n + ' with ' + n;
  const text = (d.again ? 'Right on time, ' : '') + n + ' ' + (g.age < 10 ? 'asks' : 'calls') + '. “' + intro + '” ' + scene.note + ' “' + scene.ask + '”';
  function join(c) {
    const s = g.people;
    const index = d.event || d.key;
    s.rounds ||= {};
    s.rounds[index] = d.round + 1;
    p.lastOuting = d.key;
    s.lastActivity = d.key;
    const line = {
      birthday: 'I went to ' + n + '’s birthday picnic.',
      mine: 'I had my birthday picnic with ' + n + '.',
      reunion: 'I went to the family reunion ' + n + ' put together.',
      block: 'I joined ' + n + ' at a neighborhood picnic.',
      meet: 'I met ' + guest?.name + ' through ' + n + '. We made plans to meet again.'
    }[d.event] || 'I took ' + n + ' up on an invitation.';
    if (event === 'meet') {
      const newcomer = makeFriend(g);
      record(g, newcomer, line);
      s.meetings++;
    }
    if (['reunion', 'block', 'birthday'].includes(event)) crowd(g, p, event === 'reunion');
    remember(g, p, c, line);
  }
  const options = scene.choices.map(c => pick(c.t, (guest ? 'Make a friend · ' : 'Go along · ') + skillName(c.skill), () => join(c)));
  // Occasionally the visit is a chance to reply to a question about the
  // last time the two of you were together. Keep the original memory.
  if (p.lastLine && p.visits % 3 === 2 && !event && g.age >= 18) {
    const reply = talk.choices[0];
    options.push(pick('Stay for a talk', 'Listen to ' + n + ' · ' + skillName(reply.skill), () => {
      spend(g, p, 14, { joy: 4, ...skill(reply.skill, 5) });
      const answer = reply.t.startsWith('“') ? ' I said, ' + reply.t : ' I told my side of the story.';
      note(g, p, 'I went to see ' + n + '. “' + talk.ask + '”' + answer + ' ' + n + ' said, “' + reply.say + '”');
    }));
  }
  return { title, text, options, skip: later(g, p, d.again || !!event) };
}

function decision(g, p, d) {
  const n = p ? named(p) : '';
  if (d.kind === 'circle') return groupEvent(g, p, d, groupTools);
  if (d.kind === 'joint') {
    const s = g.people;
    const scene = projectScene(g, d);
    const options = scene.choices.map((c, index) => pick(c.label, skillName(c.skill) + (c.fee ? ' · ' + money(c.fee) : ''),
      () => {
        const choices = [...(s.project?.choices || []), index];
        spend(g, p, scene.final ? 15 : 7, { joy: scene.final ? 7 : 3, cash: -(c.fee || 0), ...skill(c.skill, 6) }, 3);
        if (scene.final) {
          s.jointDone ||= {};
          s.jointDone[d.project] = { id: p.id, item: c.item, year: g.year };
          s.project = null;
          s.nextProject = g.age + 4;
          p.anchor = c.item;
          p.memory = c.item;
        } else {
          s.project = { id: p.id, key: d.project, choices, due: g.age + 1 };
        }
        note(g, p, 'I joined ' + n + '. ' + c.text, scene.final);
      }, c.fee ? canPay(g, c.fee) : ''));
    const skip = [pick(d.step ? 'Leave it here' : 'Pass this time', 'Set the project aside.', () => {
      p.takeBreak = g.age + 5;
      s.nextProject = g.age + 2;
      s.project = null;
      note(g, p, 'I told ' + n + ' I couldn’t take on the project this year.');
    })];
    return { title: scene.title, text: n + ' calls. ' + scene.ask + ' (' + (d.step + 1) + ' of 3)', options, skip };
  }
  if (d.kind === 'new') {
    const guest = previewFriend(g);
    if (d.place) {
      const atWork = d.place === 'work';
      const title = atWork ? 'One year on the job' : 'A study partner';
      const text = guest.name + (atWork ? ' waves from the break room. “I hear this is your first anniversary here. Can I buy you lunch?”' :
        ' catches you after class. “Want to meet at the library and go over the notes together?”');
      return { title, text, options: [pick(atWork ? 'Go to lunch' : 'Meet after class', 'Make a new friend.', () => {
        const q = makeFriend(g, { origin: d.place });
        g.people.introduced = g.age;
        spend(g, q, 7, { joy: 4, ...skill(atWork ? 'talking' : 'research', 5) });
        note(g, q, atWork ? 'I made a friend at work. ' + q.name + ' took me out for lunch to celebrate my first year.' :
          'I studied with ' + q.name + '. We had the answers to each other’s questions and became friends.', true);
      })], skip: [pick('Say thanks and pass', 'Leave it for another day.', () => {
        g.people.introduced = g.age;
        log(g, 'people', 'I thanked ' + guest.first + ' for the invitation. I had other plans that day.');
      })] };
    }
    return { title: 'A place at the table', text: guest.name + ' waves from a picnic table at the park. “We could use one more for dominoes. Want a seat?”',
      options: [pick('Pull up a chair', 'Make a new friend.', () => {
        const q = makeFriend(g);
        spend(g, q, 8, { joy: 5, ...skill('games', 4) });
        note(g, q, 'I joined a domino game at the park. ' + q.name + ' and I became friends.', true);
      })],
      skip: [pick('Wave and keep walking', 'Leave it for another day.', () => log(g, 'people', 'I thanked the people at the park for inviting me to play.'))] };
  }
  if (d.kind === 'habit') {
    const [label, line] = interests[p.hobby];
    const key = HOBBY[p.hobby].skill;
    return { title: label + ' with ' + n, text: n + ' calls. “' + habitCall[p.hobby] + '”',
      options: [
        pick('Join in', 'Share a favorite pastime · ' + skillName(key), () => {
          spend(g, p, 11, { joy: 6, ...skill(key, 6) });
          note(g, p, 'I joined ' + n + ' for a favorite pastime. ' + line);
        }),
        pick('Ask for a lesson', 'Learn a little more · ' + skillName(key), () => {
          spend(g, p, 8, { smarts: 2, ...skill(key, 9) });
          note(g, p, 'I asked ' + n + ' to show me the finer points of ' + label.toLowerCase() + '. I kept a few notes.');
        })
      ], skip: later(g, p, false) };
  }
  if (d.kind === 'comfort') {
    const lost = named(byId(g, d.loss));
    return { title: 'Some company', text: n + ' brings over a covered dish. “I’ve been thinking about ' + lost + '. Want me to stay a while?”',
      options: [
        pick('Share a memory', 'Tell a story about ' + lost + '.', () => {
          spend(g, p, 9, { joy: 4, ...skill('storytelling', 4) });
          note(g, p, 'I told ' + n + ' one of my favorite stories about ' + lost + '. We laughed a little.');
        }),
        pick('Sit together', 'A quiet visit.', () => {
          spend(g, p, 10, { joy: 4, ...skill('listening') });
          note(g, p, n + ' stayed with me till the light went out on the porch. I was glad for the company.');
        })
      ], skip: [pick('Have a quiet evening alone', 'Thank ' + n + ' for supper.', () => {
        change(g, { joy: 2 });
        note(g, p, 'I thanked ' + n + ' for bringing me supper. I spent the evening looking through old pictures.');
      })] };
  }
  if (d.kind === 'help') return { title: 'A little help', text: n + ' calls. “Things sound tight right now. I’ve got a little put by. Could you use it?”',
    options: [
      pick('Accept $200', 'A gift from ' + n + '.', () => {
        p.spotted = true;
        spend(g, p, 8, { cash: 200, joy: 3 });
        note(g, p, n + ' spotted me $200 when things were tight. I put it straight toward the bills.');
      }),
      pick('Go over the bills together', 'Work out what comes first.', () => {
        spend(g, p, 9, { smarts: 2, ...skill('planning', 6) });
        note(g, p, 'I spread the bills out on the kitchen table. ' + n + ' helped me put them in order.');
      })
    ], skip: later(g, p, true) };
  if (d.kind === 'courtship') return { title: 'More than friends?', text: n + ' calls. “Could I take you out for dinner on Friday? I mean a date.”',
    options: [pick('Say yes', 'Start seeing ' + n + '.', () => date(g, p))],
    skip: [pick('Stay friends', 'Keep the friendship as it is.', () => {
      p.declined = true;
      note(g, p, 'I told ' + n + ' I wanted to stay friends. We made plans for the whole group instead.');
    })] };
  if (d.kind === 'proposal') return { title: 'A question after supper', text: n + ' takes your hand. “I keep thinking about sitting right here with you when we’re both old. Will you marry me?”',
    options: [pick('Say yes and get married', 'A small wedding with the people you love.', () => marry(g, p, true))],
    skip: [
      pick('Give it a little time', 'Revisit the question in a few years.', () => {
        p.askAgain = g.age + 3;
        note(g, p, 'I asked ' + n + ' for a little more time. We agreed to talk about marriage again in a few years.');
      }),
      pick('Keep things as they are', 'Stay together without marriage.', () => {
        p.keepDating = true;
        note(g, p, 'I told ' + n + ' I was happy with things the way they were. We stayed together.');
      })
    ] };
  if (d.kind === 'parenthood') return { title: 'Growing the family', text: n + ' asks, “How would you feel about raising ' +
    (living(g).some(q => q.coParentId === p.id) ? 'another child' : 'a child') + ' together?”',
    options: [parentChoice(g, p, false), parentChoice(g, p, true)],
    skip: [
      pick('Maybe later', 'Talk again in a few years.', () => {
        g.people.nextFamilyPlan = g.age + 4;
        note(g, p, n + ' and I decided we could wait a few more years to grow the family.');
      }),
      pick('Leave the family as it is', 'Stop these requests. You can still choose parenthood.', () => {
        g.people.noMore = true;
        note(g, p, n + ' and I agreed that our family felt complete.');
      })
    ] };
  if (d.kind === 'anniversary') {
    const time = years(together(g, p));
    const [start, vows, supper] = milestones[(together(g, p) / 5 - 1) % milestones.length];
    return { title: time + ' together', text: n + ' ' + start + ' “Can you believe it’s been ' + time + '? Let’s celebrate.”',
      options: [
        pick('Renew your vows', 'Bring the family together.', () => {
          spend(g, p, 14, { joy: 8, charm: 2 });
          crowd(g, p);
          note(g, p, 'I renewed my vows with ' + n + ' after ' + time + ' of marriage. ' + vows, true);
        }),
        pick('A table for two', 'Keep the evening to yourselves.', () => {
          spend(g, p, 13, { joy: 8, ...skill('listening') });
          note(g, p, n + ' and I celebrated ' + time + ' of marriage with a quiet supper. ' + supper, true);
        })
      ], skip: [pick('Take a new picture', 'Mark the day at home.', () => {
        spend(g, p, 7, { joy: 4, ...skill('photography', 5) });
        note(g, p, 'I put our new picture next to the wedding photograph. ' + time + ' between them.', true);
      })] };
  }
  if (d.kind === 'rift') {
    const [title, quote, reason, fix] = disagreements[d.issue];
    return { title, text: n + ' calls. ' + quote,
      options: [
        pick('Hear them out', 'Apologize and make amends.', () => patch(g, p, reason)),
        pick('Make it right', 'Take care of it today.', () => patch(g, p, fix))
      ], skip: [pick('End the conversation', 'Leave things unsettled.', () => {
        p.rift = { age: g.age, issue: d.issue };
        p.bond = clamp(p.bond - 18);
        change(g, { joy: -3 });
        note(g, p, 'I cut the conversation short. Things were strained between ' + n + ' and me.');
      })] };
  }
  if (d.kind === 'repair') return { title: 'Another chance', text: n + ' gets in touch. “I’ve been thinking about the way we left things. Can we have a little talk?”',
    options: [
      pick('Talk it over', 'Put the argument to rest.', () => patch(g, p, disagreements[p.rift.issue][2])),
      pick('Start fresh', 'Make plans for breakfast.', () => patch(g, p, 'We started over with a plate of breakfast tacos.'))
    ], skip: [pick('Keep some distance', 'You can make amends later.', () => {
      p.rift.age = g.age + 3;
      note(g, p, 'I told ' + n + ' I needed more time before we talked again.');
    })] };
  if (d.kind === 'outing') return outing(g, p, d);
  if (['young', 'birthday', 'favor', 'plans'].includes(d.kind)) return callScene(g, p, d);
  return null;
}

export function peopleEvent(g, d) {
  const s = g.people;
  if (!d || d.age !== g.age || d.seq !== s.invited) return null;
  const p = byId(g, d.id);
  if (d.kind !== 'new' && (!p || p.dead || p.quiet)) return null;
  // An imported pending invitation goes through the same boundaries as a
  // freshly selected one, even if the descriptor claims an impossible host.
  if (d.kind === 'courtship' && !askOut(g, p)) return null;
  if (['proposal', 'anniversary', 'parenthood', 'plans'].includes(d.kind) &&
    (g.age < 18 || p.age < 18 || p.kind !== 'partner' || p.rift)) return null;
  if (d.kind === 'proposal' && (p.married != null || proposeReason(g, p))) return null;
  if (d.kind === 'anniversary' && (p.married == null || !together(g, p) || together(g, p) % 5)) return null;
  if (d.kind === 'parenthood' && childReason(g, p, false)) return null;
  if (d.kind === 'joint') {
    const j = s.project;
    if (j ? (j.id !== d.id || j.key !== d.project || j.choices.length !== d.step) :
      (!d.project || d.step !== 0 || jointIdea(g, p) !== d.project)) return null;
  }
  const event = decision(g, p, d);
  if (!event) return null;
  const answer = (c, accepted) => ({ ...c, apply: first => {
    if (c.disabled || d.seq !== s.invited || d.age !== g.age) return;
    s.lastCall = g.age;
    s.lastHost = p?.id ?? null;
    s.invited++;
    if (accepted) s.went++;
    if (d.kind === 'circle') s.lastGroupCall = g.age;
    if (p) {
      if (p.kind === 'friend') s.friendCalled = true;
      p.invites++;
      delete p.later;
    }
    c.apply(first);
  } });
  let text = event.text;
  if (p && text.startsWith(named(p) + ' ')) text = 'Your ' + role(p).toLowerCase() + ' ' + text;
  return {
    category: p ? category(p) : 'people', title: event.title, text,
    choices: [...event.options.map(c => answer(c, true)), ...event.skip.map(c => answer(c, false))]
  };
}

export function peopleSummary(g) {
  const s = g.people;
  if (!s) return [];
  const lines = [];
  const children = s.list.filter(p => p.kind === 'child');
  const grandchildren = s.list.filter(p => p.kind === 'grandchild');
  const spouses = s.list.filter(p => p.married != null);
  const active = partner(g);
  const recent = active || spouses.at(-1);
  if (recent) {
    const last = recent.lost ?? recent.split ?? g.age;
    const term = last - recent.since;
    lines.push((term ? 'I spent ' + years(term) + ' with ' : 'I met ') + recent.name +
      (recent.married != null ? '. We married in ' + (g.year - g.age + recent.married) + '.' : '.'));
  }
  if (children.length) {
    const adopted = children.filter(p => p.adopted).length;
    lines.push('I raised ' + count(children.length, 'child', 'children') + (adopted ? ' (' + adopted + ' adopted)' : '') +
      (grandchildren.length ? ' and met ' + count(grandchildren.length, 'grandchild', 'grandchildren') : '') + '.');
    const grads = children.filter(p => p.path === 'scholarship');
    if (grads.length) lines.push(grads.map(named).join(', ') + (grads.length > 1 ? ' earned scholarships.' : ' earned a scholarship.'));
  }
  const close = s.list.filter(p => p.kind === 'friend' && p.bond >= 50).sort((a, b) => b.bond - a.bond)[0];
  if (close) lines.push('I made ' + count(s.friends, 'friend') + '. ' + close.name + ' and I met when I was ' + close.met + '.');
  if (s.helped || s.given) lines.push('I pitched in for friends and family' + (s.helped ? ' on ' + count(s.helped, 'day') : '') +
    (s.given ? ' and gave ' + money(s.given) + ' to help with bills' : '') + '.');
  if (s.reunions) lines.push('I helped bring the family together for ' + count(s.reunions, 'reunion') + '.');
  lines.push(...groupSummary(g));
  const finished = Object.values(s.jointDone || {});
  if (finished.length) {
    const last = finished.at(-1);
    lines.push('I finished ' + count(finished.length, 'project') + ' with people close to me. The last was with ' + named(byId(g, last.id)) + ' in ' + last.year + '.');
  }
  const memory = s.list.filter(p => p.anchor).sort((a, b) => b.visits - a.visits || b.bond - a.bond)[0];
  if (memory) lines.push('I’ll always remember ' + memory.anchor + ' with ' + named(memory) + '.');
  return lines;
}
