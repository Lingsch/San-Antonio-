// The rest of the words of the stage: days, places, roads, nights, and the last seats.
import { G, S, X, Bus, clamp, lerp, hyp, wrapA } from '../../engine/core.js';
import { City, Input, Cars, Cam } from '../../engine/contracts.js';
import { P, teleport, floorAt } from '../../engine/walk.js';
import { Time, arrive } from '../../engine/boot.js';
import { setWorld, Squares } from '../../engine/stream.js';
import { Traffic } from '../../engine/traffic.js';
import { War, Crowd, Combat, W as ARMS, FX } from '../../combat/index.js';
import { Gate } from '../../combat/field.js';
import { K } from '../../engine/city.js';
import { Stage } from './stage.js';
import { L, words, day, hourNow, BASE } from './state.js';
import { HUD, el } from './hud.js';
import { Snd } from './snd.js';
import { Site, snap, placeOf, roadPoint, siteOf } from './sites.js';
import { FXS, prop } from './effects.js';
import { KIND } from '../../things/kinds/index.js';
import { itemOf, give, take, count, roll, lootOf, ITEM } from './items.js';
const { sin, cos, PI, random, min, max, atan2, abs } = Math, rnd = (a, b) => a + random() * (b - a), pick = a => a[Math.floor(random() * a.length)];
const V = Stage.prototype;

// ---------- being somewhere ----------
// waits until the ground is there. world: { past, stage } when the city itself has changed
V.travelTo = function* (x, z, yaw, world) { if (world && (world.past !== L.world.past || world.stage !== L.world.stage)) { Object.assign(L.world, world); setWorld(L.world); Traffic.mode = world.past ? 'calm' : 'dead'; } let done = false; teleport(x, z, yaw); arrive(x, z, yaw).then(() => { done = true; }, e => { console.error(e); done = true; }); yield () => done; War.field.fill(P.x, P.z); yield; yield; };
V.enterSite = function* (id, spot = 'front') { const q = placeOf(id, L); if (!q) return; this.site = q; q.anchor = null; const d = hyp(P.x - q.x, P.z - q.z), w = hyp(q.W, q.D) / 2; if (d > w + 40 || !Squares.size) { const p = q.spots[spot] || (q.id ? q.guess(spot) : null) || q, [fx, fz] = [p.x, p.z]; yield* this.travelTo(fx, fz, p.yaw !== undefined ? p.yaw : q.a + PI); q.got = {}; const r = q.at(spot); if (r) teleport(r.x, r.z, r.yaw ?? P.yaw, r.y); this.gather(); } else q.got = {}; q.anchor = { x: P.x, z: P.z }; };
// your people, close to you
V.gather = function () { for (const e of this.followers()) { const p = snap(P.x + rnd(-1.8, 1.8), P.z + rnd(-1.8, 1.8), P, { r: 4 }) || [P.x + rnd(-1, 1), P.z + rnd(-1, 1)]; this.put(e, { x: p[0], z: p[1], yaw: P.yaw }); e.state = 'follow'; e.hidden = 0; } };
V.place = function* (s) {
  if (L.place === s.id && this.site === placeOf(s.id, L) && this.skip) return; const was = L.place; L.place = s.id; const same = { hebin: 'heb', heb: 'hebin' }[s.id] === was; if (this.skip) { this.site = placeOf(s.id, L); this.pending = s.id; return; } if (!same) { for (const e of Crowd.L.slice()) if (!e.follow) Crowd.drop(e); FXS.clear(); }
  const q = placeOf(s.id, L), far = hyp(P.x - q.x, P.z - q.z) > hyp(q.W, q.D) / 2 + 40; if (far) { HUD.fade(1); this.lock(); yield .75; } yield* this.enterSite(s.id, { work: 'home', home: 'porch', heb: 'line9', hebin: 'front', dome: 'street', church: 'street', pad: 'street' }[s.id] || 'front'); if (s.id === 'home') this.homeLights(); if (far) { HUD.fade(0); this.unlock(); } for (const id of ['kin']) if (s.id !== 'work' && this.kinHere(s.id)) this.cast({ id, at: s.id === 'home' ? 'kitchen' : 'you' });
};
// whoever you go home to is at home until the two of you leave; after that they are with you
V.kinHere = function (id) { if (id === 'home') return true; return !!L.F.kinout || this.who.get('kin')?.follow; };
V.day = function* (s) {
  const d = s.n, world = { past: 0, stage: s.stage ?? L.world.stage }; S.clock = (d - 1) * 1440 + s.hour * 60; L.F.day = d; if (this.skip) { this.pendingWorld = world; return; } this.lock(); HUD.fade(1, words(s.a), words(s.b)); yield 1; this.bodies(); if (world.past !== L.world.past || world.stage !== L.world.stage) { FXS.clear(); yield* this.travelTo(P.x, P.z, P.yaw, world); this.gather(); if (this.site) this.site.got = {}; } S.dark = world.stage >= 2 || L.F.power === 0 ? 1 : 0; if (world.stage >= 2) L.F.power = 0; this.powerOut(!!S.dark); if (L.place === 'home') this.lamps(S.dark ? 'off' : s.hour > 18 ? 'on' : 'off'); yield 1.7; HUD.fade(0); yield .5; this.unlock(); L.save?.('day');
};
V.stage = function (s) { if (this.skip) { this.pendingWorld = { past: 0, stage: s.n }; return; } return function* () { if (L.world.past === 0 && L.world.stage === s.n) return; HUD.fade(1); this.lock(); yield .7; yield* this.travelTo(P.x, P.z, P.yaw, { past: 0, stage: s.n }); this.gather(); HUD.fade(0); this.unlock(); }.call(this); };
V.home = function () { };
V.homeLights = function () { this.lamps(S.dark ? 'off' : hourNow() > 17.5 || hourNow() < 7 ? 'on' : 'off'); };

