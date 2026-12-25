import { money, log } from './kit.js';
import { worth } from './household.js';
import { contacts } from './relationships.js';
import { occupation, salary } from './careers.js';

export function initRecord(g) {
  Object.assign(g, { will: 'equal', positions: [], target: '', yearbook: [] });
  rememberWork(g);
}
export function rememberWork(g) {
  const c = g.career,
    role = c.retired ? 'Pension' : c.job ? occupation(g) : '';
  const last = g.positions.at(-1);
  if (last && !last.until && (last.job !== c.job || last.role !== role)) last.until = g.age;
  if (role && (!last || last.until)) {
    g.positions.push({ age: g.age, job: c.job, role, pay: salary(g), until: null });
  } else if (role && last) last.pay = Math.max(salary(g), last.pay);
}
export function archiveYear(g) {
  g.yearbook.push({
    age: g.age,
    year: g.year,
    city: g.area,
    occupation: occupation(g),
    cash: g.cash,
    net: worth(g),
    health: g.health,
    joy: g.joy,
    friends: g.people.friends,
    pay: salary(g),
    house: g.house.name,
    children: g.people.list.filter((p) => p.kind === 'child').length,
  });
}
export const children = (g) => contacts(g).filter((x) => x.child && !x.dead);
export function distribution(g) {
  const family = children(g),
    balance = Math.max(0, worth(g));
  const cause = g.will === 'community' ? Math.round(balance * 0.25) : 0;
  const selected = family.find((p) => p.id === g.will);
  const gift = selected ? Math.floor((balance - cause) / 2) : 0;
  const even = family.length ? Math.floor((balance - gift - cause) / family.length) : 0;
  const shares = family.map((p) => ({ id: p.id, name: p.name, amount: even + (p === selected ? gift : 0) }));
  const remainder = balance - cause - shares.reduce((s, x) => s + x.amount, 0);
  if (shares.length) shares[0].amount += remainder;
  return { shares, donation: cause, other: shares.length ? 0 : remainder };
}
export function willChoices(g) {
  const kids = children(g);
  const options = [
    ['equal', 'Split it equally', 'Each living child receives the same share.'],
    ['community', 'Leave a scholarship', '25% to a local scholarship fund. Divide the rest equally.'],
    ...kids.map((p) => [
      p.id,
      'Remember ' + p.name,
      'Set aside half for ' + p.first + ', then split the rest between all living children.',
    ]),
  ];
  return options.map(([id, label, desc]) => ({
    label,
    desc,
    disabled: g.will === id ? 'Current plan' : '',
    apply() {
      g.will = id;
      log(g, 'family', 'I updated my will. ' + desc, true);
    },
  }));
}
export function distributionLines(g) {
  const d = distribution(g);
  return [
    d.donation ? 'Scholarship fund · ' + money(d.donation) : '',
    d.other ? 'Remainder of estate · ' + money(d.other) : '',
    ...d.shares.map((x) => x.name + ' · ' + money(x.amount)),
    worth(g) < 0 ? 'No personal debt passes to the next generation.' : '',
  ].filter(Boolean);
}
export function workLines(g) {
  return g.positions.map(
    (x) =>
      'Age ' +
      x.age +
      (x.age === (x.until ?? g.age) ? '' : ' to ' + (x.until ?? g.age)) +
      ' · ' +
      x.role +
      ' · ' +
      money(x.pay) +
      '/yr'
  );
}
