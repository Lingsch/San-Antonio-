// Prices in constant game dollars. A transfer between accounts is never a wage.
import { AREAS } from '../people/area.js';
import { clamp, change, log, money, roll } from './kit.js';
export const districts = AREAS.map((x) => x.n).sort();
export const homes = [
  ['A room with housemates', 0, 0, 0],
  ['Garden apartment', 0, 5400, 2],
  ['Rental house', 0, 10400, 3],
  ['Bungalow', 138000, 0, 3],
  ['Courtyard house', 248000, 0, 4],
  ['Hilltop estate', 595000, 0, 6],
];
const cars = [
  ['Secondhand pickup', 4600],
  ['Hybrid hatchback', 14400],
  ['Roadster', 39500],
  ['Vintage convertible', 67500],
];
const ventures = [
  ['Saturday breakfast cart', 'grill', 1200, 'test three new salsas'],
  ['Pet sitting service', 'animals', 450, 'train a second sitter'],
  ['Bike workshop', 'engines', 6200, 'host a repair night'],
  ['Wedding photography studio', 'photography', 3600, 'put on a sample shoot'],
  ['Backyard nursery', 'gardening', 1900, 'sell native trees'],
  ['Games studio', 'computers', 8500, 'show a demo at a convention'],
  ['Neighborhood theater', 'acting', 14000, 'produce a one-act play'],
  ['Scenic flight school', 'planes', 48000, 'start a scholarship flight program'],
];
const equity = (g) => g.house.value - g.house.loan;
export const worth = (g) =>
  Math.round(g.cash + g.savings + g.fund - g.debt + equity(g) + (g.car?.value || 0) + (g.shop?.value || 0));
