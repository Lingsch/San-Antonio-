// Slow work in small bites, so that the picture never stops for it. Write it as a generator that yields every millisecond or two:
//   import { work } from '../engine/work.js';
//   const g = await work(function* () { for (const p of parts) { build(p); yield; } return done(); }, { order: 3 });      order: 0 what is in front of you ... 9 whenever there is time
// All of it together takes a few milliseconds of a picture (Work.ms), more in menus and while loading. work(..., { key }) twice with the same key gives the same promise; Work.drop(key) gives up on it.
import { G, onFrame, fail } from './core.js';
const list = []; let n = 0;
export const Work = { ms: 3, get left() { return list.length; }, drop(key) { const i = list.findIndex(q => q.key === key); if (i >= 0) { const q = list.splice(i, 1)[0]; try { q.it.return?.(); } catch (e) { /* gone */ } q.no(); } } };
export function work(make, o = {}) { if (o.key !== undefined) { const q = list.find(q => q.key === o.key); if (q) { if ((o.order ?? 5) < q.order) { q.order = o.order; sort(); } return q.p; } } const q = { it: make(), order: o.order ?? 5, key: o.key, n: n++ }; q.p = new Promise((ok, no) => { q.ok = ok; q.no = () => ok(undefined); q.bad = no; }); q.p.catch(() => 0); list.push(q); sort(); return q.p; }
const sort = () => list.sort((a, b) => a.order - b.order || a.n - b.n);
// all: finish everything now (tests, and before a scene must stand)
export function bite(ms = 3, all) { const t = performance.now(); while (list.length && (all || performance.now() - t < ms)) { const q = list[0]; try { const r = q.it.next(); if (r.done) { list.splice(list.indexOf(q), 1); q.ok(r.value); } } catch (e) { list.splice(list.indexOf(q), 1); fail('work', e); q.bad(e); } } }
onFrame(() => { if (list.length) bite(G.test ? 40 : !G.ready || G.menu ? 12 : G.low ? Work.ms + 1 : Work.ms); }, 96);
