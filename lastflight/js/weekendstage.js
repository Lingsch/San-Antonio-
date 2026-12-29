// The rest of the words of the stage: days, places, roads, nights, and the last seats.
import { G, S, X, Bus, esc, clamp, lerp, hyp, wrapA } from '../../engine/core.js';
import { cam } from '../../engine/cam.js';
import { City, Input, Cars, Cam } from '../../engine/contracts.js';
import { P, teleport, floorAt } from '../../engine/walk.js';
import { Time, arrive } from '../../engine/boot.js';
import { setWorld, Squares } from '../../engine/stream.js';
import { Traffic } from '../../engine/traffic.js';
import { nearestCar } from '../../engine/cars.js';
import { War, Crowd, Combat, W as ARMS, FX } from '../../combat/index.js';
import { Gate } from '../../combat/field.js';
import { K } from '../../engine/city.js';
import { passengerId, atPad, roster, manifest } from './manifest.js';
import { Stage } from './stage.js';
import { L, words, day, hourNow, BASE } from './state.js';
import { HUD, el } from './hud.js';
import { Snd } from './snd.js';
import { Site, snap, placeOf, roadPoint, siteOf, makeRoom } from './sites.js';
import { FXS, prop } from './effects.js';
import './effects2.js';
import { PLACES } from './places.js';
import { KIND } from '../../things/kinds/index.js';
import { slept } from './needs.js';
import { heroDress } from './dress.js';
import { itemOf, give, take, count, roll, lootOf, ITEM } from './items.js';
const { sin, cos, PI, random, min, max, atan2, abs } = Math, rnd = (a, b) => a + random() * (b - a), pick = a => a[Math.floor(random() * a.length)];
const V = Stage.prototype;

// ---------- being somewhere ----------
// waits until the ground is there. world: { past, stage } when the city itself has changed
V.travelTo = function* (x, z, yaw, world) { if (world && (world.past !== L.world.past || world.stage !== L.world.stage)) { Object.assign(L.world, world); setWorld(L.world); Traffic.mode = world.past ? 'calm' : 'dead'; } let done = false; teleport(x, z, yaw); arrive(x, z, yaw).then(() => { done = true; }, e => { console.error(e); done = true; }); yield () => done; War.field.fill(P.x, P.z); yield; yield; };
V.enterSite = function* (id, spot = 'front') { const q = placeOf(id, L); if (!q) return; this.site = q; q.anchor = null; const d = hyp(P.x - q.x, P.z - q.z), w = hyp(q.W, q.D) / 2; if (d > w + 40 || !Squares.size) { const p = q.spots[spot] || (q.id ? q.guess(spot) : null) || q, [fx, fz] = [p.x, p.z]; yield* this.travelTo(fx, fz, p.yaw !== undefined ? p.yaw : q.a + PI); q.got = {}; const r = q.at(spot); if (r) teleport(r.x, r.z, r.yaw ?? P.yaw, r.y); this.gather(); } else { q.got = {}; const r = q.at(spot), off = q.enter && r && hyp(P.x - r.x, P.z - r.z) > 45; if (r && (this.cameBy === id || off)) { if (P.car) { const c = P.car; Cars.leave('you', true); Object.assign(c, { x: r.x + 9, z: r.z + 6, px: r.x + 9, pz: r.z + 6, vx: 0, vz: 0 }); c.box?.(); } teleport(r.x, r.z, r.yaw ?? P.yaw, r.y); this.gather(); } } this.cameBy = null; X.placeReady?.(id); q.anchor = { x: P.x, z: P.z }; };
// your people, close to you
V.gather = function () { for (const e of this.followers()) { const p = snap(P.x + rnd(-1.8, 1.8), P.z + rnd(-1.8, 1.8), P, { r: 4 }) || [P.x + rnd(-1, 1), P.z + rnd(-1, 1)]; this.put(e, { x: p[0], z: p[1], yaw: P.yaw }); e.state = 'follow'; e.hidden = 0; } };
const SPOT = { work: 'home', home: 'porch', heb: 'line9', hebin: 'front', dome: 'street', church: 'street', pad: 'street' };
V.place = function* (s) {
  if (L.place === s.id && this.site === placeOf(s.id, L) && this.skip) return; const was = L.place; L.place = s.id; const same = { hebin: 'heb', heb: 'hebin' }[s.id] === was; if (this.skip) { this.site = placeOf(s.id, L); this.pending = s.id; return; } if (!same) { for (const e of Crowd.L.slice()) if (!e.follow) Crowd.drop(e); FXS.clear(); }
  const q = placeOf(s.id, L), en = q.enter && q.at(q.enter), far = hyp(P.x - q.x, P.z - q.z) > hyp(q.W, q.D) / 2 + 40 || en && hyp(P.x - en.x, P.z - en.z) > 45; if (far) { HUD.fade(1); this.lock(); yield .75; } yield* this.enterSite(s.id, SPOT[s.id] || 'front'); if (s.id === 'home') this.homeLights(); if (far) { HUD.fade(0); this.unlock(); } for (const id of ['kin']) if (s.id !== 'work' && this.kinHere(s.id)) this.cast({ id, at: s.id === 'home' ? 'kitchen' : 'you' });
};
// whoever you go home to is at home until the two of you leave; after that they are with you
V.kinHere = function (id) { if (id === 'home') return true; return !!L.F.kinout || this.who.get('kin')?.follow; };
V.day = function* (s) {
  const d = s.n, world = { past: 0, stage: s.stage ?? L.world.stage }; S.clock = (d - 1) * 1440 + s.hour * 60; L.F.day = d; if (this.skip) { this.pendingWorld = world; return; } this.lock(); HUD.uncard(); HUD.fade(1, words(s.a), words(s.b)); yield 1; this.bodies(); if (world.past !== L.world.past || world.stage !== L.world.stage) { FXS.clear(); let to = { x: P.x, z: P.z, yaw: P.yaw }; const q = s.at && placeOf(s.at, L); if (q && hyp(P.x - q.x, P.z - q.z) > hyp(q.W, q.D) / 2 + 40) { const f = q.spots[SPOT[s.at]] || (q.id ? q.guess(SPOT[s.at] || 'front') : null) || q; to = { x: f.x, z: f.z, yaw: f.yaw ?? q.a + PI }; this.cameBy = s.at; if (P.car) { const c = P.car; Cars.leave('you', true); c.keep = 0; } } yield* this.travelTo(to.x, to.z, to.yaw, world); this.gather(); if (this.site) this.site.got = {}; } S.dark = world.stage >= 2 || L.F.power === 0 ? 1 : 0; if (world.stage >= 2) L.F.power = 0; this.powerOut(!!S.dark); if (L.place === 'home') this.lamps(S.dark ? 'off' : s.hour > 18 ? 'on' : 'off'); yield 1.7; HUD.fade(0); yield .5; this.unlock(); L.save?.('day');
};
V.stage = function (s) { if (this.skip) { this.pendingWorld = { past: 0, stage: s.n }; return; } return function* () { if (L.world.past === 0 && L.world.stage === s.n) return; HUD.fade(1); this.lock(); yield .7; yield* this.travelTo(P.x, P.z, P.yaw, { past: 0, stage: s.n }); this.gather(); HUD.fade(0); this.unlock(); }.call(this); };
V.home = function () { };
V.homeLights = function () { this.lamps(S.dark ? 'off' : hourNow() > 17.5 || hourNow() < 7 ? 'on' : 'off'); };

