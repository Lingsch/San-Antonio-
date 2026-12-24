// Buttons of the city that make no sense in this game, or not right now, stay away.
import { X, Bus } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { nearestCar } from '../../engine/cars.js';
import { L } from './state.js';
import { onDeck } from './decks.js';
import { Crowd } from '../../combat/index.js';
let t0 = 0, close = false; const danger = () => { const n = performance.now(); if (n - t0 > 180) { t0 = n; close = Crowd.L.some(e => e.dead && e.alive && !e.gone && e.state !== 'corpse' && (e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 20 && Math.abs(e.y - P.y) < 2); } return close; };
const NO = [
  // you are the one behind the register, and later nobody sells anything
  r => /^(Check out|Pay|Buy)\b/.test(r.label),
  // on a working day nobody carries off the till
  r => L.world?.past === 1 && !L.hot && /^Take (the )?(cash )?(register|card reader|till)/i.test(r.label),
  // small things of a house in the middle of a fight, or while a day still tells its story
  r => /^(Check the outlet|Move it|Look at the wall|Straighten|Water the)/.test(r.label) && !!(L.on && (L.hot || L.world?.past === 1)),
  // the bus you already stand in, the boat you already ride, the car a story still needs
  r => /^Get (in|on): /.test(r.label) && (() => { const n = nearestCar(P.x, P.z, 1.5), c = n?.car; return !!c && (c.ride === 'bus' || c.noride || L.ride === c.id && c.hidden); })(),
  // no car on the bridge while you ride below it, and none on another floor
  r => /^Get (in|on): /.test(r.label) && (() => { if (onDeck(P)) return true; const n = nearestCar(P.x, P.z, 1.5), c = n && (n.car || n.parked || n.traffic); return !!c && Math.abs((c.y ?? X.hgt(c.x, c.z)) - P.y) > 2.3; })(),
  // with one of the dead within reach nobody sits down or lifts a sofa: only doors, boards, cars, ways out and people count
  r => danger() && !/^(Shut|Close|Open|Board|Lock|Unlock|Get|Climb|Go|Help|Let|Talk|Out|Leave|Start|Stop|Block|Pull|Hide|Take (the )?(gun|pistol|revolver|shotgun|rifle|bat|axe|hammer|knife|machete|crowbar))\b/i.test(r.label),
  // while somebody talks to you or a scene runs, the furniture waits
  r => !!(L.on && L.stage?.quiet)
];
const say = r => L.on && r && r.label && NO.some(f => { try { return f(r); } catch (e) { return false; } });
const wrap = f => { if (f.lfq) return f; const g = (...a) => { const r = f(...a); if (!r) return r; if (Array.isArray(r)) { const l = r.filter(q => !say(q)); return l.length ? l : null; } return say(r) ? null : r; }; g.lfq = 1; return g; };
const all = () => { const O = X.offers; if (O) for (let i = 0; i < O.length; i++) O[i] = wrap(O[i]); }; all(); Bus.on('ready', all); Bus.on('begin', all); let n = 0; const id = setInterval(() => { all(); if (++n > 40) clearInterval(id); }, 1500);
