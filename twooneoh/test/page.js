// Helpers for tests that run in the browser (tools/shot.mjs): a life made in one line, frames, a job, a place to stand.
//   const t = await import('/twooneoh/test/page.js'); await t.life('new'); await t.job('grocery', 0); await t.at(bld);
import { S, X, G } from '../../engine/core.js';
import { P, teleport } from '../../engine/walk.js';
import { arrive } from '../../engine/boot.js';
import { City } from '../../engine/contracts.js';
import { People, Street } from '../../people/index.js';
import { BACKGROUNDS } from '../../people/data/backgrounds.js';
import { newLife } from '../js/start.js';
import * as W from '../js/work.js';
export const nap = ms => new Promise(r => setTimeout(r, ms)), frames = (n = 10, dt = 1 / 30) => { for (let i = 0; i < n; i++) window.sa.frame(dt); }, until = async (f, ms = 20000) => { const t = performance.now(); while (performance.now() - t < ms) { const v = f(); if (v) return v; frames(1); await nap(20); } return null; };
// the world runs on for some seconds without being drawn: much faster than frames()
export const sim = async (sec, fn) => { for (let i = 0; i < sec; i++) { window.sa.sim(1, fn); await nap(4); } };
export async function life(bg = 0, o = {}) { for (let i = 0; i < 1200 && !window.TWOREADY; i++) await nap(100); const keys = Object.keys(BACKGROUNDS), k = keys.includes(String(bg)) ? bg : keys.find(q => BACKGROUNDS[q].id === bg) ?? keys[0], sex = o.sex || 'f', me = { ...People.make('test' + (o.sd || 1), { age: o.age || 29, sex }), first: o.first || 'Elena', last: o.last || 'Garza', kin: null }; me.name = me.first + ' ' + me.last; newLife({ bg: k, me, ans: [], sd: o.sd || 1, kin: o.kin || 'none', home: o.home, area: o.area, when: o.when ?? (+new URLSearchParams(location.search).get('when') || undefined) }); await window.two.go(true); frames(4); return window.two.mine('you'); }
// nobody is hiring? then the nearest place that has such a job at all
function nearestJob(id, rank) { const C = People.C(); let b = null, bd = 1e9; for (const k of C.near(P.x, P.z, 14000, t => t >= 9)) { const d = Math.hypot(C.x(k) - P.x, C.z(k) - P.z); if (d > bd) continue; const bld = C.id(k); for (const f of People.firms(bld)) { const s = People.staff(bld, f.i).filter(q => q.job === id).sort((p, q) => Math.abs(p.rank - rank) - Math.abs(q.rank - rank))[0]; if (s) { bd = d; b = { bld, s: { ...s, firm: f.i } }; } } } return b && W.opening(b.bld, b.s); }
// a job at the nearest place that has it, starting today, and you in front of its door
export async function job(id, rank = 0, o = {}) { const L = W.openings(P.x, P.z, { R: 9000 }).filter(q => (!id || q.job === id)).sort((a, b) => Math.abs(a.rank - rank) - Math.abs(b.rank - rank) || a.d - b.d), q = L[0] || nearestJob(id, rank); if (!q) return null; for (const p of q.papers) window.two.mine('you').papers[p] = 1; const j = W.hire('you', q); const day = 28 + ((j.shift.days?.[0] ?? 0)); S.clock = day * 1440 + j.shift.s * 60 - 6; j.first = S.clock - 1; j.since = day - 9; window.two.skip('you', 0); await at(j.bld, o.in); return j; }
export async function at(bld, inside) { const C = People.C(), k = C.k(bld), x = C.x(k), z = C.z(k); await arrive(x, z, 0); await until(() => City.door(bld), 6000); const d = City.door(bld); if (d) teleport(d.x + Math.sin(d.yaw || 0) * (inside ? -1.6 : 1.5), d.z + Math.cos(d.yaw || 0) * (inside ? -1.6 : 1.5), (d.yaw || 0) + Math.PI); frames(6); if (inside) await Street.fillNow(); frames(6); return { x, z, door: !!d, indoors: G.indoors?.id }; }
export { S, X, G, P, People, Street, W, City };
