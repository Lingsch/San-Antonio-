// The contracts: every call one chat offers the others, each with a stand-in that works until its owner delivers.
// The owner fills in the real thing with own(Art, { get, has, icon, clip }, 'art'). Whatever isn't given keeps its stand-in.
// Everything is called at run time (Things.use(...)), so it doesn't matter who loads first. Change the Contracts tab first, then this file.
import * as THREE from './three.js';
import { G, S, X, Bus, rng, hashOf, cellOf, onStep, onFrame, fail, clamp, damp, turnTo, hyp, esc } from './core.js';
export { Bus };
export const own = (api, impl, by) => { for (const k in impl) { api[k] = impl[k]; (api._real ||= {})[k] = by; } return api; };
export const isReal = (api, k) => !!(api._real && api._real[k]);

// ------------------------------------------------------------------ who and what is standing about (used by everybody)
// Ents.add({ id, kind: 'person'|'dead'|'animal'|'car', x, y, z, yaw, r, h, hp, obj, ... }) puts something in the world; obj (an Object3D) is moved along with it
let auto = 1; export const Ents = { all: new Map(),
  add(e) { e.id ??= 'e' + auto++; e.y ??= City.hgt(e.x, e.z); e.yaw ??= 0; e.r ??= .32; e.h ??= 1.75; this.all.set(e.id, e); if (G.ents) G.ents.push(e); if (e.obj) { place(e.obj, e.x, e.y, e.z, e.yaw); (G.moving || G.root)?.add(e.obj); } return e; },
  get(id) { return this.all.get(id); },
  remove(id) { const e = this.all.get(id); if (!e) return; this.all.delete(id); e.gone = true; if (G.ents) { const i = G.ents.indexOf(e); if (i >= 0) G.ents.splice(i, 1); } if (e.obj) { e.obj.removeFromParent(); if (!e.keep) e.obj.traverse(o => { if (o.userData.mine) o.geometry?.dispose(); }); } },
  near(x, z, r, ok) { const l = []; for (const e of this.all.values()) if ((!ok || ok(e)) && (e.x - x) ** 2 + (e.z - z) ** 2 < r * r) l.push(e); return l.sort((a, b) => (a.x - x) ** 2 + (a.z - z) ** 2 - (b.x - x) ** 2 - (b.z - z) ** 2); }
};
export const place = (o, x, y, z, yaw) => { o.position.set(x, y, z); if (yaw !== undefined) o.rotation.y = yaw; };

// ------------------------------------------------------------------ Chat 1: engine (engine/city.js, stream.js, body.js, cam.js, input.js, cars.js, map.js, save.js fill these in)
export const City = {
  ready: false, hgt: () => 0,
  building: id => ({ id, kind: 'house', x: 0, z: 0, yaw: 0, w: 12, d: 9, floors: 1, y: 0, name: '', title: 'House', area: 'San Antonio', rich: .5 }),
  near: () => [], where: () => ({ area: 'San Antonio', street: '', near: '' }), find: () => [], route: (a, b) => ({ points: [[a.x, a.z], [b.x, b.z]], length: hyp(a.x - b.x, a.z - b.z) }), door: () => null
};
// Everything a player does goes through here, as plain data, so that a friend's computer can send the same call later
const verbs = {}; export const Act = {
  verb(name, fn) { verbs[name] = fn; },                       // the owner of a verb: Act.verb('use', (who, args) => ...)
  do(who, verb, args = {}) { const f = verbs[verb]; if (!f) { if (X.tell) X.tell('Nothing answers to "' + verb + '" yet'); return false; } try { const r = f(who, args); Bus.emit('act', { who, verb, args }); return r === undefined ? true : r; } catch (e) { fail('act ' + verb, e); return false; } },
  verbs: () => Object.keys(verbs)
};
export const Body = { add: spec => spec.id ?? 'b' + auto++, remove() {}, push() {}, get: () => null };
export const Cam = { mode() {}, now: () => 'third', look() {}, shake() {} };
export const Input = { map() {}, held: () => false, hit: () => false, release: () => false };
export const Cars = { spawn: () => null, enter: () => false, leave: () => false, near: () => [], get: () => null, remove() {} };
try { S.opts = { ...JSON.parse(localStorage.getItem('sa.opts') || '{}'), ...(S.opts || {}) }; } catch { /* no page about */ }
const sliders = new Map(); export const Slider = {
  add(o) { const had = S.opts?.[o.id]; sliders.set(o.id, { step: (o.max - o.min) / 20, group: 'Game', ...o, value: had ?? o.value }); return Slider.get(o.id); },
  get(id) { const o = sliders.get(id); return o ? o.value : undefined; }, set(id, v) { const o = sliders.get(id); if (!o) return; o.value = clamp(v, o.min, o.max); (S.opts ||= {})[id] = o.value; o.on?.(o.value); Bus.emit('slider', { id, value: o.value }); }, all: () => [...sliders.values()]
};
// Save.branch('things', { v: 1, fresh: () => ({...}), mend: (old, from) => ... }) gives your own part of the save, repaired if it is old
const branches = {}; export const Save = {
  branch(name, o = {}) { branches[name] = o; let b = S[name]; const v = o.v || 1; if (!b) { b = S[name] = o.fresh ? o.fresh() : {}; b.v = v; } else if ((b.v || 0) < v) { if (o.mend) b = S[name] = o.mend(b, b.v || 0) || b; b.v = v; } return b; },
  branches, async load() { return false; }, async store() { return false; }, async list() { return []; }, export: () => JSON.parse(JSON.stringify(S))
};

