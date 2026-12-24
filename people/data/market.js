// What things are worth, day by day: a small market of invented companies, and the prices of gas, beef, limes and the rest. Every price is worked out from the city's seed and the
// day alone, so nothing has to be kept, and everybody in the same city sees the same numbers.
import { rng, hash } from '../rng.js';
// id, name, what it does, a price to start from, how nervous it is (per season), what it pays out a year, what moves it
const C = (id, n, d, p, v, pay, on = '') => ({ id, n, d, p, v, pay, on });
export const COMPANIES = [
  C('all', 'The Whole Market', 'A little of everything. Nobody has ever told a good story about it.', 100, .055, .016),
  C('bonds', 'County Bonds', 'You lend the county money for roads. It pays you back.', 50, .012, .041),
  C('voss', 'Voss Land', 'Buys whole blocks, one house at a time.', 84, .17, .008, 'land'),
  C('bexar', 'Bexar First', 'A bank with a very nice hall.', 41, .11, .032, 'rates'),
  C('frio', 'Frio Energy', 'Wells south of here, and a pipe to the coast.', 27, .24, .044, 'oil'),
  C('mission', 'Mission Foods', 'Tortillas, salsa, and the trucks that they\'re on.', 63, .08, .022, 'corn'),
  C('retama', 'Retama Networks', 'Puts computers into other people\'s computers.', 142, .27, 0, 'tech'),
  C('cenizo', 'Cenizo Medical', 'Makes a small part that every heart monitor needs.', 77, .19, .004, 'beds'),
  C('alazan', 'Alazán Freight', 'Eighteen hundred trucks.', 34, .14, .018, 'fuel'),
  C('drovers', 'Drovers Entertainment', 'A team, an arena, and nine-dollar water.', 22, .21, .006, 'team'),
  C('acequia', 'Acequia Water', 'Owns a great deal of something that there isn\'t much of.', 58, .1, .03, 'rain'),
  C('salado', 'Salado Aerospace', 'Repairs aircraft on the old base.', 96, .16, .012, 'base'),
  C('limestone', 'Limestone Homes', 'Six hundred houses at a time, and a drawing of a lake.', 48, .2, .02, 'land'),
  C('raspa', 'Oso Brands', 'Raspas, in forty-one flavors, in eleven states.', 9, .32, 0, 'heat')
];
export const CO = Object.fromEntries(COMPANIES.map(c => [c.id, c]));
// what a headline does: up or down by so much, and it wears off by half over a season
const TALES = { land: [[.14, '{n} gets its rezoning, eleven to nothing'], [-.17, 'Judge stops {n} on the West Side'], [-.12, 'Mortgage rates are up again, and {n} is down'], [.1, '{n} sells a parking lot for more than a hospital']], rates: [[.08, '{n} has its best quarter in nine years'], [-.13, '{n} says that it "takes full responsibility" and names somebody else']], oil: [[.2, 'Oil jumps, and {n} with it'], [-.22, 'There\'s too much oil. {n} lays off two hundred'], [-.1, 'A pipe leaks near Pleasanton. It\'s {n}\'s pipe']], corn: [[.07, 'People eat at home. {n} doesn\'t mind'], [-.08, 'Corn is up a third, and {n} says that the bag gets smaller']], tech: [[.28, '{n} announces something. It isn\'t clear what'], [-.3, '{n}\'s big customer has read the contract'], [.15, '{n} signs the hospitals']], beds: [[.16, '{n}\'s part is approved in forty countries'], [-.24, '{n} calls back nine thousand of its parts']], fuel: [[-.11, 'Diesel is up. {n} isn\'t'], [.1, '{n} buys the yard on Rigsby']], team: [[.12, 'The Drovers sell out again, and {n} notices'], [-.12, '{n} wants a new arena, and wants you to pay for it']], rain: [[.09, 'No rain in sight. {n} is up'], [-.07, 'Four inches of rain, and {n} is a little cheaper']], base: [[.15, '{n} wins nine years of engines'], [-.12, 'A crate goes missing at {n}']], heat: [[.3, 'A hundred and six degrees. {n} runs out of syrup'], [-.26, 'A family recipe turns up, and {n} isn\'t in it']], '': [[.03, 'A good week for nearly everybody'], [-.04, 'A bad week for nearly everybody']] };
const smooth = t => t * t * (3 - 2 * t), knot = (s, id, w, k) => (hash(s, id, w, k) % 20001) / 10000 - 1, wave = (s, id, w, d) => { const k = Math.floor(d / w), t = smooth(d / w - k); return knot(s, id, w, k) * (1 - t) + knot(s, id, w, k + 1) * t; };
// the headlines of one company in one season: none, one or two
const tales = new Map(); export function talesOf(s, id, q) { const key = s + id + q; let L = tales.get(key); if (L) return L; const c = CO[id], r = rng(s, 'tale', id, q); L = []; const T = TALES[c.on] || TALES[''], n = id === 'bonds' ? 0 : r() < .45 ? 1 : r() < .3 ? 2 : 0; for (let i = 0; i < n && q >= 0; i++) { const [up, h] = r.pick(T); if (L.some(o => o.h === h.replace(/\{n\}/g, c.n))) continue; L.push({ id, day: q * 28 + 2 + r.int(25), up: up * (.7 + r() * .6), h: h.replace(/\{n\}/g, c.n) }); } if (tales.size > 600) tales.clear(); tales.set(key, L); return L; }
export function priceAt(s, id, day) { const c = CO[id]; if (!c) return 0; const own = c.v * (1.05 * wave(s, id, 61, day) + .62 * wave(s, id, 19, day) + .34 * wave(s, id, 7, day) + .16 * wave(s, id, 2, day) + .07 * wave(s, id, 1, day)), all = id === 'all' || id === 'bonds' ? 0 : .5 * CO.all.v * (1.05 * wave(s, 'all', 61, day) + .62 * wave(s, 'all', 19, day) + .34 * wave(s, 'all', 7, day)); let t = own + all + day / 112 * (id === 'bonds' ? 0 : .058); const q = Math.floor(day / 28); for (let k = q; k > q - 4; k--) for (const e of talesOf(s, id, k)) if (e.day <= day) t += e.up * 2 ** (-(day - e.day) / 34); return Math.max(.25, c.p * Math.exp(t)); }
// where it "ought" to be, without the week's mood: what somebody who reads the books sees
export const fairAt = (s, id, day) => { const c = CO[id]; return c.p * Math.exp(c.v * 1.05 * wave(s, id, 61, day + 9) + day / 112 * (id === 'bonds' ? 0 : .058)); };
export const headlines = (s, day) => COMPANIES.flatMap(c => talesOf(s, c.id, Math.floor(day / 28)).filter(e => e.day === day));
// ---------- what you pay at the register: 1 is the usual price ----------
const GOODS = { gas: [.16, .06, 2], beef: [.13, .05, 2], limes: [.4, .22, 0], eggs: [.3, .12, 0], corn: [.09, 0, 0], lumber: [.2, .04, 1], tomatoes: [.2, .16, 0] };
// season: 0 winter to 3 fall. The third number is the season in which it is dearest
export function indexAt(s, k, day) { const g = GOODS[k]; if (!g) return 1; const q = Math.floor(day / 28) % 4, near = q === g[2] ? 1 : (q + 1) % 4 === g[2] || (g[2] + 1) % 4 === q ? .25 : -.6; return Math.max(.55, 1 + g[0] * (.8 * wave(s, 'x' + k, 34, day) + .35 * wave(s, 'x' + k, 9, day)) + g[1] * near); }
export const GOOD_OF = k => (/^(gas_can|gasoline|gas)$/.test(k) ? 'gas' : /beef|brisket|steak|ribeye|burger|fajita/.test(k) ? 'beef' : /^lime|guacamole|avocado|margarita/.test(k) ? 'limes' : /egg/.test(k) ? 'eggs' : /corn_|^corn|masa|tortillas_|chips/.test(k) ? 'corn' : /lumber|plank|plywood/.test(k) ? 'lumber' : /tomato|salsa/.test(k) ? 'tomatoes' : null);
export const GOODNAME = { gas: 'Gas', beef: 'Beef', limes: 'Limes', eggs: 'Eggs', corn: 'Corn', lumber: 'Lumber', tomatoes: 'Tomatoes' };
