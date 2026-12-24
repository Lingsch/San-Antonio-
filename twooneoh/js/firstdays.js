// The first days: somebody writes to you, a short list of what a person needs in a new week, and the few keys, each said once, at the moment it is of use.
import { G, S, X, Bus, onStep, clockText } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { In } from '../../engine/input.js';
import { People } from '../../people/index.js';
import { T, host } from '../../people/host.js';
import { mine, now, today, tell, task, finish, taskOf, plan, due } from './state.js';
import { homeOf } from './homes.js';
import { need } from './needs.js';
import { text, onMsg } from './phone.js';
import { $, css, root, esc, Screen, choose } from './ui.js';
import { hourWeather } from './time.js';
import { money } from './money.js';
css(`body.touch #tip{bottom:auto;top:calc(var(--st) + 86px);font-size:15px;max-width:min(430px,50vw)}@media (max-width:560px){body.touch #tip{top:calc(var(--st) + 186px);max-width:86vw}}#tip{left:50%;bottom:calc(var(--sb) + 134px);transform:translateX(-50%);background:rgba(15,24,30,.9);border:1px solid var(--line);border-radius:14px;padding:10px 16px;font:600 17px/1.35 var(--font);max-width:min(560px,86vw);opacity:0;transition:opacity .5s;pointer-events:none;text-align:center}#tip.on{opacity:1}#tip kbd{font:800 14px var(--font);background:#f3ead4;color:#1d272c;border-radius:6px;padding:2px 8px;margin:0 2px}`);
// ---------- somebody writes ----------
const HELLO = { airforce: ['w:mrs_alderete', 'Good morning. There\'s coffee, and the hot water takes a minute. Rent is five hundred and sixty, on the first. There\'s a bicycle by the door that the last one left, and he isn\'t coming back for it. Your mother\'s name goes on my list. What is it?'], newintown: ['w:cousin_beto', 'I\'m at work until four. There are eggs. The key sticks, so pull up when you turn it. The lady downstairs is Mrs. Zepeda, and she\'ll want to feed you. My bike\'s by the door. Take it till you can do better. The front brake is more of a suggestion.'], heir: ['w:brother_rene', 'I\'m coming by with the papers. Please don\'t cook anything. You\'re going to cook something, aren\'t you?'], own: [null, 'Your lease started today. The key is yours, and so is the smell in the hall. The last one left a bicycle by the door, so that\'s yours too. The city says welcome, in a letter about parking.'] };
due.morning = who => { const m = mine(who), H = HELLO[m.bg] || (() => { const L = (m.kin || []).concat(S.players[0]?.person?.kin?.parents || []); return L[0] ? [L[0], 'You were still asleep when I looked in. Call me when you know what you\'re doing today. You don\'t have to know.' + (m.bike ? ' Your old bicycle\'s by the door. I put air in the tires.' : '')] : HELLO.own; })(); text(who, H[0] && People.get(H[0]) ? H[0] : '#210', H[0] === 'w:brother_rene' && m.bike ? H[1] + (m.flags?.father ? ' His bicycle\'s still by the door. Somebody should ride it.' : ' Her bicycle\'s still by the door. She\'d want it ridden.') : H[1], H[0] === 'w:mrs_alderete' ? { k: 'hello', opts: [{ t: 'Tell her', v: 1 }, { t: 'Why do you need it?', v: 2 }] } : {}); week(who); };
onMsg.hello = (who, m, v) => { People.feel(m.from, { like: v === 1 ? 5 : 2, trust: v === 1 ? 4 : 1 }, v === 1 ? 'told me your mother\'s name' : null, who); return v === 1 ? 'Thank you. I say them on Sundays.' : 'So that I know who to call. I\'ve only had to call once.'; };
// ---------- the first week, as a list. Every line can be left alone ----------
const LIST = [
  { id: 'fd_eat', title: 'Eat something', d: 'There may be something in the kitchen. A taco costs three dollars.', on: 'ate' },
  { id: 'findwork', title: 'Find work', d: 'The Jobs page on your phone lists who is hiring. Or walk in and ask.', on: 'hired' },
  { id: 'fd_food', title: 'Buy groceries', d: 'Eggs, beans, tortillas. The kitchen puts what you\'re missing on a list.', on: 'bought', ok: e => !!e.L, at: 'grocery' },
  { id: 'fd_cook', title: 'Cook supper at home', d: 'By hand, or quickly. It\'s cheaper than eating out, and you get better at it.', on: 'cooked' },
  { id: 'fd_talk', title: 'Meet three people', d: 'Anybody. Neighbors, somebody at work, somebody on a bench.', on: 'talked', n: 3 },
  { id: 'fd_shift', title: 'Finish a shift', d: 'Pay comes on Friday.', on: 'clockout', after: 'findwork' }
];
const nearest = trade => { const C = People.C(); let b = null, bd = 9000; for (const R of [1500, 5000, 9000]) { for (const k of C.near(P.x, P.z, R, t => t >= 9)) { const id = C.id(k), d = Math.hypot(C.x(k) - P.x, C.z(k) - P.z); if (d < bd && People.firms(id).some(f => f.trade === trade)) { bd = d; b = id; } } if (b != null) break; } return b; };
function week(who) { const m = mine(who), was = m.follow; for (const q of LIST) { if (q.after || taskOf(who, q.id)) continue; const at = q.at && nearest(q.at); task(who, { id: q.id, title: q.title, d: q.d, at: at != null && at !== undefined ? { bld: at, firm: People.firms(at).find(f => f.trade === q.at)?.i || 0 } : null, trade: q.at, first: 1 }); } m.follow = was; }
for (const q of LIST) Bus.on(q.on, e => { const who = e?.who || 'you', m = S.two?.p?.[who]; if (!m || q.ok && !q.ok(e || {})) return; const t = m.tasks.find(t => t.id === q.id && !t.done); if (!t) return; if (q.n) { t.n = (t.n || 0) + 1; (t.seen ||= {})[e.id] = 1; const k = Object.keys(t.seen).length; t.d = `${k} of ${q.n}.`; if (k < q.n) return; } finish(who, q.id); for (const a of LIST) if (a.after === q.id && !taskOf(who, a.id)) task(who, { id: a.id, title: a.title, d: a.d, at: null, first: 1 }); if (!m.tasks.some(t => t.first && !t.done) && !m.settled) { m.settled = 1; tell('That\'s a week. The rest is up to you.'); } });
// ---------- the keys, once each ----------
const K = (a, b) => In.touch ? b : a, key = k => `<kbd>${k}</kbd>`;
const TIPS = [
  ['walk', () => K(`${key('W')}${key('A')}${key('S')}${key('D')} to walk, ${key('Shift')} to run, the mouse to look`, 'Left thumb to walk, right thumb to look'), () => X.live && !G.menu && !Screen.on, 3],
  ['use', () => K(`${key('E')} uses whatever is in front of you`, 'What you can do right now stands at the bottom. Tap it'), () => (X.prompts?.get('spot') || X.prompts?.get('talk'))?.length, 2],
  ['phone', () => K(`${key('P')} is your phone: map, jobs, homes, bank`, 'The phone button: map, jobs, homes, bank'), () => mine('you').phone.msgs?.some(m => !m.me && !m.read), 6],
  ['me', () => K(`${key('J')} is you: skills, papers, who thinks what of you`, 'The person button is you: skills, papers, who thinks what of you'), () => mine('you').choose.length > 0 || S.clock > 28 * 1440 + 9 * 60, 4],
  ['car', () => K(`${key('F')} gets into a car. The ones on the street belong to somebody`, 'The car button gets into a car. The ones on the street belong to somebody'), () => X.offers?.some(f => { try { const o = f(); return o && /^(Try the|Get in)/.test(o.label || ''); } catch { return false; } }), 3],
  ['need', () => 'What you lack shows on the left. Nothing there will kill you, but it gets in the way', () => ['food', 'water', 'sleep', 'bathroom', 'clean'].some(k => need('you', k) < 32), 2],
  ['skip', () => 'Sleep, a shift, a bus ride and waiting can all go by faster. By your own bed, whole days can', () => S.clock > 29 * 1440, 3]
];
let el = null, show = 0, wait = 4; const said = () => (mine('you').tips ||= {}); onStep(dt => { if (!S.two?.p?.you || !X.live || G.test && !X.tips) return; if (show > 0) { if ((show -= dt) <= 0) { el?.classList.remove('on'); wait = 7; } return; } if (G.menu || Screen.on || (wait -= dt) > 0) return; wait = 1; const T0 = said(); for (const q of TIPS) { if (T0[q[0]] === 1) continue; let on = false; try { on = q[2](); } catch { on = false; } if (!on) { T0[q[0]] = 0; continue; } T0[q[0]] = (typeof T0[q[0]] === 'number' && T0[q[0]] < 0 ? T0[q[0]] : -q[3]) + 1; if (T0[q[0]] < 0) return; T0[q[0]] = 1; el ||= $('<div id="tip"></div>', root()); el.innerHTML = q[1](); el.classList.add('on'); show = 6.5; return; } }, 59);
// ---------- a card on the first morning ----------
export const begin = async fresh => { if (!fresh || G.test) return; const m = mine('you'), h = homeOf('you'), w = hourWeather(); m.tips = {}; setTimeout(async () => { await choose(`${T.date(S.clock).split(',')[0]}, the first day of spring`, `<p>${esc(h?.d || h?.area || 'San Antonio')}. ${clockText()}, ${w.temp} degrees. You have ${money(Math.round(m.cash + m.bank.bal))}${m.debts.length ? `, and you owe ${money(Math.round(m.debts.reduce((a, d) => a + d.sum, 0)))}` : ''}.</p><p class="dim">Nobody is waiting for you to do anything in particular. A day takes ${Math.round(48)} minutes.</p>`, [{ t: 'Get up', v: 1, cls: 'pri', icon: 'sun' }], { icon: 'sun' }); }, 1600); };
void now; void today; void plan; void host;
