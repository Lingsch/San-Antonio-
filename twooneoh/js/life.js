// The everyday things: sleeping, washing, the bathroom, sitting down, a glass of water, the television. What is in front of you says what it is for.
import { G, S, X, Bus, onStep, clockText, hyp, clamp } from '../../engine/core.js';
import { City } from '../../engine/contracts.js';
import { Street } from '../../people/index.js';
import { TalkView } from '../../people/talkview.js';
import { P } from '../../engine/walk.js';
import { People } from '../../people/maker.js';
import { T, host } from '../../people/host.js';
import { In } from '../../engine/input.js';
import { facing } from './spots.js';
import { mine, two, tell, now, has, give } from './state.js';
import { need, shift, shiftAll, eat } from './needs.js';
import { skip, settle, doing, untilHour } from './time.js';
import { win, pass, choose, Screen, esc } from './ui.js';
import { homeOf, isMine } from './homes.js';
import { cutOff } from './money.js';
import { learn } from './skills.js';
import { closetWindow } from './clothes.js';
export const Life = { spots: [] };      // other parts add what else a spot offers: fn(spot, who) -> [{ label, icon, act }]
let pose = null; const stand = () => { P.pose = null; pose = null; doing.you = {}; };
// is this somebody else's home, and are you allowed
export const guest = (who, bid) => { if (bid == null || !People.isHome(bid)) return true; if (isMine(who, bid)) return true; const l = People.of(bid); return !l.length || l.some(id => { const m = People.mind(id, who); return m.like > 52 && m.met; }); };
// ---------- sleep ----------
export async function sleep(who, o = {}) { const m = mine(who), h = homeOf(who), job = nextShift(who), def = job && job - now() < 1440 && job - now() > 120 ? Math.max(4 * 60, (job - 75) % 1440) / 60 : 6.5; let at = Math.round(def * 2) / 2; /* in the middle of the day: as long as you need, not until tomorrow */ if (untilHour(at) > 11 * 60) at = Math.round((now() % 1440 / 60 + clamp((100 - need(who, 'sleep')) / 11, 1, 9)) * 2) / 2 % 24; const q = o.quality ?? (h?.bedq || .8); return new Promise(res => { const w = win({ title: 'Sleep', icon: 'bed', html: '<p class="hrs" style="font:800 40px/1 var(--font);text-align:center;margin:8px 0 2px"></p><p class="len dim" style="text-align:center"></p><input type="range" min="0" max="23.5" step=".5" style="width:100%;accent-color:var(--acc2);height:36px">', onclose: () => res(0) }); const r = w.body.querySelector('input'), show = () => { const min = untilHour(at), hh = Math.floor(min / 60); w.body.querySelector('.hrs').textContent = T.clock(at * 60); w.body.querySelector('.len').textContent = `${hh ? hh + (hh === 1 ? ' hour' : ' hours') : ''}${min % 60 >= 1 ? ' ' + Math.round(min % 60) + ' minutes' : ''} of sleep`; }; r.value = at; r.oninput = () => { at = +r.value; show(); }; show(); w.buttons([{ t: 'Go to sleep', cls: 'pri', icon: 'bed', fn: async () => { w.gone = 1; Screen.shut(w.scr); res(await doSleep(who, untilHour(at), q)); } }, { t: 'Nap for an hour', fn: async () => { w.gone = 1; Screen.shut(w.scr); res(await doSleep(who, 60, q)); } }, { t: 'Not now', fn: () => w.close() }]); }); }
export async function doSleep(who, min, q) { let up = null; const m = mine(who); const stop = () => { if (m.wake) { up = m.wake; m.wake = null; return true; } if (need(who, 'bathroom') < 4 && now() % 1440 < 1300) { up = 'bath'; return true; } if (need(who, 'sleep') > 99 && now() - t0 > 480 && min - (now() - t0) > 90) { up = 'You\'re awake. Nobody can sleep longer than that.'; return true; } return false; }, t0 = now(); host.emit('sleep', { who, min }); const got = await pass(min, 'Sleeping', d => skip(who, d, { asleep: q, alone: 0 }, stop)); learnDream(who); host.emit('wake', { who, min: got }); if (up === 'bath') { const left = min - got; if (left > 45 && homeOf(who)) { const v = await choose('You wake up', `<p>${T.clock(now())}. You need the bathroom.</p>`, [{ t: 'Go, and back to bed', v: 1, cls: 'pri', icon: 'bed' }, { t: 'Get up', v: 0, icon: 'sun' }], { icon: 'bed' }); if (v) { shift(who, 'bathroom', 100); S.clock += 6; return got + await doSleep(who, left - 6, q); } } tell('You wake up. You need the bathroom.'); } else if (up) tell(up); else if (got > 200) tell(need(who, 'sleep') > 80 ? 'You slept well.' : 'You could use more.'); X.moved?.(); return got; }
const learnDream = () => {};
export const nextShift = who => { let b = null; for (const j of mine(who).jobs) { const t = X.shiftStart?.(j); if (t && t > now() - 30 && (!b || t < b)) b = t; } return b; };
// ---------- the spots ----------
const busy = (who, name, min, st, after, small) => { P.pose = pose = st.pose || { work: 1 }; const t0 = now(); void t0; if (min <= 12) { S.clock += min; settle(); after(); setTimeout(stand, G.test ? 0 : 700); return true; } pass(min, small || name, d => skip(who, d, st)).then(() => { stand(); after(); }); return true; };
const wash = (who, spot) => { if (cutOff(who, 'water')) { tell('Nothing comes out. The water is shut off.'); return; } busy(who, 'Shower', 14, { alone: 1 }, () => { shift(who, 'clean', 100); shift(who, 'comfort', 14); shift(who, 'calm', 6); const m = mine(who); (m.use ||= {}).water = (m.use.water || 0) + .35; tell('Clean again.'); host.emit('washed', { who }); }, 'In the shower'); void spot; };
// somebody sits on your bed: they get up when you want to sleep
const onBed = s => [...Street.Actors.values()].filter(a => (a.st?.sit || a.st?.lie) && !a.st.sleep && Math.abs((a.e.y ?? P.y) - P.y) < 1 && hyp(a.e.x - s.x, a.e.z - s.z) < Math.max(s.w || 1.4, s.d || 2) * .62), offBed = a => { a.st = {}; a.do = 'stand'; const d = City.door(G.indoors?.id ?? -1); TalkView.say?.(a.id, ['Sorry. It\'s all yours.', 'Oh. I\'ll sit somewhere else.', 'Right. Sleep well.'][Math.floor(Math.random() * 3)], 2400); if (d) Street.walk(a, [[d.x, d.z]], b => Street.drop(b.id)); };
function offers(who) { const s = facing(); if (!s) return []; const L = [], add = (label, icon, act, top = 0) => L.push({ label, icon, act, top, d: .6 }), my = s.bid != null && isMine(who, s.bid), home = s.bid != null && People.isHome(s.bid);
  if (s.thing) { if (s.use === 'tv') add('Watch TV', 'fun', () => watch(who, s)); if (s.use === 'closet' && my) add('Change clothes', 'hanger', () => closetWindow(who)); if (s.use === 'bed' && home && guest(who, s.bid) && !P.sits) { const on = onBed(s); add('Sleep', 'bed', () => { for (const a of on) offBed(a); sleep(who, { quality: my ? homeOf(who)?.bedq || .85 : .7 }); }, 6); } } else switch (s.use) {
    case 'bed': add('Sleep', 'bed', () => { if (!guest(who, s.bid)) { tell('That\'s somebody\'s bed.'); return; } sleep(who, { quality: my ? homeOf(who)?.bedq || .85 : .7 }); }); add('Sit down', 'chair', () => sit(who, s)); break;
    case 'toilet': add('Use the bathroom', 'toilet', () => busy(who, 'Bathroom', 5, {}, () => { shift(who, 'bathroom', 100); shift(who, 'clean', -2); host.emit('toilet', { who }); })); break;
    case 'shower': add('Take a shower', 'shower', () => wash(who, s)); break;
    case 'sink': add('Drink some water', 'water', () => { if (cutOff(who, 'water') && my) { tell('Nothing comes out. The water is shut off.'); return; } S.clock += 1; shift(who, 'water', 34); shift(who, 'bathroom', -7); }); add('Wash up', 'shower', () => { S.clock += 3; shift(who, 'clean', 18); }); break;
    case 'seat': add('Sit down', 'chair', () => sit(who, s)); break;
    case 'tv': add('Watch TV', 'fun', () => watch(who, s)); break;
    case 'vending': add('Buy a snack, $2', 'food', () => { if (!X.pay?.(who, 2, 'Vending machine')) { tell('You don\'t have two dollars.'); return; } give(who, Math.random() < .5 ? 'potato_chips' : 'chocolate_bar'); tell('It drops.'); }); break;
  }
  for (const f of Life.spots) { const l = f(s, who); if (l) L.push(...[].concat(l)); } return L.map((o, i) => ({ ...o, top: (o.top || 0) - i * .01, home })); }