export const allowance = (g) => (g.age >= 18 ? 0 : Math.max(0, (g.age - 5) * 55));
export function initHome(g, starter) {
  g.house = {
    name: starter?.d || (g.age < 18 ? 'Family home' : homes[0][0]),
    loan: 0,
    value: 0,
    rent: Math.max(0, Math.min(9600, 12 * (starter?.rent || 0) - 3600)),
    bonus: 0,
  };
  g.car = null;
  g.shop = null;
  g.savings = 0;
  g.fund = 0;
  g.annual = null;
  g.moves = 0;
  g.giving = 0;
  g.ledger = [];
  g.businessIncome = 0;
  g.tax = 0;
}
export function expenses(g, people) {
  const h = g.house,
    adults = g.age >= 18;
  return {
    Basics: adults ? 9000 : 0,
    Housing: adults ? h.rent + Math.round(h.value * 0.015) : 0,
    Mortgage: Math.min(h.loan, h.payment || 0) + Math.round(h.loan * 0.0375),
    Children: people.filter((p) => p.child && !p.dead && p.age < 18).length * 1800,
    Vehicle: g.car ? 1100 : 0,
    Pets: (g.pets || []).length * (adults ? 280 : 0),
  };
}
export const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
export function settle(g) {
  if (g.cash < 0) {
    g.debt += -g.cash;
    g.cash = 0;
  }
  g.debt = Math.max(0, Math.round(g.debt));
}
export function tickMoney(g, people, wages) {
  const h = g.house,
    rand = roll(g, 'market'),
    debt = g.debt;
  const income = allowance(g);
  change(g, { cash: income });
  // Low income brings down room and board. During full-time study, basic costs
  // are reduced too, so a student can actually afford to change directions.
  const costs = expenses(g, people),
    shop = g.shop;
  let profit = 0;
  if (shop) {
    const skill = g.skills[shop.skill] || 0;
    const demand = rand.among(60, 139) / 100;
    profit = Math.round((shop.base * 0.28 + 900) * demand * shop.level * (0.6 + skill / 90));
    if (rand.is(0.12) && !shop.insured) {
      profit = -Math.round(shop.base * 0.13);
      log(g, 'work', 'A slow season at my ' + shop.name.toLowerCase() + ' cost me ' + money(-profit) + '.');
    }
    shop.profit = profit;
    shop.insured = false;
    shop.value = Math.max(0, shop.value + Math.round(profit * 0.22));
    g.businessIncome += profit;
    change(g, { cash: profit });
  }
  const gross = Math.max(0, Math.round(wages + profit));
  const tax = Math.round(
    Math.max(0, gross - 13000) * 0.145 + Math.max(0, gross - 75000) * 0.08 + Math.max(0, gross - 180000) * 0.085
  );
  g.tax += tax;
  const help = g.age >= 18 && g.cash < 13000 ? clamp(9000 - gross, 0, 9000) : 0;
  const bills = total(costs) - help;
  change(g, { cash: -(tax + bills) });
  if (h.value) {
    const last = h.loan;
    h.value = Math.round(h.value * (1 + rand.among(-3, 6) / 100));
    h.loan = Math.max(0, h.loan - h.payment);
    if (!h.loan && last)
      log(g, 'home', 'I made my last mortgage payment on the ' + h.name.toLowerCase() + ' in ' + g.area + '.', true);
  }
  if (g.car) g.car.value = Math.max(300, Math.round(g.car.value * 0.88));
  if (h.bonus) change(g, { joy: h.bonus });
  const repayment = Math.min(debt, Math.round(Math.max(0, g.cash - 1800) * 0.24));
  if (repayment) {
    change(g, { cash: -repayment, debt: -repayment });
    if (!g.debt) log(g, 'money', 'I paid off the last ' + money(repayment) + ' of my personal debt.', true);
  }
  if (g.debt) change(g, { debt: Math.round(Math.min(2500, g.debt * 0.018)) });
  const interest = Math.round(g.savings * 0.023);
  const gain = Math.round((g.fund * rand.among(-16, 27)) / 100);
  g.savings += interest;
  g.fund += gain;
  settle(g);
  g.annual = { age: g.age, wages, income, profit, tax, help, bills, repayment, interest, gain, costs };
  g.ledger.push({ age: g.age, net: worth(g), earned: g.stats.earned, pay: wages, joy: g.joy });
}
function pay(g, label, cost, info, fn, disabled) {
  return {
    label,
    desc: [cost ? money(cost) : '', info].filter(Boolean).join(' · '),
    disabled: disabled || (g.cash < cost ? 'Need ' + money(cost - g.cash) + ' more' : ''),
    apply() {
      if (cost) change(g, { cash: -cost });
      fn();
    },
  };
}
export function housing(g, area) {
  if (g.age < 18 || !districts.includes(area)) return [];
  const factor = 0.65 + (AREAS.find((a) => a.n === area).rich || 0.5) * 0.76;
  return homes.map(([name, price, rent, bonus]) => {
    const value = Math.round((price * factor) / 100) * 100,
      down = Math.round(value * 0.1),
      loan = value - down;
    const payment = Math.ceil(loan / 25),
      annual = Math.round(rent * factor);
    const left = g.cash + equity(g) - down;
    const desc = value
      ? money(down) +
        ' down · ' +
        money(value) +
        ' price · ' +
        money(payment + Math.round(loan * 0.0375 + value * 0.015)) +
        ' first year'
      : annual
        ? money(annual) + '/yr above basics'
        : 'Included in basics';
    return {
      label: name,
      desc,
      disabled:
        area === g.area && name === g.house.name ? 'Current home' : left < 0 ? 'Need ' + money(-left) + ' more' : '',
      confirm: g.house.value
        ? 'Sell your home for ' + money(equity(g)) + ' after the loan and move to ' + area + '?'
        : 'Move to ' + name.toLowerCase() + ' in ' + area + '?',
      apply() {
        g.cash = left;
        g.area = area;
        g.moves++;
        g.house = { name, rent: annual, value, loan, payment, bonus };
        change(g, { joy: 4 + bonus });
        log(
          g,
          'home',
          'I ' + (value ? 'bought' : 'rented') + ' a ' + name.replace(/^A /, '').toLowerCase() + ' in ' + area + '.',
          true
        );
      },
    };
  });
}
export function funds(g) {
  if (g.age < 12) return [];
  let a = [];
  for (const [key, name, description] of [
    ['savings', 'savings', '2.3% annual interest'],
    ['fund', 'index fund', 'Returns vary from −16% to +27%'],
  ]) {
    if (key === 'fund' && g.age < 18) continue;
    const add = (v) => {
      g.cash -= v;
      g[key] += v;
      change(g, { skills: { investing: 3 } });
      log(
        g,
        'money',
        v > 0 ? 'I put ' + money(v) + ' into my ' + name + '.' : 'I took ' + money(-v) + ' out of my ' + name + '.'
      );
    };
    for (const amt of [...new Set([g.age < 18 ? 100 : 1000, Math.max(0, Math.floor(g.cash * 0.4))])].filter(
      (x) => x > 0
    )) {
      a.push({
        label: 'Put ' + money(amt) + ' in ' + name,
        desc: description,
        disabled: g.cash < amt ? 'Not enough cash' : '',
        apply: () => add(amt),
      });
    }
    if (g[key])
      for (const amt of new Set([Math.ceil(g[key] / 2), g[key]]))
        a.push({ label: 'Withdraw ' + money(amt), desc: 'From ' + name, apply: () => add(-amt) });
  }
  for (const [key, label] of [
    ['debt', 'personal debt'],
    ['loan', 'mortgage'],
  ]) {
    const loan = key === 'debt' ? g : g.house;
    if (!loan[key]) continue;
    for (const amount of new Set([Math.min(loan[key], Math.floor(g.cash / 2)), Math.min(loan[key], g.cash)])) {
      if (!amount) continue;
      a.push(
        pay(g, 'Pay toward ' + label, amount, money(loan[key] - amount) + ' left', () => {
          loan[key] -= amount;
          log(g, 'money', 'I put ' + money(amount) + ' toward my ' + label + '.', !loan[key]);
        })
      );
    }
  }
  return a;
}
export function business(g) {
  if (g.age < 18) return [];
  let s = g.shop;
  if (!s)
    return ventures.map(([name, skill, base, plan]) =>
      pay(g, name, base, 'Start a business', () => {
        g.shop = { name, skill, base, plan, level: 1, profit: 0, value: base, insured: false };
        change(g, { skills: { managing: 5, [skill]: 5 } });
        log(g, 'work', 'I opened my own ' + name.toLowerCase() + '.', true);
      })
    );
  return [
    pay(
      g,
      'Expand the business',
      Math.ceil(s.base * 0.7 * s.level),
      'Grow next year’s sales',
      () => {
        s.value += Math.ceil(s.base * 0.45 * s.level);
        s.level++;
        change(g, { skills: { managing: 6 } });
        log(g, 'work', 'I hired a bigger crew for my ' + s.name.toLowerCase() + '.', true);
      },
      s.level === 5 ? 'Fully expanded' : ''
    ),
    pay(g, 'Build a following', 0, 'Improve your craft and marketing', () => {
      change(g, { skills: { [s.skill]: 10, marketing: 6 } });
      log(g, 'work', 'I set aside a month to ' + s.plan + '.');
    }),
    pay(
      g,
      'Insure against losses',
      Math.ceil(0.05 * s.base),
      'Covers next year',
      () => {
        s.insured = true;
        log(g, 'money', 'I insured my business for the coming year.');
      },
      s.insured ? 'Already covered' : ''
    ),
    {
      label: 'Sell the business',
      desc: money(s.value),
      confirm: 'Sell your ' + s.name.toLowerCase() + '?',
      apply() {
        g.cash += s.value;
        g.shop = null;
        log(g, 'money', 'I sold my ' + s.name.toLowerCase() + ' for ' + money(s.value) + '.', true);
      },
    },
  ];
}
export function garage(g) {
  if (g.age < 18) return [];
  if (g.car)
    return [
      pay(g, 'Take the scenic route', 45, 'A drive out to the Hill Country', () => {
        change(g, { joy: 9, skills: { cars: 6, photography: 4 } });
        log(g, 'life', 'I took the long way home. The fields were full of bluebonnets.');
      }),
      {
        label: 'Sell my ' + g.car.name.toLowerCase(),
        desc: money(g.car.value),
        confirm: 'Sell your vehicle?',
        apply() {
          g.cash += g.car.value;
          log(g, 'money', 'I sold my ' + g.car.name.toLowerCase() + ' for ' + money(g.car.value) + '.');
          g.car = null;
        },
      },
    ];
  return cars.map(([name, value], i) =>
    pay(g, name, value, 'Plus $1,100 per year', () => {
      g.car = { name, value };
      change(g, { joy: 7 + i * 3, charm: 3 + i, skills: { cars: 8 } });
      log(g, 'money', 'I picked up the keys to a ' + name.toLowerCase() + '.', true);
    })
  );
}