// ------------------------------------------------------------------ Chat 2: art
// Art.get(id, { size: [w, h, d], tint }) gives an Object3D in meters, base at y = 0, front to +z. Until the model exists: a box of the right size
const KIND_SIZE = {}, boxG = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), tone = id => { const h = hashOf(id); return new THREE.Color().setHSL((h % 360) / 360, .28, .55); };
export const standIn = (id, size = [.5, .5, .5], tint) => { const m = new THREE.Mesh(boxG, X.plainMat ? X.plainMat(tint ?? tone(id)) : new THREE.MeshBasicMaterial({ color: tint ?? tone(id) })); m.scale.set(size[0], size[1], size[2]); const g = new THREE.Group(); g.add(m); g.userData.standIn = id; return g; };
export const Art = {
  get: (id, o = {}) => standIn(id, o.size || KIND_SIZE[id] || [.5, .5, .5], o.tint), has: () => false, load: async () => null,
  icon(id) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#' + tone(id).getHexString(); g.beginPath(); g.roundRect(6, 6, 52, 52, 12); g.fill(); g.fillStyle = '#fff'; g.font = '800 22px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(id.replace(/^[a-z]+_/, '').slice(0, 2).toUpperCase(), 32, 34); return c.toDataURL(); },
  clip: () => null, size: (id, s) => { if (s) KIND_SIZE[id] = s; return KIND_SIZE[id]; }
};

// ------------------------------------------------------------------ Chat 3: rooms and objects
const lying = new Map(); export const Plan = {
  of(bld, floor = 0) { const b = typeof bld === 'object' ? bld : City.building(bld), w = b.w - .4, d = b.d - .4, h = 2.7; return { bld: b.id, floor, h, walls: [[-w / 2, d / 2, w / 2, d / 2, [{ id: 0, type: 'door', at: w / 2, w: 1.1, y0: 0, y1: 2.1 }]], [w / 2, d / 2, w / 2, -d / 2, []], [w / 2, -d / 2, -w / 2, -d / 2, []], [-w / 2, -d / 2, -w / 2, d / 2, []]].map(([x0, z0, x1, z1, open]) => ({ x0, z0, x1, z1, t: .2, out: true, open })), rooms: [{ id: 0, kind: 'room', x0: -w / 2, z0: -d / 2, x1: w / 2, z1: d / 2, ground: 'wood', wall: 'plaster' }], links: [], things: [] }; }
};
export const Things = {
  near(x, y, z, r) { const l = []; for (const t of lying.values()) { const a = t.at; if (a.x !== undefined && (a.x - x) ** 2 + (a.y - y) ** 2 + (a.z - z) ** 2 < r * r) l.push(t); } return l; },
  get: id => lying.get(id), use(who, id, verb = 'use') { const t = lying.get(id); if (t) Bus.emit('use', { who, thing: t, verb }); return !!t; },
  put(id, where) { const t = lying.get(id) || { id, k: id, at: {}, st: {} }; t.at = { ...where }; lying.set(id, t); if (!t.obj) { t.obj = Art.get(t.k); G.root?.add(t.obj); } if (where.x !== undefined) place(t.obj, where.x, where.y ?? City.hgt(where.x, where.z), where.z, 0); Bus.emit('put', { thing: t }); return t; },
  give(who, k, n = 1) { const p = Player(who), inv = p.inv ||= {}; inv[k] = (inv[k] || 0) + n; if (inv[k] <= 0) delete inv[k]; Bus.emit('take', { who, thing: { k }, n }); return inv[k] || 0; },
  inside: () => [], kind: k => ({ id: k, n: k, size: [.3, .3, .3], kg: 1, price: 1, uses: [], tags: [] })
};
export const Player = who => (S.players ||= [{ id: 'you' }]).find(p => p.id === who || p === who) || S.players[0];

