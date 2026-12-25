import { challengeInfo, updateChallenge } from './challenges.js';
import { initDay, closePayroll, resetYear } from './live/schedule.js';
// There are no timers. A saved choice describes the dilemma, never its handler.
import { cityStart, recipeBox, citySummary } from './cityLife.js';
import {
  initRecord,
  archiveYear,
  rememberWork,
  workLines,
  distribution,
  distributionLines,
  children,
} from './legacy.js';
import { hashOf } from '../engine/core.js';
import { freshPlayer } from '../twooneoh/js/state.js';
import { randomName } from '../people/names.js';
import { BACKGROUNDS, BACKGROUND_LIST } from '../people/data/backgrounds.js';
import { SKILLS } from '../people/data/skills.js';
import { clamp, change, log, roll, money } from './kit.js';
import { contacts, initPeople, tickPeople, pickPeople, peopleEvent, peopleSummary } from './relationships.js';
import { initCareer, pickCareer, careerEvent, careerSummary } from './careers.js';
import { initStories, tickStories, pickStory, storyEvent, storySummary } from './stories.js';
import { districts, initHome, settle, tickMoney, worth } from './household.js';
import { initActivities, traits, tickActivities } from './activities.js';

export const roots = [
  {
    id: 'birth',
    n: 'From birth',
    line: 'Start with your first photograph and grow up in San Antonio.',
    sections: [],
  },
  ...BACKGROUND_LIST,
];
export const stages = (a) =>
  a < 3
    ? 'Infancy'
    : a < 6
      ? 'Early childhood'
      : a < 13
        ? 'Childhood'
        : a < 18
          ? 'Teen years'
          : a < 30
            ? 'Young adulthood'
            : a < 50
              ? 'Adulthood'
              : a < 65
                ? 'Middle age'
                : a < 80
                  ? 'Later years'
                  : 'Golden years';
export const skillList = (g) =>
  Object.entries(g.skills)
    .filter(([id, n]) => SKILLS[id] && n > 0)
    .sort((a, b) => b[1] - a[1]);
const tidy = (str, fallback) =>
  String(str || '')
    .trim()
    .replace(/[\u0000-\u001f]/g, '')
    .slice(0, 28) || fallback;
