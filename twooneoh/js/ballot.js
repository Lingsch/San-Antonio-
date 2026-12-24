// Voting, on the sixteenth day of fall, at every library and at city hall from seven to seven. Your own race is on it if you're running. What you choose is yours: nobody asks, and nothing in the game changes its
// mind about you for it. The night after, the paper says how it went. The words: people/data/ballot.js
import { G, S, X, Bus, onStep, hyp, hashOf, esc } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { City } from '../../engine/contracts.js';
import { People } from '../../people/index.js';
import { placeOf } from '../../people/maker.js';
import { addEvent } from '../../people/events.js';
import { daysOf } from '../../people/data/calendar.js';
import { T } from '../../people/host.js';
import { rng } from '../../people/rng.js';
import { RACES, PROPS, LINE, DONE, TWICE } from '../../people/data/ballot.js';
import { mine, now, today, tell } from './state.js';
import { shift as needShift } from './needs.js';
import { choose, pass } from './ui.js';
import { skip } from './time.js';
const who = 'you', live = () => X.live && S.two?.p?.you?.bg && !G.menuRuns, year = () => Math.floor((today() - 1) / 112), isDay = (d = today()) => daysOf(d).some(q => q.id === 'vote');
const name = (i, k) => { const p = People.visit(`ballot.${year()}.${i}.${k}`, { age: 38 + hashOf(year(), i, k) % 31 }); return p.first + ' ' + p.last; }, mineTo = () => { const r = rng(S.seed, 'props', year()); return r.some ? r.some(PROPS, 2) : PROPS.slice(0, 2); };
export async function ballot() { const m = mine(who); X.prompts?.delete('vote'); if (m.voted === year()) { tell(TWICE); return; } const h = T.hour(now()), long = h < 8.6 || h > 16.6 ? 0 : h > 11 && h < 13.5 ? 1 : 2, wait = [48, 14, 3][long], v0 = await choose('Vote', esc(LINE[long]), [{ t: `Get in line${wait > 9 ? `, about ${wait} minutes` : ''}`, v: 1, icon: 'flag', cls: 'pri' }, { t: 'Not now', v: 0 }], { icon: 'flag' }); if (!v0) return; if (wait > 9) await pass(wait, 'The line moves four steps at a time', d => skip(who, d, { standing: 1, alone: 0 })); const mark = {};
  if (m.run && !m.run.over) { await choose('Page one', '<p>The first name on it is yours. It\'s spelled right. You look at it for longer than the law probably likes.</p>', [{ t: 'Fill in the box', v: 1, cls: 'pri', icon: 'check' }], { icon: 'paperlist', must: 1 }); mark.self = 1; }
  for (const [i, [office, d, sides]] of RACES.entries()) { const v = await choose(office, `<p>${esc(d)}</p>`, [...sides.map(([k, t], j) => ({ t: name(i, k), sub: t, v: j + 1, icon: 'person' })), { t: 'Leave it empty', v: 0 }], { icon: 'paperlist', must: 1 }); mark['r' + i] = v; }
  for (const [i, [n, t, yes, no]] of mineTo().entries()) { const v = await choose(n, `<p>${esc(t)}</p><p><b>For:</b> ${esc(yes)}</p><p><b>Against:</b> ${esc(no)}</p>`, [{ t: 'For', v: 1 }, { t: 'Against', v: 2 }, { t: 'Leave it empty', v: 0 }], { icon: 'paperlist', must: 1 }); mark['p' + i] = v; }
  m.voted = year(); m.ballot = mark; S.clock += 6; needShift(who, 'purpose', 12); needShift(who, 'calm', 4); tell(DONE); X.did?.('vote'); }
// the morning after: who won, by a little, and what became of the propositions
Bus.on('ownday', () => { if (!live() || !isDay(today() - 1)) return; const r = rng(S.seed, 'count', year()), out = RACES.map(([o, , sides], i) => { const k = sides[r() < .5 ? 0 : 1][0]; return `${o}: ${name(i, k)}, with ${(50.2 + r() * 6).toFixed(1)} percent.`; }), pr = mineTo().map(([n], i) => `${n} ${r() < .54 ? 'passed' : 'failed'} by ${(120 + Math.floor(r() * 9000)).toLocaleString('en-US')} votes.` + (i ? '' : '')); addEvent({ x: -872, z: 152, k: 'story', head: 'How the city voted', body: [...out, ...pr].join(' ') }); });
let t = 0, spots = null, day = 0; onStep(dt => { if ((t -= dt) > 0) return; t = .7; const off = () => X.prompts?.delete('vote'); if (!live() || G.menu || P.car || P.frozen > 0) return off(); const h = T.hour(now()); if (!X.voteNow && (!isDay() || h < 7 || h >= 19)) return off(); if (day !== today() || !spots || G.time - spots.t > 40) { day = today(); const L = [], C = People.C(); for (const tr of ['library', 'cityhall']) for (let i = 0; i < 3; i++) { const k = placeOf(tr, P.x, P.z, i); if (k >= 0) L.push(C.id(k)); } spots = { t: G.time, L }; } const id = spots.L.find(id => G.indoors?.id === id || (d => d && hyp(d.x - P.x, d.z - P.z) < 9)(City.door?.(id))); if (id === undefined) return off(); X.prompts?.set('vote', [{ label: mine(who).voted === year() ? 'You\'ve voted' : 'Vote', icon: 'flag', top: 5, act: ballot }]); }, 57);
X.ballot = ballot;
