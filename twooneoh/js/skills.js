// Getting better at things: all 121, by doing them. Every 25 points you choose one of two perks.
import { host } from '../../people/host.js';
import { SKILLS, gain } from '../../people/data/skills.js';
import { mine, opt, tell } from './state.js';
export const level = (who, id) => mine(who).skills[id] || 0;
const chosen = m => Object.keys(m.perks);
const find = id => { for (const s in SKILLS) for (const lv in SKILLS[s].perks) for (const q of SKILLS[s].perks[lv]) if (q.id === id) return { ...q, s }; return null; };
const cache = new Map(), NONE = { fx: {}, s: '' }, of = id => { if (!cache.has(id)) cache.set(id, find(id) || NONE); return cache.get(id); };
// what your perks add up to for one effect: perk('you', 'carry') is .25 when one of them lets you carry a quarter more. in: only the perks of these skills
export function perk(who, fx, only) { let v = 0; const L = only && (Array.isArray(only) ? only : [only]); for (const id of chosen(mine(who))) { const q = of(id); if (!L || L.includes(q.s)) v += q.fx?.[fx] || 0; } return v; }
export const hasPerk = (who, id) => !!mine(who).perks[id];
// min: minutes of practice; d: how hard it was (0 to 100), easy things stop teaching you
export function learn(who, id, min, d, k = 1) { const s = SKILLS[id]; if (!s || !(min > 0)) return 0; const m = mine(who), a = m.skills[id] || 0; if (a >= 100) return a; const g = gain(a, min, d ?? a + 10, k * (opt('learn', 100) / 100) * (1 + perk(who, 'learn'))), b = Math.min(100, a + g); m.skills[id] = b; for (const lv of [25, 50, 75, 100]) if (a < lv && b >= lv) { m.choose.push({ s: id, lv }); host.emit('perk', { who, skill: id, lv }); tell(`${s.n} is at ${lv}. You can choose a perk.`); } if (Math.floor(b / 5) > Math.floor(a / 5)) host.emit('skill', { who, skill: id, v: b }); return b; }
export function choose(who, sid, lv, id) { const m = mine(who), i = m.choose.findIndex(c => c.s === sid && c.lv === lv); if (i < 0) return false; const q = SKILLS[sid].perks[lv]?.find(p => p.id === id); if (!q || q.needs && !m.perks[q.needs]) return false; m.choose.splice(i, 1); m.perks[id] = 1; host.emit('perked', { who, id }); return true; }
export const offers = (who, sid, lv) => { const m = mine(who), l = SKILLS[sid].perks[lv] || [], ok = l.filter(p => !p.needs || m.perks[p.needs]); return ok.length ? ok : l.filter(p => !p.needs); };
// a try at something: 0 fails, 1 passes, 2 goes well. hard: 0 to 100
export const tryIt = (who, id, hard, extra = 0) => { const s = level(who, id) + extra + Math.random() * 40; return s > hard + 34 ? 2 : s > hard + 8 ? 1 : 0; };
host.skill = level; host.perk = perk; host.learn = (who, id, min) => learn(who, id, min * 4);
