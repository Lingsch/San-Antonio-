// The year as you live it (people/data/calendar.js has the dates): what is on today, on the phone and in the paper; at the place itself, things to do there.
import { G, S, X, Bus, onStep, hyp, esc } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { daysOf, coming, isOff } from '../../people/data/calendar.js';
import { nearestArea, areaNamed } from '../../people/area.js';
import { addEvent } from '../../people/events.js';
import { People } from '../../people/index.js';
import { T, host } from '../../people/host.js';
import { mine, now, today, tell, give, task, finish } from './state.js';
import { shift as needShift } from './needs.js';
import { learn } from './skills.js';
import { pay, earn, money } from './money.js';
import { skip } from './time.js';
import { choose, pass } from './ui.js';
const place = q => { const A = q.at && areaNamed(q.at); return A ? { x: A.x, z: A.z } : null; }, inHours = (q, h) => !q.hour || h >= q.hour[0] && h < q.hour[1];
// more people around it, while it is on: street.js asks this
X.dayCrowd = (x, z, clock) => { let k = 1; const h = T.hour(clock); for (const q of daysOf(T.day(clock))) { const A = place(q); if (!A || !q.crowd || !inHours(q, h)) continue; const d = hyp(x - A.x, z - A.z); if (d < q.r * 1.6) k = Math.max(k, 1 + (q.crowd - 1) * Math.min(1, 1.6 - d / q.r)); } return k; };
X.fiesta = () => daysOf(today()).some(q => q.id === 'fiesta');
// the first thing in the morning: what day it is, and where to go for it
Bus.on('ownday', () => { if (!S.two?.p?.you?.bg) return; const L = daysOf(today()); for (const q of L) { const A = place(q); if ((S.clock / 1440 | 0) % 112 % 28 + 1 !== q.day) continue; const near = A ? nearestArea(A.x, A.z).n : null; tell(`${q.n}. ${q.line}`); if (A) { const M = X.K?.Map_, r = M?.roadNear(A.x, A.z, 260, e => e.k > 1); addEvent({ x: A.x, z: A.z, k: 'story', head: q.n, body: `${q.line} ${near ? `Around ${near}` : ''}${q.hour ? `, from ${T.clock(q.hour[0] * 60).replace(':00', '')}` : ''}${q.len > 1 ? `, for ${q.len} days` : ''}.`, by: null }); void r; } } for (const w in S.two.p) { const m = mine(w); for (const t of m.tasks) if (t.day && !t.done && !L.some(q => q.id === t.day)) finish(w, t.id, 'over'); } });
// for the phone: the next few dates
export const soon = (n = 5) => coming(today(), n).map(({ q, in: d }) => ({ q, when: d === 0 ? (q.len > 1 ? 'On now' : 'Today') : d === 1 ? 'Tomorrow' : `In ${d} days`, off: q.off, at: place(q) }));
X.soonDays = soon; X.goToDay = q => { const A = place(q); if (!A) return; task('you', { id: 'day' + q.id, title: q.n, d: q.line, at: A, day: q.id }); mine('you').follow = 'day' + q.id; };
// ---------- being there ----------
async function join(q) { const who = 'you', m = mine(who), v = await choose(q.n, esc(q.line), [...(q.do || []).map((d, i) => ({ t: d.p > 0 ? `${d.t}, ${money(d.p)}` : d.t, v: i + 1, icon: d.icon })), { t: 'Walk on', v: 0 }], { icon: 'flag' }); if (!v) return; const d = q.do[v - 1]; if (d.p > 0 && !pay(who, d.p, q.n)) { tell('You don\'t have the money with you.'); return; } if (d.min > 20) await pass(d.min, q.n, k => skip(who, k, { sitting: .3, alone: 0 })); else S.clock += d.min; const again = (m.days ||= {})[q.id + v] === today(); for (const k in d.fx || {}) needShift(who, k, d.fx[k] * (again && !['food', 'water', 'clean'].includes(k) ? .35 : 1)); if (d.sk) learn(who, d.sk[0], d.sk[1], 30, 1.2); if (d.give) give(who, d.give, 1); if (d.p < 0) earn(who, -d.p, q.n, 'cash'); if (d.fac && !again) X.standing?.(who, ...d.fac); for (const id of X.company?.(who) || []) People.feel(id, { like: 6, trust: 1 }, `went to ${q.n} with me`, who); m.days[q.id + v] = today(); (m.saw ||= {})[q.id] = 1; tell(d.say); host.emit('outing', { who, k: 'day.' + q.id, min: d.min, with: X.company?.(who) || [] }); if (Math.random() < .3) { const id = People.visit('day' + q.id + today(), { near: [P.x, P.z], age: 20 + Math.floor(Math.random() * 45) }).id; X.meetAt?.(id); } }
let t = 0; onStep(dt => { if ((t -= dt) > 0) return; t = 1; const off = () => X.prompts.delete('day'); if (!X.live || !S.two?.p?.you?.bg || G.menu || P.car || G.indoors || P.frozen > 0) return off(); const h = T.hour(now()); let best = null, bd = 1e9; for (const q of daysOf(today())) { if (!q.do?.length || !inHours(q, h)) continue; const A = place(q); if (!A) continue; const d = hyp(A.x - P.x, A.z - P.z); if (d < q.r * .7 && d < bd) { bd = d; best = q; } } if (!best) return off(); finish('you', 'day' + best.id); X.prompts.set('day', [{ label: best.n, icon: 'flag', top: -.5, d: 1.6, act: () => join(best) }]); }, 57);
export { join, isOff };