// ------------------------------------------------------------------ Chat 4: combat and crowds
const PEOPLE = [0x9a6a4a, 0xc98f6a, 0x7a4f36, 0xe0b48e], WEAR = [0x2f5d7c, 0xa83a32, 0x3f6b46, 0xd9a441, 0x5a4a7a, 0xe9e2d0, 0x2b2f36, 0x8a4f2a];
export function boxPerson(seed, o = {}) { const r = rng(7, seed, 3), g = new THREE.Group(), skin = o.skin ?? r.pick(PEOPLE), top = o.top ?? r.pick(WEAR), low = o.low ?? r.pick([0x2b3a55, 0x3a3632, 0x5a5348, 0x23262b]), k = (o.h || r.range(1.58, 1.86)) / 1.75, part = (w, h, d, x, y, z, c, name) => { const m = standIn('p', [w, h, d], new THREE.Color(c)); m.position.set(x, y, z); m.name = name; g.add(m); return m; };
  part(.42, .56, .24, 0, .84, 0, top, 'body'); part(.23, .25, .24, 0, 1.45, 0, skin, 'head'); part(.25, .1, .26, 0, 1.66, -.01, o.hair ?? r.pick([0x1c1512, 0x3a2618, 0x6a4a2a, 0x8a8a88]), 'hair'); for (const s of [-1, 1]) { part(.17, .84, .19, s * .11, 0, 0, low, s < 0 ? 'legL' : 'legR'); part(.12, .58, .14, s * .28, .8, 0, top, s < 0 ? 'armL' : 'armR'); } g.scale.setScalar(k); g.userData.walk = 0;
  g.userData.tick = (dt, v) => { const u = g.userData; u.walk += dt * v * 3.6; const a = Math.sin(u.walk) * Math.min(1, v) * .55; for (const [n, q, y] of [['legL', a, .84], ['legR', -a, .84], ['armL', -a, .56], ['armR', a, .56]]) { const m = g.getObjectByName(n); m.rotation.x = q; m.position.z = -Math.sin(q) * y * .5; } }; return g; }
export const Combat = {
  strike(who, weapon) { const p = Player(who), l = Ents.near(p.x + Math.sin(p.yaw) * .9, p.z + Math.cos(p.yaw) * .9, 1.3, e => e.hp > 0 && e.id !== p.id); if (l[0]) this.hurt({ to: l[0].id, by: p.id, dmg: weapon?.dmg || 25, type: 'blunt', part: 'body' }); return l.length > 0; },
  fire(who, weapon, aim) { const p = Player(who), dx = aim ? aim.x - p.x : Math.sin(p.yaw), dz = aim ? aim.z - p.z : Math.cos(p.yaw), d = hyp(dx, dz) || 1; let best = null, bt = weapon?.range || 60; for (const e of Ents.all.values()) { if (!(e.hp > 0) || e.id === p.id) continue; const t = ((e.x - p.x) * dx + (e.z - p.z) * dz) / d, s = Math.abs((e.x - p.x) * dz - (e.z - p.z) * dx) / d; if (t > .4 && t < bt && s < (e.r || .35)) { bt = t; best = e; } } Bus.emit('noise', { x: p.x, z: p.z, radius: 120, by: p.id, type: 'shot' }); if (best) this.hurt({ to: best.id, by: p.id, dmg: weapon?.dmg || 40, type: 'shot', part: 'body' }); return best; },
  hurt(o) { const e = Ents.get(o.to) || (S.players || []).find(p => p.id === o.to); if (!e || e.hp === undefined) return; e.hp -= o.dmg; Bus.emit('hurt', { to: o.to, by: o.by, damage: o.dmg, part: o.part }); if (e.hp <= 0) { Bus.emit('died', { to: o.to, by: o.by }); if (Ents.get(o.to)) Ents.remove(o.to); } }
};
const goals = new Map(), flock = []; export const Crowd = {
  spawn(kind, n, x, z, r = 10) { const g = 'g' + auto++, q = rng(3, auto); for (let i = 0; i < n; i++) { const a = q() * 6.283, d = Math.sqrt(q()) * r; flock.push(Ents.add({ kind, group: g, x: x + Math.sin(a) * d, z: z + Math.cos(a) * d, yaw: q() * 6.283, hp: 60, speed: kind === 'dead' ? 1.1 : 1.35, obj: boxPerson(auto, kind === 'dead' ? { skin: 0x7f9a72, top: 0x54564a } : {}) })); } return g; },
  goal(group, fn) { goals.set(group, fn); }, count: () => flock.length, remove(group) { for (const e of flock.slice()) if (!group || e.group === group) { Ents.remove(e.id); flock.splice(flock.indexOf(e), 1); } }
};
onStep(dt => { if (isReal(Crowd, 'spawn')) return; for (const e of flock.slice()) { if (e.gone) { flock.splice(flock.indexOf(e), 1); continue; } const f = goals.get(e.group), g = f ? f(e) : (e.way ||= { x: e.x, z: e.z }); if (!f && hyp(e.x - g.x, e.z - g.z) < .6) { const r = rng(9, hashOf(e.id), Math.floor(G.time)); e.way = { x: e.x + r.range(-9, 9), z: e.z + r.range(-9, 9) }; } let v = 0; if (g) { const d = hyp(g.x - e.x, g.z - e.z); if (d > .5) { e.yaw = turnTo(e.yaw, Math.atan2(g.x - e.x, g.z - e.z), dt * 5); v = e.speed; e.x += Math.sin(e.yaw) * v * dt; e.z += Math.cos(e.yaw) * v * dt; X.pushOut?.(e, e.r); } } e.y = damp(e.y, City.hgt(e.x, e.z), 14, dt); place(e.obj, e.x, e.y, e.z, e.yaw); e.obj.userData.tick?.(dt, v); } }, 60);

