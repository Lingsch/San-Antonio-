// Cards are read-only recipes. Only the IDs, decisions and future dates go in a save.
import { SKILLS } from '../people/data/skills.js';

export function c(label, line, effects = {}, options = {}) {
  const delta = {};
  for (const [id, value] of Object.entries(effects)) {
    if (id !== 'charm' && Object.hasOwn(SKILLS, id)) (delta.skills ??= {})[id] = value;
    else delta[id] = value;
  }
  return { label, line, delta, ...options };
}
export const card = (id, lo, hi, category, title, text, ...choices) =>
  ({ id, lo, hi, category, title, text, choices });
export const part = (title, text, ...choices) => ({ title, text, choices });
export const arc = (bg, category, waits, ...parts) =>
  parts.map((p, i) => ({
    ...p, category, id: bg + (i + 1), bg, first: i === 0, major: i === parts.length - 1,
    next: i < parts.length - 1 ? [bg + (i + 2), waits[i]] : null
  }));
export const follow = (id, category, title, text, ...choices) =>
  ({ ...part(title, text, ...choices), id, category, major: true });
export const read = (g, value) => typeof value === 'function' ? value(g) : value;
export const remember = (id, ...lines) => g => lines[g.tales.seen[id]] || lines[0];
export const background = (lines, other) => g =>
  lines[(g.answers || []).find(a => Object.hasOwn(lines, a))] || other;
export const needs = (id, index, reason) => g => g.tales.seen[id] !== index ? reason : '';
export const talent = (skill, trait, level = 12) => ({ skill, trait, level });
export const later = (id, delay) => ({ next: [id, delay] });
export const pay = (cash, years, name) => ({ income: { cash, years, name } });
// A skill and a matching trait improve the displayed odds. Either result can
// carry its own money, years of income, later scene or end-of-life memory.
export const tryFor = (chance, skill, trait, line, effects, options) => ({
  attempt: { chance, skill, trait, miss: c('', line, effects, options) }
});