// the lamps of the house: 'on' for the rooms people sit in, 'off' for all, 'candles' once the power is gone
V.lamps = function (m, site = L.home) { const p = site?.plan; if (!p) return; for (const t of p.things) { const d = KIND[t.k]; if (!d.lamp) continue; const flame = /candle|veladora|lantern/.test(t.k), main = /ceiling|chandelier|pendant/.test(t.k), day = /^(living|kitchen|dining|hall)/.test(p.rooms[t.room]?.kind || ''); if (/tv|screen/.test(t.k)) continue; const on = m === 'on' ? main && day || /lamp/.test(t.k) && day && t.seed % 2 : m === 'candles' ? flame && day : 0; (t.st ||= {}).on = on ? 1 : 0; } };
// no street in the whole city has power any more (things/use/power.js asks by the name of the area)
// a car that is yours for the way home: it stands at the curb, with the key in it
V.mine = function (s) { if (this.skip || L.ride && Cars.get(L.ride)?.ride) return; const r = K.Map_.roadNear(P.x, P.z, 80, e => e.k > 0 && !e.ramp); if (!r) return; const p = roadPoint(r, P.x, P.z), w = (r.e.hw || 4) * .5; for (const v of [6, -6, 11, -11, 0]) { const x = p.x + cos(p.dir) * w + sin(p.dir) * v, z = p.z - sin(p.dir) * w + cos(p.dir) * v; if (nearestCar(x, z, 2)) continue; const c = Cars.get(Cars.spawn(s.model, x, z, p.dir, { own: 'you', fuel: s.fuel || 40 })); if (c) { c.keep = 1; HUD.mark('mycar', { at: () => P.car || !L.traveling && L.place === 'home' || !Cars.get(c.id) ? null : { x: c.x, z: c.z }, ic: 'wheel', up: 2.2 }); } return; } };
V.powerOut = function (out) { const T = S.things ||= {}; T.dead = out ? new Proxy({}, { get: (o, k) => typeof k === 'string' && k !== 'toJSON' ? 1 : undefined }) : {}; };

