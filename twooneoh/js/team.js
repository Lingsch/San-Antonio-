// The home team in your life: the game on the television, the game in a bar with people you don't know, a seat at the arena, money on it if you must, and a whole city that
// honks its horn at ten at night. Who wins is written in the seed (people/data/team.js); nothing you do changes it, whatever you believe.
import { G, S, X, Bus, onStep, clamp, hyp } from '../../engine/core.js';
import { Cars } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { People, Street } from '../../people/index.js';
import { gate, entry, boxOffice } from './seats.js';
import { T, host } from '../../people/host.js';
import { addEvent } from '../../people/events.js';
import { gameOn, lastGame, nextGame, record, streak, headline, saying, season, ROUND } from '../../people/data/team.js';
import { mine, now, today, tell, plan, due } from './state.js';
import { shift as needShift } from './needs.js';
import { pay, earn, money, can } from './money.js';
import { learn } from './skills.js';
import { homeOf } from './homes.js';
import { skip } from './time.js';
import { inBld } from './spots.js';
import { choose, pass, esc } from './ui.js';
const who = 'you', seed = () => S.seed || 210, hour = () => T.hour(now()), pick = l => l[Math.floor(Math.random() * l.length)], LONG = 2.6;
const tonight = () => gameOn(seed(), today()), onNow = g => g && hour() > g.hour - .25 && hour() < g.hour + LONG - .3;
// ---------- how it ended ----------
let told = -1; function over(g, seen = 0) { if (told === g.day) return; told = g.day; const [h, b] = headline(seed(), g), won = g.us > g.them, A = gate, end = g.round && (g.a === 2 || g.b === 2); addEvent({ x: g.home ? A.x : 0, z: g.home ? A.z : 0, k: 'story', head: h, body: b, by: null }); const m = mine(who), fan = 1 + Math.min(1, (m.fan || 0) / 20); needShift(who, 'calm', (won ? 3 : -2) * (seen ? 2 : .5) * fan); needShift(who, 'fun', won && seen ? 10 : 0); if (won && (seen || end || Math.random() < .5)) { loud = end && g.round === 4 ? 40 : end ? 16 : 7; if (!seen) tell(end && g.round === 4 ? 'Somebody outside is beating on a pot with a spoon. Then everybody is.' : 'Somewhere outside somebody is honking. They won.'); } if (end && g.round === 4 && won) plan(who, { k: 'cupday', t: T.at(today() + 3, 11), title: 'The Drovers come down the river', place: 'Downtown' }); const bet = m.bet; if (bet && bet.day === g.day) { m.bet = null; if (won === (bet.on > 0)) { earn(who, bet.pay, 'The Ninety', 'cash'); tell(`Somebody counts ${money(bet.pay)} into your hand, and smiles as if it were his.`); learn(who, 'gambling', 50); } else { needShift(who, 'calm', -10); tell(`${money(bet.sum)}. You knew it. You knew it before you did it.`); } } }
Bus.on('hour', check); host.on('ownhour', check); function check() { if (!S.two?.p?.[who] || !X.live) return; const g = lastGame(seed(), today(), hour()); if (g && g.day >= today() - 1 && told < g.day) over(g); }
// horns, for a little while
let loud = 0, ht = 0; onStep(dt => { if (loud <= 0 || G.menu) return; loud -= dt; if ((ht -= dt) > 0) return; ht = .5 + Math.random() * 1.4; const L = [...(X.trafficCars?.(1) || []), ...(Cars.all?.() || [])].filter(c => c !== P.car && hyp(c.x - P.x, c.z - P.z) < 90); if (L.length) Bus.emit('honk', { car: pick(L), who: null }); const A = [...Street.Actors.values()].filter(a => !a.talking && !a.path && !a.keep && a.d2 < 1200); if (A.length && Math.random() < .5) { const a = pick(A), c = a.st.clip; a.st.clip = 'cheer'; setTimeout(() => { if (a.st.clip === 'cheer') a.st.clip = c; }, 2600); } }, 62);
due.cupday = async () => { const v = await choose('The parade is on the water', 'They\'re coming down the river on eleven barges. Schools are closed. Nobody closed them.', [{ t: 'Go and find a bridge', v: 1, cls: 'pri', icon: 'parade' }, { t: 'Watch it on television', v: 0 }], { icon: 'trophy' }); if (!v) { needShift(who, 'fun', 14); return; } await pass(210, 'On a bridge', d => skip(who, d, { alone: 0 })); needShift(who, 'fun', 60); needShift(who, 'company', 50); needShift(who, 'purpose', 10); mine(who).stats.parades = (mine(who).stats.parades || 0) + 1; tell('Nacho Valdez points at somebody on your bridge. Everybody on the bridge will say for the rest of their lives that it was them.'); };
// ---------- watching ----------
const MID = ['Up nine at the half. Nobody in the room says it out loud.', 'Down six, then four, then eleven.', 'Kalnins is at the line. Two shots. Nobody is breathing.', 'It\'s tied. It has been tied for a year.', 'They call a time-out, and somebody goes to look at the rice.'];
async function watch(where, tier = 'middle') { const g = tonight(); if (!g || (where === 'hall' && !g.home)) return; if (where !== 'home') X.did?.('game'); const left = Math.max(20, (g.hour + LONG - hour()) * 60), bar = where === 'bar', hallN = where === 'hall', m = mine(who); m.fan = (m.fan || 0) + (hallN ? 3 : 1); await pass(left * .72, `${g.home ? `${g.vs} is in town` : `In ${g.vs}`}`, d => skip(who, d, { sitting: 1, alone: bar || hallN ? 0 : .5 })); const won = g.us > g.them, close = Math.abs(g.us - g.them) < 8; let v;
  if (hallN) {
    // The rest of the game still works if the optional 3D scene fails to load.
    try { v = await (await import('./arena.js')).timeout(who, g, tier); }
    catch (e) { console.warn('The arena could not be shown', e); }
  }
  if (!v) v = await choose(pick(MID), close ? '<p>Forty seconds.</p>' : `<p>Six minutes, and it isn't close.</p>`, [{ t: 'Stand up', v: 1, icon: 'stand' }, { t: 'Sit on your hands', v: 2, icon: 'chair' }, { t: 'Look at the floor. It works when you look at the floor', v: 3, icon: 'eye_off' }], { must: 1, icon: 'basketball' }); await pass(left * .28, '', d => skip(who, d, { sitting: 1, alone: bar || hallN ? 0 : .5 })); over(g, 1); needShift(who, 'fun', (won ? 30 : 12) + (hallN ? 24 : bar ? 10 : 0) + (close ? 8 : 0)); needShift(who, 'company', hallN ? 34 : bar ? 40 : 6); if (bar) { let n = 0; for (const a of Street.Actors.values()) if (a.d2 < 120 && !a.kid && n < 4) { n++; (S.people.met ||= {})[a.id] = 1; People.feel(a.id, { like: won ? 7 : 5 }, won ? 'was there when they won' : 'was there when they lost', who); } } const [h] = headline(seed(), g); await choose(h, `<p>${g.us} to ${g.them}${g.ot ? ', in overtime' : ''}.</p><p class="dim">${won ? (v === 3 ? 'You looked at the floor. Everybody thanks you.' : bar ? 'A man you\'ve never met has picked you up off the ground.' : hallN ? 'Eleven thousand people walk down one staircase, singing.' : 'You\'re standing on something.') : v === 3 ? 'You looked up. You only looked up for a second.' : bar ? 'Somebody turns the sound off. Somebody else pays for everybody.' : 'It\'s only a game, you tell the television.'}</p>`, [{ t: won ? 'What a night' : 'Next time', v: 1, cls: 'pri' }], { icon: won ? 'trophy' : 'basketball' }); }