// the lamps of the house: 'on' for the rooms people sit in, 'off' for all, 'candles' once the power is gone
V.lamps = function (m, site = L.home) { const p = site?.plan; if (!p) return; for (const t of p.things) { const d = KIND[t.k]; if (!d.lamp) continue; const flame = /candle|veladora|lantern/.test(t.k), main = /ceiling|chandelier|pendant/.test(t.k), day = /^(living|kitchen|dining|hall)/.test(p.rooms[t.room]?.kind || ''); if (/tv|screen/.test(t.k)) continue; const on = m === 'on' ? main && day || /lamp/.test(t.k) && day && t.seed % 2 : m === 'candles' ? flame && day : 0; (t.st ||= {}).on = on ? 1 : 0; } };
// no street in the whole city has power any more (things/use/power.js asks by the name of the area)
V.powerOut = function (out) { const T = S.things ||= {}; T.dead = out ? new Proxy({}, { get: (o, k) => typeof k === 'string' && k !== 'toJSON' ? 1 : undefined }) : {}; };

// ---------- the road ----------
V.travel = function* (s, T, stops, runStop) {
  const dest = placeOf(s.to, L); if (this.skip) { L.place = s.to; this.site = dest; this.pending = s.to; return; }
  const goal = () => dest.got.gate || dest.got.road_ || (dest.got.road_ = (q => ({ x: q.x, z: q.z }))(s.to === 'home' ? (([x, z]) => ({ x, z }))(dest.w(0, dest.D / 2 + 4)) : (([x, z]) => ({ x, z }))(dest.w(0, dest.D / 2 + 10)))), D0 = max(60, hyp(P.x - goal().x, P.z - goal().z)); if (s.to !== 'home' || L.F.kinout) L.F.kinout = 1; this.goal(s.t, goal, s.to === 'home' ? 'home' : 'map'); L.traveling = 1; let skip = false; const btn = HUD.button('skip', 'Skip the trip', 'fast', () => { skip = true; }); const seen = new Set(); let R = null; try { R = City.route({ x: P.x, z: P.z }, goal(), s.foot ? 'foot' : 'car'); } catch (e) { } const rt = R && R.points && R.points.length > 1 ? R.points : [[P.x, P.z], [goal().x, goal().z]], cum = [0]; for (let i = 1; i < rt.length; i++) cum.push(cum[i - 1] + hyp(rt[i][0] - rt[i - 1][0], rt[i][1] - rt[i - 1][1])); const LEN = cum[cum.length - 1] || 1, atM = m => { m = clamp(m, 0, LEN); let i = 1; while (i < cum.length - 1 && cum[i] < m) i++; const t = (m - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), a = rt[i - 1], b = rt[i]; return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), yaw: atan2(b[0] - a[0], b[1] - a[1]) }; }, near = () => { let b = 0, bd = 1e9; for (let i = 0; i < rt.length; i++) { const d = hyp(rt[i][0] - P.x, rt[i][1] - P.z); if (d < bd) { bd = d; b = i; } } return cum[b]; };
  HUD.route = rt; if (s.radio) this.run(function* () { for (const t of s.radio) { yield rnd(6, 13); if (!L.traveling) return; yield* this.box({ kind: 'radio', name: 'Radio Bexar 98.6', t, soft: 1 }); } }.call(this), { bg: 1 });
  let cur = null; const stopAt = m => { const q = atM(m), site = new Site({ key: 'road', set: 'road', name: 'road', x: q.x, z: q.z, a: q.yaw, w: 12, d: 20 }); const r = K.Map_.roadNear(q.x, q.z, 40); if (r) { const p = roadPoint(r, q.x, q.z), side = 4.2; site.x = p.x + cos(p.dir) * side; site.z = p.z - sin(p.dir) * side; site.a = abs(wrapA(p.dir - q.yaw)) > PI / 2 ? p.dir + PI : p.dir; } site.spot('stop', 0, 0, 0); site.spot('stopfar', 3, 26, PI); site.spot('road', -4, 0, 0); return site; };
  const begin = (name, m) => { seen.add(name); const site = stopAt(m), old = this.site_; this.site_ = site; const t = this.run(function* () { yield* runStop(name); }(), { bg: 1, stop: name }); cur = { name, site, t, old, m }; };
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
V.carAlong = function (q) { const c = P.car || L.ride && Cars.get(L.ride); if (!c || !c.s) return; const r = K.Map_.roadNear(q.x, q.z, 60); if (!r) return; const p = roadPoint(r, q.x, q.z); c.x = c.px = p.x + cos(p.dir) * 3; c.z = c.pz = p.z - sin(p.dir) * 3; c.yaw = c.pyaw = p.dir; c.y = c.py = X.hgt(c.x, c.z); c.vx = c.vz = c.w = 0; c.box(); if (P.car) { P.x = c.x; P.z = c.z; } };

