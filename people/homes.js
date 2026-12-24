// Who lives behind each door: how many households a building has, and in each one how many people, how old, who they are to each other, and which of
// them work. Only numbers, no names, because the whole city is counted this way when a game starts (match.js). maker.js turns one of them into a person.
import { mix2, clamp } from './rng.js';
import { richAt } from './area.js';
export const ROLE = { HEAD: 0, PARTNER: 1, CHILD: 2, PARENT: 3, SIBLING: 4, ROOMMATE: 5 }, DOES = { CHILD: 0, WORK: 1, STUDY: 2, RETIRED: 3, HOME: 4, LOOKING: 5, UNABLE: 6 };
export const isHome = t => t >= 1 && t <= 9 || t === 72 || t === 32;
export const isHouse = t => t >= 1 && t <= 8;
export const unitsOf = (C, k) => { const t = C.type(k); if (t >= 1 && t <= 8) return 1; const a = C.foot(k) * C.floors(k); return t === 9 ? Math.max(2, Math.min(64, Math.round(a / 95))) : t === 72 ? Math.max(4, Math.min(170, Math.round(a / 98))) : t === 32 ? Math.max(1, Math.min(120, Math.round(a / 28))) : 0; };
export const unitArea = (C, k) => { const t = C.type(k); return t >= 1 && t <= 8 ? C.foot(k) * C.floors(k) * (t === 5 ? .8 : .84) : t === 32 ? 22 : 78 + mix2(k, 19) % 34; };
// how well off a home is, 0 to 1: the ground it stands on, its size, what kind of house it is, and a little luck
const TYPEW = { 1: 0, 2: .01, 3: .05, 4: -.07, 5: .02, 6: .07, 7: -.2, 8: 0, 9: -.1, 32: -.05, 72: -.07 };
export function wealthOf(C, k, x = C.x(k), z = C.z(k)) { const t = C.type(k), m2 = C.foot(k) * C.floors(k), big = t >= 1 && t <= 8 ? clamp(Math.log2(m2 / 190) * .085, -.16, .2) : 0; return clamp(richAt(x, z) + big + (TYPEW[t] || 0) + ((mix2(k, 611) & 255) / 255 - .5) * .13, .02, .99); }
// one household into `o`: n people in o.age, o.sex (0 woman, 1 man), o.role, o.does, o.tier. n is 0 when nobody lives there (for rent or for sale)
export const blank = () => ({ n: 0, kind: 0, age: new Uint8Array(9), sex: new Uint8Array(9), role: new Uint8Array(9), does: new Uint8Array(9), tier: new Uint8Array(9) });
export const HKIND = ['nobody', 'alone', 'couple', 'family', 'one parent', 'three generations', 'roommates', 'older couple', 'barracks'];
let q = 0; const R = () => { q = q + 0x6d2b79f5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function household(C, seed, k, u, rich, o, t = C.type(k)) {
  q = mix2(k * 173 + u, seed + 1009) | 0; o.n = 0; o.kind = 0; const apt = t === 9 || t === 72;
  if (t === 32) { if (R() < .1) return o; o.n = 1; o.kind = 8; o.age[0] = 18 + Math.floor(R() * R() * 12); o.sex[0] = R() < .76 ? 1 : 0; o.role[0] = 0; o.does[0] = 1; o.tier[0] = 0; return o; }
  if (R() < (apt ? .1 : t === 4 && C.foot(k) < 72 ? .34 : rich < .3 ? .085 : .055)) return o;
  const add = (age, sex, role) => { const i = o.n++; o.age[i] = Math.max(0, Math.min(97, age)); o.sex[i] = sex; o.role[i] = role; return i; }, v = R(), poor = 1 - rich, hs = R() < .5 ? 1 : 0;
  // alone, couple, family, one parent, three generations, roommates, older couple
  const p = apt ? [.42, .17, .13, .13, .02, .11, .02] : [.155, .165, .3, .075 + poor * .05, .045 + poor * .09, .035, .185]; let s = 0, kd = 6; const tot = p[0] + p[1] + p[2] + p[3] + p[4] + p[5] + p[6]; for (let i = 0; i < 7; i++) { s += p[i] / tot; if (v < s) { kd = i; break; } }
  const mate = a => R() < .025 ? hs : 1 - hs, kids = (n, base) => { let a = Math.max(0, base - 22 - Math.floor(R() * 9)); for (let i = 0; i < n && a >= 0; i++) { add(a, R() < .5 ? 1 : 0, 2); a -= 1 + Math.floor(R() * 4); } }, many = () => { const w = R(); return w < .36 ? 1 : w < .76 ? 2 : w < .93 ? 3 : 4; };
  o.kind = kd + 1;
  switch (kd) {
    case 0: { const w = R(), a = apt ? (w < .62 ? 21 + Math.floor(R() * 22) : w < .82 ? 43 + Math.floor(R() * 20) : 63 + Math.floor(R() * 24)) : (w < .22 ? 24 + Math.floor(R() * 18) : w < .55 ? 42 + Math.floor(R() * 20) : 62 + Math.floor(R() * 27)); add(a, hs, 0); break; }
    case 1: { const a = 22 + Math.floor(R() * 38); add(a, hs, 0); add(a - 4 + Math.floor(R() * 8), mate(a), 1); break; }
    case 2: { const a = 24 + Math.floor((R() + R()) * 16); add(a, hs, 0); add(Math.max(20, a - 5 + Math.floor(R() * 9)), mate(a), 1); kids(many(), a); break; }
    case 3: { const a = 22 + Math.floor(R() * 28); add(a, R() < .8 ? 0 : 1, 0); kids(many(), a); break; }
    case 4: { const a = 28 + Math.floor(R() * 22); add(a, hs, 0); if (R() < .72) add(a - 4 + Math.floor(R() * 8), mate(a), 1); add(a + 20 + Math.floor(R() * 14), R() < .7 ? 0 : 1, 3); if (R() < .3) add(a + 21 + Math.floor(R() * 14), R() < .3 ? 0 : 1, 3); if (R() < .3) add(a - 6 + Math.floor(R() * 10), R() < .5 ? 1 : 0, 4); kids(Math.min(3, many()), a); break; }
    case 5: { const n = 2 + (R() < .35 ? 1 : 0) + (R() < .12 ? 1 : 0); let a = 19 + Math.floor(R() * 14); for (let i = 0; i < n; i++) { add(a, R() < .3 ? 1 - hs : hs, i ? 5 : 0); a = Math.max(18, a - 3 + Math.floor(R() * 6)); } break; }
    default: { const a = 58 + Math.floor(R() * 28); add(a, hs, 0); add(a - 5 + Math.floor(R() * 9), mate(a), 1); if (R() < .1) add(a - 24 - Math.floor(R() * 10), R() < .6 ? 1 : 0, 2); break; }
  }
  // who works, and what they have learned to do: school follows the neighborhood, loosely
  let small = 0; for (let i = 0; i < o.n; i++) if (o.age[i] < 5) small++;
  for (let i = 0; i < o.n; i++) { const a = o.age[i], w = R(), e = rich * .62 + R() * .66; o.tier[i] = a >= 24 && e > .885 ? 2 : a >= 20 && e > .7 ? 1 : 0;
    o.does[i] = a < 18 ? 0 : a < 24 && w < .3 ? 2 : a < 62 ? (small && o.sex[i] === 0 && w < .3 ? 4 : small && o.sex[i] === 1 && w < .03 ? 4 : w < .815 ? 1 : w < .85 ? 5 : w < .9 ? 6 : 4) : a < 67 ? (w < .55 ? 1 : 3) : a < 75 ? (w < .19 ? 1 : 3) : 3; }
  return o; }
const tmp = blank();
// how many workers of each tier a building sends out in the morning
export function countWorkers(C, seed, k, out, x, z) { out[0] = out[1] = out[2] = 0; const t = C.type(k); if (t === 32) return out; const n = unitsOf(C, k), rich = wealthOf(C, k, x, z); for (let u = 0; u < n; u++) { household(C, seed, k, u, rich, tmp, t); for (let i = 0; i < tmp.n; i++) if (tmp.does[i] === 1) out[tmp.tier[i]]++; } return out; }
// member m of household u is the how-manyeth worker of their tier in the building, and back again
export function workerIndex(C, seed, k, u, m, rich) { let v = 0; const t = C.type(k); household(C, seed, k, u, rich, tmp, t); if (tmp.does[m] !== 1) return null; const tier = tmp.tier[m]; for (let i = 0; i < m; i++) if (tmp.does[i] === 1 && tmp.tier[i] === tier) v++; for (let j = 0; j < u; j++) { household(C, seed, k, j, rich, tmp, t); for (let i = 0; i < tmp.n; i++) if (tmp.does[i] === 1 && tmp.tier[i] === tier) v++; } return [tier, v]; }
export function workerAt(C, seed, k, tier, v, rich) { const n = unitsOf(C, k), t = C.type(k); for (let u = 0; u < n; u++) { household(C, seed, k, u, rich, tmp, t); for (let i = 0; i < tmp.n; i++) if (tmp.does[i] === 1 && tmp.tier[i] === tier && v-- === 0) return [u, i]; } return null; }
