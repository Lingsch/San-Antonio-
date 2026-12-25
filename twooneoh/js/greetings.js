// The days when people write to each other: Christmas, midnight on New Year's, Thanksgiving, Mother's Day, Valentine's Day, and your own birthday. Who writes is who really likes you, what you say back
// matters a little, and in the morning there may be a box by the door. The words: people/data/greetings.js
import { G, S, X, Bus, onStep, hyp } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { City } from '../../engine/contracts.js';
import { People } from '../../people/index.js';
import { T } from '../../people/host.js';
import { daysOf } from '../../people/data/calendar.js';
import { FIRST } from '../../people/data/cookout.js';
import { XMAS, YEAR, THANKS, MOM, LOVE, CRUSH, BORN, BOX, DOOR } from '../../people/data/greetings.js';
import { mine, now, today, tell, give, plan, due } from './state.js';
import { text, onMsg } from './phone.js';
import { known, meetUp, placeFor } from './ties.js';
import { partner } from './family.js';
import { shift as needShift } from './needs.js';
import { choose } from './ui.js';
import { homeOf } from './homes.js';
import { ownBirthday, birthdayMail } from './celebrations.js';
import { sfx } from './sfx.js';
const who = 'you', live = () => X.live && S.two?.p?.you?.bg, pick = l => l[Math.floor(Math.random() * l.length)], isDay = (id, d = today()) => daysOf(d).some(q => q.id === id), SETS = { XMAS, YEAR, THANKS, MOM, LOVE, CRUSH, BORN };
export const birthday = () => mine(who).birthDay ??= ownBirthday(who);
const friends = (min = 44, grown = 18) => known(who).filter(q => q.p.age >= grown && q.m.like > min).sort((a, b) => b.m.like - a.m.like);
// and if you're new in town, the first one you knew here
const circle = min => { const L = friends(min); if (L.length) return L; const w0 = FIRST[mine(who).bg]?.[0], p = w0 && People.get(w0); return p && !p.dead ? [{ id: w0, p, m: People.mind(w0, who) }] : []; }, mom = () => { const K = S.players?.find(p => p.id === who)?.person?.kin; return (K?.parents || []).map(id => People.get(id)).find(p => p && !p.dead && p.sex === 'f') || null; };
function write(set, id, n = null) { const L = SETS[set], i = n ?? Math.floor(Math.random() * L.length), q = L[i]; text(who, id, q[0], { k: 'greet', set, i, opts: q[1].map((o, j) => ({ t: o[0], v: j })) }); }
onMsg.greet = (w, msg, v) => { const q = SETS[msg.set]?.[msg.i]?.[1]?.[v]; if (!q) return null; const [, back, warm, then] = q; X.did?.('greet'); People.feel(msg.from, { like: warm, trust: warm > 3 ? 2 : 0 }, warm > 3 ? 'wrote back that day' : null, w); needShift(w, 'company', warm > 0 ? 6 : -3); const h = d => Math.floor(now() / 1440) * 1440 + d * 60, soon = Math.ceil((now() + 70) / 30) * 30, go = (k, t, date) => { const at = placeFor(k, msg.from); if (at) meetUp(w, msg.from, k, at, t, date); }; if (then === 'come') go('home', msg.set === 'CRUSH' ? Math.max(soon, h(20)) : soon, msg.set === 'CRUSH' ? 1 : 0); else if (then === 'date') go('eat', Math.max(soon, h(20)), 1); else if (then === 'dinner') go('theirs', h(39), 0); else if (then === 'visit') go('theirs', soon, 0); return back; };
// a box with your name on it
due.box = (w, q) => { const m = mine(who); m.box = { id: q.from, i: q.i }; return 1; };
async function open() { const m = mine(who), b = m.box; if (!b) return; const p = People.get(b.id), q = BOX[b.i]; m.box = null; X.prompts?.delete('box'); sfx('w_paper', { v: .6 }); await choose(DOOR.replace('{n}', p?.first || 'somebody'), `<p>${q[2]}</p>`, [{ t: 'Take it inside', v: 1, cls: 'pri' }], { icon: 'gift' }); give(who, q[1], 1); needShift(who, 'company', 14); needShift(who, 'fun', 8); if (p) { People.feel(b.id, { like: 2 }, null, who); (m.numbers ||= {}); } }
function boxFrom(id, like) { const L = BOX.map((q, i) => [q, i]).filter(([q]) => like >= q[0] && !(mine(who).had ||= {})[q[1]]).slice(-5); if (!L.length) return; const [q, i] = pick(L); mine(who).had[q[1]] = 1; plan(who, { k: 'box', t: now() + 1, from: id, i }); }
Bus.on('ownhour', () => { if (!live()) return; const m = mine(who), h = Math.floor(T.hour(now())), d = today(), D = m.greeted ||= {}, once = k => D[k] === d ? false : (D[k] = d, true); if (!m.phone?.have || m.jail) return;
  if (h === 8 && isDay('christmas') && once('xmas')) { const L = circle(34).slice(0, 3); L.forEach((q, i) => write('XMAS', q.id, (i * 2 + d) % XMAS.length)); if (L[0]) boxFrom(L[0].id, L[0].m.like); }
  else if (h === 0 && isDay('newyear') && once('year')) circle(34).slice(0, 2).forEach((q, i) => write('YEAR', q.id, i % YEAR.length));
  else if (h === 18 && isDay('thanks', d + 1) && once('thanks')) { const q = circle(46)[0]; if (q) write('THANKS', q.id); }
  else if (h === 10 && isDay('mothers') && once('mom')) { const p = mom(); if (p) write('MOM', p.id); }
  else if (h === 11 && isDay('hearts') && once('hearts')) { const p = partner(who); if (p) write('LOVE', p); else { const q = known(who).filter(q => q.p.age > 17 && (q.m.love || 0) > 18)[0]; if (q) write('CRUSH', q.id); } }
  else if (h >= 9 && h < 21 && (d - 1) % 112 === birthday() && D.born !== d) {
    const contacts = birthdayMail(who);
    contacts.forEach((p, i) => write('BORN', p.id, i));
    if (contacts[0]) boxFrom(contacts[0].id, contacts[0].like);
    else if (h === 9 && !m.shift && !(m.social?.pauseUntil > now()) && m.social?.pace !== 'off' && m.phone.bat > 0 && once('mirror')) {
      tell('It’s your birthday. You tell the mirror, and the mirror takes it well.');
    }
  }
});
// it stands on the step until you find it
let t = 0; onStep(dt => { if ((t -= dt) > 0) return; t = .6; const b = live() && mine(who).box, H = b && homeOf(who); if (!H || G.menu) { X.prompts?.delete('box'); return; } const at = H.bld != null ? City.door?.(H.bld) : H, d = at ? hyp(P.x - at.x, P.z - at.z) : 1e9; if (d < 4.2 && !P.car && !(P.frozen > 0)) X.prompts?.set('box', [{ label: 'A box with your name on it', icon: 'gift', top: 5, act: open }]); else X.prompts?.delete('box'); }, 57);
X.greet = { write, birthday, boxFrom, open };