// ---------- a stretch of time that is yours ----------
V.free = function* (s) {
  if (this.skip) return; let out = false; L.free = 1; const want = s.want || {}, b0 = this.boardsUp(), show = () => { const n = this.boardsUp() - b0; HUD.obj(words(s.t) + (want.boards ? ` (${min(want.boards, n)} of ${want.boards} boards)` : ''), null, s.until === 'car' ? 'car' : 'hammer'); }; const btn = HUD.button('free', s.until === 'car' ? 'Leave now' : 'Wait for the night', s.until === 'car' ? 'car' : 'moon', () => { out = true; }); let t = 0; for (; ;) { if ((t -= this.dt) <= 0) { t = .5; show(); } if (out || s.until === 'car' && P.car || typeof s.until === 'number' && hourNow() >= s.until && hourNow() < s.until + 6) break; yield; } HUD.button('free'); HUD.obj(''); L.free = 0; if (typeof s.until === 'number' && hourNow() < s.until) { HUD.fade(1); yield .8; this.hour({ h: s.until }); HUD.fade(0); yield .5; }
};
V.boardsUp = function () { let n = 0; for (const g of War.field.gates) if (g) n += g.boards || 0; return n; };
// one door or window, with your own hands
V.board = function* (s) { if (this.skip) { const g = this.gateNear(s.at); if (g && !g.boards) { g.boards = 2; g.bhp = g.bhp0; } return; } const g = this.gateNear(s.at); this.goal(s.t, s.at, 'hammer'); let n = 0; if (count(P, 'wood') < 4) { give(P, 'wood', 6); HUD.tally('Lumber × 6', 'wood'); } while (n < 2) { let ok = false, k = 0; this.offer('board', { label: n ? 'Another board' : 'Nail a board across', at: s.at, r: 2.2, top: 6, time: 1.7, ic: 'hammer', pose: 'hammer', tick: (u, dt) => { if ((k += dt) > .36) { k = 0; Snd.play('hammer', { v: .7 }); } }, act: () => { ok = true; } }); yield () => ok; n++; take(P, 'wood', 2); if (g) { g.boards = n; g.bhp = g.bhp0; g.keep?.(); for (const f of War.field.flows.values()) f.dirty = 1; } } this.offer('board'); this.goal(''); };
V.gateNear = function (at) { const q = this.at(at); if (!q) return null; let b = null, bd = 3.2; for (const g of War.field.gates) if (g) { const d = hyp(g.x - q.x, g.z - q.z); if (d < bd) { bd = d; b = g; } } return b; };
V.sleep = function* (s) { S.clock += s.h * 60; P.hp = min(100, P.hp + 45); P.sta = 100; if (P.needs) { P.needs.sleep = 100; P.needs.food = max(8, (P.needs.food ?? 100) - s.h * 2); P.needs.water = max(8, (P.needs.water ?? 100) - s.h * 2.6); } if (this.skip) return; this.lock(); HUD.fade(1, 'You sleep', ''); yield 1.1; this.bodies(); yield 1.3; HUD.fade(0); this.unlock(); L.save?.('sleep'); };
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
  if (this.skip) return L.F.seats_; const M = this.followers().map(e => ({ id: e.key || e.id, n: (e.name || 'Somebody').split(',')[0], e })); const me = { id: 'you', n: L.hero.first + ' (you)' }, all = [me, ...M]; if (all.length <= s.n) { L.F.seats_ = { all: 1 }; return { all: 1 }; } this.lock(); document.exitPointerLock?.(); Input.state && (Input.state.freeMouse = true); const on = new Set(all.slice(0, s.n).map(q => q.id)); const box = el('<div id="hSeats" class="live"></div>', document.getElementById('lf')); let done = false; const draw = () => { box.innerHTML = `<h3>${s.n} seats</h3><p>Choose who goes. The others stay with whoever stays.</p>` + all.map(q => `<button data-id="${q.id}" class="${on.has(q.id) ? 'on' : ''}">${q.n}<span>${on.has(q.id) ? 'Goes' : 'Stays'}</span></button>`).join('') + `<button class="ok" ${on.size > s.n ? 'disabled' : ''}>${on.size} of ${s.n} seats taken. That's everybody</button>`; for (const b of box.querySelectorAll('[data-id]')) b.onclick = () => { const id = b.dataset.id; on.has(id) ? on.delete(id) : on.size < s.n && on.add(id); draw(); }; box.querySelector('.ok').onclick = () => { done = true; }; }; draw(); yield () => done; box.remove(); Input.state && (Input.state.freeMouse = false); this.unlock(); const r = { all: 0, left: all.length - on.size, gave: on.has('you') ? 0 : 1 }; if (!r.left) r.all = 1; L.F.seats_ = r; L.F.aboard = [...on]; return r;
};
// the words that only some jobs use: until they have their own scene, the plainest version of each
V.level = function (s) { if (s.at) { const q = this.at(s.at); if (q) teleport(q.x, q.z, q.yaw ?? P.yaw, q.y); this.gather(); } }; V.until = function* (s) { if (this.skip) return; yield () => this.ok_?.(s.c) || true; }; V.stream = function (s) { if (this.skip) return; const q = this.at(s.from) || P, g = this.at(s.to || 'far'); this.run(function* () { for (let i = 0; i < s.n; i++) { const e = Crowd.one(i < (s.dead || 0) ? 'walk' : 'person', q.x + rnd(-1, 1), q.z + rnd(-1, 1), .3, {}); if (e && !e.dead && g) { e.script = 1; Crowd.send(e, g.x + rnd(-2, 2), g.z + rnd(-2, 2), { speed: 3.2, then: () => Crowd.drop(e) }); } else if (e) e.horde = 1; yield rnd(.2, .7); } }(), { bg: 1 }); }; V.harm = function (s) { if (!this.skip) Combat.hurt({ to: P, dmg: s.n, type: 'blunt', dir: [0, 1] }); }; V.busturn = function (s) { return this.wave({ n: s.n || 3, at: 'you', r: 4 }); }; V.fallon = function* (s) { const e = this.body(s.w), q = this.at(s.at); if (e && q) { this.put(e, q); yield* this.turn({ w: s.w }); } }; V.steer = function* (s) { if (this.skip) { this.skipTo(s.to); return; } yield* this.go({ t: s.t || 'Keep going', at: s.to, r: 3 }); }; V.lead = function* (s) { if (this.skip) { this.skipTo(s.at); return; } yield* this.go({ t: s.t, at: s.at, r: 3 }); };
