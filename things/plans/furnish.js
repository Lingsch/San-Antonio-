// Furnishes whole floors: every room by its recipe, in the colors of the house.
import { KIND } from '../kinds/index.js';
import { Spot } from './spot.js';
import { HOME, household, leftovers } from './homes.js';
import { hashOf, rng } from './rand.js';
const keyOf = new Map(), key = a => { let k = keyOf.get(a); if (k === undefined) keyOf.set(a, k = a.join()); return k; };
// one house, one taste: things that come in the same colors take the same one, small things and one in seven do as they like
const FITTED = /^(counter|wall_cabinet|kitchen_|pantry|dishwasher|washer|dryer|nightstand|dresser|chest_of)/;
export function taste(seed) { return (k, r) => { const d = KIND[k]; if (!d.tints && !d.tints2) return null; const pick = (a, salt) => { if (!a) return undefined; const own = !FITTED.test(k) && (d.kg < 2.5 || r() < .12), i = own ? r.int(a.length) : hashOf(seed, key(a), salt) % a.length; return a[i]; }; return [pick(d.tints, 1), pick(d.tints2, 2)]; }; }
export function furnishHouse(F, o = {}) {
  const id = o.id ?? 0, rich = o.rich ?? .5, folk = o.folk || household(id, rich); const all = F.flatMap(P => P.rooms); const H0 = { id, rich, folk, area: o.area || '', beds: all.filter(q => q.kind === 'bedroom').length, dining: all.some(q => q.kind === 'dining'), tint: taste(hashOf(id, 77)) }, spots = [];
  F.forEach((P, f) => { P.things = []; const H = Object.create(H0); Object.assign(H, { floor: f, out: P.things, count: 0 }); const order = { laundry: 0, garage: 1, kitchen: 2, living: 3, bath: 4, halfbath: 4 }; for (const q of P.rooms.slice().sort((a, b) => (order[a.kind] ?? 5) - (order[b.kind] ?? 5))) { const s = new Spot(P, q, rng(17, id, f * 100 + q.id), new Proxy(H, { set(t, k, v) { if (k === 'count') t.count = v; else H0[k] = v; return true; }, get: (t, k) => k === 'out' || k === 'floor' || k === 'count' ? t[k] : H0[k] })); spots.push(s); (HOME[q.kind] || HOME.hall)(s, s.H); } });
  leftovers(F, spots, spots[0].H); for (const P of F) for (const t of P.things) if (!t.size) Object.defineProperty(t, 'size', { value: KIND[t.k].size, enumerable: false }); return F;
}
