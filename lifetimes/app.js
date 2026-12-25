import * as director from './live/director.js';
import * as view from './live/camera.js';
import { routines as daily } from './live/schedule.js';
import { challengeInfo, challenges } from './challenges.js';
import { plan } from './planner.js';
import { willChoices, distributionLines } from './legacy.js';
import {
  celebrations,
  dishes,
  kitchens,
  seasons,
  allowed,
  explore,
  districtNames,
  festive,
  cook,
  recipeBox,
  publishBook,
} from './cityLife.js';
import { esc as e, hashOf } from '../engine/core.js';
import { SKILLS, GROUPS, levelWord } from '../people/data/skills.js';
import { clamp, log, money, roll } from './kit.js';
import {
  newLife,
  roots,
  stages,
  skillList,
  identity,
  encounter,
  choose,
  birthday,
  heirs,
  carryOn,
  share,
  report,
  milestones,
} from './life.js';
import { advance, routes } from './ahead.js';
import { occupation, salary, careerInfo, workActions, educationActions, jobList, careerPath } from './careers.js';
import { contacts, socialActions, personActions } from './relationships.js';
import { districts, worth, expenses, total, housing, funds, garage, business } from './household.js';
import {
  traits,
  interests,
  hobby,
  pets,
  practice,
  wellness,
  community,
  routines,
  habits,
  travel,
  oddJobs,
} from './activities.js';
import { portrait } from './portrait.js';
import { icon, sun } from './icons.js';
import { uid, saves, store, remove, restore, safe, download, downloadReport, warning } from './files.js';

const $ = (q) => document.querySelector(q),
  mount = $('#app'),
  dialog = $('#dialog');
let g = null,
  id = '',
  page = 'cover',
  arg = null,
  trail = [],
  links = [],
  draft,
  previous = null,
  message = '',
  memory = '',
  timeout;
let hints = false,
  big = false,
  trip = 'balanced',
  area = '',
  sort = 'Recommended',
  jobGroup = '',
  only = false,
  search = '',
  notes = 'All',
  contactFilter = 'Everyone',
  schoolGroup = '';
let dishGroup = 'breakfast',
  district = '',
  yearAge = null;
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const fresh = (s) => identity(s ?? seed());
const copy = (x) => JSON.parse(JSON.stringify(x));
const stats = [
  ['health', 'Health', 'health'],
  ['joy', 'Happiness', 'joy'],
  ['smarts', 'Smarts', 'book'],
  ['charm', 'Charm', 'charm'],
];
const categories = {
  life: 'Life',
  family: 'Family',
  work: 'Work',
  school: 'School',
  city: 'San Antonio',
  people: 'People',
  money: 'Money',
  health: 'Health',
  home: 'Home',
};
const groups = {
  people: ['people', 'person', 'relatives'],
  work: ['work', 'jobs', 'job', 'learn', 'gigs', 'plan'],
  activities: [
    'activities',
    'well',
    'hobbies',
    'hobby',
    'skills',
    'pets',
    'travel',
    'community',
    'habits',
    'recipe',
    'kitchen',
    'streets',
    'city',
  ],
  money: ['money', 'funds', 'move', 'garage', 'business', 'will'],
  book: ['book', 'goals', 'report', 'years'],
};
const title = (q, t = '') =>
  '<div class="sectionhead">' + (t ? '<div class="over">' + e(t) + '</div>' : '') + '<h2>' + e(q) + '</h2></div>';
const sub = (t) => '<h3>' + e(t) + '</h3>';
const hint = (t, cls = '') => '<p class="hint ' + cls + '">' + e(t) + '</p>';
const bind = (fn) => 'data-id="' + (links.push(fn) - 1) + '"';
function button(body, fn, cls = '', disabled = '', label = '') {
  return (
    '<button type="button" class="' +
    cls +
    '" ' +
    (disabled ? 'disabled' : bind(fn)) +
    (label ? ' aria-label="' + e(label) + '" title="' + e(label) + '"' : '') +
    '>' +
    body +
    '</button>'
  );
}
const btn = (txt, fn, ic = '', cls = 'soft', lock = '') => button((ic ? icon(ic) : '') + e(txt), fn, cls, lock);
const round = (ic, label, fn) => button(icon(ic, 21), fn, 'round', false, label);
const opt = (value, label, selected) =>
  '<option value="' + e(value) + '"' + (value === selected ? ' selected' : '') + '>' + e(label) + '</option>';
const select = (key, values, selected, label) =>
  '<select id="' +
  key +
  '" aria-label="' +
  e(label) +
  '">' +
  values.map((v) => (Array.isArray(v) ? opt(v[0], v[1], selected) : opt(v, v, selected))).join('') +
  '</select>';
const field = (label, body) => '<label><span>' + e(label) + '</span>' + body + '</label>';
const tag = (t) => '<span class="tag">' + e(t) + '</span>';
const list = (items, fn) => items.map(fn).join('');
const line = (txt, desc) =>
  '<span class="grow"><b>' + e(txt) + '</b>' + (desc ? '<small>' + e(desc) + '</small>' : '') + '</span>';
const link = (txt, desc, ic, fn, tail = '') =>
  button('<i>' + icon(ic, 21) + '</i>' + line(txt, desc) + tail + icon('next', 17), fn, 'row');
const linkTo = (txt, desc, ic, target, param = null) => link(txt, desc, ic, () => go(target, param));
const figures = (pairs) =>
  '<div class="statsrow">' +
  list(pairs, ([label, v]) => '<span class="figure"><small>' + e(label) + '</small><b>' + e(v) + '</b></span>') +
  '</div>';
const bar = (n, cls = '') =>
  '<div class="track ' + cls + '"><div style="width:' + clamp(Number(n) || 0) + '%"></div></div>';
const facts = (items) =>
  '<div class="facts">' +
  list(items, ([name, n]) => '<div class="fact"><span>' + e(name) + '</span><b>' + e(n) + '</b></div>') +
  '</div>';
