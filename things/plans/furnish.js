// Furnishes whole floors: every room by its recipe, in the colors of the house.
import { clearSteps } from './ways.js';
import { KIND } from '../kinds/index.js';
import { Spot } from './spot.js';
import { HOME, household, leftovers } from './homes.js';
import { hashOf, rng } from './rand.js';
const keyOf = new Map(), key = a => { let k = keyOf.get(a); if (k === undefined) keyOf.set(a, k = a.join()); return k; };
// one house, one taste: things that come in the same colors take the same one, small things and one in seven do as they like
const FITTED = /^(counter|wall_cabinet|kitchen_|pantry|dishwasher|washer|dryer|nightstand|dresser|chest_of)/;
export function taste(seed) { return (k, r) => { const d = KIND[k]; if (!d.tints && !d.tints2) return null; const pick = (a, salt) => { if (!a) return undefined; const own = !FITTED.test(k) && (d.kg < 2.5 || r() < .12), i = own ? r.int(a.length) : hashOf(seed, key(a), salt) % a.length; return a[i]; }; return [pick(d.tints, 1), pick(d.tints2, 2)]; }; }
export function furnishHouse(F, o = {}) { const it = furnishSteps(F, o); let s; do s = it.next(); while (!s.done); return s.value; }
export function* furnishSteps(F, o = {}) {
  const id = o.id ?? 0, rich = o.rich ?? .5, folk = o.folk || household(id, rich); const all = F.flatMap(P => P.rooms); const H0 = { id, rich, folk, area: o.area || '', beds: all.filter(q => q.kind === 'bedroom').length, dining: all.some(q => q.kind === 'dining'), tint: taste(hashOf(id, 77)) }, spots = [];
  for (let f = 0; f < F.length; f++) { const P = F[f]; P.things = []; const H = Object.create(H0); Object.assign(H, { floor: f, out: P.things, count: 0 }); const order = { laundry: 0, garage: 1, kitchen: 2, living: 3, bath: 4, halfbath: 4 }; for (const q of P.rooms.slice().sort((a, b) => (order[a.kind] ?? 5) - (order[b.kind] ?? 5))) { const s = new Spot(P, q, rng(17, id, f * 100 + q.id), new Proxy(H, { set(t, k, v) { if (k === 'count') t.count = v; else H0[k] = v; return true; }, get: (t, k) => k === 'out' || k === 'floor' || k === 'count' ? t[k] : H0[k] })); spots.push(s); (HOME[q.kind] || HOME.hall)(s, s.H); yield; } }
  leftovers(F, spots, spots[0].H); for (const P of F) { yield; yield* clearSteps(P); } for (const P of F) for (const t of P.things) if (!t.size) Object.defineProperty(t, 'size', { value: KIND[t.k].size, enumerable: false }); return F;
}
// one apartment on a floor that has many: its own people, its own taste
export function furnishFlat(P, rooms, o) { for (const _ of flatSteps(P, rooms, o)); }
// the same, room by room
export function* flatSteps(P, rooms, o) { const folk = o.folk || household(o.seed, o.rich ?? .5), H = { id: o.id, floor: o.floor, rich: o.rich ?? .5, folk, area: o.area || '', beds: rooms.filter(q => q.kind === 'bedroom').length, dining: false, flat: 1, out: P.things, count: P.count || 0, tint: taste(hashOf(o.seed, 77)) }, spots = [], order = { laundry: 0, kitchen: 2, living: 3, studio: 3, bath: 4 }, from = P.things.length; for (const q of rooms.slice().sort((a, b) => (order[a.kind] ?? 5) - (order[b.kind] ?? 5))) { const s = new Spot(P, q, rng(17, o.seed, q.id), H); spots.push(s); (HOME[q.kind] || HOME.hall)(s, H); yield; } leftovers([{ ...P, rooms }], spots, H); P.count = H.count; for (let i = from; i < P.things.length; i++) { const t = P.things[i]; if (!t.size) Object.defineProperty(t, 'size', { value: KIND[t.k].size, enumerable: false }); } }
