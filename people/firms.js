// Names on signs, for whoever paints them (Chat 1's worker). No page and no three.js in here.
// In Two-One-Oh stores, companies and schools are invented; streets, parks and landmarks keep their real names.
//   import { useCity, signName } from '../people/firms.js'; useCity(K) once (K: the maker), then signName(record, nameOnTheMap) for every sign.
import { cityOf } from './city.js';
import { firmsOf, firmName, TRADES } from './trades.js';
let C = null;
export const useCity = K => { C = K?.City ? cityOf(K) : K; return C; };
// trades whose places are public and well known: they keep the name on the map
const PUBLIC = new Set(['library', 'museum', 'zoo', 'cityhall', 'courthouse', 'airport', 'base', 'basehangar', 'mess', 'river', 'fire', 'police', 'sheriff', 'mailhouse', 'busyard']);
export function signName(rec, name) { if (!C) { const K = globalThis.K || rec?.K; if (K?.City) useCity(K); if (!C) return name; } const k = C.k(rec.id ?? rec); if (k < 0) return name; const L = firmsOf(C, k); if (!L.length) return name; const f = L.find(f => f.real && f.real === name) || (L.length === 1 ? L[0] : null); if (!f) return name && L.some(q => q.real) ? '' : firmName(C, L[0]); return PUBLIC.has(f.trade) && f.real ? f.real : firmName(C, f); }
// all the names of one building, unit by unit: [{ i, trade, name }]
export const signsOf = rec => { const k = C ? C.k(rec.id ?? rec) : -1; return k < 0 ? [] : firmsOf(C, k).map(f => ({ i: f.i, trade: f.trade, word: TRADES[f.trade]?.n, name: PUBLIC.has(f.trade) && f.real ? f.real : firmName(C, f) })); };