const blank = (t) => '<div class="empty">' + e(t) + '</div>';
function toast(t) {
  clearTimeout(timeout);
  $('#toast').textContent = t;
  $('#toast').classList.add('show');
  timeout = setTimeout(() => $('#toast').classList.remove('show'), 3300);
}
function ask(question, desc, confirm, fn, input) {
  dialog.innerHTML =
    '<form method="dialog"><h2 id="question">' +
    e(question) +
    '</h2>' +
    hint(desc) +
    (input
      ? '<input id="reply" maxlength="' +
        (input.max || 24) +
        '" value="' +
        e(input.value || '') +
        '" placeholder="' +
        e(input.placeholder || '') +
        '" autofocus>'
      : '') +
    '<div class="pair"><button value="cancel" formnovalidate type="button" class="soft">Cancel</button><button value="yes" class="primary">' +
    e(confirm) +
    '</button></div></form>';
  dialog.querySelector('[value="cancel"]').onclick = () => dialog.close();
  dialog.querySelector('form').onsubmit = (event) => {
    event.preventDefault();
    const val = $('#reply')?.value.trim();
    dialog.close();
    fn(val);
  };
  dialog.showModal();
  if (input) $('#reply').select();
}
function save() {
  if (g) id = store(id || uid(), g);
}
function begin(state, slot = '', write = true) {
  g = state;
  director.prepare(g);
  expanded = false;
  panel = 'now';
  category = 'Care';
  id = slot || uid();
  if (write) save();
  previous = null;
  message = '';
  memory = '';
  search = '';
  jobGroup = '';
  schoolGroup = '';
  only = false;
  notes = 'All';
  contactFilter = 'Everyone';
  area = g.area;
  yearAge = null;
  district = '';
  dishGroup = 'breakfast';
  root(g.ended ? 'report' : 'life');
}
function root(to, param = null) {
  panel = 'now';
  expanded = false;
  trail = [];
  page = to;
  arg = param;
  render();
}
function go(to, param = null) {
  trail.push([page, arg, window.scrollY]);
  page = to;
  arg = param;
  render();
}
function back() {
  if (!trail.length) return root(g ? (g.ended ? 'report' : 'life') : 'cover');
  let scroll;
  [page, arg, scroll] = trail.pop();
  render(scroll);
}
function undo() {
  if (!previous) return;
  g = JSON.parse(previous);
  previous = null;
  save();
  message = 'Back to age ' + g.age + '.';
  memory = '';
  root('life');
}
function transact(fn, kind = 'action') {
  const before = JSON.stringify(g),
    a = g.age,
    entries = g.log.length,
    earned = Object.keys(g.awards);
  try {
    if (!fn()) return;
    previous = before;
    const last = JSON.parse(before);
    const deltas = [...stats.map(([k, n]) => [k, n]), ['cash', 'Cash']]
      .map(([k, n]) => {
        const d = g[k] - last[k];
        return d ? (k === 'cash' ? (d > 0 ? '+' : '') + money(d) : n + ' ' + (d > 0 ? '+' : '') + d) : '';
      })
      .filter(Boolean);
    memory = deltas.join('  ·  ');
    let unlocked = milestones.filter(([key]) => Object.hasOwn(g.awards, key) && !earned.includes(key));
    message =
      kind === 'action' && g.log.length > entries
        ? g.log.at(-1).text
        : kind === 'day'
          ? g.day.invitation
            ? 'Someone has plans for you.'
            : 'A new day in ' + g.area + '.'
          : kind === 'ahead'
            ? 'You lived ' + (g.age - a) + ' more years. Open your journal for the whole story.'
            : g.log
                .slice(entries)
                .filter((x) => x.major || x.category === 'health')
                .at(-1)?.text || '';
    if (kind === 'birthday' && !message && g.annual?.wages)
      message =
        'This year I earned ' + money(g.annual.wages) + (g.career.retired ? ' from my pension.' : ' at work.');
    if (!message && kind === 'birthday') memory = '';
    save();
    root(g.ended ? 'report' : 'life');
    if (g.finished != null && last.finished == null) toast('Challenge complete · ' + challengeInfo(g).title);
    else if (unlocked.length && !g.ended)
      toast('Milestone · ' + unlocked[0][1] + (unlocked.length > 1 ? ' +' + (unlocked.length - 1) : ''));
  } catch (error) {
    g = JSON.parse(before);
    console.error(error);
    root('life');
    toast('This choice could not be applied. Your previous year is safe.');
  }
}
function use(c) {
  const run = (n) =>
    transact(() => {
      const job = director.directChoice(g, page, arg, c, encounter(g));
      if (!choose(g, c, n)) return false;
      director.replay(g, job);
      return true;
    });
  if (c.namePrompt)
    return ask(c.namePrompt, c.confirm || c.desc || 'Choose a first name.', 'Continue', run, {
      value: c.defaultName,
    });
  if (c.confirm) return ask(c.label, c.confirm, 'Confirm', () => run());
  run();
}
const answer = (c, event = false) => {
  const lock = c.disabled || (!event && g.ended ? 'Life complete' : '');
  const blocked = lock || (!event && g.queue.length);
  return button(
    line(c.label, [c.desc, hints && c.hint].filter(Boolean).join(' · ')) +
      (lock ? '<small class="reason">' + e(lock) + '</small>' : icon('next', 17)),
    () => use(c),
    event ? 'answer' : 'row choice',
    blocked,
  );
};
const choices = (items) => '<div class="choices">' + list(items, (x) => answer(x)) + '</div>';
function brand() {
  return button(sun + '<span>Two-One-Oh <em>Lifetimes</em></span>', () => go('menu'), 'brand', false, 'Game menu');
}
function header() {
  return (
    '<header><div>' +
    brand() +
    '<div class="inline">' +
    (g && previous ? round('undo', 'Undo last move', undo) : '') +
    (g && !g.ended ? round('fast', 'Play ahead', () => go('ahead')) : '') +
    round('menu', 'Menu and saves', () => go('menu')) +
    '</div></div></header>'
  );
}
function cover() {
  const all = saves(),
    recent = all[0];
  return (
    '<div class="front"><div class="fronttop"><a href="../" class="gameback">' +
    icon('back', 17) +
    'All games</a>' +
    btn('How to play', () => go('help'), 'info', 'ghost') +
    '</div>' +
    '<div class="splash"><div class="lockup">' +
    sun +
    '<div class="kicker">TWO-ONE-OH</div><h1>Lifetimes</h1><div class="citylabel">San Antonio, Texas</div></div>' +
    '<div class="startstack">' +
    (recent
      ? button(
          icon('life', 23) +
            line(recent.game.ended ? 'View last life' : 'Continue', recent.game.name + ' · Age ' + recent.game.age) +
            icon('year'),
          () => begin(recent.game, recent.id),
          'primary start',
        )
      : '') +
    (!recent
      ? button(
          icon('year', 23) + line('Play in 3D', 'Start with a career') + icon('next'),
          startLive,
          'primary start',
        )
      : '') +
    button(
      icon('plus', 23) +
        line(recent ? 'New life' : 'Start a life', 'Choose a family and starting age') +
        icon('year'),
      () => {
        draft = fresh();
        go('create');
      },
      'glass start',
    ) +
    '<div class="pair">' +
    btn('Surprise me', randomLife, 'dice', 'glass') +
    btn('Saved lives', () => go('saves'), 'save', 'glass') +
    '</div>' +
    btn('Life challenges', () => go('challenges'), 'flag', 'trials') +
    '</div></div></div>'
  );
}
function startLive() {
  const a = fresh();
  const life = newLife({ ...a, bg: roll(a, 'first job').pick(['pilot', 'doctor', 'musician']) });
  // A quick live start goes straight to the first morning. The custom
  // creator keeps its opening vignette and the same annual story chain.
  life.queue = [];
  begin(life);
}
function randomLife() {
  const a = fresh();
  a.bg = roll(a, 'background').pick(roots).id;
  delete a.area;
  begin(newLife(a));
}
const brandLite = () => '<div class="lowbrand">' + sun + ' Two-One-Oh <i>Lifetimes</i></div>';
function creation() {
  const b = roots.find((x) => x.id === draft.bg) || roots[0],
    range = b.start?.age || [0, 0];
  const age = draft.age ?? range[0];
  const part = (s, i) => {
    const t = Array.isArray(s.text)
      ? s.text.find(([answer]) => !answer || draft.answers?.includes(answer))?.[1]
      : s.text;
    const selected = s.answers.find((a) => a.id === draft.answers?.[i]);
    return (
      '<div class="formpart">' +
      (t ? hint(t) : '') +
      field(
        s.q,
        select('q' + i, [['', 'Surprise me'], ...s.answers.map((a) => [a.id, a.n])], draft.answers?.[i] || '', s.q),
      ) +
      (selected ? hint(selected.d || '') : '') +
      '</div>'
    );
  };
  return (
    '<div class="maker"><div class="makerart">' +
    brandLite() +
    '<div class="portrait">' +
    portrait(draft.face, draft.sex, age) +
    round('dice', 'Change appearance', () => {
      draft.face = seed();
      rerender();
    }) +
    '</div></div>' +
    '<div class="makerinner"><div class="split">' +
    title('Start a life') +
    btn(
      'Shuffle',
      () => {
        draft = fresh();
        rerender();
      },
      'dice',
      'text',
    ) +
    '</div>' +
    field(
      'Starting point',
      select(
        'bg',
        roots.map((x) => [x.id, x.n]),
        draft.bg,
        'Starting point',
      ),
    ) +
    hint(b.line) +
    '<div class="pair">' +
    field('First name', '<input id="first" maxlength="24" autocomplete="off" value="' + e(draft.first) + '">') +
    field('Last name', '<input id="last" maxlength="26" autocomplete="off" value="' + e(draft.last) + '">') +
    '</div>' +
    '<div class="pair">' +
    field(
      'Sex',
      select(
        'sex',
        [
          ['f', 'Female'],
          ['m', 'Male'],
        ],
        draft.sex,
        'Sex',
      ),
    ) +
    (age
      ? field(
          'Starting age',
          select(
            'age',
            Array.from({ length: range[1] - range[0] + 1 }, (_, i) => [range[0] + i, String(range[0] + i)]),
            age,
            'Starting age',
          ),
        )
      : field('Birth year', '<input value="2026" disabled>')) +
    '</div>' +
    field('Neighborhood', select('area', districts, draft.area, 'Neighborhood')) +
    field(
      'Personality',
      select(
        'trait',
        Object.entries(traits).map(([k, v]) => [k, v[0]]),
        draft.trait,
        'Personality',
      ),
    ) +
    hint(traits[draft.trait][1]) +
    (draft.bg === 'own'
      ? field(
          'Starting cash',
          select(
            'capital',
            [0, 1500, 12000, 65000].map((n) => [n, money(n)]),
            draft.capital ?? 1500,
            'Starting cash',
          ),
        )
      : '') +
    (b.sections.length
      ? '<details id="past" ' +
        (draft.past ? 'open' : '') +
        '><summary>Shape my backstory</summary>' +
        list(b.sections, part) +
        '</details>'
      : '') +
    btn(
      'Begin my life',
      () => {
        begin(newLife(draft));
      },
      'year',
      'primary wide',
    ) +
    '</div></div>'
  );
}
function updateDraft(control) {
  const k = control.id,
    v = control.value;
  draft.past = $('#past')?.open;
  if (k === 'bg') {
    const b = roots.find((x) => x.id === v);
    draft.bg = v;
    draft.age = b.start?.age[0] || 0;
    draft.answers = [];
    draft.past = false;
    if (districts.includes(b.start?.home?.near)) draft.area = b.start.home.near;
  } else if (/^q\d/.test(k)) draft.answers[+k.slice(1)] = v;
  else if (k === 'sex') {
    draft.sex = v;
    draft.first = identity(draft.seed, v).first;
  } else draft[k] = ['age', 'capital'].includes(k) ? Number(v) : v;
  rerender();
}
function card() {
  return (
    '<aside><div class="profile"><div class="photo"></div><div class="person">' +
    portrait(g.face, g.sex, g.age) +
    '<div class="identity"><b>' +
    e(g.name) +
    '</b><small>' +
    e(g.ended ? 'Life complete' : occupation(g)) +
    '</small><small>' +
    icon('place', 14) +
    e(g.area) +
    '</small></div></div>' +
    '<div class="purse">' +
    button('<small>Age</small><b>' + g.age + '</b>', () => root(g.ended ? 'report' : 'life')) +
    button('<small>Cash</small><b>' + money(g.cash) + '</b>', () => root('money')) +
    button('<small>Year</small><b>' + g.year + '</b>', () => root('book')) +
    '</div>' +
    '<div class="meters">' +
    list(
      stats,
      ([id, n, ic]) =>
        '<div class="meter ' +
        id +
        '"><div>' +
        icon(ic, 15) +
        '<span>' +
        n +
        '</span><b>' +
        e(g[id]) +
        '</b></div>' +
        bar(g[id]) +
        '</div>',
    ) +
    '</div></div>' +
    '<div class="deskonly">' +
    nav() +
    '</div></aside>'
  );
}
function nav() {
  const curr = Object.keys(groups).find((k) => groups[k].includes(page)) || 'life';
  const tabs = [
    ['life', 'Life'],
    ['work', g.age < 16 ? 'School' : 'Work'],
    ['people', 'People'],
    ['activities', 'Activities'],
    ['money', 'Money'],
    ['book', 'Journal'],
  ];
  return (
    '<nav>' +
    list(tabs, ([ic, n]) =>
      button(
        icon(ic, 22) +
          '<span>' +
          n +
          '</span>' +
          (ic === 'life' && g.queue.length ? '<sup>' + g.queue.length + '</sup>' : ''),
        () => root(ic === 'life' && g.ended ? 'report' : ic),
        ic === curr ? 'current' : '',
      ),
    ) +
    '</nav>'
  );
}
function outcome() {
  return message
    ? '<div class="result" role="status">' +
        icon('check', 18) +
        '<div>' +
        e(message) +
        (memory ? '<small>' + e(memory) + '</small>' : '') +
        '</div></div>'
    : '';
}
let panel = 'now',
  category = 'Care',
  expanded = false,
  lastTick = 0,
  lastPaint = 0;
