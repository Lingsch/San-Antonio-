// Buttons of the city that make no sense in this game, or not right now, stay away.
import { X, Bus } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { nearestCar } from '../../engine/cars.js';
import { L } from './state.js';
const NO = [
  // you are the one behind the register, and later nobody sells anything
  r => /^(Check out|Pay|Buy)\b/.test(r.label),
  // on a working day nobody carries off the till
  r => L.world?.past === 1 && !L.hot && /^Take (the )?(cash )?(register|card reader|till)/i.test(r.label),
  // small things of a house in the middle of a fight, or while a day still tells its story
  r => /^(Check the outlet|Move it|Look at the wall|Straighten|Water the)/.test(r.label) && !!(L.on && (L.hot || L.world?.past === 1)),
  // the bus you already stand in, the boat you already ride, the car a story still needs
  r => /^Get (in|on): /.test(r.label) && (() => { const n = nearestCar(P.x, P.z, 1.5), c = n?.car; return !!c && (c.ride === 'bus' || c.noride || L.ride === c.id && c.hidden); })(),
  // while somebody talks to you or a scene runs, the furniture waits
  r => !!(L.on && L.stage?.quiet)
];
const say = r => L.on && r && r.label && NO.some(f => { try { return f(r); } catch (e) { return false; } });
const wrap = f => { if (f.lfq) return f; const g = (...a) => { const r = f(...a); if (!r) return r; if (Array.isArray(r)) { const l = r.filter(q => !say(q)); return l.length ? l : null; } return say(r) ? null : r; }; g.lfq = 1; return g; };
const all = () => { const O = X.offers; if (O) for (let i = 0; i < O.length; i++) O[i] = wrap(O[i]); }; all(); Bus.on('ready', all); Bus.on('begin', all); let n = 0; const id = setInterval(() => { all(); if (++n > 40) clearInterval(id); }, 1500);
