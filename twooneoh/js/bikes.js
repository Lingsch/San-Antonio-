// Your bicycle: the way around before there's a car, and what every life without one starts with. It stays where you leave it. Left out for days in the wrong place, it's gone, and all that
// they leave you is the front wheel. Another one costs less than two tanks of gas (the Cars page on the phone).
import { G, S, X, onStep, hyp, hashOf } from '../../engine/core.js';
import { Cars, City } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { Solid } from '../../engine/solid.js';
import { People } from '../../people/index.js';
import { rgbOf } from '../../people/stage.js';
import { T, host } from '../../people/host.js';
import { mine, now, today, tell } from './state.js';
import { homeOf } from './homes.js';
import { pay, money, can } from './money.js';
import { choose, esc } from './ui.js';
const who = 'you', live = () => X.live && S.two?.p?.you?.bg, PAINT = [0x2f7f8a, 0xa83a32, 0x3b5a8a, 0xd2a03a, 0x4a6a4a, 0x22242a, 0xb85a8a], COST = 85;
// beside the front door, along the wall, where nobody falls over it
function byDoor(h) { const C = People.C(), k = h?.bld != null ? C.k(h.bld) : -1, d = h?.bld != null ? City.door(h.bld) : null, x0 = d ? d.x : k >= 0 ? C.x(k) : h?.x ?? P.x, z0 = d ? d.z : k >= 0 ? C.z(k) : h?.z ?? P.z, yaw = d?.yaw ?? 0, s = Math.sin(yaw), c = Math.cos(yaw); for (const out of [1.45, 2.1, 3, 4.2, 6.5]) for (const u of [2.1, -2.1, 3.2, -3.2, 4.6, -4.6]) { const x = x0 + s * out + c * u, z = z0 + c * out - s * u; if (City.inside(x, z) || City.inside(x + s * .9, z + c * .9) || City.inside(x - s * .75, z - c * .75) || (X.depth?.(x, z) || 0) > .05) continue; let bad = 0; Solid.each(x, z, 1.05, q => { if (!q.ent && q.id !== 'you' && q.y1 - q.y0 > .3) bad = 1; }); if (!bad) return { x, z, yaw }; } return { x: x0 + s * 3, z: z0 + c * 3, yaw }; }
export function giveBike(o = {}) { const m = mine(who), h = o.here ? null : homeOf(who); m.bike = { id: 'bike' + Math.floor(now()), paint: o.paint ?? PAINT[hashOf(S.seed, 'bike', today()) % PAINT.length], since: today(), home: h?.bld ?? null, wait: 1, x: 0, z: 0, yaw: 0, ...(o.at || {}) }; if (o.at) m.bike.wait = 0; return m.bike; }
let t = 0; onStep(dt => { if ((t -= dt) > 0) return; t = .6; if (!live() || G.menuRuns) return; const b = mine(who).bike; if (!b) return;
  // set down once the street is there
  if (b.wait) { const h = homeOf(who), d = h?.bld != null && City.door(h.bld), C = People.C(), k = h?.bld != null ? C.k(h.bld) : -1; if (h?.bld != null && (!d || k >= 0 && hyp(C.x(k) - P.x, C.z(k) - P.z) > 150)) return; Object.assign(b, byDoor(h), { wait: 0 }); }
  const c = Cars.get(b.id), d = hyp(b.x - P.x, b.z - P.z); if (c) { if (P.car === c || c.driver) b.used = now(); b.x = c.x; b.z = c.z; b.yaw = c.yaw; if (hyp(c.x - P.x, c.z - P.z) > 210 && P.car !== c) Cars.remove(b.id); } else if (d < 170) { const id = Cars.spawn('bike', b.x, b.z, b.yaw || 0, { id: b.id, own: 'you', paint: rgbOf(b.paint) }), q = Cars.get(id); if (q) { q.own = 'you'; q.keys = 1; } } }, 58);
// left lying around: once in a while, somebody else needs it more
host.on('ownday', () => { const m = S.two?.p?.[who], b = m?.bike; if (!live() || !b || b.wait || P.car?.id === b.id) return; const h = homeOf(who), C = People.C(), k = h?.bld != null ? C.k(h.bld) : -1, out = k < 0 || hyp(C.x(k) - b.x, C.z(k) - b.z) > 90, days = today() - T.day(b.used || (b.since - 1) * 1440); if (Math.random() > (out ? .05 * Math.min(4, 1 + days) : .004) || hyp(b.x - P.x, b.z - P.z) < 60) return; Cars.remove(b.id); m.bike = null; tell('Your bicycle isn\'t where you left it. The front wheel is.'); });
const mm0 = X.mapMarks; X.mapMarks = () => { const b = live() && mine(who).bike; return [...(mm0?.() || []), ...(b && !b.wait && P.car?.id !== b.id ? [{ x: b.x, z: b.z, n: 'Your bicycle', icon: 'veh_bike' }] : [])]; };
// on the phone, under Cars
X.bikeRow = (b, { row, head, go, farWords }) => { const m = mine(who), q = m.bike; if (q && !q.wait) { if (!m.cars?.length) head(b, 'Yours'); row(b, `<div><b>Your bicycle</b><small>It doesn't need gas. It needs you</small></div><span class="n">${farWords(hyp(q.x - P.x, q.z - P.z))}</span>`, () => go('map', { x: q.x, z: q.z, n: 'Your bicycle', s: .3 })); return; } if (q) return; row(b, `<div><b>A bicycle</b><small>Used. The seat is off another bicycle</small></div><span class="n">${money(COST)}</span>`, async () => { if (!can(who, COST)) { tell('You don\'t have that much.'); return; } const h = homeOf(who), v = await choose('A bicycle', `<p>${esc(h ? 'She\'ll lean it by your door before dark.' : 'She can be here in ten minutes, and walk home.')}</p>`, [{ t: `Buy it, ${money(COST)}`, v: 1, cls: 'pri', icon: 'veh_bike' }, { t: 'Not now', v: 0 }], { icon: 'veh_bike' }); if (!v || !pay(who, COST, 'A bicycle')) return; if (h) giveBike(); else giveBike({ at: { x: P.x + Math.cos(P.yaw) * 1.4, z: P.z - Math.sin(P.yaw) * 1.4, yaw: P.yaw } }); go('cars'); }); };
X.giveBike = giveBike;
export const begin = fresh => { const m = S.two?.p?.you; if (fresh && m && !m.car0 && !m.cars?.length && !m.bike) giveBike(); };
