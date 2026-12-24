// Where every object is and what has happened to it. The city is made from the seed; only what differs from that is kept, in S.things.ch:
//   ch[id] = { k, at, st, own, t1, t2 }    at: { bld, f, x, y, z, q } in a building (its own frame, y above that floor) | { x, y, z, q } outside | { in, x, y, z, q, slot } |
//                                              { held: who } | { bag: who } | { gone: 1 }        st: { on, open, left, dirt, age, ... }
// ids: '200012:0:17' the 17th thing on floor 0 of a building, '200012:0:17/3' the 3rd thing in it, 'n12' something that wasn't there before.
import { S, X, Bus, cellOf } from '../../engine/core.js';
import { City, Player } from '../../engine/contracts.js';
import { KIND, hands } from '../kinds/index.js';
import { floorsOf, onPlan } from '../plans/index.js';
import { contentsOf } from '../plans/fill.js';
import { household } from '../plans/homes.js';
import { hashOf } from '../plans/rand.js';
import { editAll } from '../plans/edit.js';
export const fresh = () => ({ v: 1, next: 1, ch: {} });
export const db = () => (S.things && S.things.ch ? S.things : (S.things = Object.assign(fresh(), S.things)));
// ---------- what is where, worked out again from the save when it is loaded ----------
const byBld = new Map(), byIn = new Map(), byCell = new Map(), byWho = new Map(), made = new Map(); let from = null;
const put = (m, k, id) => { let s = m.get(k); if (!s) m.set(k, s = new Set()); s.add(id); }, cut = (m, k, id) => { const s = m.get(k); if (s) { s.delete(id); if (!s.size) m.delete(k); } };
const place = (id, at, f) => { if (!at || at.gone) return; if (at.bld !== undefined) f(byBld, at.bld, id); else if (at.in) f(byIn, at.in, id); else if (at.held) f(byWho, at.held, id); else if (at.bag) f(byWho, at.bag, id); else if (at.x !== undefined) f(byCell, cellOf(at.x, at.z), id); };
export function index() { const D = db(); if (from === D.ch) return; from = D.ch; for (const m of [byBld, byIn, byCell, byWho, made]) m.clear(); for (const id in D.ch) place(id, D.ch[id].at, put); yards.clear(); mixed.clear(); for (const y of rooted.values()) root(y); }
export const forgetAll = () => { from = null; ctx.clear(); };
// things that stand outside from the start (the pool behind a house, what the streets hold): known while their square is there, in the save only when they have changed
const yards = new Map(), rooted = new Map(), mixed = new Map(); const root = y => { const c = D0()[y.t.id], t = Object.assign(y.t, y.at, { gone: 0 }); t.st = c?.st ?? (y.st ? { ...y.st } : undefined); if (c?.at) return null; made.set(t.id, t); put(yards, y.cell, t.id); mixed.delete(y.cell); return t; }, D0 = () => db().ch;
export function seedThing(t) { index(); const y = { t, at: { x: t.x, y: t.y, z: t.z, yaw: t.yaw || 0, q: t.q || null }, st: t.st, cell: cellOf(t.x, t.z) }; rooted.set(t.id, y); return root(y); }
export function unseed(id) { const y = rooted.get(id); if (!y) return; rooted.delete(id); cut(yards, y.cell, id); mixed.delete(y.cell); if (!D0()[id]?.at) made.delete(id); }
export const isRooted = t => rooted.has(t.id) && !D0()[t.id]?.at;
export const loose = cell => { index(); const a = byCell.get(cell), b = yards.get(cell); if (!b) return a; if (!a) return b; let m = mixed.get(cell); if (!m || m.a !== a || m.n !== a.size + b.size) { m = new Set([...a, ...b]); m.a = a; m.n = a.size + b.size; mixed.set(cell, m); } return m; }, carried = who => { index(); return byWho.get(who); }, cells = () => byCell;
const bldOf = id => { const i = id.indexOf(':'); return i > 0 ? +id.slice(0, i) : null; };
// ---------- plans, with the changes put in ----------
export const recOf = id => City.building(id);
export function floors(b) { const r = typeof b === 'object' ? b : recOf(b); return r ? floorsOf(r, X.folkOf?.(r.id)) : []; }
onPlan((F, rec) => { index(); const put = (P, f) => { const D = db().ch; P.byId = new Map(); for (const t of P.things) { t.bld = rec.id; t.f = f; const c = D[t.id]; if (c) { if (c.at) t.gone = 1; if (c.st) t.st = c.st; } P.byId.set(t.id, t); } const ids = byBld.get(rec.id); if (ids) for (const id of ids) { const c = D[id]; if (c.at.f !== f) continue; const t = wake(id, c); lay(t, P, c.at); } }; const B = db().build?.[rec.id]; if (F.lazy) F.woke = put; else { if (B?.length) editAll(F, B); F.forEach(put); } });
const roomFor = (P, x, z) => { const l = P.rooms.filter(q => x > q.x0 - .1 && x < q.x1 + .1 && z > q.z0 - .1 && z < q.z1 + .1), r = l.find(q => q.inner !== undefined) || l[0]; return r ? r.id : 0; };
function lay(t, P, at) { t.x = at.x; t.y = at.y; t.z = at.z; t.q = at.q || null; t.yaw = at.yaw || 0; t.bld = at.bld; t.f = at.f; t.gone = 0; t.room = roomFor(P, at.x, at.z); delete t.on; P.byId.set(t.id, t); if (!P.things.includes(t)) P.things.push(t); }
const hid = (t, o) => { for (const k in o) Object.defineProperty(t, k, { value: o[k], enumerable: false, writable: true, configurable: true }); return t; };
// a changed thing as a living object (one object for one id, always the same)
function wake(id, c) { let t = made.get(id); if (t) return t; t = { id, k: c.k, x: 0, y: 0, z: 0, yaw: 0, seed: hashOf(id), st: c.st }; for (const k of ['t1', 't2', 'own', 'goods', ...KEPT]) if (c[k] !== undefined) t[k] = c[k]; made.set(id, t); return t; }
// what is painted or written on it goes where it goes
const KEPT = ['pic', 'about', 'text'], kept = t => { const o = {}; for (const k of KEPT) if (t[k] !== undefined) o[k] = t[k]; return o; };
// who and what a building is, for filling its drawers
const ctx = new Map(); function about(t) { const b = bldOf(t.id.split('/')[0]) ?? t.bld; if (b === null || b === undefined) return { rich: .4, left: 1 }; let c = ctx.get(b); if (!c) { const r = recOf(b) || { rich: .5 }; ctx.set(b, c = { rich: r.rich ?? .5, folk: X.folkOf?.(b) || household(b, r.rich ?? .5), kind: r.kind }); if (ctx.size > 60) ctx.delete(ctx.keys().next().value); } let role; const F = t.room !== undefined && floorsOf.peek?.(b); if (F && F[t.f]) role = F[t.f].rooms[t.room]?.role; return { ...c, role, left: X.leftOver ? X.leftOver(b, c.kind, t) : 1 }; }
// what is in a thing: a list, made from the seed the first time and kept up to date after that
export function inside(t) { if (typeof t === 'string') t = get(t); if (!t || !KIND[t.k].in) return []; if (t.inner) return t.inner; index(); const D = db().ch, L = t.id[0] === 'n' && !t.full ? [] : contentsOf(t, about(t)), out = []; for (const e of L) { e.bld = t.bld; e.f = t.f; const c = D[e.id]; if (c) { if (c.at) continue; if (c.st) e.st = c.st; } hid(e, { box: t }); out.push(e); } hid(t, { inner: out }); const ids = byIn.get(t.id); if (ids) for (const id of ids) { const c = D[id], e = wake(id, c); Object.assign(e, { x: c.at.x || 0, y: c.at.y || 0, z: c.at.z || 0, q: c.at.q || null, slot: c.at.slot || 0, part: typeof c.at.slot === 'string' ? c.at.slot : null, in: t.id, bld: t.bld, f: t.f, gone: 0 }); hid(e, { box: t }); out.push(e); } return out; }
export function get(id) { if (typeof id !== 'string') return id; index(); const c = db().ch[id]; if (c && c.at) { if (c.at.gone) return null; const t = wake(id, c); if (c.at.bld !== undefined) { const P = floors(c.at.bld)[c.at.f]; return P?.byId.get(id) || t; } if (c.at.in) { const p = get(c.at.in); return p ? inside(p).find(e => e.id === id) || t : t; } if (c.at.x !== undefined) Object.assign(t, { x: c.at.x, y: c.at.y, z: c.at.z, q: c.at.q, yaw: c.at.yaw || 0 }); return t; }
  const i = id.lastIndexOf('/'); if (i > 0) { const p = get(id.slice(0, i)); return p ? inside(p).find(e => e.id === id) || null : null; } const b = bldOf(id); if (b === null) return made.get(id) || null; const F = floors(b), f1 = F.lazy && F[+id.split(':')[1]]; if (f1) { void f1.things; const t = f1.byId?.get(id); return t && !t.gone ? t : null; } for (const P of F) { const t = P.byId?.get(id); if (t && !t.gone) return t; } return null; }