const needs = { energy: 'Energy', food: 'Food', fun: 'Fun', social: 'Social', hygiene: 'Hygiene' };
const places = {
  home: 'Home',
  bedroom: 'Bedroom',
  school: 'Classroom',
  clinic: 'Clinic',
  garden: 'Backyard',
  park: 'River Walk',
  street: 'San Antonio',
  shop: 'Shop',
  workshop: 'Workshop',
  office: 'Office',
};
function changeDay(fn, reset = true) {
  fn();
  save();
  const top = reset ? 0 : $('#pane')?.scrollTop || 0;
  render();
  if ($('#pane')) $('#pane').scrollTop = top;
}
function switchPanel(s) {
  panel = s;
  render();
}
function selectJob(job, now) {
  if (!director.order(g, job.id, now)) return toast('That activity is unavailable.');
  if (now) panel = 'now';
  else toast('Added · ' + job.label);
  changeDay(() => {}, now);
}
function walkInCity() {
  if (g.queue.length) return toast('Answer the question below to head outside.');
  if (g.age < 4) return toast('Neighborhood walks open at age four.');
  const who = g;
  view.cityWalk(() => {
    if (g !== who || page !== 'life' || g.queue.length) return;
    selectJob({ id: 'walk' }, true);
  });
}
function playPanel() {
  const d = g.day;
  const categor = ['Care', 'Work & school', 'Leisure', 'People'];
  const available = daily(g);
  const tabs = categor.filter((c) => available.some((j) => j.group === c));
  if (!tabs.includes(category)) category = tabs[0];
  return (
    '<div class="split planhead"><h2>Add an action</h2>' +
    btn('Done', () => switchPanel('now'), 'check', 'text') +
    '</div>' +
    '<div class="daytabs">' +
    list(tabs, (t) =>
      btn(
        t,
        () => {
          category = t;
          render();
        },
        '',
        t === category ? 'sel' : '',
      ),
    ) +
    '</div>' +
    '<div class="explain">Tap an activity to do it now, or + to queue it.</div>' +
    list(
      available.filter((j) => j.group === category),
      (job) =>
        '<div class="schedule">' +
        button(
          line(job.label, job.disabled || job.desc) +
            '<span class="duration">' +
            director.duration(job.minutes) +
            '</span>',
          () => selectJob(job, true),
          'startjob',
          job.disabled,
        ) +
        button(icon('plus', 19), () => selectJob(job, false), 'addjob', job.disabled, 'Queue ' + job.label) +
        '</div>',
    ) +
    (category === 'Work & school'
      ? linkTo(
          g.age >= 16 ? 'Find a job' : 'School and training',
          'Career options and requirements',
          'work',
          g.age >= 16 ? 'jobs' : 'learn',
        )
      : '')
  );
}
const every = [
  ['every', 'Every day'],
  ['weekday', 'Weekdays'],
  ['weekend', 'Weekends'],
];
function repeatPanel() {
  const d = g.day,
    possible = daily(g).filter((j) => !j.festival);
  const listJobs = possible.filter((j) => !d.repeat.some((item) => item.id === j.id));
  return (
    '<div class="split"><h2>Daily routine</h2>' +
    btn('Done', () => switchPanel('now'), 'check', 'text') +
    '</div>' +
    hint('Free will fits these into your day after meals, rest, school and work. Your queue comes first.') +
    list(d.repeat, (slot, i) => {
      const match = possible.find((j) => j.id === slot.id);
      return (
        '<div class="queueitem"><div class="startjob">' +
        line(
          match?.label || slot.label,
          (match ? '' : 'Unavailable · ') +
            every.find((x) => x[0] === slot.days)?.[1] +
            ' after ' +
            director.clock(slot.hour * 60),
        ) +
        '</div>' +
        button(
          icon('close', 18),
          () => changeDay(() => d.repeat.splice(i, 1)),
          'addjob',
          false,
          'Stop repeating ' + slot.label,
        ) +
        '</div>'
      );
    }) +
    (listJobs.length
      ? '<div class="ruleform">' +
        field(
          'Activity',
          select(
            'repeatwhat',
            listJobs.map((j) => [j.id, j.label]),
            listJobs[0].id,
            'Repeat activity',
          ),
        ) +
        '<div class="pair">' +
        field('Days', select('repeatdays', every, 'every', 'Repeat days')) +
        field(
          'After',
          select(
            'repeathour',
            [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((h) => [
              String(h),
              director.clock(h * 60),
            ]),
            '17',
            'Preferred time',
          ),
        ) +
        '</div>' +
        btn(
          'Add to routine',
          () => {
            const job = listJobs.find((x) => x.id === $('#repeatwhat').value);
            if (!job) return;
            const slot = {
              id: job.id,
              label: job.label,
              days: $('#repeatdays').value,
              hour: Number($('#repeathour').value),
            };
            changeDay(() => {
              d.repeat.push(slot);
              d.auto = true;
            });
          },
          'plus',
          'primary wide',
        ) +
        '</div>'
      : '') +
    link('Drop-in invitations', d.askVisits ? 'Ask me each time' : 'Let my character say yes', 'people', () =>
      changeDay(() => {
        d.askVisits = !d.askVisits;
        if (!d.askVisits) d.invitation = false;
      }),
    )
  );
}
function currentPlan() {
  const d = g.day,
    j = d.current;
  const controls =
    '<div class="split planhead"><h2>Up next' +
    (d.queue.length ? ' · ' + d.queue.length : '') +
    '</h2>' +
    btn('Add action', () => switchPanel('add'), 'plus', 'primary smalladd') +
    '</div>';
  const queued = list(
    d.queue,
    (item, i) =>
      '<div class="queueitem">' +
      button(
        '<span class="num">' + (i + 1) + '</span>' + line(item.label, director.duration(item.minutes)),
        () => {
          if (director.order(g, item.id, true)) d.queue.splice(i, 1);
          else toast('That activity is unavailable.');
          changeDay(() => {});
        },
        'startjob',
        false,
        'Do now · ' + item.label,
      ) +
      (i
        ? button(
            '↑',
            () =>
              changeDay(() => {
                d.queue.splice(i - 1, 0, d.queue.splice(i, 1)[0]);
              }),
            'addjob',
            false,
            'Move up · ' + item.label,
          )
        : '') +
      button(
        icon('close', 18),
        () => changeDay(() => d.queue.splice(i, 1)),
        'addjob',
        false,
        'Remove · ' + item.label,
      ) +
      '</div>',
  );
  const advice = d.auto ? 'Free will fills gaps in your plan.' : 'Choose an activity or turn on free will.';
  const chips = daily(g).filter((m) => m.id !== j?.id && !m.disabled);
  const favorites = [
    ['work', 'class', 'story', 'cook', 'eat'],
    ['walk', 'play'],
    ['meet:', 'phone'],
    ['music', 'read'],
  ];
  const picks = favorites
    .map((set) => set.map((k) => chips.find((v) => v.id.startsWith(k))).find(Boolean))
    .filter(Boolean);
  return (
    controls +
    (queued || '<p class="explain">' + advice + '</p>') +
    '<div class="picks">' +
    list(picks, (m) => btn(m.label, () => selectJob(m, true), '', 'quickact')) +
    '</div>' +
    button(
      icon('clock', 17) + 'Daily routine' + (d.repeat.length ? ' · ' + d.repeat.length : '') + icon('next', 15),
      () => switchPanel('repeat'),
      'routineedit',
    ) +
    '<div class="timejumps">' +
    btn('Next morning', () => transact(() => director.morning(g), 'day'), 'clock', 'soft') +
    btn('Age up to ' + (g.age + 1), () => transact(() => birthday(g), 'birthday'), 'year', 'soft ageup') +
    '</div>' +
    (d.recent.length
      ? '<div class="split"><h3>Today & yesterday</h3>' +
        btn('All recent', () => switchPanel('recent'), 'book', 'text') +
        '</div>' +
        hint(d.recent[0])
      : '') +
    outcome() +
    track() +
    (g.age >= 18 && !g.career.job && !g.career.retired
      ? linkTo('Find work', 'Compare pay and qualifications', 'work', 'jobs')
      : '') +
    (g.condition ? linkTo('Get help with ' + g.condition, 'A free visit', 'health', 'well') : '') +
    (g.challenge ? linkTo(challengeInfo(g).title, challengeInfo(g).summary, 'star', 'goals') : '') +
    (g.wish
      ? linkTo('Life goal', milestones.find(([k]) => k === g.wish)?.[1] || 'Check your progress', 'flag', 'goals')
      : '') +
    '<div class="split"><h3>Recent memories</h3>' +
    btn('Journal', () => root('book'), 'book', 'text') +
    '</div>' +
    entries(
      g.log
        .map((_, i) => i)
        .slice(-3)
        .reverse(),
    )
  );
}
function story() {
  const ev = encounter(g);
  if (ev)
    return (
      '<div class="decision"><div class="split"><div class="over">' +
      icon(ev.category, 17) +
      e(categories[ev.category] || 'Life') +
      '</div><small>' +
      (g.queue.length > 1 ? g.queue.length + ' decisions' : 'Your choice') +
      '</small></div><h2>' +
      e(ev.title) +
      '</h2><p>' +
      e(ev.text) +
      '</p><div class="answers">' +
      list(ev.choices, (c) => answer(c, true)) +
      '</div></div>' +
      outcome()
    );
  if (g.day.invitation)
    return (
      '<div class="decision"><div class="over">Incoming invitation</div><h2>' +
      e(g.day.current.incoming) +
      '</h2>' +
      hint(g.day.current.label + ' · ' + director.duration(g.day.current.minutes)) +
      '<div class="pair">' +
      btn(
        'Join in',
        () =>
          changeDay(() => {
            g.day.invitation = false;
            g.day.paused = false;
            panel = 'now';
          }),
        'check',
        'primary',
      ) +
      btn(
        'Maybe later',
        () =>
          changeDay(() => {
            director.decline(g);
            panel = 'now';
          }),
        'close',
        'soft',
      ) +
      '</div></div>'
    );
  if (panel === 'repeat') return repeatPanel();
  if (panel === 'add') return playPanel();
  if (panel === 'recent')
    return (
      '<div class="split"><h2>Recent activities</h2>' +
      btn('Done', () => switchPanel('now'), 'check', 'text') +
      '</div>' +
      list(g.day.recent, (s) => '<p class="mem">' + e(s) + '</p>')
    );
  return currentPlan();
}
function live() {
  const d = g.day,
    j = d.current,
    event = g.queue.length > 0;
  const now =
    (d.invitation ? 'Incoming invitation' : j?.label) || (event ? 'Waiting for your decision' : 'Ready for a plan');
  const what = j
    ? j.incoming ||
      [
        j.scheduled ? 'Daily routine' : j.automatic ? 'Free will' : j.external ? 'Your choice' : 'Your plan',
        places[j.place],
        director.duration(j.minutes),
      ].join(' · ')
    : event
      ? 'Choose below to keep time moving.'
      : 'The clock waits for you.';
  const meters = list(
    Object.entries(needs),
    ([key, label]) =>
      '<div class="need"><div>' +
      label +
      ' <b id="n-' +
      key +
      '"></b></div><div class="meterline"><div id="m-' +
      key +
      '"></div></div></div>',
  );
  const speeds = list([1, 3, 8, 24], (speed) =>
    button(
      speed + '×',
      () =>
        changeDay(() => {
          d.speed = speed;
          d.paused = false;
        }, false),
      d.speed === speed ? 'on' : '',
      false,
      'Speed ' + speed + '×',
    ),
  );
  const controls =
    button(
      d.paused
        ? '<svg width="18" height="18" viewBox="0 0 18 18"><path fill="currentColor" d="M4 2l12 7L4 16Z"/></svg>'
        : 'Ⅱ',
      () => changeDay(() => (d.paused = !d.paused), false),
      'toggleplay',
      false,
      d.paused ? 'Play' : 'Pause',
    ) +
    '<div class="rates">' +
    speeds +
    '</div>' +
    button(
      '<i></i>Free will ' + (d.auto ? 'on' : 'off'),
      () =>
        changeDay(() => {
          d.auto = !d.auto;
          if (!d.auto && j?.automatic) director.stop(g);
          if (d.auto) d.paused = false;
        }, false),
      'autoplay' + (d.auto ? ' enabled' : ''),
      false,
      'Free will ' + (d.auto ? 'on' : 'off'),
    );
  const card =
    button(
      portrait(g.face, g.sex, g.age) + line(g.name, 'Age ' + g.age + ' · ' + occupation(g)),
      () => go('report'),
      'liveperson',
      false,
      'Life so far',
    ) + button(money(g.cash), () => root('money'), 'bank');
  return (
    '<div class="watch"><div class="monitor"><div class="profileband">' +
    card +
    '</div>' +
    '<div id="screen"><div id="viewNote">Getting ready…</div><div class="edge">' +
    button(
      '<strong id="clock"></strong><small id="cal"></small>',
      () => go('ahead'),
      'timeplate',
      false,
      'Calendar and fast forward',
    ) +
    '<div class="edgebuttons">' +
    (g.age >= 4
      ? button(icon('place', 15) + '<span id="tourLabel">City walk</span>', walkInCity, 'tour', event, 'City walk')
      : '') +
    button(
      expanded ? '↙' : '⛶',
      () => changeDay(() => (expanded = !expanded), false),
      'growview',
      false,
      expanded ? 'Exit large view' : 'Large view',
    ) +
    '</div></div><div id="streetName"></div></div>' +
    '<div class="needs">' +
    meters +
    '</div><div class="playcontrols">' +
    controls +
    '</div></div>' +
    '<div class="direction"><div class="currentact"><div class="nowline">' +
    '<span class="signal' +
    (d.paused || !j ? ' wait' : '') +
    '"></span>' +
    line(now, what) +
    (j && !d.invitation
      ? button(icon('year', 19), finish, 'finish', false, 'Finish now') +
        (!j.external ? button(icon('close', 18), cancelJob, 'canceljob', false, 'Cancel activity') : '')
      : '') +
    '</div><div id="progress"><div></div></div></div>' +
    '<div id="pane">' +
    story() +
    '</div></div></div>' +
    '<div class="livefoot">' +
    nav() +
    '</div>'
  );
}
function finish() {
  if (!g.day.current || g.day.invitation) return;
  const old = g.age;
  director.complete(g);
  if (old !== g.age) panel = 'now';
  if (!g.ended) director.next(g);
  save();
  if (g.ended) {
    previous = null;
    root('report');
    return;
  }
  const pos = $('#pane')?.scrollTop || 0;
  render();
  if ($('#pane') && !g.day.invitation && old === g.age) $('#pane').scrollTop = pos;
}
function cancelJob() {
  if (g.day.current?.incoming) toast('You passed on this visit.');
  changeDay(() => {
    director.decline(g);
    if (!g.day.queue.length) g.day.paused = true;
  });
}
function drawControls(time) {
  $('#clock').textContent = director.clock(time.minute);
  $('#cal').textContent = director.calendar(time.number);
  for (const k of Object.keys(needs)) {
    const n = Math.round(time.needs[k]);
    $('#n-' + k).textContent = n;
    const fill = $('#m-' + k);
    fill.style.width = n + '%';
    fill.className = n < 20 ? 'low' : n < 40 ? 'medium' : '';
  }
  $('#progress div').style.width = 100 * g.day.progress + '%';
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.23, Math.max(0, (now - lastTick) * 0.001));
  if (now - lastTick < 30) return;
  lastTick = now;
  if (!g || g.ended || page !== 'life' || document.hidden || !$('#screen') || dialog.open) return;
  const d = g.day,
    active = d.current && !d.paused && !d.invitation;
  if ((d.paused || !active) && now - lastPaint < 65) return;
  const time = director.preview(g);
  const ready = view.draw(dt * (active ? Math.min(2, Math.sqrt(d.speed)) : 1), time, g, d.paused);
  if (!ready) return;
  if (now - lastPaint > 70) {
    drawControls(time);
    lastPaint = now;
  }
  if (!active) return;
  d.progress += (dt * d.speed) / director.dimensions(g);
  if (d.progress >= 1) {
    d.progress = 1;
    finish();
  }
}
function checkpoint() {
  if (g && page === 'life' && !g.ended) save();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) checkpoint();
  lastTick = performance.now();
});
window.addEventListener('pagehide', checkpoint);
window.addEventListener('restore-view', () => {
  if (page === 'life') render();
});
window.addEventListener('map-failed', () => toast('City map unavailable. You can still play in the close view.'));
requestAnimationFrame(frame);