// ------------------------------------------------------------------ Chat 5: people
const FIRST = ['Maria', 'José', 'Ana', 'Luis', 'Rosa', 'Carlos', 'Elena', 'Miguel', 'Linda', 'David', 'Patricia', 'James', 'Sandra', 'Robert', 'Teresa', 'Marcus', 'Denise', 'Hector', 'Grace', 'Omar'], LAST = ['Garza', 'Martinez', 'Johnson', 'Trevino', 'Cantu', 'Williams', 'Flores', 'Nguyen', 'Salinas', 'Miller', 'Reyes', 'Davis', 'Ybarra', 'Schmidt', 'Lozano'];
export const People = {
  make(seed, hints = {}) { const r = rng(11, seed), age = hints.age ?? r.int(19, 78); return { id: 'p' + seed, name: r.pick(FIRST) + ' ' + r.pick(LAST), age, look: { seed }, home: hints.home ?? null, work: null, kin: {}, temper: {}, likes: [], skills: {}, hp: 100, needs: {}, inv: {}, wear: {}, mind: {}, ...hints }; },
  of(bld) { const r = rng(12, bld), n = r.int(1, 4); return Array.from({ length: n }, (_, i) => this.make(hashOf(bld, i), { home: bld })); }, get: id => ({ ...People.make(+String(id).slice(1) || 1) }),
  spawn(id, x, z) { const p = typeof id === 'object' ? id : this.get(id); return Ents.add({ id: p.id, kind: 'person', person: p, name: p.name, x, z, hp: 100, obj: boxPerson(p.look?.seed ?? 1) }); }, at: () => null
};
export const Talk = {
  open(who, id) { const e = Ents.get(id), n = e?.name || e?.person?.name || 'Somebody'; return this.say(id, n + ' says hello.'); },
  say(id, text) { const e = Ents.get(id); let b = document.getElementById('standsay'); if (!b) { b = document.createElement('div'); b.id = 'standsay'; b.style.cssText = 'position:fixed;left:50%;bottom:18%;transform:translateX(-50%);max-width:min(560px,86vw);background:rgba(18,24,30,.86);color:#fff;font:600 17px/1.4 system-ui;padding:12px 18px;border-radius:12px;z-index:20'; document.body.append(b); } b.innerHTML = (e?.name ? '<b>' + esc(e.name) + '</b><br>' : '') + esc(text); b.hidden = false; clearTimeout(b.t); b.t = setTimeout(() => { b.hidden = true; }, 2400 + text.length * 55); Bus.emit('said', { who: id, to: 'you', topic: text }); }
};
export const Phone = { send(to, text) { (S.texts ||= []).push({ to, text, at: S.clock }); Bus.emit('text', { to, text }); }, ring() {} };
