// Chance that comes out the same twice. Everything about a person that isn't saved is made from the city's seed, the person's id and a word
// that says what is being decided (contracts, "Space and time").
export const hash = (...k) => { let h = 2166136261 >>> 0; for (const v of k) { const s = typeof v === 'string' ? v : String(v); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= 124; h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ h >>> 16) >>> 0; };
// two whole numbers, quickly: for loops over every building in the city
export const mix2 = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b ^ 0x7f4a7c15, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); return (h ^ h >>> 15) >>> 0; };
// a dice: r() gives 0 to 1, and the rest are the usual ways to throw it
export function dice(seed) { let a = seed >>> 0; const r = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.int = n => Math.floor(r() * n); r.range = (x, y) => x + r() * (y - x); r.among = (x, y) => x + Math.floor(r() * (y - x + 1)); r.is = p => r() < p; r.pick = l => l[Math.floor(r() * l.length)]; r.bell = (m = 0, s = 1) => m + s * ((r() + r() + r()) / 1.5 - 1);
  r.weigh = (list, w = x => x[1]) => { let t = 0; for (const x of list) t += w(x); let v = r() * t; for (const x of list) if ((v -= w(x)) <= 0) return x; return list[list.length - 1]; };
  r.shuffle = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; r.some = (l, n) => r.shuffle(l).slice(0, n); return r; }
export const rng = (seed, id, salt = '', ...more) => dice(hash(seed, id, salt, ...more));
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