// ---------- the road ----------
V.travel = function* (s, T, stops, runStop) {
  const dest = placeOf(s.to, L); if (this.skip) { L.place = s.to; this.site = dest; this.pending = s.to; return; }
  const goal = () => dest.got.gate || dest.got.road_ || (dest.got.road_ = (q => ({ x: q.x, z: q.z }))(s.to === 'home' ? (([x, z]) => ({ x, z }))(dest.w(0, dest.D / 2 + 4)) : (([x, z]) => ({ x, z }))(dest.w(0, dest.D / 2 + 10)))), D0 = max(60, hyp(P.x - goal().x, P.z - goal().z)); if (s.to !== 'home' || L.F.kinout) L.F.kinout = 1; this.goal(s.t, goal, s.to === 'home' ? 'home' : 'map'); L.traveling = 1; let skip = false; const btn = HUD.button('skip', 'Skip the trip', 'fast', () => { skip = true; }); const seen = new Set(); let R = null; try { R = City.route({ x: P.x, z: P.z }, goal(), s.foot ? 'foot' : 'car'); } catch (e) { } const rt = R && R.points && R.points.length > 1 ? R.points : [[P.x, P.z], [goal().x, goal().z]], cum = [0]; for (let i = 1; i < rt.length; i++) cum.push(cum[i - 1] + hyp(rt[i][0] - rt[i - 1][0], rt[i][1] - rt[i - 1][1])); const LEN = cum[cum.length - 1] || 1, atM = m => { m = clamp(m, 0, LEN); let i = 1; while (i < cum.length - 1 && cum[i] < m) i++; const t = (m - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), a = rt[i - 1], b = rt[i]; return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), yaw: atan2(b[0] - a[0], b[1] - a[1]) }; }, near = () => { let b = 0, bd = 1e9; for (let i = 0; i < rt.length; i++) { const d = hyp(rt[i][0] - P.x, rt[i][1] - P.z); if (d < bd) { bd = d; b = i; } } return cum[b]; };
  HUD.route = rt; if (s.radio) this.run(function* () { for (const t of s.radio) { yield rnd(6, 13); if (!L.traveling) return; yield* this.box({ kind: 'radio', name: 'Radio Bexar 98.6', t, soft: 1 }); } }.call(this), { bg: 1 });
  let cur = null; const byHouse = m => { let b = 1e9, best = m; for (let k = 0; k <= 160; k += 10) { if (m + k > LEN - 30) break; const q = atM(m + k); for (const h of City.near(q.x, q.z, 45, 'house')) { const d = hyp(h.x - q.x, h.z - q.z) - (h.d || 10) / 2 + k * .03; if (d < b) { b = d; best = m + k; } } } return best; };      // a burning house needs a house
  const stopAt = m => { const q = atM(m), site = new Site({ key: 'road', set: 'road', name: 'road', x: q.x, z: q.z, a: q.yaw, w: 12, d: 20 }); const r = K.Map_.roadNear(q.x, q.z, 40); if (r) { const p = roadPoint(r, q.x, q.z), side = 4.2; site.x = p.x + cos(p.dir) * side; site.z = p.z - sin(p.dir) * side; site.a = abs(wrapA(p.dir - q.yaw)) > PI / 2 ? p.dir + PI : p.dir; } site.spot('stop', 0, 0, 0); site.spot('stopfar', 3, 26, PI); site.spot('stopside', -1.35, .35, .5); site.spot('road', -4, 0, 0); return site; };
  const begin = (name, m) => { seen.add(name); if (name === 'smoke') m = byHouse(m); const site = stopAt(m), old = this.site_; this.site_ = site; const t = this.run(function* () { yield* runStop(name); }(), { bg: 1, stop: name }); cur = { name, site, t, old, m }; };
  const leave = () => { if (!cur) return; for (const id of [...this.opts.keys()]) this.close({ id }); this.site_ = cur.old; const c = cur; cur = null; for (const e of Crowd.L.slice()) if (!e.follow && hyp(e.x - P.x, e.z - P.z) > 50) Crowd.drop(e); this.hot = false; return c; };
  for (; ;) {
    const g = goal(), d = hyp(P.x - g.x, P.z - g.z); if (d < (s.to === 'home' ? 13 : 26)) break; const m = near();
    if (!cur) { const nx = stops.find(q => !seen.has(q[0])); if (nx && m >= nx[1] * LEN - 70) begin(nx[0], min(LEN - 12, m + 48 + (P.car ? P.car.speed * 3.5 : 0))); }
    else if (cur.t.done && !this.opts.size && !this.dead(26).length && hyp(P.x - cur.site.x, P.z - cur.site.z) > 24 || hyp(P.x - cur.site.x, P.z - cur.site.z) > 110 && m > cur.m) leave();
    if (skip) { skip = false; const nx = !cur && stops.find(q => !seen.has(q[0])); HUD.fade(1); this.lock(); yield .8; if (cur) { cur.t.done = true; for (const e of Crowd.L.slice()) if (!e.follow) Crowd.drop(e); FXS.clear(); leave(); } this.hot = false; const nn = stops.find(q => !seen.has(q[0])); if (nn) { const mm = nn[1] * LEN, q = atM(mm - 15); S.clock += LEN * (nn[1] - m / LEN) / 420; yield* this.travelTo(q.x, q.z, q.yaw); this.carAlong(q); this.gather(); begin(nn[0], mm); HUD.fade(0); this.unlock(); } else { const [x, z] = s.to === 'home' ? dest.w(0, dest.D / 2 + 6) : dest.w(0, dest.D / 2 + 16); S.clock += max(0, LEN - m) / 420; yield* this.travelTo(x, z, dest.a + PI); this.carAlong({ x, z, yaw: dest.a }); this.gather(); HUD.fade(0); this.unlock(); break; } }
    yield;
  }
  leave(); HUD.route = null; HUD.button('skip'); this.goal(''); L.traveling = 0; L.place = s.to; this.site = dest; dest.got = {}; dest.anchor = { x: P.x, z: P.z }; if (s.hour) this.hour({ h: s.hour }); if (P.car) { this.goal('Get out of the car', null, 'car'); yield () => !P.car; this.goal(''); } L.save?.('place');
};
// a car you sat in comes along
V.carAlong = function (q) { const c = P.car || L.ride && Cars.get(L.ride); if (!c || !c.s) return; const r = K.Map_.roadNear(q.x, q.z, 60); if (!r) return; const p = roadPoint(r, q.x, q.z); c.x = c.px = p.x + cos(p.dir) * 3; c.z = c.pz = p.z - sin(p.dir) * 3; c.yaw = c.pyaw = p.dir; c.y = c.py = X.hgt(c.x, c.z); c.vx = c.vz = c.w = 0; makeRoom(c); c.box(); if (P.car) { P.x = c.x; P.z = c.z; } };

