// Repeatable chance, the same numbers as engine/core.js gives: rng(seed, id, salt). No three.js and nothing of the page in plans/, so it runs anywhere.
const strSeed = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; };
const mixH = (h, v) => { h = Math.imul(h ^ v, 0x9E3779B1); return h ^ h >>> 15; };
export const hashOf = (...a) => { let h = 0x1f3d5b79; for (const v of a) h = mixH(h, typeof v === 'string' ? strSeed(v) : (v > 2147483647 ? (v % 4294967296) : v) | 0); h = Math.imul(h ^ h >>> 13, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function rng(seed, id = 0, salt = 0) {
  const f = mulberry32(hashOf(seed, id, salt)); f.range = (a, b) => a + (b - a) * f(); f.int = (a, b) => b === undefined ? Math.floor(f() * a) : Math.floor(a + f() * (b - a + 1)); f.pick = l => l[Math.floor(f() * l.length)]; f.chance = p => f() < p;
  f.weighted = t => { let s = 0; for (const q of t) s += q[1]; let v = f() * s; for (const q of t) { v -= q[1]; if (v <= 0) return q[0]; } return t[t.length - 1][0]; };
  f.shuffle = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; f.some = (l, n) => f.shuffle(l).slice(0, n); return f;
}
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, near = (a, b, e = .02) => Math.abs(a - b) < e;
