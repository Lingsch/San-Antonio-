// The annual life deck. All choices, including cost checks and follow-ups, can
// be rebuilt from a JSON save. Browsing a card doesn't spend it or use a roll.
import { SKILLS } from '../people/data/skills.js';
import { change, clamp, log, money, roll } from './kit.js';
import { read } from './storycards.js';
import { PATHS } from './storypaths.js';
import { YEARS } from './storyyears.js';
import { CITY } from './storycity.js';
import { TURNS } from './storyturns.js';

export const STORIES = [...PATHS, ...YEARS, ...CITY, ...TURNS];
const byId = new Map(STORIES.map(s => [s.id, s]));
const opening = new Map(PATHS.filter(x => x.first).map(x => [x.bg, x]));
const deck = STORIES.filter(s => s.lo !== undefined);

export function initStories(g) {
  g.tales = { seen: {}, due: [], income: [], marks: [], ending: '', paid: 0 };
}

export function tickStories(g) {
  const t = g.tales;
  if (t.paid >= g.age) return;
  t.paid = g.age;
  for (const payment of t.income) {
    if (g.age > payment.until) continue;
    change(g, { cash: payment.cash });
    log(g, 'money', 'I received ' + money(payment.cash) + ' from ' + payment.name +
      (payment.until === g.age ? '. That was my last payment.' : '.'));
  }
  t.income = t.income.filter(x => g.age < x.until);
}

export function pickStory(g) {
  const { seen, due } = g.tales;
  const first = opening.get(g.bg) || opening.get(g.startAge === 0 ? 'birth' : 'own');
  if (!(g.generation > 1) && g.age === g.startAge && !Object.hasOwn(seen, first.id)) return { id: first.id };
  const pending = due.filter(x => x.age <= g.age && byId.has(x.id) && !Object.hasOwn(seen, x.id))
    .sort((a, b) => (Number(!!byId.get(b.id).bg) - Number(!!byId.get(a.id).bg)) || a.age - b.age);
  if (pending.length) return { id: pending[0].id };
  const candidates = deck.filter(s => !Object.hasOwn(seen, s.id) && g.age >= s.lo &&
    g.age <= s.hi && (!s.when || s.when(g)));
  if (!candidates.length) return null;
  // Let the player see age-specific material before the window closes.
  const selected = roll(g, 'life-deck').weigh(candidates, s =>
    s.weight || (s.hi - s.lo < 10 ? 12 : s.hi - s.lo < 28 ? 4 : 1));
  return { id: selected.id };
}

function gates(g, answer) {
  if (answer.need) {
    const why = answer.need(g);
    if (why) return why;
  }
  if (answer.skill && g.trait !== answer.trait && (g.skills[answer.skill] || 0) < answer.level) {
    return 'Needs ' + SKILLS[answer.skill].n + ' ' + answer.level + ' or the ' + answer.trait + ' trait.';
  }
  const price = -Math.min(answer.delta.cash || 0, answer.attempt?.miss.delta.cash || 0, 0);
  if (price > 0 && g.cash < price) return 'Needs ' + money(price) + ' in cash.';
  return '';
}
function odds(g, attempt) {
  const bonus = Math.floor((g.skills[attempt.skill] || 0) * .5) + (g.trait === attempt.trait ? 12 : 0);
  return Math.min(96, attempt.chance + bonus);
}
function describe(g, a) {
  const bits = [];
  if (a.hint) bits.push(a.hint);
  if (a.attempt) {
    const check = a.attempt;
    bits.push(odds(g, check) + '% with ' + SKILLS[check.skill].n.toLowerCase());
    if (a.delta.cash) bits.push((a.delta.cash > 0 ? 'Win ' : 'Pay ') + money(Math.abs(a.delta.cash)));
    if (check.miss.delta.cash) bits.push(money(check.miss.delta.cash) + ' on failure');
  } else if (a.delta.cash) bits.push((a.delta.cash < 0 ? 'Pay ' : 'Get ') + money(Math.abs(a.delta.cash)));
  if (a.delta.debt) bits.push((a.delta.debt < 0 ? 'Cut debt by ' : 'Add debt of ') + money(Math.abs(a.delta.debt)));
  if (a.income) bits.push(money(a.income.cash) + ' a year for ' + a.income.years + ' years');
  if (a.skill && !gates(g,a)) bits.push(g.trait === a.trait ? 'Your ' + a.trait + ' trait' : SKILLS[a.skill].n + ' ' + g.skills[a.skill]);
  return bits.join(' · ');
}
// Optional hints are kept separate from prices, eligibility and chance. Show
// the actual capped gain, so a full meter never advertises another increase.
const meters = { joy: 'Happiness', health: 'Health', smarts: 'Smarts', charm: 'Charm' };
function hint(g, a) {
  if (a.attempt) return '';
  const detail = [];
  function add(label, before, by) {
    const diff = clamp(before + by) - before;
    if (diff) detail.push(label + ' ' + (diff > 0 ? '+' : '') + diff);
  }
  for (const [key, name] of Object.entries(meters)) if (a.delta[key]) add(name, g[key], a.delta[key]);
  for (const [id, by] of Object.entries(a.delta.skills || {})) add(SKILLS[id].n, g.skills[id] || 0, by);
  return detail.join(' · ');
}
function resolve(g, card, a, index) {
  const t = g.tales;
  if (Object.hasOwn(t.seen, card.id) || gates(g, a)) return;
  if (a.attempt && !roll(g, 'life-outcome-' + card.id + '-' + index).is(odds(g,a.attempt) / 100)) {
    a = a.attempt.miss;
  }
  const line = read(g, a.line);
  t.seen[card.id] = index;
  t.due = t.due.filter(d => d.id !== card.id);
  const next = a.next === false ? null : (a.next || card.next);
  if (next && !Object.hasOwn(t.seen, next[0]) && !t.due.some(d => d.id === next[0])) {
    t.due.push({ id: next[0], age: g.age + next[1] });
  }
  if (a.income) t.income.push({ cash: a.income.cash, name: a.income.name, until: g.age + a.income.years });
  const mark = read(g, a.mark);
  if (mark && card.bg) t.ending = mark;
  else if (mark) t.marks.push(mark);
  change(g, a.delta);
  let note = '';
  if (a.delta.cash) note = ' (' + (a.delta.cash > 0 ? '+' : '') + money(a.delta.cash) + ')';
  if (a.delta.debt) note += ' My debt ' + (a.delta.debt < 0 ? 'fell' : 'rose') + ' by ' + money(Math.abs(a.delta.debt)) + '.';
  if (a.income) note += ' I’ll get ' + money(a.income.cash) + ' a year for ' + a.income.years + ' years.';
  log(g, card.category, line + note, !!(card.major || mark));
}

export function storyEvent(g, descriptor) {
  const card = byId.get(descriptor?.id);
  if (!card || Object.hasOwn(g.tales.seen, card.id)) return null;
  return {
    category: card.category, title: read(g, card.title), text: read(g, card.text),
    choices: card.choices.map((a, index) => ({
      label: read(g, a.label), desc: describe(g, a), hint: hint(g, a), disabled: gates(g, a),
      apply: () => resolve(g, card, a, index)
    }))
  };
}

export function storySummary(g) {
  const t = g.tales;
  if (!t) return [];
  const result = [t.ending, ...t.marks.slice(-2)].filter(Boolean);
  return result;
}