let buying = false;
async function tickets() {
  const g = tonight();
  if (buying || !entry(g, now())) return;
  buying = true;
  try {
    const options = boxOffice(g, mine(who).tix).map(v => ({
      t: v.price ? v.label + ', ' + money(v.price) : v.label, v,
      off: !!v.price && !can(who, v.price), icon: 'basketball'
    }));
    options.push({ t: 'Listen to it in the parking lot', v: -1, icon: 'radio' }, { t: 'Not tonight', v: 0 });
    const choice = await choose(`${g.vs}, at ${T.clock(g.hour * 60).replace(':00', '')}`, g.round ? `It's ${ROUND[g.round]}.` : '', options, { icon: 'basketball' });
    if (!choice || !entry(g, now())) return;
    if (choice === -1) {
      await pass(150, 'On the hood of a car', d => skip(who, d, { sitting: 1, alone: .4 }));
      over(g, 1); needShift(who, 'company', 20); needShift(who, 'fun', 18);
      tell('You can hear the building before the radio says it.');
      return;
    }
    if (choice.price && !pay(who, choice.price, 'A ticket')) return;
    if (hour() < g.hour) await pass((g.hour - hour()) * 60, 'Finding your row', d => skip(who, d, { alone: .2 }));
    await watch('hall', choice.tier);
    if (choice.tier === 'floor') needShift(who, 'fun', 16);
  } finally { buying = false; }
}
// ---------- money on it ----------
export async function wager() { const m = mine(who), g = nextGame(seed(), today(), hour() + LONG); if (m.bet) { tell(`You have ${money(m.bet.sum)} on ${m.bet.on > 0 ? 'the Drovers' : m.bet.vs}.`); return; } if (!g || g.day > today() + 3) { tell('"Nobody plays this week," he says. "Go home. Read a book."'); return; } const S1 = season(seed(), Math.floor((g.day - 85) / 112)), p = clamp(.5 + S1.form * .3 + (g.home ? .1 : -.1), .15, .85), odd = q => Math.max(1.15, .93 / q); const v = await choose(`${g.home ? `${g.vs}, here` : `In ${g.vs}`}, ${g.day === today() ? 'tonight' : g.day === today() + 1 ? 'tomorrow' : `in ${g.day - today()} days`}`, `<p>"I don't tell people what to do," he says. "I only write it down."</p><p class="dim">A dollar on the Drovers pays ${money(odd(p))}. A dollar on ${esc(g.vs)} pays ${money(odd(1 - p))}, and people will know.</p>`, [20, 100, 500].flatMap(s => [{ t: `${money(s)} on the Drovers`, v: [s, 1, odd(p)], off: m.cash < s, icon: 'basketball' }]).concat([{ t: `${money(100)} on ${g.vs}`, v: [100, -1, odd(1 - p)], off: m.cash < 100, icon: 'eye_off' }, { t: 'Keep it', v: 0, cls: 'pri' }]), { icon: 'money' }); if (!v) return; m.cash -= v[0]; m.bet = { day: g.day, sum: v[0], on: v[1], pay: Math.round(v[0] * v[2]), vs: g.vs }; learn(who, 'gambling', 20); X.standing?.(who, 'ninety', 1); tell(`He writes it down in green ink. ${money(m.bet.pay)}, if it comes in.`); }
// ---------- everybody has something to say about it ----------
(X.talkOffers ||= []).push((w, id, bld, o) => { if (w !== who || !S.two?.p?.[who]) return []; const L = [], m = mine(who), g = lastGame(seed(), today(), hour()), p = People.get(id); if (id === 'w:mr_gaspar' && !o?.phone) L.push({ label: 'Put money on the game', icon: 'money', act: tv => { tv?.close?.(1); setTimeout(wager, 80); return null; } }); if (g && g.day >= today() - 2 && p?.age > 12 && ((m.balltalk ||= {})[id] || 0) < g.day) L.push({ label: 'Did you see the game?', icon: 'basketball', act: () => { m.balltalk[id] = g.day; S.clock += 3; const fan = p.likes?.hobby === 'basketball', no = !fan && (id.length * 7 + g.day) % 5 === 0; needShift(who, 'company', 4); return { text: [no ? pick(['What game?', 'I don\'t follow it. My husband follows it. He\'s still following it, in the garage.', 'Is that the one with the ball?']) : saying(seed(), today(), hour())], grade: no ? 1 : 2, like: no ? 0 : fan ? 6 : 3 }; } }); return L; });
// more people around the arena on a night with a game
const crowd0 = X.dayCrowd; X.dayCrowd = (x, z, c) => { const k = crowd0 ? crowd0(x, z, c) : 1, g = S.two && gameOn(seed(), T.day(c)); if (!g?.home) return k; const h = T.hour(c), A = gate; return h > g.hour - 2 && h < g.hour + 3.4 && hyp(x - A.x, z - A.z) < 700 ? Math.max(k, 3) : k; };
let t = 0; onStep(dt => { if ((t -= dt) > 0) return; t = .7; const m = S.two?.p?.[who]; if (!m || !X.live || G.menu || P.car) { X.prompts?.delete('team'); return; } const g = tonight(), L = []; if (g && hour() >= g.hour - 2 && hour() < g.hour + 1.2) { if (G.indoors) { const id = G.indoors.id; if (onNow(g)) { if (id === homeOf(who)?.bld && inBld(id, 'tv').some(q => hyp(q.x - P.x, q.z - P.z) < 5)) L.push({ label: `The Drovers, ${g.home ? 'against ' + g.vs : 'in ' + g.vs}`, icon: 'basketball', top: 3.4, act: () => watch('home') }); else if (People.firms(id).some(f => f.trade === 'bar')) L.push({ label: 'Watch the game with everybody', icon: 'basketball', top: 3.4, act: () => watch('bar') }); } } else if (!buying && entry(g, now())) { if (hyp(gate.x - P.x, gate.z - P.z) < 170) L.push({ label: 'The Drovers play here tonight', icon: 'basketball', top: 1.6, act: tickets }); } } if (L.length) X.prompts.set('team', L); else X.prompts?.delete('team'); }, 62);
// for the paper: how they stand, and when they play next
X.teamLine = () => { const [w, l] = record(seed(), today(), hour()), g = nextGame(seed(), today(), hour()), n = streak(seed(), today(), hour()); if (!g && !(w + l)) return null; return { t: `Drovers, ${w} and ${l}${n > 2 ? `, ${n} in a row` : n < -2 ? `, ${-n} lost in a row` : ''}`, sub: g ? `${g.day === today() ? 'Today' : g.day === today() + 1 ? 'Tomorrow' : T.date((g.day - 1) * 1440).split(',')[0]} at ${T.clock(g.hour * 60).replace(':00', '')}, ${g.home ? `${g.vs}, at home` : `in ${g.vs}`}${g.round ? `, ${ROUND[g.round]}` : ''}` : 'Nothing until the fall', g }; };
X.gameNight = () => { const g = tonight(); return g?.home ? [g.hour, LONG] : null; };
X.goToGame = g => { if (g?.home) { X.waypoint = { ...gate, n: 'The arena' }; tell('It\'s on your map.'); } };
export const begin = () => { told = today() - 1; loud = 0; }; export { watch, tickets };
