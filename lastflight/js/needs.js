// What a body asks for: food, water, sleep, warmth, a calm hour; and what goes wrong with it: cuts, breaks, bites. Every one has its slider, and off is off.
import { G, S, X, Bus, onStep, clamp, lerp } from '../../engine/core.js';
import { Slider, City } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { War, Crowd, Combat } from '../../combat/index.js';
import { L, hourNow, day } from './state.js';
import { HUD } from './hud.js';
import { Snd } from './snd.js';
import { ITEM, itemOf, count, give, take, load, roomOf } from './items.js';
const add = (id, name, max, value, step = .1) => Slider.add({ id, group: 'Survival', name, min: 0, max, step, value });
add('needs', 'All needs together', 3, 1); add('nfood', 'Hunger', 3, 1); add('nwater', 'Thirst', 3, 1); add('nsleep', 'Sleep', 3, 1); add('nwarm', 'Heat and cold', 3, 1); add('njoy', 'Nerves', 3, 1); add('nwound', 'Wounds', 3, 1); add('ninfect', 'Infection from bites', 3, 1); add('spoil', 'Food goes bad', 3, 1); add('loot', 'How much there is to find', 3, 1); add('meds', 'How much medicine there is', 3, 1);
const g = id => Slider.get(id) ?? 1, k = id => g('needs') * g(id);
export const NEEDS = [['food', 'Hunger', 'food'], ['water', 'Thirst', 'water'], ['sleep', 'Sleep', 'sleep'], ['warm', 'Warmth', 'warm'], ['joy', 'Nerves', 'nerves']];
export const word = (n, v) => ({ food: ['Starving', 'Hungry', 'Could eat', 'Fed'], water: ['Parched', 'Thirsty', 'Dry mouth', 'Not thirsty'], sleep: ['Falling over', 'Worn out', 'Tired', 'Rested'], warm: ['Freezing', 'Cold', 'Cool', 'Warm enough'], joy: ['Shaking', 'On edge', 'Uneasy', 'Steady'] }[n])[v < 8 ? 0 : v < 25 ? 1 : v < 50 ? 2 : 3];
// ---------- time goes by ----------
// h: game hours. asleep: slower hunger, faster rest
export function pass(p, h, asleep) {
  const n = p.needs ||= { food: 82, water: 78, sleep: 92, warm: 75, joy: 74 }; n.warm ??= 75; const run = p.running ? 1.7 : 1, down = (key, perDay, s) => { if (k(s) > 0) n[key] = clamp(n[key] - perDay / 24 * h * k(s), 0, 100); else n[key] = Math.max(n[key], 60); };
  down('food', (asleep ? 38 : 66) * run, 'nfood'); down('water', (asleep ? 50 : 92) * run * (n.hot ? 1.5 : 1), 'nwater'); if (asleep) n.sleep = clamp(n.sleep + 13 * h, 0, 100); else down('sleep', 118, 'nsleep'); if (!asleep) down('joy', 26 + (S.dark && G.env.night > .5 && !p.light ? 30 : 0) - (p.company ? 14 : 0), 'njoy');
  // April to July in San Antonio is hot by day; nights, rain and January are cold
  const t = temperature(), feels = t + (G.indoors ? (t > 26 ? -4 : 5) : 0) - (G.env.rain > .3 && !G.indoors ? 6 : 0) + (p.wear?.chest ? 5 : 0) + (p.fire ? 12 : 0), want = feels > 35 ? 40 : feels > 31 ? 62 : feels < 2 ? 5 : feels < 9 ? 30 : feels < 14 ? 55 : 90; n.hot = feels > 33; if (k('nwarm') > 0) n.warm += (want - n.warm) * clamp(h * .55 * k('nwarm'), 0, 1); else n.warm = 75;
  body(p, h, asleep);
}
export function temperature() { const d = X.dateOf?.() || null, m = d ? d.m : 3 + (day() - 1) / 30, mean = 20.5 - 9.5 * Math.cos((m % 12 - .3) / 12 * 6.283), h = hourNow(); return mean + 6.2 * Math.sin((h - 9.2) / 24 * 6.283) - (G.env?.rain || 0) * 4; }
// ---------- wounds ----------
// { k: cut | bite | break | burn, at: where, deep 0..1, bleed, clean, bound, sewn, set, t: hours old }
export const wound = (p, w) => { if (g('nwound') <= 0 && w.k !== 'bite') return null; if (w.k === 'bite' && g('ninfect') <= 0) w.safe = 1; const q = { t: 0, bleed: 0, deep: .4, ...w }; (p.wounds ||= []).push(q); if (p.wounds.length > 9) p.wounds.shift(); return q; };
const NAME = { cut: 'Cut', bite: 'Bite', break: 'Broken bone', burn: 'Burn' }, WHERE = { head: 'on the head', body: 'in the side', armL: 'on the left arm', armR: 'on the right arm', legL: 'in the left leg', legR: 'in the right leg' };
export const nameOf = w => (w.k === 'bite' && w.dog ? 'Dog bite' : NAME[w.k]) + ' ' + (WHERE[w.at] || '');
function body(p, h, asleep) {
  const W = p.wounds || [], n = p.needs, q = g('nwound'); let bleed = 0, pain = 0; for (const w of [...W]) { w.t += h; if (w.bleed > 0) { bleed += w.bleed * (w.bound ? .12 : 1); w.bleed = Math.max(0, w.bleed - h * (w.bound ? .9 : .16)); } const rest = asleep ? 2.2 : 1, fed = n.food > 25 && n.water > 25 ? 1 : .35, care = (w.bound ? 1 : .4) * (w.k === 'break' ? (w.set ? 1 : .12) : w.deep > .6 ? (w.sewn ? 1.2 : .45) : 1); w.deep -= h / (w.k === 'break' ? 260 : 62) * rest * fed * care; pain += w.deep; if (w.deep <= 0 && !(w.k === 'bite' && p.sick > 0)) W.splice(W.indexOf(w), 1); }
  if (bleed > 0) p.hp -= bleed * h * 17 * q; p.pain = p.numb > 0 ? Math.max(0, pain - 1) : pain; if (p.numb > 0) p.numb -= h; p.hurtLeg = W.some(w => /leg/.test(w.at) && w.deep > .35 && !(w.k === 'break' && w.set && w.deep < .5)); p.hurtArm = W.some(w => /arm/.test(w.at) && w.deep > .45);
  // the bite. washed at once and treated, most people keep it; late, it only gives you time
  const bites = W.filter(w => w.k === 'bite' && !w.safe); if (bites.length && g('ninfect') > 0) { const rate = bites.reduce((a, w) => a + (w.clean ? .32 : 1) * lerp(.7, 1.3, w.deep), 0); p.sick = clamp((p.sick || 0) + h * 4.6 * rate * g('ninfect') * (p.anti > 0 ? -.9 : 1), 0, 100); if (p.sick <= 0 && p.anti > 0) for (const w of bites) w.safe = 1; } else if (p.sick > 0) p.sick = Math.max(0, p.sick - h * 5); if (p.anti > 0) p.anti -= h;
  if (n.food <= 1) p.hp -= h * 1.6 * k('nfood'); if (n.water <= 1) p.hp -= h * 4 * k('nwater'); if (n.warm < 6) p.hp -= h * 3 * k('nwarm'); if (p.sick >= 100 && p.hp > 0) { p.hp = 0; p.turnedBy = 'bite'; }
  if (n.food > 40 && n.water > 40 && bleed <= 0 && p.sick < 40 && p.hp > 0) p.hp = Math.min(100, p.hp + h * (asleep ? 7 : 2.4));
  // what all of it does to you
  const tired = n.sleep < 20 ? .7 : n.sleep < 40 ? .88 : 1; p.staMax = Math.max(30, 100 * tired * (n.food < 20 ? .75 : 1) * (1 - Math.min(.3, (p.sick || 0) / 260))); p.breath = (n.water < 20 ? .55 : 1) * (n.sleep < 20 ? .7 : 1); p.shaky = clamp((30 - n.joy) / 30, 0, 1) * (g('njoy') > 0 ? 1 : 0) + clamp((p.pain || 0) - .5, 0, 1) * .6 + (p.hurtArm ? .5 : 0); p.slowArm = p.hurtArm ? .8 : 1; const kg = load(p), room = roomOf(p); p.load = kg > room * 1.6 ? .35 : kg > room ? .72 : 1;
}
// a word when something changes for the worse, and never a second time in a row
const said = {}; function speak(p) { for (const [key, , ic] of NEEDS) { const v = p.needs[key], b = v < 8 ? 3 : v < 25 ? 2 : v < 45 ? 1 : 0; if (b >= 2 && (said[key] || 0) < b) HUD.card(word(key, v), { food: 'Eat something. Open the pack.', water: 'Find something to drink.', sleep: 'You need a bed, or at least a chair in a room with a door.', warm: p.needs.hot ? 'Get out of the sun and drink.' : 'A fire, a blanket or a roof.', joy: 'Light, music, a hot meal, somebody to talk to.' }[key], ic, 6); said[key] = b; } }
let t = 0, last = null; onStep(dt => { if (!L.on || P.hp <= 0) return; if ((t += dt) < .5) return; t = 0; const c = S.clock; if (last === null || c < last || c - last > 30) { last = c; return; } const h = (c - last) / 60; last = c; P.company = L.stage?.followers().some(e => (e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 90); P.fire = !!X.fireNear?.(P.x, P.z); pass(P, h); speak(P); const l = []; for (const [key, , ic] of NEEDS) { const v = P.needs[key], b = v < 8 ? 3 : v < 25 ? 2 : v < 45 ? 1 : 0; if (b) l.push([ic, b]); } if (P.wounds?.some(w => w.bleed > .15 && !w.bound)) l.push(['bleed', 3]); if (P.wounds?.some(w => w.k === 'break' && !w.set)) l.push(['leg', 2]); if (P.wounds?.some(w => w.k === 'bite' && !w.safe && !w.clean)) l.push(['bite', 3]); HUD.needs(l); if ((P.sick || 0) > 1) HUD.vit('inf', P.sick / 100, .5, true); }, 61);
export const slept = h => { pass(P, h, true); last = S.clock; };
// ---------- what hits you leaves something ----------
Bus.on('hurt', d => {
  if (d.e !== P || !L.on) return; const r = Math.random(), part = d.part && d.part !== 'body' ? d.part : ['body', 'armL', 'armR', 'legL', 'legR', 'body'][Math.floor(Math.random() * 6)], q = g('nwound'); if (P.needs) P.needs.joy = Math.max(0, P.needs.joy - d.damage * .18 * k('njoy')); const armor = (ITEM[P.wear?.chest]?.armor || 0);
  if (d.type === 'bite') { if (r < clamp(.10 + d.damage * .010, 0, .5) * (1 - armor) && g('ninfect') > 0) { wound(P, { k: 'bite', at: part, deep: .35 + d.damage * .01, bleed: .5 }); HUD.card('You are bitten', 'Wash it and wrap it now, and take antibiotics if there are any. Later only slows it.', 'bite', 9); Snd.play('flesh2', { v: .8 }); } } else if (d.type === 'claw') { if (r < .16 * q * (1 - armor)) wound(P, { k: 'cut', at: part, deep: .25 + r, bleed: .35 + r }); } else if (d.type === 'gun') wound(P, { k: 'cut', at: part, deep: .9, bleed: 1.4, bullet: 1 }); else if (d.type === 'blast' || d.type === 'fire') { if (r < .5 * q) wound(P, { k: 'burn', at: part, deep: .5, bleed: 0 }); } else if (d.type === 'blade' && r < .5) wound(P, { k: 'cut', at: part, deep: .5, bleed: .8 });
});
Bus.on('fell', d => { if (d.who !== 'you' || !L.on) return; const h = d.height - 3.4; Combat.hurt({ to: P, dmg: Math.min(95, 8 + h * 13), type: 'fall', dir: [0, 1] }); if (h > 1.4 && Math.random() < .35 + h * .1) { wound(P, { k: 'break', at: Math.random() < .5 ? 'legL' : 'legR', deep: .8 }); HUD.card('Something broke', 'Splint it, and stay off it. Walking on it makes it slow.', 'leg', 8); } });
Bus.on('died', d => { if (d.dead && d.by === 'you' && P.needs && L.on) P.needs.joy = clamp(P.needs.joy - .5 * k('njoy'), 0, 100); });
// what Chat 3's objects give when you eat, drink, sit or wash
const old = X.gain; X.gain = (who, o) => { if (who !== 'you' && who !== P || !P.needs) return old?.(who, o); const n = P.needs, f = (key, v) => { if (v) n[key] = clamp(n[key] + v, 0, 100); }; f('food', o.food); f('water', o.water); f('sleep', o.sleep || (o.rest || 0) * .3); f('joy', (o.fun || 0) * .5 + (o.calm || 0) + (o.food > 20 ? 4 : 0)); };
// ---------- eating, drinking, caring for yourself: use(id) from the pack. Gives back what to say, or '' ----------
export function use(id, w) {
  const it = ITEM[id], n = P.needs; if (!it || !count(P, id)) return ''; const eat = P.perk === 'feeder' ? 1.33 : 1; if (it.fill || it.wet > 0) { take(P, id, 1); n.food = clamp(n.food + (it.fill || 0) * eat, 0, 100); n.water = clamp(n.water + (it.wet || 0), 0, 100); n.joy = clamp(n.joy + (it.joy || 0), 0, 100); if (it.wake) n.sleep = clamp(n.sleep + it.wake * .5, 0, 100); if ((it.sick || it.rawbad) && Math.random() < (it.sick || .35)) { P.hp = Math.max(1, P.hp - 12); n.water = Math.max(0, n.water - 20); Snd.play('eat'); return 'That was a mistake'; } Snd.play(it.fill > (it.wet || 0) ? 'eat' : 'drink', { v: .6 }); return ''; }
  if (it.slot) { const was = P.wear?.[it.slot]; (P.wear ||= {})[it.slot] = id; take(P, id, 1); if (was) give(P, was, 1); Snd.play('zip', { v: .5 }); return ''; }
  const W = P.wounds || [], open = w || W.find(q => need(q, id)); switch (it.treats) {
    case 'bleed': if (!open) return 'Nothing to bandage'; open.bound = 1; open.bleed *= .3; P.hp = Math.min(100, P.hp + 4); Snd.play('rip', { v: .6 }); break; case 'clean': if (!open) return 'Nothing to clean'; open.clean = 1; if (open.k === 'bite') open.early = open.t < .5; if (open.early) P.sick = Math.max(0, (P.sick || 0) - 6); Snd.play('pour', { v: .5 }); break; case 'cut': if (!open) return 'Nothing to stitch'; open.sewn = 1; open.bleed = 0; P.hp = Math.max(4, P.hp - 3); Snd.play('rip', { v: .4 }); break; case 'break': if (!open) return 'Nothing is broken'; open.set = 1; Snd.play('wood', { v: .5 }); break;
    case 'infect': P.anti = (P.anti || 0) + 14; Snd.play('pick'); break; case 'pain': P.numb = 6; P.hp = Math.min(100, P.hp + (it.heal || 0)); Snd.play('pick'); break; case 'all': P.hp = Math.min(100, P.hp + it.heal); for (const q of W) { q.bound = 1; q.clean = 1; q.bleed = 0; if (q.k === 'cut') q.sewn = 1; } Snd.play('zip'); break; case 'sleep': n.sleep = Math.max(0, n.sleep - 25); Snd.play('pick'); break; default: if (it.heal) P.hp = Math.min(100, P.hp + it.heal); else return 'You keep it for later'; } take(P, id, 1); return '';
}
// does this help that wound
export const need = (w, id) => ({ bleed: !w.bound && w.k !== 'break', clean: !w.clean && w.k !== 'break', cut: w.deep > .5 && !w.sewn && w.k !== 'break' && w.k !== 'burn', break: w.k === 'break' && !w.set, infect: w.k === 'bite' && !w.safe })[ITEM[id]?.treats] || false;