// ---------- a stretch of time that is yours ----------
V.free = function* (s) {
  if (this.skip) return; let out = false; L.free = 1; const want = s.want || {}, b0 = this.boardsUp(), show = () => { const n = this.boardsUp() - b0; HUD.obj(words(s.t) + (want.boards ? ` (${min(want.boards, n)} of ${want.boards} boards)` : ''), null, s.until === 'car' ? 'car' : 'hammer'); }; const btn = HUD.button('free', s.until === 'car' ? 'Leave now' : 'Wait for the night', s.until === 'car' ? 'car' : 'moon', () => { out = true; }); let t = 0; for (; ;) { if ((t -= this.dt) <= 0) { t = .5; show(); } if (out || s.until === 'car' && P.car || typeof s.until === 'number' && hourNow() >= s.until && hourNow() < s.until + 6) break; yield; } HUD.button('free'); HUD.obj(''); L.free = 0; if (typeof s.until === 'number' && hourNow() < s.until) { HUD.fade(1); yield .8; this.hour({ h: s.until }); HUD.fade(0); yield .5; }
};
V.boardsUp = function () { let n = 0; for (const g of War.field.gates) if (g) n += g.boards || 0; return n; };
// one door or window, with your own hands
V.board = function* (s) { if (this.skip) { const g = this.gateNear(s.at); if (g && !g.boards) { g.boards = 2; g.bhp = g.bhp0; } return; } const g = this.gateNear(s.at); this.goal(s.t, s.at, 'hammer'); let n = 0; if (count(P, 'wood') < 4) { give(P, 'wood', 6); HUD.tally('Lumber × 6', 'wood'); } while (n < 2) { let ok = false, k = 0; this.offer('board', { label: n ? 'Another board' : 'Nail a board across', at: s.at, r: 2.2, top: 6, time: 1.7, ic: 'hammer', pose: 'hammer', tick: (u, dt) => { if ((k += dt) > .36) { k = 0; Snd.play('hammer', { v: .7 }); } }, act: () => { ok = true; } }); yield () => ok; n++; take(P, 'wood', 2); if (g) { g.boards = n; g.bhp = g.bhp0; g.keep?.(); for (const f of War.field.flows.values()) f.dirty = 1; } } this.offer('board'); this.goal(''); };
V.gateNear = function (at) { const q = this.at(at); if (!q) return null; let b = null, bd = 3.2; for (const g of War.field.gates) if (g) { const d = hyp(g.x - q.x, g.z - q.z); if (d < bd) { bd = d; b = g; } } return b; };
V.sleep = function* (s) { S.clock += s.h * 60; P.sta = 100; if (P.needs && !this.skip) { slept(s.h); P.hp = min(100, P.hp + 20); } if (this.skip) return; this.lock(); HUD.fade(1, 'You sleep', ''); yield 1.1; this.bodies(); yield 1.3; HUD.fade(0); this.unlock(); L.save?.('sleep'); };
V.feed = function () { if (P.needs) { P.needs.food = min(100, P.needs.food + 60); P.needs.joy = min(100, (P.needs.joy ?? 70) + 15); } };
V.count = function () { if (this.skip) return; const f = Object.entries(P.inv || {}).filter(([k]) => ITEM[k]?.fill).reduce((n, [, v]) => n + v, 0), w = count(P, 'water'); HUD.card('What there is', `${f} things to eat, ${w} bottles of water, ${count(P, 'wood')} pieces of lumber.`, 'note'); };
V.checkarms = function () { L.F.kept = (P.arms || []).map(a => ({ ...a })); P.arms = []; P.hand = { id: 'fists' }; if (!this.skip) HUD.tally('Your weapons are in the cage', 'lock'); };
V.armsback = function () { P.arms = [...(P.arms || []), ...(L.F.kept || [])]; L.F.kept = null; P.hand = P.arms.find(a => ARMS[a.id].c === 'gun') || P.arms[0] || { id: 'fists' }; if (!this.skip) { HUD.tally('You have your things back', 'lock'); HUD.hot.hand = 8; } };