export function identity(seed, sex, ordinal = 0) {
  const r = roll({ seed, age: ordinal }, 'starter');
  sex = sex || r.pick(['m', 'f']);
  let { first, last } = randomName(r, sex);
  return {
    seed,
    first,
    last,
    sex,
    area: r.pick(districts),
    trait: r.pick(Object.keys(traits)),
    face: r.int(600000),
    bg: 'birth',
  };
}
export function newLife(config = {}) {
  const seed = Number(config.seed ?? Math.random() * 4294967296) >>> 0;
  const opts = { ...identity(seed, config.sex), ...config };
  const bg = roots.find((b) => b.id === opts.bg) || roots[0],
    start = bg.start || {};
  const r = roll({ seed, age: 0 }, 'creation'),
    range = start.age || [0, 0];
  const age = opts.lineage
    ? clamp(opts.age | 0, 0, 104)
    : clamp(opts.age === undefined ? roll({ seed, age: 0 }, 'age').among(...range) : opts.age | 0, ...range);
  const trait = Object.hasOwn(traits, opts.trait) ? opts.trait : 'curious';
  const first = tidy(opts.first, 'Sam'),
    last = tidy(opts.last, 'Flores');
  let area = config.area || start.home?.near;
  if (!districts.includes(area)) area = opts.area;
  if (!districts.includes(area)) area = 'Downtown';
  const g = Object.assign(freshPlayer(), {
    version: 1,
    seed,
    age,
    startAge: age,
    year: opts.year || 2026,
    first,
    last,
    name: first + ' ' + last,
    sex: opts.sex === 'm' ? 'm' : 'f',
    area,
    origin: area,
    trait,
    face: opts.face | 0,
    bg: bg.id,
    answers: [],
    generation: opts.generation || 1,
    health: r.among(72, 92),
    smarts: r.among(40, 76),
    joy: r.among(60, 83),
    charm: r.among(38, 76),
    cash: start.money || 0,
    debt: start.debt || 0,
    skills: { ...start.skills },
    log: [],
    actions: 0,
    queue: [],
    awards: {},
    decisions: 0,
    taken: 0,
    ended: false,
    lifeExpectancy: Math.max(age + 6, r.among(74, 97)),
    estate: null,
    ancestors: opts.ancestors || [],
    letter: '',
    challenge: opts.challenge || '',
    checklist: {},
    pins: [],
    wish: opts.wish || '',
    setup: { ...opts, seed, age, area, first, last, trait },
  });
  change(g, { [{ curious: 'smarts', kind: 'joy', bold: 'charm', steady: 'health', creative: 'smarts' }[trait]]: 12 });
  for (const id of start.papers || []) g.papers[id] = 1;
  for (const [i, s] of bg.sections.entries()) {
    const answer = s.answers.find((a) => a.id === opts.answers?.[i]) || r.pick(s.answers);
    const f = answer.fx || {};
    g.answers.push(answer.id);
    g.cash += f.money || 0;
    g.debt += f.debt || 0;
    change(g, { skills: f.skills || {} });
    if (f.flag) g.flags[f.flag] = 1;
    for (const id of f.papers || []) g.papers[id] = 1;
  }
  if (bg.id === 'own' && [0, 1500, 12000, 65000].includes(opts.capital)) g.cash = opts.capital;
  if (opts.lineage) {
    g.cash = opts.inherit || 0;
    g.debt = 0;
  }
  g.setup.answers = g.answers.slice();
  settle(g);
  initHome(g, bg.id === 'own' ? null : start.home);
  initActivities(g);
  if (opts.lineage)
    log(
      g,
      'family',
      'I took up the family story at ' +
        age +
        ' in ' +
        area +
        '. My share of ' +
        opts.lineage.parentName +
        '’s estate was ' +
        money(g.cash) +
        '.',
      true,
    );
  else if (!age) log(g, 'life', 'I was born in San Antonio, Texas. My family lived in ' + area + '.', true);
  else {
    log(g, 'life', 'My story began at ' + age + ' in ' + area + '. ' + bg.line, true);
    for (const [i, s] of bg.sections.entries()) {
      const a = s.answers.find((x) => x.id === g.answers[i]);
      log(g, 'life', s.q + ' ' + a.n + ' ' + (a.d || ''));
    }
  }
  initCareer(g);
  initPeople(g, opts.lineage);
  initStories(g);
  cityStart(g, opts);
  initRecord(g);
  initDay(g);
  if (g.challenge === 'child') g.target = 'doctor';
  if (opts.lineage?.letter) {
    log(g, 'family', 'A letter from ' + opts.lineage.parentName + ' read, “' + opts.lineage.letter + '”', true);
    g.pins.push(g.log.length - 1);
  }
  if (opts.lineage && opts.talent) change(g, { skills: { [opts.talent]: Math.min(age + 4, 20) } });
  enqueue(g, 'story', pickStory(g));
  unlock(g);
  return g;
}
const resolvers = { story: storyEvent, people: peopleEvent, career: careerEvent };
function enqueue(g, source, d) {
  if (d) g.queue.push({ source, d });
}
export function encounter(g) {
  const p = g.queue[0];
  return p ? resolvers[p.source](g, p.d) : null;
}
export function choose(g, choice, name) {
  if (g.ended || !choice || choice.disabled) return false;
  const prompt = g.queue.length > 0;
  choice.apply(name ? tidy(name, choice.defaultName) : undefined);
  if (prompt) {
    g.queue.shift();
    g.decisions++;
  } else {
    g.actions++;
    g.taken++;
  }
  settle(g);
  rememberWork(g);
  unlock(g);
  return true;
}
export function birthday(g) {
  if (g.queue.length || g.ended) return false;
  archiveYear(g);
  g.age++;
  g.year++;
  g.actions = 0;
  if (stages(g.age) !== stages(g.age - 1)) log(g, 'life', stages(g.age) + ' began for me in ' + g.area + '.', true);
  if (g.age === 18) {
    g.house.name = 'A room with housemates';
    log(g, 'home', 'I started paying my share of the bills. I can work, move or enroll in a program now.');
  }
  const gross = closePayroll(g);
  resetYear(g);
  g.day.current = null;
  g.day.invitation = false;
  g.day.progress = 0;
  g.day.place = 'home';
  g.day.skippedFestival = '';
  g.day.queue = [];
  tickPeople(g);
  tickStories(g);
  tickActivities(g);
  tickMoney(g, contacts(g), gross);
  if (g.age >= Math.min(106, Math.max(g.startAge + 3, g.lifeExpectancy + Math.round((g.health - 60) * 0.14)))) {
    g.ended = true;
    g.actions = 0;
    g.estate = worth(g);
    log(
      g,
      'life',
      g.name +
        ' died of natural causes at ' +
        g.age +
        ' in San Antonio. The last page of this journal belongs to the family.',
      true,
    );
  } else {
    enqueue(g, 'people', pickPeople(g));
    enqueue(g, 'career', pickCareer(g));
    enqueue(g, 'story', pickStory(g));
  }
  unlock(g);
  return true;
}
export const heirs = children;
export const share = (g, id = heirs(g)[0]?.id) => distribution(g).shares.find((s) => s.id === id)?.amount || 0;
export function carryOn(g, id) {
  const kids = heirs(g),
    p = kids.find((x) => x.id === id);
  if (!p || !g.ended || p.age >= 104) return null;
  const co = contacts(g).find((x) => p.coParentId && x.id === p.coParentId);
  const detail = (x) => ({ name: x.name, age: x.age, sex: x.sex, dead: x.dead });
  const lineage = {
    parentName: g.name,
    parentSex: g.sex,
    parentAge: g.age,
    bond: p.bond,
    letter: g.letter,
    siblings: kids.filter((x) => x !== p).map(detail),
    coParent: co ? detail(co) : null,
    children: contacts(g)
      .filter((x) => x.parentId === p.id && !x.dead)
      .map(detail),
    history: p.history.slice(0, 4),
    hobby: p.hobby,
  };
  const parts = p.name.split(' '),
    first = parts.shift();
  const a = {
    name: g.name,
    age: g.age,
    year: g.year,
    estate: worth(g),
    title: epithet(g),
    work: g.career.peakRole,
    awards: Object.keys(g.awards).length,
  };
  return newLife({
    seed: hashOf(g.seed, p.name, g.year),
    year: g.year,
    age: p.age,
    first: p.first || first,
    last: p.last || parts.join(' ') || g.last,
    sex: p.sex,
    face: hashOf(g.seed, p.id),
    bg: p.age < 18 ? 'birth' : 'own',
    area: g.area,
    lineage,
    inherit: share(g, id),
    recipes: recipeBox(g),
    generation: g.generation + 1,
    ancestors: [...g.ancestors, a],
    talent: skillList(g)[0]?.[0],
  });
}
// Milestones have one source of truth in play, in the album and in the report.
export const milestones = [
  ['friend', 'First friend', 'Make a friend', (g) => g.people.friends >= 1],
  ['open', 'Open door', 'Accept 10 invitations', (g) => g.people.went >= 10],
  ['family', 'Save a chair', 'Host three reunions', (g) => g.people.reunions >= 3],
  ['love', 'We said yes', 'Get married', (g) => g.people.weddings > 0],
  ['child', 'Growing family', 'Become a parent', (g) => g.people.list.some((x) => x.kind === 'child')],
  ['legacy', 'Family album', 'Play on as a child', (g) => g.generation > 1],
  [
    'best',
    'Inner circle',
    'Have four living people at 90 bond',
    (g) => g.people.list.filter((x) => !x.dead && x.bond >= 90).length >= 4,
  ],
  ['school', 'Cap and gown', 'Complete a postsecondary program', (g) => g.career.diplomas > 0],
  ['aid', 'Scholar', 'Earn a scholarship', (g) => g.career.scholarships > 0],
  ['first', 'On the payroll', 'Finish a year at work', (g) => g.career.totalYears >= 1],
  ['boss', 'Moving up', 'Get three promotions', (g) => g.career.promotions >= 3],
  ['change', 'Reinvention', 'Work in three career paths', (g) => Object.keys(g.career.history).length >= 3],
  ['old', 'Long service', 'Work for 35 years', (g) => g.career.totalYears >= 35],
  ['retire', 'Off the clock', 'Collect a pension', (g) => g.career.pensionPaid > 0],
  ['pay', 'Six figures', 'Earn $100,000 in one salary year', (g) => g.career.peakPay >= 100000],
  ['rich', 'Seven figures', 'Reach $1 million net worth', (g) => worth(g) >= 1000000],
  ['save', 'Rainy day', 'Set aside $25,000 in savings', (g) => g.savings >= 25000],
  ['keys', 'My front porch', 'Buy a home', (g) => g.house.value > 0],
  ['house', 'Free and clear', 'Own a paid-off home', (g) => g.house.value > 0 && !g.house.loan],
  ['business', 'Grand opening', 'Start a business', (g) => !!g.shop],
  ['team', 'Local employer', 'Grow a business to level five', (g) => g.shop?.level === 5],
  ['community', 'Good neighbor', 'Volunteer ten times', (g) => g.service >= 10],
  ['give', 'Pay it forward', 'Donate $5,000 to scholarships', (g) => g.giving >= 5000],
  ['pet', 'Room for one more', 'Adopt a pet', (g) => g.pets.length > 0],
  ['skill', 'Mastery', 'Reach 100 in one skill', (g) => Object.values(g.skills).includes(100)],
  [
    'many',
    'Renaissance',
    'Reach 75 in five skills',
    (g) => Object.values(g.skills).filter((v) => v >= 75).length >= 5,
  ],
  ['work', 'Made by hand', 'Finish a passion project', (g) => g.completed.length > 0],
  ['prize', 'Blue ribbon', 'Win a competition', (g) => g.wins > 0],
  ['world', 'Far from home', 'Visit ten destinations', (g) => g.places.length >= 10],
  ['thread', 'Full circle', 'Finish an origin story', (g) => !!g.tales.ending],
  ['meal', 'Family table', 'Cook five different recipes', (g) => Object.keys(g.cityBook.menu).length >= 5],
  ['book', 'In print', 'Publish a family cookbook', (g) => g.cityBook.edition >= 1],
  ['city', 'Around town', 'Spend time in ten neighborhoods', (g) => Object.keys(g.cityBook.stops).length >= 10],
  [
    'parade',
    'Fiesta regular',
    'Attend a celebration three times',
    (g) => Object.values(g.cityBook.holidays).some((x) => x.count >= 3),
  ],
  ['age', 'A century', 'Reach 100', (g) => g.age >= 100],
];
export function unlock(g) {
  for (const [key, , , test] of milestones) if (!Object.hasOwn(g.awards, key) && test(g)) g.awards[key] = g.age;
  if (g.challenge) {
    const done = g.finished;
    updateChallenge(g);
    if (done == null && g.finished != null)
      log(g, 'life', 'I completed the challenge “' + challengeInfo(g).title + '”.', true);
  }
}
export function epithet(g) {
  const c = g.career,
    s = g.people;
  return [
    [s.reunions * 7 + s.went + s.visits * 0.6, 'The heart of the family'],
    [g.completed.length * 12 + g.wins * 5, 'The maker'],
    [g.service * 5 + g.giving / 1800, 'The good neighbor'],
    [g.places.length * 3.8, 'The explorer'],
    [c.promotions * 4 + c.totalYears * 0.32, 'The professional'],
    [c.diplomas * 9, 'The scholar'],
    [g.businessIncome / 30000, 'The entrepreneur'],
    [Object.values(g.skills).filter((n) => n >= 90).length * 3, 'The all-rounder'],
    [1, 'A San Antonio story'],
  ].sort((a, b) => b[0] - a[0])[0][1];
}
export function report(g) {
  const s = g.people,
    c = g.career,
    all = contacts(g),
    children = all.filter((p) => p.child),
    closest = all.find((p) => !p.dead);
  const peak = Math.max(worth(g), ...g.ledger.map((a) => a.net), ...g.yearbook.map((x) => x.net));
  const learned = skillList(g)
    .slice(0, 6)
    .map(([id, n]) => SKILLS[id].n + ' · ' + n);
  const cards = milestones
    .filter(([id]) => Object.hasOwn(g.awards, id))
    .sort((a, b) => g.awards[a[0]] - g.awards[b[0]]);
  const memory = g.log.filter((x, i) => g.pins.includes(i));
  const personal = storySummary(g);
  const challenge = challengeInfo(g);
  const lines = [g.name + (g.ended ? ' lived to be ' : ' is ') + g.age + '.'];
  if (g.generation > 1)
    lines.push('At ' + g.startAge + ', ' + g.first + ' took up the family story in ' + g.origin + '.');
  else if (!g.startAge)
    lines.push((g.ended ? 'The story began' : 'It all starts') + ' with a family photograph in ' + g.origin + '.');
  else lines.push('This chapter began at ' + g.startAge + ' in ' + g.origin + '.');
  const rootsHere = g.area !== g.origin ? ' A move to ' + g.area + ' came later.' : '';
  lines[lines.length - 1] += rootsHere;
  const worked = g.positions
    .filter((x) => x.job)
    .sort((a, b) => (b.until ?? g.age) - b.age - ((a.until ?? g.age) - a.age))[0];
  if (worked) {
    const span = (worked.until ?? g.age) - worked.age;
    if (span)
      lines.push(
        g.first + ' spent ' + span + (span === 1 ? ' year' : ' years') + ' in the role of ' + worked.role + '.',
      );
  }
  if (g.completed.length)
    lines.push('At ' + g.completed[0].age + ', ' + g.first + ' finished ' + g.completed[0].piece + '.');
  if (g.cityBook.edition) lines.push('The family cookbook grew to ' + recipeBox(g).length + ' recipes.');
  if (g.giving) lines.push('Local students received ' + money(g.giving) + ' in scholarships from ' + g.first + '.');
  const shared = s.list
    .filter((p) => p.anchor || p.memory)
    .sort((a, b) => b.visits + b.invites - (a.visits + a.invites))
    .slice(0, 4);
  if (closest && closest.bond >= 65) lines.push(closest.name + ' was among the people closest to ' + g.first + '.');
  const memoryLines = shared.map((p) => p.name + ' · ' + (p.anchor || p.memory));
  const section = (title, lines) => ({ title, lines: lines.filter(Boolean) });
  return {
    title: epithet(g),
    intro: lines.join(' '),
    summary: [
      section('A letter to my family', [g.letter]),
      section('Shared memories', memoryLines),
      section(
        'Challenge',
        challenge
          ? [
              challenge.title + ' · ' + challenge.summary,
              ...challenge.goals.map((x) => (x.done ? '✓ ' : '○ ') + x.text),
            ]
          : [],
      ),
      section('Work and school', careerSummary(g)),
      section('Career history', workLines(g)),
      section('Family and friends', [
        ...peopleSummary(g),
        'Invitations received · ' + s.invited,
        'Accepted · ' + s.went,
        children.length
          ? 'Children · ' + children.map((p) => p.name + (p.adopted ? ' (adopted)' : '')).join(', ')
          : '',
        ...all
          .filter((p) => !p.dead && (p.partner || p.bond >= 70))
          .slice(0, 8)
          .map((p) => p.name + ' · ' + p.role + ' · Bond ' + p.bond),
      ]),
      section(
        g.ended ? 'What I left behind' : 'Life outside work',
        personal.concat([
          'Projects completed · ' + g.completed.length,
          'Competitions won · ' + g.wins,
          'Outings and trips · ' + g.places.length,
          'Volunteer days · ' + g.service,
          'Scholarship gifts · ' + money(g.giving),
          [...g.petHistory, ...g.pets.map((p) => p.name)].length
            ? 'Pets · ' + [...g.petHistory, ...g.pets.map((p) => p.name)].join(', ')
            : '',
        ]),
      ),
      section('San Antonio', citySummary(g)),
      section('The books', [
        'Cash · ' + money(g.cash),
        'Savings and investments · ' + money(g.savings + g.fund),
        'Home equity · ' + money(g.house.value - g.house.loan),
        'Vehicle and business · ' + money((g.car?.value || 0) + (g.shop?.value || 0)),
        'Personal debt · ' + money(g.debt),
        'Peak net worth · ' + money(peak),
        'Net business income · ' + money(g.businessIncome),
        'Taxes paid · ' + money(g.tax),
        'Lifetime receipts · ' + money(g.stats.earned),
        'Outflows · ' + money(g.stats.spent),
      ]),
      section(g.ended ? 'Inheritance' : 'Estate plan', distributionLines(g)),
      section('Strongest skills', learned),
      section('By the numbers', [
        g.decisions + ' decisions · ' + g.taken + ' activities',
        'Health ' + g.health + ' · Happiness ' + g.joy + ' · Smarts ' + g.smarts + ' · Charm ' + g.charm,
      ]),
      section(
        'Family line',
        g.ancestors.map(
          (a) => a.name + ' · ' + (a.year - a.age) + ' to ' + a.year + ' · ' + a.title + ' · ' + money(a.estate),
        ),
      ),
      section(
        'Milestones',
        cards.map(([id, title]) => 'Age ' + g.awards[id] + ' · ' + title),
      ),
      section(
        'Saved memories',
        memory.map((x) => 'Age ' + x.age + ' · ' + x.text),
      ),
    ].filter((s) => s.lines.length),
    timeline: g.log.filter((x) => x.major),
  };
}