function work() {
  const info = careerInfo(g),
    a = workActions(g);
  const view = a.filter((x) => x.group !== 'Seasonal jobs');
  return (
    title(occupation(g), g.age < 16 ? 'Education' : 'Work & education') +
    (salary(g)
      ? figures([
          ['Annual pay', money(salary(g))],
          ['Years employed', g.career.totalYears],
          ['Promotions', g.career.promotions],
        ])
      : '') +
    (info.length ? '<div class="pad">' + list(info, (x) => hint(x)) + '</div>' : '') +
    linkTo(
      g.age < 18 ? 'School and training' : 'Education and licenses',
      g.age < 5 ? 'Learning and play' : 'Courses, clubs, qualifications and funding',
      'school',
      'learn',
    ) +
    track() +
    linkTo('Career paths', 'Compare 132 jobs and every promotion', 'work', 'jobs') +
    (g.age >= 8 ? linkTo('Side jobs', 'Quick ways to earn money', 'money', 'gigs') : '') +
    (g.career.job
      ? linkTo('My career ladder', 'See the requirements for your next role', 'flag', 'job', g.career.job)
      : '') +
    (view.length ? sub('Work decisions') + choices(view) : '')
  );
}
function learn() {
  const all = educationActions(g),
    keys = [...new Set(all.map((x) => x.group || 'School'))];
  const items = all.filter((a) => !schoolGroup || (a.group || 'School') === schoolGroup);
  return (
    title('Education', occupation(g)) +
    (g.age >= 16
      ? hint(
          'Program prices cover all years. Loans cover tuition beyond your $9,000 cash reserve. Students can work up to 20 hours a week.',
        )
      : '') +
    (g.career.training ? hint(careerInfo(g).join(' · '), 'pad') : '') +
    (keys.length > 1 ? select('training', [['', 'All programs'], ...keys], schoolGroup, 'Training category') : '') +
    list(
      keys.filter((k) => !schoolGroup || k === schoolGroup),
      (k) => sub(k) + choices(items.filter((x) => (x.group || 'School') === k)),
    ) +
    (items.length ? '' : blank('No programs in this group. Choose all programs.'))
  );
}
function filterInput(text) {
  return (
    '<div class="search">' +
    icon('search') +
    '<input type="search" id="filter" value="' +
    e(search) +
    '" placeholder="' +
    e(text) +
    '" aria-label="' +
    e(text) +
    '"></div>'
  );
}
function careerView() {
  const all = jobList(g);
  return (
    title('Career paths', all.length + ' paths in San Antonio') +
    filterInput('Search jobs, titles or skills') +
    '<div class="pair">' +
    select('group', [['', 'All fields'], ...[...new Set(all.map((x) => x.group))].sort()], jobGroup, 'Field') +
    select('sort', ['Recommended', 'Highest pay', 'A to Z'], sort, 'Sort jobs') +
    '</div>' +
    '<label class="inline"><input type="checkbox" id="only" ' +
    (only ? 'checked' : '') +
    '>Eligible now</label>' +
    '<div id="results">' +
    jobs(all) +
    '</div>'
  );
}
function jobs(all) {
  const found = all.filter(
    (x) =>
      (!only || !x.disabled) &&
      (!jobGroup || jobGroup === x.group) &&
      [x.name, x.group, x.label, x.desc].join(' ').toLowerCase().includes(search.toLowerCase()),
  );
  found.sort((a, b) =>
    sort === 'A to Z'
      ? a.name.localeCompare(b.name)
      : sort === 'Highest pay'
        ? b.pay - a.pay
        : Number(!!a.disabled) - Number(!!b.disabled) || b.pay - a.pay,
  );
  return (
    sub(found.length + ' paths') +
    list(found, (x) =>
      button(
        line(x.name, x.label + ' · ' + x.desc) +
          (x.disabled ? '<small class="lock">' + e(x.disabled) + '</small>' : '') +
          '<b class="salary">' +
          (x.pay ? money(x.pay) : 'Unpaid') +
          '</b>' +
          icon('next', 16),
        () => go('job', x.id),
        'row job',
      ),
    ) +
    (found.length ? '' : blank('No matches. Try another field or turn off Eligible now.'))
  );
}
function job() {
  const x = jobList(g).find((j) => j.id === arg);
  return (
    title(x.name, x.group) +
    hint(x.desc) +
    choices([
      {
        ...x,
        label: x.disabled === 'Current job' ? 'Current role' : 'Apply as ' + x.label,
        desc: money(x.pay) + ' per year',
      },
    ]) +
    link(
      g.target === x.id ? 'View my plan' : 'Track this career',
      'See your next step, including courses and licenses',
      'flag',
      () => {
        g.target = x.id;
        save();
        go('plan');
      },
    ) +
    linkTo('Get qualified', 'Find a program or license', 'school', 'learn') +
    sub('Promotion path') +
    list(
      careerPath(g, x.id),
      (p, i) =>
        '<div class="step"><span class="num">' +
        (i + 1) +
        '</span>' +
        line(p.title, p.requirement) +
        '<div class="pay">' +
        money(p.pay) +
        (p.active ? tag('You') : '') +
        '</div></div>',
    )
  );
}
function side() {
  return title('Side jobs') + choices([...workActions(g).filter((x) => x.group === 'Seasonal jobs'), ...oddJobs(g)]);
}
function people() {
  const all = contacts(g),
    show = all.filter((p) =>
      contactFilter === 'Memories'
        ? p.dead
        : !p.dead &&
          (contactFilter === 'Everyone' ||
            (contactFilter === 'Family' ? p.family || p.partner : !p.family && !p.partner)),
    );
  return (
    title('My people', g.people.invited + ' invitations · ' + g.people.went + ' accepted') +
    linkTo('Family album', 'Relatives across generations', 'family', 'relatives') +
    '<details><summary>Meet people and make plans</summary>' +
    choices(socialActions(g)) +
    '</details>' +
    select('contact', ['Everyone', 'Family', 'Friends', 'Memories'], contactFilter, 'Contact group') +
    list(show, (p) =>
      button(
        portrait(hashOf(g.seed, p.id), p.sex, p.age) +
          line(p.name, p.role + ' · ' + (p.dead ? 'In memory' : 'Age ' + p.age) + (p.rift ? ' · Falling out' : '')) +
          (p.dead ? '' : '<span class="bond">' + e(p.bond) + bar(p.bond) + '</span>') +
          icon('next', 16),
        () => go('person', p.id),
        'row contact',
      ),
    ) +
    (show.length ? '' : blank('No one in this group yet.'))
  );
}
function person() {
  const p = contacts(g).find((p) => p.id === arg);
  return (
    '<div class="profilehead">' +
    portrait(hashOf(g.seed, p.id), p.sex, p.age) +
    title(p.name, p.role + ' · ' + (p.dead ? 'In memory' : 'Age ' + p.age)) +
    '</div>' +
    hint(p.detail || '') +
    (p.dead ? '' : figures([['Bond', p.bond + ' / 100'], ...(p.child ? [['Support', p.support || 0]] : [])])) +
    choices(personActions(g, arg)) +
    (p.history.length ? sub('Shared memories') + list(p.history, (x) => '<p class="mem">' + e(x) + '</p>') : '')
  );
}
function activities() {
  return (
    title('Activities', traits[g.trait][0] + ' · ' + habits[g.routine][0]) +
    (g.age < 4
      ? choices(wellness(g))
      : linkTo(
          'Health and happiness',
          g.condition ? 'Get help with ' + g.condition : 'Exercise, rest and care',
          'health',
          'well',
        ) +
        (g.age >= 6 ? linkTo('My routine', habits[g.routine][0], 'clock', 'habits') : '') +
        linkTo('Hobbies and projects', g.completed.length + ' finished · ' + g.wins + ' wins', 'art', 'hobbies') +
        linkTo('Practice a skill', 'Build your abilities', 'charm', 'skills') +
        linkTo('Family kitchen', recipeBox(g).length + ' recipes in the family book', 'home', 'kitchen') +
        linkTo('Around San Antonio', 'Festivals, traditions and neighborhoods', 'city', 'city') +
        linkTo('Explore and travel', g.places.length + ' places visited', 'globe', 'travel') +
        linkTo('Pets', g.pets.map((p) => p.name).join(', ') || 'Bring a pet home', 'life', 'pets') +
        (g.age >= 8 ? linkTo('Help the neighborhood', 'Volunteer, organize or donate', 'city', 'community') : '') +
        (g.age >= 8 ? linkTo('Pick up a side job', 'Earn a little extra', 'work', 'gigs') : '')) +
    linkTo('Life goals', 'Choose a milestone to pursue', 'flag', 'goals')
  );
}
function skills() {
  const groups = GROUPS.filter((group) => !['street', 'weapons'].includes(group.id));
  return (
    title('Skill practice') +
    hint('Practice takes one action. Experience also grows through work, school, hobbies and everyday decisions.') +
    list(
      groups,
      (k) =>
        '<details><summary>' +
        e(k.n) +
        ' · ' +
        k.list.length +
        '</summary>' +
        list(k.list, (id) => {
          const x = practice(g, id),
            n = g.skills[id] || 0;
          return answer({ ...x, label: SKILLS[id].n, desc: n + '/100 · ' + levelWord(n) + ' · ' + x.desc });
        }) +
        '</details>',
    )
  );
}
function hobbies() {
  return (
    title('Hobbies and projects') +
    hint('Practice to reach level 10, finish a project in three steps, or compete for prizes at level 20.') +
    list(interests, ([n, k], i) =>
      button(
        line(n, 'Level ' + (g.skills[k] || 0) + (g.projects[k] ? ' · Project ' + g.projects[k] + '/3' : '')) +
          '<span class="bond">' +
          bar(g.skills[k] || 0) +
          '</span>' +
          icon('next', 16),
        () => go('hobby', i),
        'row',
      ),
    )
  );
}
function focusHobby() {
  const [n, k] = interests[arg];
  return (
    title(n, 'Skill ' + (g.skills[k] || 0) + ' / 100') +
    bar(g.skills[k] || 0) +
    choices(hobby(g, arg)) +
    list(
      g.completed.filter((x) => x.k === k),
      (x) => hint('Age ' + x.age + ' · Completed ' + x.piece),
    )
  );
}
function finance() {
  const a = g.annual,
    home = g.house,
    shop = g.shop,
    costs = expenses(g, contacts(g));
  const led = a
    ? [
        ['Salary or pension', a.wages],
        ['Allowance', a.income],
        ['Business income', a.profit],
        ['Taxes', -a.tax],
        ['Bills after assistance', -a.bills],
        ['Debt payments', -a.repayment],
        ['Savings interest', a.interest],
        ['Market returns', a.gain],
      ].filter((x) => x[1])
    : [];
  return (
    title('Money', 'Household') +
    figures([
      ['Cash', money(g.cash)],
      ['Net worth', money(worth(g))],
      ['Debt', money(g.debt + home.loan)],
    ]) +
    (g.age >= 12
      ? linkTo('Bank and investments', money(g.savings) + ' saved · ' + money(g.fund) + ' invested', 'money', 'funds')
      : '') +
    (g.age >= 18
      ? linkTo('Move or buy a home', home.name + ' · ' + g.area, 'home', 'move') +
        linkTo('Garage', g.car?.name || 'Browse vehicles', 'place', 'garage') +
        linkTo(
          'Run a business',
          shop ? shop.name + ' · Level ' + shop.level : 'Start a venture on the side',
          'work',
          'business',
        ) +
        linkTo('My will', 'Choose how to divide your estate', 'book', 'will')
      : '') +
    (g.age >= 8 ? linkTo('Side jobs', 'Earn extra cash', 'work', 'gigs') : '') +
    (g.age < 18
      ? hint(
          'Family covers your basics until 18. Allowance starts at six, side jobs at eight, and savings at twelve.',
          'pad',
        )
      : '') +
    (led.length ? sub('Last birthday') + facts(led.map(([k, n]) => [k, money(n)])) : '') +
    sub('Balance sheet') +
    facts(
      [
        ['Savings', g.savings],
        ['Investment fund', g.fund],
        ['Home value', home.value],
        ['Mortgage', -home.loan],
        ['Personal debt', -g.debt],
        ['Vehicle', g.car?.value],
        ['Business', shop?.value],
      ]
        .filter((x) => x[1])
        .map(([k, n]) => [k, money(n)]),
    ) +
    (g.age >= 18
      ? sub('Next year’s bills') +
        facts(
          [...Object.entries(costs).filter((x) => x[1]), ['Total before assistance', total(costs)]].map(([k, n]) => [
            k,
            money(n),
          ]),
        ) +
        hint(
          'Annual estimates in game dollars. A shared room and basics cost $9,000 a year. Assistance can cover basics when income and cash are low. Shortfalls become personal debt. Taxes and loan payments are separate.',
        )
      : '')
  );
}
function activityPage() {
  const pages = {
    well: ['Health and happiness', wellness, ''],
    travel: ['Explore and travel', travel, 'Travel outside the city opens at 18.'],
    community: ['Help the neighborhood', community, ''],
    pets: ['Pets', pets, 'Up to three companions at home.'],
    habits: ['My routine', routines, 'Choose a habit to keep each year. Changing it takes one action.'],
    funds: [
      'Bank and investments',
      funds,
      'Personal debt accrues 1.8% a year up to $2,500. Every birthday, 24% of cash above $1,800 goes toward repayment.',
    ],
    garage: [
      'Garage',
      garage,
      g.car ? 'Vehicle value · ' + money(g.car.value) : 'One vehicle at a time. Resale value falls each year.',
    ],
    business: [
      g.shop?.name || 'Start a business',
      business,
      g.shop
        ? 'Level ' + g.shop.level + ' · Last profit ' + money(g.shop.profit) + ' · Value ' + money(g.shop.value)
        : 'Keep your job and run one business. Build your skill to improve profits. A slow year can cost you money.',
    ],
  };
  const [t, fn, desc] = pages[page];
  return (
    title(t) +
    (page === 'funds'
      ? figures([
          ['Savings', money(g.savings)],
          ['Invested', money(g.fund)],
          ['Debt', money(g.debt + g.house.loan)],
        ])
      : '') +
    (desc ? hint(desc) : '') +
    choices(fn(g))
  );
}
function move() {
  return (
    title('Find a home') +
    field('Neighborhood', select('district', districts, area, 'Neighborhood')) +
    hint(
      'You live in ' +
        g.area +
        '. Buying requires 10% down. Mortgages run 25 years with 3.75% interest on the remaining balance. Moving releases your current equity of ' +
        money(g.house.value - g.house.loan) +
        '.',
    ) +
    choices(housing(g, area))
  );
}
function entries(numbers) {
  return (
    '<div class="entries">' +
    list(numbers, (i) => {
      const x = g.log[i],
        on = g.pins.includes(i);
      return (
        '<article><i>' +
        icon(x.category, 17) +
        '</i><div><small>' +
        e(x.year) +
        ' · Age ' +
        e(x.age) +
        (x.major ? ' · Milestone' : '') +
        '</small><p>' +
        e(x.text) +
        '</p></div>' +
        button(
          icon('star', 17),
          () => {
            g.pins = on ? g.pins.filter((k) => k !== i) : [...g.pins, i];
            save();
            rerender();
          },
          'pin ' + (on ? 'on' : ''),
          false,
          on ? 'Unpin memory' : 'Pin memory',
        ) +
        '</article>'
      );
    }) +
    '</div>'
  );
}
function journal() {
  const cats = ['All', 'Milestones', 'Pinned', ...new Set(g.log.map((x) => categories[x.category] || x.category))];
  let nums = g.log
    .map((_, i) => i)
    .reverse()
    .filter((i) => {
      const x = g.log[i];
      return (
        notes === 'All' ||
        (notes === 'Milestones' && x.major) ||
        (notes === 'Pinned' && g.pins.includes(i)) ||
        notes === (categories[x.category] || x.category)
      );
    });
  return (
    title('Journal', g.name + ' · ' + g.log.length + ' memories') +
    linkTo(
      g.ended ? 'End-of-life report' : 'Life report so far',
      'Family, career, money and legacy',
      'report',
      'report',
    ) +
    linkTo('Year by year', 'Revisit any age and its decisions', 'clock', 'years') +
    linkTo('Milestones', Object.keys(g.awards).length + ' of ' + milestones.length + ' reached', 'flag', 'goals') +
    '<div class="pair">' +
    select('notes', cats, notes, 'Journal filter') +
    btn(
      'Add note',
      () =>
        ask(
          'Add a memory',
          'It will appear in your journal and report.',
          'Save',
          (text) => {
            if (!text) return;
            log(g, 'life', text);
            g.pins.push(g.log.length - 1);
            notes = 'Pinned';
            save();
            render();
          },
          { max: 400, placeholder: 'I want to remember…' },
        ),
      'plus',
    ) +
    '</div>' +
    (nums.length ? entries(nums) : blank('Tap a star next to a memory to save it here.'))
  );
}
function challengesPage() {
  return (
    title('Life challenges', 'Eight starting stories') +
    hint(
      'Each challenge starts a separate save. You keep playing after the last goal, and your result appears in the final report.',
    ) +
    list(
      challenges,
      (c) =>
        '<details><summary>' +
        e(c.title) +
        '</summary>' +
        hint(c.line) +
        list(c.goals, ([n]) => '<div class="fact">' + e(n) + '</div>') +
        btn(
          'Start at age ' + c.age,
          () => begin(newLife({ seed: seed(), bg: c.bg, age: c.age, capital: c.capital, challenge: c.id })),
          'flag',
          'primary wide',
        ) +
        '</details>',
    )
  );
}
function goals() {
  const challenge = challengeInfo(g);
  return (
    title('Milestones', Object.keys(g.awards).length + ' of ' + milestones.length + ' earned') +
    (challenge
      ? '<div class="pad">' +
        sub(challenge.title) +
        hint(challenge.summary) +
        list(challenge.goals, (x) => '<div class="fact">' + e(x.text) + icon(x.done ? 'check' : 'flag') + '</div>') +
        '</div>'
      : '') +
    hint('Track a goal on your Life page. You can earn all milestones without tracking them.') +
    list(milestones, ([k, n, desc]) => {
      const done = Object.hasOwn(g.awards, k),
        marked = g.wish === k;
      return button(
        '<i>' +
          icon(done ? 'check' : marked ? 'flag' : 'star') +
          '</i>' +
          line(n, desc) +
          (done ? tag('Age ' + g.awards[k]) : marked ? tag('Tracked') : ''),
        () => {
          g.wish = marked ? '' : k;
          save();
          rerender();
        },
        'row goal ' + (done ? 'done' : ''),
        g.ended || done,
      );
    })
  );
}
function chart() {
  if (g.yearbook.length < 3) return '';
  const a = [...g.yearbook.map((x) => x.net), worth(g)],
    lo = Math.min(0, ...a),
    hi = Math.max(100, ...a);
  const y = (v) => 88 - (80 * (v - lo)) / (hi - lo);
  const pts = a.map((v, i) => [(10 + (480 * i) / (a.length - 1)).toFixed(1), y(v).toFixed(1)].join(',')).join(' ');
  return (
    '<div class="chart"><div class="split"><small>Net worth over time</small><b>Peak ' +
    money(Math.max(...a)) +
    '</b></div><svg viewBox="0 0 500 96" role="img" aria-label="Net worth by age"><polygon points="10,90 ' +
    pts +
    ' 490,90" fill="#c9e2ce"/><path d="M10 ' +
    y(0) +
    'H490" stroke="#789584" stroke-dasharray="4 4"/><polyline points="' +
    pts +
    '" stroke="#126850" stroke-width="3" stroke-linejoin="round" fill="none"/></svg><div class="split"><small>Age ' +
    e(g.startAge) +
    '</small><small>Age ' +
    g.age +
    '</small></div></div>'
  );
}
function portraits() {
  const ages = [
    ...new Set([g.startAge, ...[7, 18, 35, 55, 75].filter((a) => a > g.startAge + 4 && a < g.age - 4), g.age]),
  ];
  if (ages.length < 3) return '';
  return (
    '<div class="portraits">' +
    list(ages, (a) => '<div>' + portrait(g.face, g.sex, a) + '<small>Age ' + a + '</small></div>') +
    '</div>'
  );
}
function reportBody(full = false) {
  const data = report(g);
  return (
    '<div class="reporthero">' +
    portrait(g.face, g.sex, g.age) +
    '<div class="over">' +
    (g.ended ? 'End-of-life report' : 'Life so far') +
    ' · Generation ' +
    e(g.generation) +
    '</div>' +
    '<h1>' +
    e(g.name) +
    '</h1><div>' +
    e(g.year - g.age) +
    (g.ended ? ' to ' + g.year + ' · Natural causes' : ' to present') +
    '</div><h2>' +
    e(data.title) +
    '</h2></div>' +
    portraits() +
    '<p class="intro">' +
    e(data.intro) +
    '</p>' +
    figures([
      ['Age', g.age],
      ['Net worth', money(worth(g))],
      ['Milestones', Object.keys(g.awards).length],
    ]) +
    (g.day?.actions
      ? '<div class="recap"><h3>Everyday life</h3>' +
        figures([
          ['Activities', g.day.actions],
          ['Shifts', g.day.shifts],
          ['Classes', g.day.classes],
          ['Drop-ins', g.day.dropins],
          ['Outings', g.day.outings || 0],
        ]) +
        '</div>'
      : '') +
    chart() +
    list(
      data.summary,
      (s) =>
        '<div class="recap"><h3>' + e(s.title) + '</h3>' + list(s.lines, (x) => '<p>' + e(x) + '</p>') + '</div>',
    ) +
    (full
      ? '<h2>Turning points</h2>'
      : '<details class="timeline"><summary>Turning points · ' + data.timeline.length + '</summary>') +
    list(data.timeline, (x) => '<small>Age ' + e(x.age) + ' · ' + e(x.year) + '</small><p>' + e(x.text) + '</p>') +
    (full ? '' : '</details>')
  );
}
function legacy() {
  const kids = heirs(g).filter((p) => p.age < 104);
  return (
    '<div class="legacy">' +
    sub('Continue the story') +
    (kids.length
      ? hint(
          'Continue as a child in ' +
            g.year +
            '. Their inheritance follows your estate plan. This report stays in Saved lives.',
        ) +
        list(kids, (p) =>
          button(
            portrait(hashOf(g.seed, p.id), p.sex, p.age) +
              line('Play as ' + p.name, p.role + ' · Age ' + p.age + ' · ' + money(share(g, p.id))) +
              icon('year'),
            () =>
              ask(
                'Carry on as ' + p.name + '?',
                'Your child starts a separate save. This life stays here.',
                'Continue',
                () => begin(carryOn(g, p.id)),
              ),
            'row contact',
          ),
        )
      : hint(
          'There is no surviving child to continue this family line. You can start over with the same beginning or roll a new life.',
        )) +
    '<div class="pair">' +
    btn(
      'New life',
      () => {
        draft = fresh();
        go('create');
      },
      'plus',
      'primary',
    ) +
    btn('Replay', () => begin(newLife(g.setup)), 'undo') +
    '</div></div>'
  );
}
function summary() {
  return (
    '<div class="report">' +
    (g.ended
      ? '<div class="inline">' +
        btn(
          heirs(g).length ? 'Continue family' : 'Start another life',
          () => $('#continue').scrollIntoView({ behavior: 'instant' }),
          'people',
          'primary',
        ) +
        btn('Save report', () => downloadReport(g, reportBody(true)), 'download') +
        '</div>'
      : '') +
    reportBody() +
    '<div class="pair printtools">' +
    btn('Save report', () => downloadReport(g, reportBody(true)), 'download') +
    btn('Print / PDF', () => window.print(), 'report') +
    '</div>' +
    (g.ended ? '<div id="continue">' + legacy() + '</div>' : '') +
    '</div>'
  );
}
function ahead() {
  const opts = [
    ['One year', 1],
    ['Five years', 5],
    ['Ten years', 10],
    ['Next stage', [3, 6, 13, 18, 30, 50, 65, 80].find((x) => x > g.age) - g.age],
    ['Through old age', 120],
  ].filter((x) => x[1] > 0);
  return (
    title('Play ahead') +
    hint(
      'Let the game respond to invitations, choose work, pursue interests and make family decisions. It stops at the next selected birthday or at the end of the life.',
    ) +
    field('Prioritize', select('route', Object.entries(routes), trip, 'Life priorities')) +
    list(opts, ([t, n]) =>
      link(t, n < 120 ? 'Until age ' + (g.age + n) : 'See the final report', 'fast', () =>
        ask(
          'Play ahead?',
          'This can change your job, home, finances and family. Undo takes you back to this point until your next move or reload.',
          'Play ahead',
          () => transact(() => advance(g, n, trip), 'ahead'),
        ),
      ),
    ) +
    hint('To keep making every choice yourself, use Age up on the Life page.')
  );
}
function collection() {
  const all = saves().filter((x) => x.game.ended);
  const reached = new Set(all.flatMap((x) => Object.keys(x.game.awards)));
  return (
    title('Completed lives', all.length + ' stories · ' + reached.size + ' of ' + milestones.length + ' milestones') +
    hint('Compare finished lives on this device. Select a name to open that report.') +
    bar((100 * reached.size) / milestones.length) +
    list(
      [
        ['Longest life', (x) => x.age, (a) => a + ' years'],
        ['Largest estate', worth, money],
        ['Highest annual pay', (x) => x.career.peakPay, money],
        ['Most invitations accepted', (x) => x.people.went, String],
        ['Most milestones', (x) => Object.keys(x.awards).length, String],
      ],
      ([t, value, format]) => {
        const best = all.slice().sort((a, b) => value(b.game) - value(a.game))[0];
        return link(t, best.game.name + ' · ' + format(value(best.game)), 'star', () => begin(best.game, best.id));
      },
    ) +
    sub('All completed lives') +
    list(all, (x) =>
      button(
        portrait(x.game.face, x.game.sex, x.game.age) +
          line(
            x.game.name,
            'Age ' + x.game.age + ' · ' + money(worth(x.game)) + ' · ' + x.game.career.promotions + ' promotions',
          ) +
          icon('next'),
        () => begin(x.game, x.id),
        'row contact',
      ),
    ) +
    sub('Milestones still to find') +
    list(
      milestones.filter(([key]) => !reached.has(key)),
      ([, name, t]) => '<div class="fact">' + line(name, t) + '</div>',
    ) +
    (reached.size === milestones.length ? hint('Your collection is complete.') : '')
  );
}
let copies = [];
async function findOriginal() {
  const from = page;
  try {
    const bridge = await import('./live/importLife.js');
    copies = await bridge.originalSaves();
    if (page === from) go('original');
  } catch {
    toast('Could not check for original saves. Reconnect and try again.');
  }
}
function original() {
  return (
    title('Two-One-Oh characters', 'Free-roam saves') +
    hint('Make a new Lifetimes save using a character on this device. Your original stays playable.') +
    hint(
      'Your name, appearance, needs, main job, home, money and known relatives carry over where possible. This starts a new journal. Inventories, extra properties and plans stay in the original.',
      'pad',
    ) +
    (copies.length
      ? list(copies, (slot) =>
          link(slot.name, slot.note + ' · ' + new Date(slot.time).toLocaleDateString(), 'people', async () => {
            try {
              const save = await (await import('./live/importLife.js')).copyOriginal(slot.id);
              if (page !== 'original') return;
              if (!save) return toast('That character could not be copied.');
              begin(save);
              toast('Created a separate Lifetimes save.');
            } catch {
              toast('Unable to copy this character. The original is safe.');
            }
          }),
        )
      : blank(
          'No readable Two-One-Oh saves here. Use the same browser, device and website where you played the original.',
        )) +
    '<a class="gameback openorig" href="../twooneoh/">Open Two-One-Oh</a>'
  );
}
function shelf() {
  const all = saves();
  return (
    title('Saved lives', all.length + ' on this device') +
    '<div class="pair">' +
    btn(
      'New life',
      () => {
        draft = fresh();
        go('create');
      },
      'plus',
      'primary',
    ) +
    btn('Import save', () => $('#import').click(), 'save') +
    '</div><input id="import" type="file" accept=".json,application/json" hidden>' +
    link('Copy from Two-One-Oh', 'Use a local free-roam character', 'people', findOriginal) +
    (all.some((x) => x.game.ended)
      ? linkTo('Completed lives', 'Compare family records and milestones', 'star', 'collection')
      : '') +
    hint('Lives save automatically in this browser. Export a copy before changing devices or clearing site data.') +
    list(all, (slot) => {
      const x = slot.game;
      return (
        '<div class="slot">' +
        button(
          portrait(x.face, x.sex, x.age) +
            line(x.name, 'Age ' + x.age + ' · ' + x.year + ' · ' + (x.ended ? 'Final report' : occupation(x))) +
            icon('next'),
          () => begin(x, slot.id),
          'row contact',
        ) +
        '<div class="split"><small>Gen ' +
        e(x.generation) +
        (id === slot.id ? ' · Current' : '') +
        '</small><div class="inline">' +
        btn('Export', () => download('Lifetimes-' + safe(x) + '.json', JSON.stringify(x)), 'download', 'text') +
        btn(
          'Delete',
          () =>
            ask(
              'Delete this save?',
              x.name + ' at age ' + x.age + ' will be removed from this browser.',
              'Delete',
              () => {
                remove(slot.id);
                if (id === slot.id) {
                  g = null;
                  id = '';
                  previous = null;
                }
                trail = [['cover', null, 0]];
                render();
              },
            ),
          '',
          'text danger',
        ) +
        '</div></div></div>'
      );
    }) +
    (all.length ? '' : blank('Your first life will be saved here.'))
  );
}
function help() {
  return (
    title('How to play', 'Two-One-Oh · Lifetimes') +
    list(
      [
        [
          'Make a choice',
          'Start at birth or pick an adult background. Answer the situations on the Life page first. These choices are free.',
        ],
        [
          'Direct a day',
          'Tap Add action. Tap a name to start it now, or + to line it up. Move it up with the arrow. Cancel an unfinished routine with ×. Open another tab to pause time while you look around.',
        ],
        [
          'Let your character decide',
          'Free will fills gaps between your plans with meals, rest, work, school and visits. Switch it off to wait for your next instructions. Needs change throughout the day. Tap the arrow by an action to finish it now.',
        ],
        [
          'Set a routine',
          'Open Daily routine to repeat activities on weekdays, weekends or every day. You can ask before drop-in visits here too. Next morning will pause at those invitations.',
        ],
        [
          'Watch in 3D',
          'Drag the scene to turn the camera. Double tap to zoom. City walk loads the full Two-One-Oh map online from age four. The close view works while you wait. Once loaded, streets also appear between locations at 1× or 3×.',
        ],
        [
          'Move through time',
          'Each activity takes time. A year has four 28-day seasons. Your birthday happens automatically. Next morning simulates the rest of today. Age up skips to your birthday and clears your plan. Use Play ahead to skip several years.',
        ],
        [
          'Decisions and replays',
          'Major choices take effect when you confirm them. Their animation can be interrupted safely. Use Undo to rewind to your last major choice. Time stops for the next question after the replay.',
        ],
        [
          'Get to know people',
          'Friends and family reach out on their own. They can invite you out, ask for help or remember a disagreement. Open People and tap a name for activities, history and relationship decisions.',
        ],
        [
          'Build a career',
          'Explore a job to see its requirements, hours, pay and advancement. Side jobs open at eight. Regular part-time work starts at sixteen, and full-time careers open at eighteen.',
        ],
        [
          'Plan a budget',
          'Shifts pay part of your salary immediately. The balance, bills, loan repayments and investments settle on your birthday. The values and tax rules are fictional.',
        ],
        [
          'See where life goes',
          'The double arrow lets the game make decisions for a while. Tracked career goals guide its choices. The curved arrow undoes the last choice or jump before you reload.',
        ],
        [
          'Keep the story',
          'Star favorite memories in Journal. Your life report is always available there. At the end, pick a living child to continue their story. Each generation gets its own save.',
        ],
        [
          'On your phone',
          'Use Share, then Add to Home Screen to make a shortcut. Open the shortcut online once and check the offline status in Menu. Export saves to move between browsers or devices.',
        ],
      ],
      ([t, d]) => '<div class="recap">' + sub(t) + '<p>' + e(d) + '</p></div>',
    )
  );
}
let offline = 'Preparing offline play…';
function menu() {
  return (
    title('Game menu') +
    (g
      ? linkTo(g.ended ? 'End-of-life report' : 'Life report', g.name + ' · Age ' + g.age, 'report', 'report') +
        (!g.ended ? linkTo('Play ahead', 'Advance several years or see this life through', 'fast', 'ahead') : '') +
        link('Duplicate this life', 'Make another save and try a different path', 'plus', () => begin(copy(g))) +
        link('Replay from the beginning', 'Keep this save and play the same start again', 'undo', () =>
          begin(newLife(g.setup)),
        )
      : '') +
    link('New life', 'Choose your beginning', 'life', () => {
      draft = fresh();
      go('create');
    }) +
    linkTo('Saved lives', 'Load, export or import your saves', 'save', 'saves') +
    linkTo('Life challenges', 'Eight stories with their own goals', 'flag', 'challenges') +
    linkTo('How to play', 'Controls and yearly decisions', 'info', 'help') +
    link(
      'Extra choice hints',
      hints ? 'Showing skill and happiness effects' : 'Keep results a surprise',
      'charm',
      () => {
        hints = !hints;
        try {
          localStorage.setItem('lifetimes.hints', hints ? '1' : '0');
        } catch {}
        rerender();
      },
    ) +
    link('Text size', big ? 'Large' : 'Standard', 'book', () => {
      big = !big;
      try {
        localStorage.setItem('lifetimes.largeText', big ? '1' : '0');
      } catch {}
      rerender();
    }) +
    link('Title screen', 'Two-One-Oh Lifetimes', 'home', () => {
      g = null;
      id = '';
      previous = null;
      root('cover');
    }) +
    '<p id="offline" class="hint">' +
    e(offline) +
    '</p>' +
    hint('Lifetimes 2.0 · San Antonio. All characters, employers and events are fictional.')
  );
}
function kitchen() {
  const b = g.cityBook,
    box = recipeBox(g);
  const items = dishes.filter(
    (d) =>
      allowed(g, d) &&
      (dishGroup === 'inherited'
        ? b.inherited.includes(d.id)
        : dishGroup === 'made'
          ? box.includes(d.id)
          : dishGroup === d.kind),
  );
  return (
    title('Family kitchen', box.length + ' recipes collected') +
    hint(
      'Cook a new dish to add it to the family book. Children who carry on your story get the recipes and a head start making them.',
    ) +
    choices([publishBook(g)]) +
    select(
      'dishgroup',
      [...Object.entries(kitchens), ['made', 'Our recipe box'], ['inherited', 'Inherited recipes']],
      dishGroup,
      'Recipe section',
    ) +
    list(items, (d) =>
      button(
        line(d.n, d.min + ' min · Serves ' + d.serves) +
          (b.menu[d.id] ? tag('Made ' + b.menu[d.id]) : b.inherited.includes(d.id) ? tag('Heirloom') : '') +
          icon('next', 16),
        () => go('recipe', d.id),
        'row',
      ),
    ) +
    (items.length ? '' : blank('Nothing here yet. Start with a breakfast dish.'))
  );
}
function recipe() {
  const d = dishes.find((x) => x.id === arg);
  return (
    title(d.n, kitchens[d.kind]) +
    hint((g.age < 18 ? 'Cook together with your family. ' : '') + d.min + ' minutes · ' + d.serves + ' servings') +
    hint(d.skills.map((x) => SKILLS[x].n + ' ' + (g.skills[x] || 0)).join(' · '), 'pad') +
    choices(cook(g, d)) +
    sub('In the kitchen') +
    list(
      d.do,
      (s, i) =>
        '<div class="step"><span class="num">' +
        (i + 1) +
        '</span>' +
        line(s.verb.charAt(0).toUpperCase() + s.verb.slice(1) + ' ' + s.what, s.min + ' min') +
        '</div>',
    )
  );
}
function city() {
  const b = g.cityBook;
  return (
    title('Around San Antonio', Object.keys(b.holidays).length + ' celebrations visited') +
    hint('Pick an outing from any season this year. People you know may come along.') +
    list(
      seasons,
      (s, i) =>
        '<details><summary>' +
        s +
        '</summary>' +
        list(
          celebrations.filter((h) => h.season === i),
          (h) => sub(h.n + ' · ' + h.at) + hint(h.line) + choices(festive(g, h)),
        ) +
        '</details>',
    ) +
    linkTo('Neighborhoods', Object.keys(b.stops).length + ' of ' + districts.length + ' visited', 'place', 'streets')
  );
}
function streets() {
  const places = districtNames(g),
    visited = Object.keys(g.cityBook.stops).length;
  const place = places.find((x) => x.n === district) || places[0];
  return (
    title('Neighborhoods', visited + ' / ' + districts.length + ' explored') +
    hint('Distances are approximate, as the crow flies from ' + g.area + '.') +
    field(
      'Destination',
      select(
        'districtVisit',
        places.map((x) => [x.n, (x.visit ? '✓ ' : '') + x.n + ' · ' + x.distance + ' mi']),
        place.n,
        'Destination',
      ),
    ) +
    hint(place.bearing + (place.visit ? ' · Last visited in ' + place.visit : '')) +
    choices([explore(g, place)]) +
    sub('Close to home') +
    list(places.filter((x) => x.n !== place.n && !x.visit).slice(0, 6), (x) =>
      link(x.n, x.bearing + ' · ' + x.distance + ' mi', 'place', () => {
        district = x.n;
        render();
      }),
    )
  );
}
function estatePlan() {
  return (
    title('My will', money(Math.max(0, worth(g))) + ' left after debts') +
    hint(
      'Your home, vehicle, business and investments count toward your estate. Debts settle first. The remainder follows your plan, with no debt carried by children.',
    ) +
    list(distributionLines(g), (x) => hint(x, 'pad')) +
    link(
      g.letter ? 'Edit my letter' : 'Leave a letter',
      g.letter || 'Pass a note to the next generation',
      'book',
      () => {
        ask(
          'A letter to my family',
          'Your note will open the next generation’s journal. Leave it empty to remove it.',
          'Save',
          (text) => {
            g.letter = text;
            save();
            rerender();
          },
          { value: g.letter, max: 500, placeholder: 'I hope you remember…' },
        );
      },
    ) +
    sub('Change the plan') +
    choices(willChoices(g))
  );
}
function relatives() {
  const people = contacts(g),
    by = (kind) => people.filter((p) => kind.includes(p.kind));
  const node = (p) =>
    button(
      portrait(hashOf(g.seed, p.id), p.sex, p.age) +
        '<b>' +
        e(p.name) +
        '</b><small>' +
        e(p.role) +
        (p.dead ? ' · In memory' : ' · ' + e(p.age)) +
        '</small>',
      () => go('person', p.id),
      'kin ' + (p.dead ? 'late' : ''),
    );
  const row = (name, a, extra = '') =>
    a.length || extra
      ? '<div class="branch"><div class="over">' +
        e(name) +
        '</div><div class="bunch">' +
        extra +
        list(a, node) +
        '</div></div>'
      : '';
  const player =
    '<div class="kin self">' +
    portrait(g.face, g.sex, g.age) +
    '<b>' +
    e(g.name) +
    '</b><small>You · ' +
    g.age +
    '</small></div>';
  return (
    title('Family album', 'Generation ' + g.generation) +
    (g.ancestors.length
      ? '<details><summary>Earlier generations</summary>' +
        list(
          g.ancestors,
          (x) =>
            '<div class="mem">' +
            line(x.name, x.year - x.age + ' to ' + x.year + ' · ' + x.title + ' · ' + money(x.estate)) +
            '</div>',
        ) +
        '</details>'
      : '') +
    row('Grandparents', by(['grandparent'])) +
    row('Parents and guardians', by(['parent', 'guardian'])) +
    row('My household', by(['partner']), player) +
    row('Children', by(['child'])) +
    row('Grandchildren', by(['grandchild'])) +
    row('Siblings', by(['sibling'])) +
    row('Extended family', by(['aunt', 'nibling', 'cousin'])) +
    (g.age >= 18 && !g.ended ? linkTo('My will', 'Plan the next generation', 'book', 'will') : '')
  );
}
function years() {
  const current = {
    age: g.age,
    year: g.year,
    city: g.area,
    occupation: occupation(g),
    cash: g.cash,
    net: worth(g),
    health: g.health,
    joy: g.joy,
    pay: salary(g),
    house: g.house.name,
  };
  const data = g.yearbook.concat(current),
    y = data.find((x) => x.age === yearAge) || current;
  return (
    title('Year by year', g.name) +
    field(
      'Open a year',
      select(
        'yearpick',
        data.map((x) => [x.age, x.year + ' · Age ' + x.age]),
        y.age,
        'Open a year',
      ),
    ) +
    '<div class="split">' +
    btn(
      'Earlier',
      () => {
        yearAge = y.age - 1;
        render();
      },
      'back',
      'text',
      g.startAge === y.age,
    ) +
    btn(
      'Later',
      () => {
        yearAge = y.age + 1;
        render();
      },
      'year',
      'text',
      y.age >= g.age,
    ) +
    '</div>' +
    sub(y.occupation) +
    hint(y.house + ' · ' + y.city) +
    figures([
      ['Cash', money(y.cash)],
      ['Annual pay', money(y.pay)],
      ['Net worth', money(y.net)],
      ['Health', y.health],
      ['Happiness', y.joy],
    ]) +
    entries(g.log.map((_, i) => i).filter((i) => g.log[i].age === y.age))
  );
}
function planView() {
  const data = plan(g, g.target);
  const next = data.steps.find((x) => !x.done);
  return (
    title(data.role, data.name) +
    hint(
      next
        ? 'Follow your route one step at a time. The next available action appears on your Life page.'
        : 'You reached the top of this career.',
    ) +
    (data.action ? choices([data.action]) : '') +
    list(
      data.steps,
      (s, i) =>
        '<div class="step"><span class="num">' +
        (s.done ? icon('check') : i + 1) +
        '</span>' +
        line(s.title, s.detail) +
        '</div>',
    ) +
    linkTo('View career path', data.name, 'work', 'job', g.target) +
    linkTo('Education and licenses', 'Find an alternate route', 'school', 'learn') +
    btn(
      'Stop tracking',
      () => {
        g.target = '';
        save();
        root('work');
      },
      'close',
      'text',
    )
  );
}
function track() {
  if (!g.target || g.ended) return '';
  const data = plan(g, g.target),
    next = data.steps.find((x) => !x.done);
  return (
    '<div class="quick">' +
    linkTo('Goal · ' + data.role, next ? next.title : 'Reached the top', 'flag', 'plan') +
    (data.action && !g.queue.length ? choices([data.action]) : '') +
    '</div>'
  );
}