// ---------- looking for things ----------
V.search = function* (s, T) {
  if (this.skip) return; const q = this.site, set = s.set ? s.set : null; let stops = []; if (set) { for (let i = 0; i < s.n + 1; i++) { const p = snap(P.x + rnd(-9, 9), P.z + rnd(-9, 9), P, { r: 6 }); if (p) { prop('prop_crate', p[0], p[1], { size: [1.1, .8, .8], tint: set === 'army' ? 0x5a6040 : 0x9a7a4a, yaw: rnd(0, 6) }); stops.push({ x: p[0], z: p[1], kind: set }); } } }
  else { const l = []; for (const [t, k] of [['shelffood', 1]]) for (let i = 0; i < 40; i++) { const p = this.at('aisle' + (3 + i % 3 * 2)) || P, r = snap(p.x + rnd(-13, 13), p.z + rnd(-9, 9), P, { r: 4 }); if (r && !l.some(o => hyp(o.x - r[0], o.z - r[1]) < 4.5)) l.push({ x: r[0], z: r[1], kind: i % 5 === 4 ? 'shelfmed' : 'shelffood' }); if (l.length > s.n + 3) break; } stops = l; }
  let n = 0; const show = () => HUD.obj(words(s.t) + ` (${n} of ${s.n})`, null, 'pack'); show(); stops.forEach((q, i) => { const key = 's' + i; HUD.mark(key, { at: q, ic: 'pack', opt: 1 }); this.offer(key, { label: 'Search', at: q, r: 2, top: 3, time: 1.1, snd: 'rustle', act: () => { this.offer(key); HUD.mark(key, null); n++; const got = roll(q.kind, random, 1.4); for (const [id, k] of got) { give(P, id, k); HUD.tally(ITEM[id].n + (k > 1 ? ' × ' + k : ''), ITEM[id].ic); } if (!got.length) HUD.tally('Nothing left', 'x'); Snd.play('pick', { v: .5 }); show(); } }); }); yield () => n >= s.n; stops.forEach((_, i) => { this.offer('s' + i); HUD.mark('s' + i, null); }); HUD.obj('');
};

// ---------- the parade: hundreds of them go by, and you keep still ----------
V.herd = function (s) {
  if (this.skip) return; const H = L.home, r = H.road(0), dir = r.yaw, A = { x: r.x - sin(dir) * 62, z: r.z - cos(dir) * 62 }, B = { x: r.x + sin(dir) * 62, z: r.z + cos(dir) * 62 }; S.dark = 1; Snd.bed('siren', 0); let n = 0; const most = Math.round(s.n * (G.low ? .45 : 1)), G_ = this.herd_ = { on: 1, L: [] };
  this.effects.push(dt => { if (!G_.on) return false; const live = G_.L.filter(e => !e.gone && e.alive); if (n < most && live.length < (G.low ? 90 : 190) && random() < dt * 5) { const k = 1 + Math.floor(random() * 4); for (let i = 0; i < k; i++) { const u = rnd(-5.5, 5.5), e = Crowd.one(random() < .02 ? 'brute' : 'walk', A.x + cos(dir) * u + rnd(-2, 2), A.z - sin(dir) * u + rnd(-2, 2), 0, {}); if (!e) continue; e.sp = rnd(.62, .95); e.lane = u; e.march = 1; e.brainz = 1; e.grp = -7; n++; G_.L.push(e); } } for (const e of live) if (hyp(e.x - B.x, e.z - B.z) < 5) Crowd.drop(e); if (random() < dt * 1.6 && live.length) Snd.play('groan' + Math.floor(rnd(0, 4)), { x: pick(live).x, z: pick(live).z, v: .5, r: 50 }); });
  Crowd.groups.set(-7, { id: -7, L: [], goal: e => { const ph = (e.x - A.x) * sin(dir) + (e.z - A.z) * cos(dir), t = min(124, ph + 9); return { x: A.x + sin(dir) * t + cos(dir) * e.lane, z: A.z + cos(dir) * t - sin(dir) * e.lane, speed: e.sp, r: .4 }; } }); this.herdT = s.sec;
};
V.herdend = function* () { if (this.skip) return; const H = this.herd_; if (!H) return; yield 6; H.on = 0; for (const e of H.L) if (!e.gone && e.alive && e.state !== 'hunt' && e.state !== 'beat') { if (hyp(e.x - P.x, e.z - P.z) > 22) Crowd.drop(e); } this.herd_ = null; };