export function sit(who, s) { if (pose) { stand(); return; } P.x = P.px = s.x + Math.sin(s.yaw) * .1; P.z = P.pz = s.z + Math.cos(s.yaw) * .1; P.yaw = P.pyaw = s.yaw; P.vx = P.vz = 0; P.pose = pose = { sit: 1, speed: 0 }; doing.you = { sitting: 1, alone: 1 }; Life.sat = { x: P.x, z: P.z, back: { x: s.x + Math.sin(s.yaw) * .75, z: s.z + Math.cos(s.yaw) * .75 } }; host.emit('sat', { who, s }); }
async function watch(who, s) { const v = await choose('Television', '', [{ t: 'One show', v: 30, icon: 'clock' }, { t: 'A movie', v: X.movie ? 'film' : 110, icon: 'fun' }, ...(X.play210 ? [{ t: 'Play a game', v: 'game', icon: 'controller' }] : []), { t: 'Not now', v: 0 }]); if (!v) return; if (v === 'film') { if (await X.movie(1, 110)) { shift(who, 'fun', 26); shift(who, 'calm', 5); } return; } if (v === 'game') { await X.play210('tv'); return; } await pass(v, 'Watching TV', d => skip(who, d, { sitting: 1, alone: .7 })); shift(who, 'fun', v * .26); shift(who, 'calm', v * .05); learn(who, 'history', v * .05); host.emit('watched', { who, min: v, s }); }
// getting up: any step does it
onStep(() => { if (!pose?.sit) return; if (Math.abs(In.mx) + Math.abs(In.mz) > .3) { const b = Life.sat?.back; if (b) { P.x = P.px = b.x; P.z = P.pz = b.z; } stand(); } }, 19);
let t = 0; onStep(dt => { if ((t -= dt) > 0) return; t = .12; if (G.menu || Screen.on || P.car || !S.two?.p?.you?.bg) { X.prompts.delete('spot'); return; } const l = pose?.sit ? [{ label: 'Stand up', icon: 'up', act: () => { const b = Life.sat?.back; if (b) { P.x = P.px = b.x; P.z = P.pz = b.z; } stand(); }, top: 1 }, ...(X.sitOffers?.() || [])] : offers('you'); if (l.length) X.prompts.set('spot', l); else X.prompts.delete('spot'); }, 57);
export { stand, pose, eat, shiftAll, esc, clockText, has, two, Bus };
