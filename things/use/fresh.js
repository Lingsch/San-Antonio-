// How long food keeps: some days on a shelf, longer in a refrigerator, much longer in a freezer, and not at all in a refrigerator that has no power.
// A thing that has been moved keeps st.sp, how much of its life was used up at the clock st.d0; in a bag the same is kept for all of a kind (player.age).
import { S, X } from '../../engine/core.js';
import { Player } from '../../engine/contracts.js';
import { KIND } from '../kinds/index.js';
import { db, onMove, recOf } from './state.js';
import { warmHours, unit, now } from './grid.js';
export const perishes = k => { const f = KIND[k]?.food; return !!f && f.days < 60 && f.kind !== 'pet'; };
// 0 on a shelf, 1 in a refrigerator, 2 in a freezer; and the building whose power keeps it cold
const cold = t => { for (let b = t.box; b; b = b.box) { const c = KIND[b.k].in?.cold; if (c) return [KIND[b.k].in.passive ? 1 : c, KIND[b.k].in.passive ? null : b.bld]; } return [0, null]; };
const life = (k, c) => { const f = KIND[k].food, warm = Math.max(.08, f.days), chill = Math.max(warm, f.cold || warm * 4); return c === 2 ? chill * 30 : c === 1 ? chill : warm; };
const used = (k, c, b, a, z) => { if (z <= a) return 0; const h = (z - a) / 60, warm = c && b !== null && b !== undefined ? Math.min(h, warmHours(b, a, z, c === 2 ? 34 : 4)) : 0; return (h - warm) / 24 / life(k, c) + warm / 24 / life(k, 0); };
// people at home shop: what stands in their kitchens is replaced, until nobody does that any more (Last Flight Out, from day 3)
const stale = () => S.lf ? 2880 : X.nobodyShops ?? null;
// 0 fresh, 1 the last day it is good, above that spoiled
export function spent(t) { if (!perishes(t.k)) return 0; const [c, b] = cold(t), z = now(); if (t.st?.d0 !== undefined) return (t.st.sp || 0) + used(t.k, c, b, t.st.d0, z); if (t.id?.[0] === 'n') return 0; const start = unit(t.id, 17) * .45, since = stale(); if (since === null) { const w = c && b !== null && b !== undefined ? warmHours(b, z - 10080, z, c === 2 ? 34 : 4) : 0; return start + w / 24 / life(t.k, 0); } return start + used(t.k, c, b, Math.min(since, z), z); }
export const bad = t => perishes(t.k) && spent(t) > 1.05, word = t => { if (!perishes(t.k)) return ''; const v = spent(t); return v > 2.2 ? 'rotten' : v > 1.05 ? 'spoiled' : v > .8 ? 'use it today' : ''; };
// before it leaves its place the time it has spent there is written down
onMove(t => { if (!perishes(t.k) || t.gone) return; const v = spent(t); (t.st ||= {}).sp = Math.round(v * 1000) / 1000; t.st.d0 = Math.floor(now()); }, () => {});
// the pocketful: one age for all of a kind. It is as old as the mean of what went in
export const plainFood = st => Object.keys(st).every(k => k === 'sp' || k === 'd0');
export function intoBag(who, t, had) { if (!perishes(t.k)) return; const p = Player(who), A = p.foodAge ||= {}, z = now(), a = A[t.k], old = a ? a.sp + used(t.k, 0, null, a.t, z) : 0, v = t.st?.sp ?? spent(t); A[t.k] = { sp: Math.round((old * had + v) / (had + 1) * 1000) / 1000, t: Math.floor(z) }; }
export function fromBag(who, k) { const p = Player(who), a = p.foodAge?.[k]; if (!a || !perishes(k)) return null; return { sp: Math.round((a.sp + used(k, 0, null, a.t, now())) * 1000) / 1000, d0: Math.floor(now()) }; }
export const bagSpent = (who, k) => { const s = fromBag(who, k); return s ? s.sp : 0; };
void db; void recOf;
