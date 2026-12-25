// Shared commands always use the simulation's own year. Reading a menu
// or reopening a saved choice cannot roll a new result.
import { rng } from '../people/rng.js';
export const clamp = (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));
export const money = n => (n < 0 ? '−' : '') + '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
export const roll = (g, key) => rng(g.seed, g.age, key);
export function log(g, category, text, major = false) {
  const entry = { age: g.age, year: g.year, category, text, major };
  g.log.push(entry);
  return entry;
}
export function change(g, deltas) {
  for (const [key, n] of Object.entries(deltas)) {
    if (key === 'skills') {
      for (const [id, by] of Object.entries(n)) g.skills[id] = clamp((g.skills[id] || 0) + by);
    } else if (key === 'cash') {
      g.cash += Math.round(n);
      g.stats[n >= 0 ? 'earned' : 'spent'] += Math.abs(Math.round(n));
    } else if (key === 'debt') g.debt = Math.max(0, Math.round(g.debt + n));
    else if (['health', 'smarts', 'charm', 'joy'].includes(key)) g[key] = clamp(g[key] + n);
  }
}
