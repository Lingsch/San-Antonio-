// How twelve people make up their minds. The part of a trial without a page, so that it can be tested; trial.js is the room itself.
import { rng } from '../../people/rng.js';
import { TWELVE } from '../../people/data/cases.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const nameOf = C => C.who[0] + ' ' + C.who[1];
export const weight = C => C.wit.flatMap(w => w.L.map(l => l[3])).reduce((a, b) => a + b, 0);
// the others, on this case. v: + sure that it was done, - sure that it wasn't
export function jurors(C, seed = 1) { const r = rng(seed, 'jury', C.id), s = clamp(weight(C) / 12, -.55, .55); return TWELVE.map((q, i) => ({ ...q, i, v: clamp(s + q.lean + r.bell(0, .42), -1, 1), talked: 0 })); }
export const vote = q => (q.v > .06 ? 1 : 0);
export const count = (L, mineV) => [L.filter(q => vote(q)).length + (mineV ? 1 : 0), L.filter(q => !vote(q)).length + (mineV ? 0 : 1)];
// what you can say in there: what is on your pad, and what two of those come to together
export function arguments_(C, pad) { const has = q => pad.some(p => p[0] === q[0] && p[1] === q[1]), L = pad.map(([a, b]) => { const l = C.wit[a].L[b]; return { t: l[2], w: l[3], k: l[4] === 'h' ? 'heart' : Math.abs(l[3]) >= 1.9 ? 'fact' : 'doubt', id: a + '.' + b }; }); for (const k of ['pair', 'pair2']) if (C[k] && has(C[k][0]) && has(C[k][1])) L.unshift({ t: C[k][2], w: C[k][3], k: 'both', id: k }); return L; }
// one thing said to one person. dir: where you want them, +1 or -1. gives how far they went (0 and less: they didn't)
export function sway(q, A, dir, skill = 0, r = Math.random) { const fits = A.k === 'time' ? (q.by === 'time' ? 1.5 : -.3) : A.k === 'asked' ? (q.by === 'asked' ? 2.2 : .25) : A.k === 'both' ? (q.by === 'heart' ? .8 : 1.35) : A.k === q.by ? 1.2 : q.by === 'time' ? .7 : q.by === 'asked' ? .6 : .45, way = A.w === undefined ? dir : Math.sign(A.w || dir), power = A.w === undefined ? .8 : Math.min(1.5, Math.abs(A.w) / 3.2), used = (q.used ||= {})[A.id] ? .25 : 1; q.used[A.id] = 1; q.talked++; const d = fits * power * used * (1.02 - q.firm * .82) * (.44 + skill * .0062) * (.7 + r() * .6) * way; q.v = clamp(q.v + d, -1, 1); return d * dir; }
// everybody has been sitting there for another half hour: people lean toward where most of them are
export function drift(L, mineV, r = Math.random) { const [g, n] = count(L, mineV), to = g === n ? 0 : g > n ? 1 : -1; for (const q of L) q.v = clamp(q.v + to * (1 - q.firm) * .11 * (.5 + r()), -1, 1); }
// from the table: what a jury makes of what came out
export const jurySays = (sum, r = Math.random) => (sum + (r() - .5) * 3.2 > 1.2 ? 1 : 0);