// ---------- changes ----------
const rec = t => { t.city?.touch(); /* a copy of the city's own: from now on it is ours (view/street.js) */ const D = db().ch; return D[t.id] ||= { k: t.k, ...(t.t1 !== undefined ? { t1: t.t1 } : {}), ...(t.t2 !== undefined ? { t2: t.t2 } : {}), ...(t.goods !== undefined ? { goods: t.goods } : {}), ...kept(t), ...(t.st ? { st: t.st } : {}) }; };
export const ownerOf = t => { if (t.own !== undefined) return t.own; const b = bldOf(t.id); return b === null ? null : b; };
// something about it is different now: on, open, half eaten, dirty. The object itself keeps it, the save knows
export function mark(t, o) { const st = t.st ||= {}; for (const k in o) if (o[k] === undefined || o[k] === null) delete st[k]; else st[k] = o[k]; rec(t).st = st; Bus.emit('thing', { thing: t, changed: Object.keys(o) }); return t; }
const hooks = { off: [], on: [] }; export const onMove = (off, on) => { hooks.off.push(off); hooks.on.push(on); };
// takes it from wherever it is
function leave(t) { for (const f of hooks.off) f(t); const c = rec(t); if (!c.at && rooted.has(t.id)) { const y = rooted.get(t.id); cut(yards, y.cell, t.id); mixed.delete(y.cell); } place(t.id, c.at, cut); if (mixed.size) mixed.clear(); if (t.box) { const L = t.box.inner, i = L ? L.indexOf(t) : -1; if (i >= 0) L.splice(i, 1); hid(t, { box: null }); } else if (t.bld !== undefined && t.bld !== null) { const P = floorsOf.peek?.(t.bld)?.[t.f]; if (P) { const i = P.things.indexOf(t); if (i >= 0) P.things.splice(i, 1); P.byId?.delete(t.id); } } delete t.in; delete t.on; return c; }
// puts it somewhere. at as above. What stood on it comes along when it is lifted (see act.js)
export function move(t, at) { index(); made.set(t.id, t); if (ownerOf(t) !== null && t.own === undefined && t.id[0] !== 'n') { const b = bldOf(t.id); t.own = b; } const c = leave(t); if (t.own !== undefined) c.own = t.own; c.at = at; if (t.st) c.st = t.st; place(t.id, at, put); t.gone = at.gone ? 1 : 0; t.bld = null; t.f = 0; if (at.bld !== undefined) { const P = floors(at.bld)[at.f]; if (P) lay(t, P, at); } else if (at.in) { const p = get(at.in); if (p) { const L = inside(p); Object.assign(t, { x: at.x || 0, y: at.y || 0, z: at.z || 0, q: at.q || null, yaw: 0, slot: at.slot || 0, part: typeof at.slot === 'string' ? at.slot : null, in: p.id, bld: p.bld, f: p.f }); hid(t, { box: p }); if (!L.includes(t)) L.push(t); } } else if (at.x !== undefined) Object.assign(t, { x: at.x, y: at.y, z: at.z, q: at.q || null, yaw: at.yaw || 0 }); if (at.gone && t.id[0] === 'n' && !byIn.has(t.id)) { delete db().ch[t.id]; made.delete(t.id); } for (const f of hooks.on) f(t); return t; }
// back to where the seed has it; the plan is made again after this
export function asSeed(id) { index(); const c = db().ch[id]; if (!c) return; if (c.at) place(id, c.at, cut); made.delete(id); delete c.at; if (!c.st) delete db().ch[id]; }
export const destroy = (t, how) => { for (const e of t.inner ? t.inner.slice() : []) if (e.keepsafe) destroy(e, how); move(t, { gone: 1 }); Bus.emit('gonething', { thing: t, how }); };
// something new in the world
export function make(k, at, o = {}) { if (!KIND[k]) throw Error('no kind called ' + k); index(); const D = db(), id = 'n' + D.next++, t = { id, k, x: 0, y: 0, z: 0, yaw: 0, seed: hashOf(id, S.seed || 1) }; if (KIND[k].tints && KIND[k].tints.length > 1 && o.t1 === undefined && o.plain === undefined) t.t1 = KIND[k].tints[hashOf(id, 5) % KIND[k].tints.length]; for (const q of ['t1', 't2', 'st', 'own', 'full', 'goods', ...KEPT]) if (o[q] !== undefined) t[q] = o[q]; made.set(id, t); D.ch[id] = { k, ...(t.t1 !== undefined ? { t1: t.t1 } : {}), ...(t.t2 !== undefined ? { t2: t.t2 } : {}), ...kept(t), ...(t.st ? { st: t.st } : {}), ...(t.own !== undefined ? { own: t.own } : {}) }; return move(t, at); }
// ---------- pockets and bags ----------
// plain things are only counted (p.inv[k]); a thing with a story of its own (half full, damaged, holding something) is kept as itself, at: { bag: who }
export const bagAge = { in: null, out: null, plain: st => !Object.keys(st).length };      // use/fresh.js
const plain = t => !(t.st && !bagAge.plain(t.st)) && !(t.inner && KIND[t.k].in) && !KIND[t.k].in;
export function stow(who, t) { const p = Player(who); if (plain(t)) { const k = t.k; bagAge.in?.(who, t, (p.inv || {})[k] || 0); move(t, { gone: 1 }); (p.inv ||= {})[k] = (p.inv[k] || 0) + 1; } else move(t, { bag: p.id }); return t; }
export const bagOf = who => { const p = Player(who); index(); return [...(byWho.get(p.id) || [])].filter(id => db().ch[id]?.at?.bag).map(get).filter(Boolean); };
export const count = (who, k) => ((Player(who).inv || {})[k] || 0) + bagOf(who).filter(t => t.k === k).length;
export function give(who, k, n = 1) { const p = Player(who), inv = p.inv ||= {}; inv[k] = (inv[k] || 0) + n; if (n < 0 && inv[k] < 0) { let more = -inv[k]; for (const t of bagOf(who)) if (more && t.k === k) { destroy(t, 'used'); more--; } inv[k] = 0; } if (inv[k] <= 0) delete inv[k]; Bus.emit(n > 0 ? 'take' : 'put', { who: p.id, thing: { k }, n: Math.abs(n), from: null, owner: null }); return inv[k] || 0; }
// what everything on somebody weighs, in kilograms
export const load = who => { const p = Player(who); let kg = 0; for (const k in p.inv || {}) kg += (KIND[k]?.kg || 0) * p.inv[k]; for (const t of bagOf(who)) kg += weigh(t); return kg; };
export const weigh = t => { const d = KIND[t.k]; let kg = d.kg; if (d.in) for (const e of inside(t)) kg += weigh(e); return kg; };
export const handsFor = t => hands(t.k, { load: KIND[t.k].in ? weigh(t) - KIND[t.k].kg : 0 });