const pages = {
  collection,
  challenges: challengesPage,
  kitchen,
  recipe,
  city,
  streets,
  will: estatePlan,
  relatives,
  years,
  plan: planView,
  life: story,
  work,
  learn,
  jobs: careerView,
  job,
  gigs: side,
  people,
  person,
  activities,
  hobbies,
  hobby: focusHobby,
  skills,
  money: finance,
  move,
  book: journal,
  report: summary,
  goals,
  ahead,
  menu,
  saves: shelf,
  original,
  help,
  create: creation,
};
function render(scroll = 0) {
  links = [];
  const home = page === 'cover',
    standalone = home || ['menu', 'help', 'create', 'saves', 'original', 'challenges', 'collection'].includes(page);
  document.body.className =
    (home ? 'cover' : standalone ? 'solo' : page === 'report' ? 'viewreport' : '') + (big ? ' large' : '');
  const warn = warning ? '<div class="warn">' + e(warning) + '</div>' : '';
  const top = button(icon('back', 18) + 'Back', back, 'text');
  if (page === 'life' && g && !g.ended) {
    director.prepare(g);
    if (!g.day.current && !g.day.paused && director.next(g)) {
      save();
      if (g.ended) return root('report');
    }
    document.body.classList.add('directed');
    if (expanded) document.body.classList.add('bigview');
    if (g.queue.length || g.day.invitation) {
      panel = 'now';
      expanded = false;
      document.body.classList.remove('bigview');
    }
    mount.innerHTML = header() + warn + live();
    view.show(g);
    drawControls(director.preview(g));
    lastTick = performance.now();
    return;
  }
  if (home || !g || g.ended) view.release();
  else view.hide();
  if (home) mount.innerHTML = cover();
  else if (standalone)
    mount.innerHTML =
      '<div class="standalone"><div class="split">' +
      top +
      (page === 'create' ? '' : brandLite()) +
      '</div>' +
      warn +
      '<div class="sheet ' +
      (page === 'create' ? 'edit' : '') +
      '">' +
      pages[page]() +
      '</div></div>';
  else {
    const linkback = trail.length ? top : '';
    const blocked = !g.ended && page !== 'life' && !['report', 'goals', 'book', 'ahead'].includes(page);
    const notice =
      blocked && g.queue.length
        ? button(icon('life') + e('Answer the decision on Life first') + icon('next', 15), () => root('life'), 'gate')
        : blocked
          ? '<span class="tiny">' + e(director.clock(g.day.minute)) + ' · ' + money(g.cash) + '</span>'
          : '';
    const banner =
      g.ended && page !== 'report'
        ? button(icon('book') + 'Life complete. View the report' + icon('next'), () => root('report'), 'gate')
        : '';
    mount.innerHTML =
      header() +
      warn +
      '<div class="layout">' +
      card() +
      '<section class="mainview">' +
      (linkback || notice ? '<div class="split crumb">' + linkback + notice + '</div>' : '') +
      banner +
      (page === 'life' ? story() : '<div class="sheet">' + (pages[page] || activityPage)() + '</div>') +
      '</section></div><div class="mobileonly">' +
      nav() +
      '</div>';
  }
  window.scrollTo({ top: scroll, behavior: 'instant' });
}
function rerender() {
  render(window.scrollY);
}
mount.addEventListener('click', (event) => {
  const b = event.target.closest('button[data-id]');
  if (!b || b.disabled) return;
  const f = links[Number(b.dataset.id)];
  if (f) f();
});
mount.addEventListener('input', (event) => {
  const t = event.target;
  if (page === 'create' && (t.id === 'first' || t.id === 'last')) draft[t.id] = t.value;
  if (t.id === 'filter') {
    search = t.value;
    $('#results').innerHTML = jobs(jobList(g));
  }
});
mount.addEventListener('change', async (event) => {
  const t = event.target;
  if (page === 'create') {
    if (!['first', 'last'].includes(t.id)) updateDraft(t);
    return;
  }
  if (t.id === 'import') {
    try {
      if (!t.files.length) return;
      if (t.files[0].size > 3500000) throw Error('Oversized file');
      const game = restore(await t.files[0].text());
      begin(game);
      toast('Imported as a new life.');
    } catch {
      toast('Could not read this file. Choose a Lifetimes JSON save.');
      t.value = '';
    }
    return;
  }
  if (t.id === 'filter' || t.id?.startsWith('repeat')) return;
  if (t.id === 'route') {
    trip = t.value;
    return;
  }
  if (t.id === 'yearpick') yearAge = Number(t.value);
  if (t.id === 'districtVisit') district = t.value;
  if (t.id === 'dishgroup') dishGroup = t.value;
  if (t.id === 'contact') contactFilter = t.value;
  if (t.id === 'district') area = t.value;
  if (t.id === 'group') jobGroup = t.value;
  if (t.id === 'sort') sort = t.value;
  if (t.id === 'only') only = t.checked;
  if (t.id === 'notes') notes = t.value;
  if (t.id === 'training') schoolGroup = t.value;
  rerender();
});
document.addEventListener('keydown', (ev) => {
  if (dialog.open || ev.target.matches('input,textarea,select') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if (page === 'life' && ev.code === 'Space' && !ev.repeat && !ev.target.matches('button')) {
    ev.preventDefault();
    changeDay(() => (g.day.paused = !g.day.paused), false);
    return;
  }
  if (ev.key === 'Escape' && page !== 'cover') {
    if (page === 'life' && expanded) {
      expanded = false;
      render();
      return;
    }
    if (page === 'life' && panel !== 'now') {
      switchPanel('now');
      return;
    }
    if (trail.length) back();
    else if (g && page !== 'life') root(g.ended ? 'report' : 'life');
    else go('menu');
  }
  if (page === 'life' && ['1', '2', '3', '4', '5'].includes(ev.key) && !ev.repeat)
    document.querySelectorAll('.answer')[Number(ev.key) - 1]?.click();
});
try {
  hints = localStorage.getItem('lifetimes.hints') === '1';
  big = localStorage.getItem('lifetimes.largeText') === '1';
} catch {}
render();
import('./offline.js')
  .then((x) => x.prepareOffline())
  .catch(() => false)
  .then((ready) => {
    offline = ready
      ? 'Offline play is ready. The full city map needs a connection.'
      : 'Connect online to finish preparing offline play.';
    if ($('#offline')) $('#offline').textContent = offline;
  });
