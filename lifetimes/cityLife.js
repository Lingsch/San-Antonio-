import { change, log, clamp, roll, money } from './kit.js';
import { CALENDAR } from '../people/data/calendar.js';
import { RECIPE_LIST, RECIPES } from '../people/data/recipes.js';
import { AREAS } from '../people/area.js';

export const celebrations = CALENDAR.filter((x) => x.do?.length);
export const dishes = RECIPE_LIST;
export const kitchens = {
  breakfast: 'Breakfast',
  supper: 'Supper',
  side: 'Sides',
  sweet: 'Desserts',
  drink: 'Drinks',
};
export const seasons = ['Winter', 'Spring', 'Summer', 'Fall'];
export function cityStart(g, config) {
  g.cityBook = {
    menu: {},
    holidays: {},
    stops: {},
    published: 0,
    served: 0,
    inherited: config.recipes || [],
    edition: 0,
    stamp: null,
  };
}
export function recipeBox(g) {
  const b = g.cityBook;
  return [...new Set([...b.inherited, ...Object.keys(b.menu)])].filter((k) => Object.hasOwn(RECIPES, k));
}
export function districtNames(g) {
  const home = AREAS.find((x) => x.n === g.area) || AREAS[0];
  return AREAS.map((x) => {
    const east = x.x - home.x,
      south = x.z - home.z;
    const distance = Math.round(Math.hypot(east, south) / 160.9344) / 10;
    return {
      n: x.n,
      distance,
      visit: g.cityBook.stops[x.n],
      bearing:
        distance === 0
          ? 'Home'
          : ['East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest', 'North', 'Northeast'][
              (Math.round((Math.atan2(south, east) * 4) / Math.PI) + 8) % 8
            ],
    };
  }).sort((a, b) => a.distance - b.distance);
}
const stops = [
  [
    'Walk a mural trail',
    'photography',
    'I took a picture of a painted window. A pigeon was perched on the real sill.',
  ],
  [
    'Browse a secondhand book sale',
    'reading',
    'A penciled dedication on the first page sent me home with a book I never meant to buy.',
  ],
  ['Join the community garden', 'gardening', 'I came home with a bunch of radishes in a paper bag.'],
  ['Meet a local storyteller', 'listening', 'I learned where the streetcar used to turn around.'],
  ['Try a neighborhood kitchen', 'tasting', 'I asked about the green sauce. The cook slipped me an extra cup.'],
  ['Sketch the neighborhood', 'design', 'I sat in the shade drawing the rooflines until the page was full.'],
  ['Watch a pickup game', 'running', 'A stranger lent me a folding chair. I stayed for the second game.'],
  ['Visit a street market', 'selling', 'By the time I left I knew the name of every vendor in the first row.'],
];
export function explore(g, place) {
  const [what, skill, outcome] = roll(g, 'district:' + place.n).pick(stops);
  const cost = g.age < 18 ? 0 : Math.round(place.distance * (g.car ? 0.55 : 1.2));
  return {
    label: what,
    desc: place.n + ' · ' + (cost ? money(cost) : 'Free'),
    disabled:
      g.cityBook.stops[place.n] === g.year ? 'Already visited this year' : g.cash < cost ? 'Need ' + money(cost) : '',
    apply() {
      const b = g.cityBook,
        first = !Object.hasOwn(b.stops, place.n);
      b.stops[place.n] = g.year;
      change(g, { cash: -cost, joy: first ? 9 : 4, skills: { [skill]: 8, contacts: 4 } });
      log(
        g,
        'city',
        'I spent Saturday in ' + place.n + '. ' + outcome,
        first && Object.keys(b.stops).length % 5 === 0
      );
    },
  };
}
function guests(g, limit = 5) {
  return g.people.list
    .filter((p) => !p.dead && !p.rift)
    .sort((a, b) => b.bond - a.bond)
    .slice(0, limit);
}
function remember(g, p, text, gain) {
  p.bond = clamp(p.bond + gain);
  p.lastVisit = g.age;
  p.history.push('Age ' + g.age + ' · ' + text);
  p.history = p.history.slice(-14);
}
export function festive(g, item) {
  const cost = (act) => (g.age < 16 ? 0 : act.p || 0);
  return item.do
    .filter((a) => !(a.p < 0 && g.age < 16))
    .map((a, i) => {
      const companion = roll(g, item.id + i).pick(guests(g).filter((p) => g.age >= 14 || p.age >= 18));
      const price = cost(a);
      return {
        label: a.t,
        desc: [
          companion ? 'With ' + companion.first : '',
          price < 0 ? 'Earn ' + money(-price) : price ? money(price) : 'Free',
        ]
          .filter(Boolean)
          .join(' · '),
        disabled:
          g.cityBook.holidays[item.id]?.year === g.year
            ? 'Already attended'
            : g.cash < price
              ? 'Need ' + money(price)
              : '',
        apply() {
          const b = g.cityBook,
            prior = b.holidays[item.id];
          b.holidays[item.id] = { year: g.year, count: (prior?.count || 0) + 1 };
          const text =
            (companion ? companion.first + ' and I went to ' : 'I went to ') +
            item.n +
            ' in ' +
            item.at +
            '. ' +
            a.say;
          if (companion) remember(g, companion, text, 8);
          change(g, {
            cash: -price,
            joy: Math.min(13, Math.ceil((a.fx?.fun || 25) / 3)),
            charm: 3,
            skills: { [price < 0 ? 'selling' : 'talking']: 6 },
          });
          log(g, 'city', text, prior?.count === 2);
        },
      };
    });
}
export const allowed = (g, d) => g.age >= 18 || !d.do.some((x) => /beer|wine|liquor/i.test(x.what));
export function cook(g, d) {
  const b = g.cityBook,
    known = b.menu[d.id] || 0,
    family = b.inherited.includes(d.id);
  const cost = g.age < 18 ? 0 : Math.max(4, Math.round(d.serves * 2 + d.in.length * 1.5));
  const level = d.skills.reduce((n, k) => n + (g.skills[k] || 0), 0) / d.skills.length;
  const score = clamp(Math.round(60 + level * 0.44 + known * 8 + (family ? 18 : 0) - d.do.length * 2), 20, 99);
  const options = [
    ['Try the recipe', 1, 0],
    ['Feed the family', 2, 6],
    ['Sell plates at the market', 4, 0],
  ];
  return options.slice(0, g.age < 16 ? 2 : 3).map(([label, batch, boost]) => {
    const selling = batch === 4,
      fee = cost * batch,
      people = boost ? guests(g) : [];
    return {
      label,
      desc: (fee ? money(fee) + ' · ' : '') + score + '% chance of a hit' + (boost ? ' · Group bond' : ''),
      disabled:
        g.cash < fee
          ? 'Need ' + money(fee)
          : selling && !known && !family
            ? 'Practice this dish first'
            : boost && !people.length
              ? 'No guests available'
              : '',
      apply() {
        const hit = roll(g, d.id + ':' + known).int(100) < score;
        const win = selling ? Math.round((fee + 90 + level * 3) * (hit ? 1.8 : 0.3)) : 0;
        const result = hit ? 'There were no leftovers.' : 'Next time I’ll change the seasoning.';
        b.menu[d.id] = known + 1;
        b.served += batch * d.serves;
        change(g, { cash: -fee, skills: Object.fromEntries(d.skills.map((k) => [k, 8])), joy: hit ? 8 : 3 });
        if (win) change(g, { cash: win, skills: { selling: 5 } });
        const text =
          (family ? 'I made our family’s ' : 'I made ') +
          d.n.toLowerCase() +
          '. ' +
          (selling
            ? 'I took in ' + money(win) + ' at the market. '
            : people.length
              ? people[0].first + ' helped set the table. '
              : '') +
          result;
        for (const p of people) remember(g, p, text, boost + (hit ? 3 : 0));
        log(g, 'home', text, (!known && family) || known === 2);
      },
    };
  });
}
export function publishBook(g) {
  const b = g.cityBook,
    n = recipeBox(g).length,
    need = 5 + b.edition * 5;
  return {
    label: b.edition ? 'Publish a new edition' : 'Publish a family cookbook',
    desc: n + ' recipes · ' + need + ' needed',
    disabled: n < need ? 'Learn ' + (need - n) + ' more' : g.age < 16 ? 'Age 16+' : '',
    apply() {
      const profit = Math.round((n * 75 + 15 * (g.skills.writing || 0)) * (1 + roll(g, 'book').range(0, 0.65)));
      b.published += profit;
      b.edition++;
      change(g, { cash: profit, joy: 12, charm: 4, skills: { writing: 12, design: 6 } });
      log(
        g,
        'life',
        'I printed ' +
          g.last +
          ' Family Recipes, volume ' +
          b.edition +
          '. The first run brought in ' +
          money(profit) +
          '.',
        true
      );
    },
  };
}
export function citySummary(g) {
  const b = g.cityBook;
  return [
    Object.keys(b.stops).length + ' neighborhoods explored',
    Object.keys(b.holidays).length + ' different celebrations',
    b.served ? 'Meals served · ' + b.served : '',
    recipeBox(g).length ? 'Family recipes to pass on · ' + recipeBox(g).length : '',
    b.edition ? b.edition + ' cookbook editions · ' + money(b.published) + ' earned' : '',
  ].filter(Boolean);
}
