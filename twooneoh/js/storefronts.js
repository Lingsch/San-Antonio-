// Which business is behind which door of a strip of stores. The city maker cuts a strip into rooms side by side and builds every one as some kind of store (a bakery, an office, a pawn shop);
// people/trades.js says which businesses the strip has. Here they are matched, names on the map first, then what suits the room best, so that a bakery sells bread. Businesses left over
// have no room of their own: whoever comes for one of them finds it behind the door that suits it best.
//   fronts(bld) → { U: [{ k, x0, x1, f }], of: business → room } or null        firmHere() the business you stand in        X.storeDoor(bld, firm) its door, once it's near
import { G, S, X, Bus, hyp, clamp } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { City } from '../../engine/contracts.js';
import { People } from '../../people/index.js';
import { host } from '../../people/host.js';
import { raw } from '../../things/plans/index.js';
import { mine } from './state.js';
import { frontUnits, match } from '../../people/storefronts.js';
export { match, SUIT } from '../../people/storefronts.js';
// The worker can generate ordinary names, but the people and the player can override them.
const sendSigns = () => Bus.emit('shopSigns', People.shopSigns());
Bus.on('begin', sendSigns);
Bus.on('loaded', sendSigns);
Bus.on('shopRenamed', sendSigns);
const kept = new Map(); export function fronts(bld) { if (kept.has(bld)) return kept.get(bld); let o = null; const F = People.firms(bld), C = People.C(), k = C.k(bld); if (F.length > 1 && [10, 57, 64].includes(C.type(k))) { const rec = City.building(bld), B = rec && raw(rec); if (!B) return null; const U = frontUnits(B.units); if (U.length) { const m = match(U.map(u => u.k), F); o = { B: { x: B.x, z: B.z, a: B.a }, U: U.map((u, j) => ({ k: u.k, x0: u.x0, x1: u.x1, z0: u.z0, z1: u.z1, doors: (u.doors || []).map(d => [d[0], d[1]]), f: m.f[j] })), of: m.of }; } } kept.set(bld, o); if (kept.size > 160) kept.delete(kept.keys().next().value); return o; }
const local = (q, x, z) => (x - q.B.x) * Math.cos(q.B.a) - (z - q.B.z) * Math.sin(q.B.a);
// the door of one business: on the side of the strip where people go in
host.storeDoor = X.storeDoor = (bld, firm) => { const C = People.C(), k = C?.k(bld) ?? -1; if (k < 0 || hyp(C.x(k) - P.x, C.z(k) - P.z) > 260) return null; let q = null; try { q = fronts(bld); } catch (e) { console.error('fronts', e); kept.set(bld, null); } if (!q) return null; const u = q.U[q.of.get(firm) ?? 0], m = City.door(bld), s = Math.sin(q.B.a), c = Math.cos(q.B.a), side = m && Math.sin(m.yaw) * s + Math.cos(m.yaw) * c < -.5 ? -1 : 1, L = u.doors.filter(d => (side > 0 ? d[1] > u.z1 - 1 : d[1] < u.z0 + 1)); const d = L[0]; if (!d) return null; const yaw = q.B.a + (side > 0 ? 0 : Math.PI); return { x: q.B.x + d[0] * c + d[1] * s, z: q.B.z - d[0] * s + d[1] * c, y: m?.y, yaw, bld }; };
// ---------- which one you are in ----------
// what you came for: the thing you are after, the pin you set, your job there
let came = null; const forWhat = (who, id, F) => { const m = mine(who), t = m.tasks.find(q => q.id === m.follow && !q.done), by = i => F.find(f => f.i === (i || 0)); if (t?.at?.bld === id) { const f = t.at.firm !== undefined ? by(t.at.firm) : t.trade && F.find(f => f.trade === t.trade); if (f) return f; } if (t?.at?.id) { const w = People.get(t.at.id)?.work; if (w?.bld === id) return by(w.firm); } const n = X.waypoint?.n || X.pinned, p = n && F.find(f => People.placeName(id, f.i) === n); if (p) return p; const j = m.jobs?.find(j => j.bld === id); return j && by(j.firm) || null; };
export function firmHere(who = 'you') { const g = G.indoors; if (!g || g.id == null || People.isHome(g.id)) return null; const F = People.firms(g.id); if (F.length < 2 || !S.two?.p?.[who]?.tasks) return F[0] || null; const nm = F.find(q => q.real && q.real === g.room?.name); if (nm) return nm; if (came?.id !== g.id || came.who !== who) came = { id: g.id, who, f: forWhat(who, g.id, F) };
  let q = null; try { q = fronts(g.id); } catch (e) { console.error('fronts', e); kept.set(g.id, null); } if (q) { const u = local(q, P.x, P.z); let j = q.U.findIndex(r => u >= r.x0 - .2 && u <= r.x1 + .2); if (j < 0) j = q.U.reduce((b, r, i) => Math.abs((r.x0 + r.x1) / 2 - u) < Math.abs((q.U[b].x0 + q.U[b].x1) / 2 - u) ? i : b, 0); return came.f && q.of.get(came.f.i) === j ? came.f : F.find(f => f.i === q.U[j].f) || F[0]; }
  const C = People.C(), fl = C.floors(C.k(g.id)) > 1 ? g.floor || 0 : 0; return came.f || F[clamp(fl, 0, F.length - 1)]; }
Bus.on('leave', e => { if (!e.who || e.who === 'you') came = null; }); X.firmIn = bld => G.indoors?.id === bld ? firmHere()?.i ?? null : null;
// the line under the area's name, at the top right, says which store you are in
const where0 = City.where; if (where0) City.where = function (x, z, ...r) { const w = where0.call(City, x, z, ...r); if (w && G.indoors && S.two?.p?.you?.tasks && hyp(x - P.x, z - P.z) < .3) try { const f = firmHere(); if (f) return { ...w, near: People.placeName(G.indoors.id, f.i) }; } catch { /* then it says what kind of building it is */ } return w; };