// ---------- the last seats ----------
V.seats = function* (s) {
  if (this.skip) return L.F.seats_;
  // Reaching the helicopter ends the last sprint. Protect the party while
  // the player reads the names and the pilot confirms the boarding order.
  for (const e of Crowd.L.slice()) if (e.dead && e.alive) Crowd.drop(e);
  this.hot = false;
  const h = this.at('h'), fuel = !!L.F[s.second], read = () => roster(L.hero.first, this.followers(), h);
  const people = read(), ready = people.filter(p => !p.away);
  let result;
  if (ready.length <= s.n) result = manifest(people, [ready.map(p => p.id)], fuel, s.n);
  else {
    this.lock();
    document.exitPointerLock?.();
    const prev = Input.state?.freeMouse;
    if (Input.state) Input.state.freeMouse = true;
    const box = el('<div id="hSeats" class="live" role="dialog" aria-label="Choose passengers"></div>', document.getElementById('lf'));
    this.closeSeats = () => {
      box.remove();
      if (Input.state) Input.state.freeMouse = prev;
      this.closeSeats = null;
      this.unlock();
    };
    let first = null, on = new Set(ready.slice(0, s.n).map(p => p.id));
    const draw = (notice = '') => {
      const list = ready.filter(p => !first?.includes(p.id)), next = fuel && !first;
      const staying = list.filter(p => !on.has(p.id)).concat(people.filter(p => p.away));
      const prompt = next ? 'Choose the first group from ' + list.length + ' people.' :
        staying.length === 1 ? 'Staying behind: ' + esc(staying[0].n) :
        staying.length ? staying.length + ' people will stay behind.' : 'Everyone here has a seat.';
      box.innerHTML = '<header><h3>' + (first ? 'Return flight' : fuel ? 'First flight' : 'Last flight') +
        ' · ' + on.size + ' / ' + s.n + '</h3><p>' + (notice || prompt) + '</p></header>' +
        '<div class="passengers">' + list.map((p, i) =>
          '<button data-row="' + i + '" aria-pressed="' + on.has(p.id) + '" class="' + (on.has(p.id) ? 'on' : '') + '">' +
          esc(p.n) + '<span>' + (on.has(p.id) ? 'Board' : next ? 'Wait' : 'Stay') + '</span></button>').join('') + '</div>' +
        '<footer>' + (first ? '<button class="back">Back</button>' : '') +
        '<button class="ok" ' + (!on.size || on.size > s.n ? 'disabled' : '') + '>' +
        (next ? 'Choose return flight' : 'Confirm boarding') + '</button></footer>';
      for (const b of box.querySelectorAll('[data-row]')) b.onclick = () => {
        const id = list[b.dataset.row].id, scroll = box.querySelector('.passengers').scrollTop;
        if (!on.delete(id)) {
          if (on.size === s.n) return drawAt('Free a seat first.');
          on.add(id);
        }
        drawAt('');
        function drawAt(msg) {
          draw(msg);
          box.querySelector('.passengers').scrollTop = scroll;
          box.querySelectorAll('[data-row]')[b.dataset.row].focus({ preventScroll: true });
        }
      };
      if (first) box.querySelector('.back').onclick = () => { on = new Set(first); first = null; draw(); };
      box.querySelector('.ok').onclick = () => {
        if (!on.size || on.size > s.n) return;
        if (next) {
          first = [...on];
          on = new Set(ready.filter(p => !first.includes(p.id)).slice(0, s.n).map(p => p.id));
          draw();
          return;
        }
        const current = read(), available = current.filter(p => !p.away);
        retry = available.length !== ready.length || available.some((p, i) => p.id !== ready[i].id);
        if (retry) return;
        result = manifest(current, first ? [first, [...on]] : [[...on]], fuel, s.n);
      };
    };
    let retry = false;
    draw();
    yield () => !!result || retry;
    this.closeSeats();
    if (retry) return yield* this.seats(s);
  }
  L.F.seats_ = result;
  const { all, left, gave, returnTrip, aboard } = result;
  return { all, left, gave, returnTrip, aboard };
};
// it lifts off. you are in it, or you stand there and watch
// they come down first, then somebody gets out and counts
V.landed = function* (s) { if (this.skip) return; const f = this.effects.find(f => f.heli || f.h); if (!f) return; HUD.obj(words(s.t || 'Let them land'), null, 'heli'); let t = 0; yield () => { t += this.dt; return f.down || t > 24; }; yield .6; HUD.obj(''); };
// A monthly rescue supplies its own IDs. The storyteller passes a script step.
V.fly = function* (step) {
  if (this.skip) return;
  const monthly = Array.isArray(step);
  const trips = monthly ? [step] : L.F.seats_?.flights || [L.F.aboard?.map(String)];
  const pad = monthly ? null : this.at('h');
  let alreadyLeft = false;
  for (let i = 0; i < trips.length; i++) {
    const on = trips[i], aboard = !on || on.includes('you');
    let f = this.effects.find(q => q.heli && !q.go);
    if (!f && !monthly) {
      // A save at 'lift' has a manifest, but its helicopter is a transient effect.
      f = FXS.heli_(this, pad);
      f(13);
      this.cast({ id: 'pilot', at: 'ramp' });
    }
    if (!f) return;
    const last = i === trips.length - 1;
    yield* this.depart_(f, on, aboard, { monthly, last, alreadyLeft });
    if (!monthly) {
      f.end();
      this.effects.splice(this.effects.indexOf(f), 1);
    }
    if (!last) {
      alreadyLeft = aboard;
      this.lock();
      HUD.fade(1, 'Forty minutes later', 'The helicopter comes back.');
      yield 1;
      S.clock += 40;
      const back = FXS.heli_(this, pad);
      back(13);
      this.cast({ id: 'pilot', at: 'ramp' });
      yield 1.4;
      HUD.fade(0);
      this.unlock();
    }
  }
  P.unseen = 0;
};
V.depart_ = function* (f, on, aboard, { monthly, last, alreadyLeft }) {
  const h = f.heli, x = h.position.x, z = h.position.z;
  this.lock();
  if (aboard) { P.unseen = 1; P.x = x; P.z = z; }
  this.board_(f, on, aboard, !monthly && last && (aboard || alreadyLeft));
  if (!monthly && (!last || L.F.left || !aboard)) {
    for (const e of Crowd.L.slice()) if (e.dead && e.alive) Crowd.drop(e);
  }
  f.go = 1;
  HUD.show(false);
  Snd.music?.('title');
  const a = h.rotation.y, y0 = X.hgt(x, z), closeup = aboard || alreadyLeft;
  let cut = 0;
  for (let t = 0; t < (closeup ? 14.5 : 9); t += this.dt) {
    const hx = h.position.x, hy = h.position.y, hz = h.position.z; let c, to;
    if (!closeup) { c = [P.x - sin(a) * 3.2 + cos(a) * 1.1, 0, P.z - cos(a) * 3.2 - sin(a) * 1.1]; c[1] = X.hgt(c[0], c[2]) + 1.9; to = [hx, hy + 1.4, hz]; }
    // on board: first from the ground, then from in front of it, with the field and who is left on it going small below
    else if (t < 3.4) { c = [x - sin(a + 2.5) * 17, 0, z - cos(a + 2.5) * 17]; c[1] = X.hgt(c[0], c[2]) + 1.9; to = [hx, hy + 1.4, hz]; }
    // and at the end from beside the open door, with everybody in it
    else if (t > 9.4) { const w = (u, v) => [hx + u * cos(a) + v * sin(a), hz - u * sin(a) + v * cos(a)], k = (t - 9.4) / 5, q = w(4.3 + k * .5, 2.1 - k * .7), o = w(-.2, 0); c = [q[0], hy + 2.25, q[1]]; to = [o[0], hy + 1.62, o[1]]; }
    else { if (!monthly && last && !cut) { cut = 1; /* the sun is almost down when they look back */ const d0 = Math.floor(S.clock / 1440) * 1440; S.clock = max(S.clock, d0 + 19.45 * 60); for (let i = 0; i < (L.F.left ? 0 : 16); i++) { const b = i * 2.4, r = 9 + i * 1.7, q = snap(x + sin(b) * r, z + cos(b) * r, P, { r: 5 }); if (q) { const e = Crowd.one(i % 5 ? 'walk' : 'soldier', q[0], q[1], 0, { yaw: b + PI }); if (e) { e.horde = 1; e.seenT = 1; } } } } c = [hx + sin(a + .5) * 15, hy + 4.6, hz + cos(a + .5) * 15]; to = [hx * .8 + x * .2, hy * .8 + y0 * .2 + .6, hz * .8 + z * .2]; }
    cam.scene = { mode: 'scene', t: 9, time: .1, from: { x: c[0], y: c[1], z: c[2] }, at: { x: c[0], y: c[1], z: c[2] }, to: { x: to[0], y: to[1], z: to[2] } }; yield;
  }
  for (const e of this.aboard_ || []) Crowd.drop(e); this.aboard_ = null; cam.scene = null; HUD.show(true); this.unlock();
};
// everybody who goes takes a seat: whoever flies it in front, you beside the open door, the others on the benches
V.board_ = function (f, on, aboard, wave = aboard) {
  const D = f.deck, l = this.aboard_ = [], p = this.body('pilot'), followers = this.followers().filter(e => !e.gone && !e.animal);
  const bodies = new Map(followers.map(e => [passengerId(e), e]));
  const go = on ? on.filter(id => id !== 'you').map(id => bodies.get(id)).filter(Boolean) : followers;
  // whoever stays while you go doesn't run after you: they stand together at the edge of the H, between the lens and the helicopter, and wave
  if (wave && on) { const h = f.heli, a0 = h.rotation.y + 2.5 + PI; followers.filter(e => !go.includes(e) && atPad(e, h.position)).forEach((e, i) => { const b = a0 + (i % 2 ? 1 : -1) * (.3 + (i >> 1) * .22), r = 8.2 + (i % 3) * .8, q = snap(h.position.x + sin(b) * r, h.position.z + cos(b) * r, P, { r: 3 }); e.follow = 0; e.state = 'stand'; e.keep = 1; e.safe = 1; e.path = null; e.held = null; if (q) { const yaw = atan2(h.position.x - q[0], h.position.z - q[1]); this.put(e, { x: q[0], z: q[1], yaw }); } if (!e.animal) e.act = 'wave'; }); }
  if (!D) { for (const e of go) Crowd.drop(e); if (p) Crowd.drop(p); return; } if (p) { D.board(p, .5, 2.35, 0, { act: 'sit', up: -.2, now: 1 }); l.push(p); }
  if (aboard) { const e = Crowd.one('person', P.x, P.z, 0, { look: { ...heroDress(L.job, L.hero.g), ...L.hero.look }, name: '' }); if (e) { e.script = 1; e.keep = 1; e.safe = 1; D.sit(e, D.seats[0]); l.push(e); } }
  for (const e of go) { e.follow = 0; e.state = 'stand'; e.keep = 1; e.safe = 1; e.held = null; const s = D.free(); if (s && !e.animal) { D.sit(e, s); l.push(e); } else Crowd.drop(e); }
};
// the words that only some jobs use: until they have their own scene, the plainest version of each
// another floor of the same building. where the city can't build it (yet), the ground floor stands in
V.level = function* (s) { const D = this.site; D.floor = s.id === 'ground' || !L.floors ? null : s.id; PLACES[D.set]?.(D, D.floor); D.got = {}; if (L.floors) { if (!this.skip) { HUD.fade(1); this.lock(); yield .6; } const q = D.spots[s.at] || D.guess('door'); yield* this.wait_(Game_().world({ ...L.world, floor: D.floor }, q.x, q.z, q.yaw || 0)); if (!this.skip) { HUD.fade(0); this.unlock(); } } if (s.at) { const q = this.at(s.at); if (q) { D.anchor = { x: q.x, z: q.z }; teleport(q.x, q.z, q.yaw ?? P.yaw, q.y); } this.gather(); } };
V.wait_ = function* (p) { let done = false; p.then(() => { done = true; }, e => { console.error(e); done = true; }); yield () => done; }; const Game_ = () => L.game;
V.until = function* (s, T) { if (this.skip) return; let t = 0; yield () => { t += this.dt; return T.ok(s.c) || t > (s.t || 20); }; }; V.stream = function (s) { if (this.skip) return; const q = this.at(s.from) || P, g = this.at(s.to || 'far'); this.run(function* () { for (let i = 0; i < s.n; i++) { const e = Crowd.one(i < (s.dead || 0) ? 'walk' : 'person', q.x + rnd(-1, 1), q.z + rnd(-1, 1), .3, {}); if (e && !e.dead && g) { e.script = 1; Crowd.send(e, g.x + rnd(-2, 2), g.z + rnd(-2, 2), { speed: 3.2, then: () => Crowd.drop(e) }); } else if (e) e.horde = 1; yield rnd(.2, .7); } }(), { bg: 1 }); }; V.harm = function (s) { if (!this.skip) Combat.hurt({ to: P, dmg: s.n, type: 'blunt', dir: [0, 1] }); }; V.busturn = function (s) { return this.wave({ n: s.n || 3, at: 'you', r: 4 }); }; V.fallon = function* (s) { const e = this.body(s.w), q = this.at(s.at); if (e && q) { this.put(e, q); yield* this.turn({ w: s.w }); } }; V.steer = function* (s) { if (this.skip) { this.skipTo(s.to); return; } yield* this.go({ t: s.t || 'Keep going', at: s.to, r: 3 }); }; V.lead = function* (s) { if (this.skip) { this.skipTo(s.at); return; } yield* this.go({ t: s.t, at: s.at, r: 3 }); };
