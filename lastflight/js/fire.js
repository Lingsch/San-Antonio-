// The West Side fire station: the ambulance in the open bay, the engine beside it, the crew's kitchen and bunks that are really in there. Runs to a house nearby, a kitchen on Zarzamora, Market Square, the hospital and a balcony three floors up.
import { S, X, hyp, lerp, clamp } from '../../engine/core.js';
import { City, Cars } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { Crowd } from '../../combat/index.js';
import { Site, SITES, snap } from './sites.js';
import { Leaves, own, put, clearLot } from './sets.js';
import { box, bar, tube } from './kit.js';
import { kerb, siteFor, nearest } from './police.js';
import { WORK } from './works.js';
import './works2.js'; import './river.js'; import './works3.js';
import { Stage } from './stage.js';
import { Snd } from './snd.js';
import { HUD } from './hud.js';
import { L, words } from './state.js';
const { sin, cos, PI, random, min } = Math, H = PI / 2, V = Stage.prototype, rnd = (a, b) => a + random() * (b - a);
const HOME = 225418080;
// ---------- the stretcher: in the back while the ambulance rolls, on its wheels behind it when it stands at a door ----------
class Gurney {
  constructor(s) { const l = [], c = 0xb8bec4, d = 0x2f3438; for (const u of [-.27, .27]) { l.push(bar(c, [u, .72, -.95], [u, .72, .95], .018), bar(c, [u, .2, -.62], [u, .72, .55], .016), bar(c, [u, .2, .62], [u, .72, -.55], .016)); for (const v of [-.66, .66]) l.push(tube(d, .075, .075, .04, u, .075, v, 0, 0, H), bar(c, [u, .1, v], [u, .22, v], .014)); l.push(bar(0xd8a02a, [u * 1.1, .92, -.45], [u * 1.1, .92, .35], .014), bar(0xd8a02a, [u * 1.1, .74, -.4], [u * 1.1, .92, -.4], .012), bar(0xd8a02a, [u * 1.1, .74, .3], [u * 1.1, .92, .3], .012)); } l.push(box(0x2a4a66, .54, .09, 1.9, 0, .78, 0), box(0xe9e7de, .42, .07, .32, 0, .85, .74), box(0xd8662a, .56, .02, .06, 0, .835, -.35), box(0xd8662a, .56, .02, .06, 0, .835, .2)); this.o = own(l, 0, 0, 0, { y: -50 }); this.s = s; this.at = null; this.who = null; this.in = 0; }
  // on the ground at x, z
  stand(x, z, yaw) { this.in = 0; this.x = x; this.z = z; this.yaw = yaw; this.y = X.hgt(x, z); }
  load(e) { if (!e) return; this.who = e; e.inCar = 1; e.fixed = 1; e.path = null; e.st = null; e.act = 'lie'; }
  drop() { const e = this.who; this.who = null; if (!e) return; e.inCar = null; e.pose0 = null; e.fixed = 0; const p = snap(this.x + cos(this.yaw) * .9, this.z - sin(this.yaw) * .9, P, { r: 4 }); if (p) { e.x = e.px = p[0]; e.z = e.pz = p[1]; } }
  step(dt) {
    const c = Cars.get(L.ride), m = this.o.m; if (this.roll > 0 && !this.in) { const k = min(this.roll, dt * 2.2); this.roll -= k; this.x -= sin(this.yaw) * k; this.z -= cos(this.yaw) * k; this.y = X.hgt(this.x, this.z); }
    if (this.in) { m.visible = !!c; if (c) { const s = sin(c.yaw), k = cos(c.yaw), q = -1.75; this.x = c.x + s * q; this.z = c.z + k * q; this.y = c.y + .2; this.yaw = c.yaw + PI; } } else m.visible = true;
    m.position.set(this.x, this.y, this.z); m.rotation.y = this.yaw; const e = this.who; if (e) { if (e.gone) { this.who = null; return; } if (e.dead && e.state !== 'turning') { this.drop(); return; } e.x = e.px = this.x; e.z = e.pz = this.z; e.y = this.y + .74; e.yaw = this.yaw; e.vx = e.vz = 0; e.face = null; e.hidden = this.in && !c ? 1 : 0; }
  }
}
function station() {
  const b = City.building(HOME) || nearest(-1744, 614, 60, /firehouse|warehouse|./), s = new Site({ key: 'fire', set: 'station', name: 'The West Side station', x: b.x, z: b.z, a: b.yaw || 0, w: b.w, d: b.d, id: b.id }), at = (n, q, yaw = 0, o) => s.spotW(n, q.x, q.z, (q.yaw || 0) + yaw, o), sub = (n, S1, k, o = {}) => { s.spots[n] = { fn: () => { if (!S1) return null; const q = S1.at(k); return q && { ...q, ...o }; }, x: S1?.x ?? s.x, z: S1?.z ?? s.z, yaw: 0 }; };
  const amb = [-16.4, 8.7], eng = [-11.2, 9.1]; s.many({ bay: [-13.8, 13.6, 0], kitchen: [-16.2, -13, PI], table: [-11.1, -8.9, PI], watch: [4.6, 5.9, PI], bunks: [5.7, -8.6, H], pole: [0, 1, 0], hose: [10.6, 4.7, PI], air: [-5.2, 4.6, PI], oxygen: [-14.3, 6.4, -H], bayL: [-19, 17.4, 0], bayR: [-12.6, 17.4, 0], back: [17.6, -17.6, 0], roof: [0, -8, 0], rig: [-16.4, 21, PI], car: [amb[0], amb[1], 0, { raw: 1 }] });
  // streets and addresses
  const pick = (x, z, r0, r1, k) => City.near(x, z, r1).filter(q => k.test(q.kind) && hyp(q.x - x, q.z - z) > r0 && q.w > 7 && q.d > 7 && q.w < 24).sort((p, q) => hyp(p.x - x, p.z - z) - hyp(q.x - x, q.z - z))[0], S1 = siteFor(pick(s.x, s.z, 380, 900, /^house/)), S2 = siteFor(pick(-4024, 339, 0, 300, /^house/)), er = siteFor(nearest(-1504, -526, 90, /ward/)), fl = siteFor(City.building(225458240) || nearest(-1394, 652, 160, /flats|apartment/));
  sub('fall', S1, 'porch'); sub('fallin', S1, 'front'); sub('kfire', S2, 'porch'); sub('kitchenfire', S2, 'kitchen'); sub('hydrant', S2, 'street'); sub('er', er, 'porch'); sub('erdoor', er, 'door'); at('street', kerb(s.x, s.z, null, 1, -1.8)); const mk = kerb(-1325, 150, /Commerce|Santa Rosa|San Saba|Dolorosa/, 1, -2.6); at('market', mk);
  // the balcony: on the end wall of the flats, the one side without stairs of its own
  const [ex, ez] = fl.w(-fl.W / 2 - .1, 1.5), Q = new Site({ key: 'flats', set: 'sub', name: '', x: ex, z: ez, a: fl.a - H, w: fl.D, d: 2 }), TOP = 6.35, foot = Q.w(0, 3.1), Y0 = () => X.hgt(foot[0], foot[1]); s.balc = { S: Q, u: 0, v: 0, top: TOP }; s.spotW('ladder', foot[0], foot[1], Q.a + PI, { raw: 1 }); s.spotW('balcony', foot[0], foot[1], Q.a + PI, { raw: 1 });
  s.spots.engine = { fn: () => { if (L.F?.scene === 'ladder') { const q = Q.w(-3.4, 8.3); return { x: q[0], z: q[1], yaw: Q.a + H, y: X.hgt(q[0], q[1]) }; } const q = s.w(eng[0] + 2.4, eng[1]); return { x: q[0], z: q[1], yaw: s.a - H, y: X.hgt(q[0], q[1]) + .02 }; }, x: s.x, z: s.z, yaw: 0 };
  s.spots.stretcher = { fn: () => { const g = s.gur; if (!g || g.in) { const c = Cars.get(L.ride); if (!c) { const q = s.w(-16.4, 4.4); return { x: q[0], z: q[1], yaw: s.a }; } const k = (c.s?.L || 6) / 2 + 1.3; return { x: c.x - sin(c.yaw) * k, z: c.z - cos(c.yaw) * k, yaw: c.yaw, y: X.hgt(c.x, c.z) }; } return { x: g.x + cos(g.yaw) * .95, z: g.z - sin(g.yaw) * .95, yaw: g.yaw - H, y: g.y }; }, x: s.x, z: s.z, yaw: 0 };
  s.exits = ['street']; s.out = {}; s.depts = [];
  s.open = scene => {
    s.built = 0; s.leaves = {}; const w = (u, v) => s.w(u, v), a = s.a, y = X.hgt(s.x, s.z); { const [x, z] = w(-6, 24); clearLot(x, z, 17); }
    const [bx, bz] = w(-16.4, 15.08); s.leaves.bay = new Leaves(bx, bz, a, 4, { kind: 'roll', h: 3.05, hp: 1500 });
    // the chain of the door, a desk with the speaker, hoses in a rack, air bottles
    const [cx, cz] = w(-14.1, 14.7), ch = []; for (let i = 0; i < 26; i++) ch.push(tube(0x9aa0a4, .016, .016, .07, 0, .5 + i * .1, 0)); own(ch, cx, cz, a); const [dx, dz] = w(4.6, 4.5); own([box(0x6a4a30, 1.9, .06, .8, 0, .76, 0), ...[-.85, .85].map(u => box(0x4a3422, .08, .76, .7, u, .38, 0)), box(0x2c3134, .42, .3, .24, -.5, .94, -.12), box(0x90989c, .3, .18, .02, -.5, .95, .01), box(0xe8e4d8, .34, .02, .26, .2, .8, .05), box(0xb03a2a, .3, .42, .12, .72, 1.02, -.2), tube(0xd8d4c8, .1, .1, .03, .72, 1.08, -.13, H)], dx, dz, a, { solids: [[0, 0, 1.9, .8, .8]] });
    const [hx, hz] = w(10.6, 3.7), hs = [box(0x8a9296, 3, .06, .5, 0, .3, 0), box(0x8a9296, 3, .06, .5, 0, 1, 0), box(0x8a9296, 3, .06, .5, 0, 1.7, 0), ...[-1.47, 1.47].flatMap(u => [-.22, .22].map(v => box(0x5a6266, .05, 1.95, .05, u, .97, v)))]; for (const [k, yy] of [.62, 1.32].entries()) for (let i = 0; i < 4; i++) hs.push(tube(i % 2 ? 0xd9c27a : 0xb8433a, .27, .27, .11, -1.05 + i * .7, yy, 0, 0, 0, H, 16), tube(0x3a3f44, .06, .06, .13, -1.05 + i * .7, yy, 0, 0, 0, H)); own(hs, hx, hz, a, { solids: [[0, 0, 3, 1.95, .5]] });
    const [ax, az] = w(-5.2, 3.75), as = [box(0x8a9296, 1.6, .5, .36, 0, .25, 0)]; for (let i = 0; i < 6; i++) as.push(tube(0xe0b82e, .09, .09, .5, -.62 + i * .25, .75, 0), tube(0x40464a, .03, .03, .1, -.62 + i * .25, 1.05, 0)); own(as, ax, az, a, { solids: [[0, 0, 1.6, 1, .36]] });
    // the engine: she is out when she is needed at the balcony
    if (S.lf?.part && S.lf.part !== 'job') { s.leaves.bay.set(1, 1); scene = 'bay'; } const E = w(...eng); s.e1 = put('veh_firetruck', E[0], E[1], a, { solid: 1 }); s.gur = new Gurney(s); if (!scene || scene === 'station' || scene === 'bay') { const A = w(...amb); if (scene !== 'bay' && !Cars.get(L.ride)) { const id = Cars.spawn('ambulance', A[0], A[1], a, { fuel: 80, own: 'story', paint: [.94, .93, .9], y: X.hgt(A[0], A[1]) + .05 }), c = Cars.get(id); if (c) { c.ride = 'ambulance'; L.ride = id; } } const q = w(-16.4, 4.5); s.gur.stand(q[0], q[1], a); } else s.gur.in = 1; void y;
    // the balcony, its railing and the ladder that leans on it
    const B = s.balc, F = B.S, yy = Y0(), [px, pz] = F.w(B.u, B.v), l = [box(0xc9c2b2, 6, .18, 1.5, 0, TOP - .09, .75), ...[-2.96, 2.96].map(u => box(0x3a3f44, .05, 1.02, 1.5, u, TOP + .51, .75)), box(0x3a3f44, 6, .06, .06, 0, TOP + 1.02, 1.47)]; for (let i = 0; i <= 30; i++) { const u = -3 + i * .2; if (u > -.5 && u < .5) continue; l.push(bar(0x3a3f44, [u, TOP, 1.47], [u, TOP + 1.02, 1.47], .011)); } for (const u of [-2.6, 2.6]) l.push(box(0xb8b0a0, .16, .5, 1.1, u, TOP - .4, .55)); l.push(box(0x4a5a66, 1.5, 2.1, .06, 1.2, TOP + 1.05, .04), box(0xf0c26a, 1.2, 1.7, .02, 1.2, TOP + 1.05, .08)); own(l, px, pz, F.a, { y: yy });
    const t = [0, TOP + .75, 1.62], f = [0, 0, 3.1 - .35], lad = []; for (const u of [-.24, .24]) lad.push(bar(0xd9a441, [u, f[1], f[2]], [u, t[1], t[2]], .032)); const N = 23; for (let i = 1; i < N; i++) { const k = i / N; lad.push(bar(0xb8bec4, [-.24, lerp(f[1], t[1], k), lerp(f[2], t[2], k)], [.24, lerp(f[1], t[1], k), lerp(f[2], t[2], k)], .017)); } own(lad, px, pz, F.a, { y: yy }); s.lad = { S: F, u: B.u, v: B.v, y: yy, f, t };
  };
  // the chain works at any time
  let going = 0; const chain = dt => { const D = s.leaves?.bay; if (!D || D.down) { X.prompts.delete('baydoor'); return; } if (going) { D.set(clamp(D.k + going * dt / 1.5, 0, 1)); if ((clk -= dt) < 0) { clk = .22; Snd.play('clack', { x: D.x, z: D.z, v: .35 }); } if (D.k <= 0 || D.k >= 1) going = 0; } const q = s.spots.bay, near = q && hyp(P.x - q.x, P.z - q.z) < 1.5 && !P.car && !L.stage?.offers.size && !(P.frozen > 0); if (near && !going) X.prompts.set('baydoor', [{ label: D.k > .5 ? 'Raise the bay door' : 'Bring the bay door down', icon: 'gate', d: .6, act: () => { going = D.k > .5 ? -1 : 1; } }]); else X.prompts.delete('baydoor'); }; let clk = 0;
  s.tick = dt => {
    chain(dt);
    const F = L.F?.scene, c = Cars.get(L.ride), g = s.gur; if (!g) return; g.step(dt);
    if (c && !g.in && (P.car === c || g.who && hyp(g.x - c.x, g.z - c.z) > 25)) { g.in = 1; g.roll = 0; } const E = s.at('er'); if (!P.car && g.in && c && c.speed < .4 && (F === 'stretcher' || F === 'sits') && E && hyp(E.x - c.x, E.z - c.z) < 60 && hyp(P.x - c.x, P.z - c.z) < 14) { const k = (c.s?.L || 6) / 2 + 1.5; g.stand(c.x - sin(c.yaw) * k, c.z - cos(c.yaw) * k, c.yaw + PI); Snd.play('metal', { x: g.x, z: g.z, v: .5 }); }
    if (s.e1) { const out = F === 'ladder'; if (out !== !!s.e1.away) { s.e1.away = out; s.e1.m.visible = !out; } }
    if (F === 'ladder' && !s.e2) { const B = s.balc.S, q = B.w(-1.5, 10.6); clearLot(q[0], q[1], 9); s.e2 = put('veh_firetruck', q[0], q[1], B.a + H, { solid: 1 }); s.up = []; for (let i = 0; i < 8; i++) { const p = B.w(s.balc.u + (i < 7 ? -2.5 + i * .78 : 2.4), s.balc.v + .5 + (i % 2) * .5), e = Crowd.one('person', p[0], p[1], B.a + rnd(-.5, .5), { mix: 'fiesta' }); if (!e) continue; Object.assign(e, { inCar: 1, script: 1, fixed: 1, safe: 1, keep: 1, key: e.key || 'up' + i, act: ['wave', 'shout', 'cower', 'handsup', 'wave', 'phone', 'shout', 'hug'][i] }); e.y = e.py = Y0() + TOP; e.spot0 = [p[0], p[1]]; s.up.push(e); } }
    if (F === 'ladder' && s.up) for (const e of s.up) { if (e.gone || !e.spot0) continue; e.x = e.px = e.spot0[0]; e.z = e.pz = e.spot0[1]; e.y = e.py = Y0() + TOP; e.vx = e.vz = 0; e.state = 'stand'; e.inCar = 1; }
  };
  return s;
}
SITES.station = () => station();
// ---------- people come down the ladder one at a time while you hold it ----------
const ladder0 = WORK.ladder; WORK.ladder = function* (s) {
  const D = this.site, G = D.lad; if (!G || this.skip) return yield* ladder0.call(this, s); const q = this.at('ladder'); this.goal(s.t, () => q, 'person'); let on = 0, n = 0, wait = 0; const A = G.S, pt = k => { const [x, z] = A.w(G.u, G.v + lerp(G.t[2], G.f[2], k) + .3); return [x, G.y + lerp(G.t[1] - .9, 0, k), z]; }, live = [], ask = () => this.offer('lad', { label: 'Hold the ladder', at: () => q, r: 2, top: 6, act: () => { on = 1; } }); ask();
  while (n < s.n) {
    if (on) { if (hyp(P.x - q.x, P.z - q.z) > 2.3 || P.hp <= 0) { on = 0; P.scenePose = null; ask(); } else { this.offers.delete('lad'); P.scenePose = 'brace'; P.yaw = A.a + PI; } }
    if (on && (wait -= this.dt) <= 0 && live.length < 3 && n + live.length < s.n) { wait = 1.5; let e = D.up?.shift(); if (e?.gone) e = null; e ||= Crowd.one('person', ...A.w(G.u, G.v + .8), 0, { mix: 'fiesta' }); if (e) { Object.assign(e, { inCar: 1, script: 1, fixed: 1, safe: 1, act: 'ladder' }); live.push({ e, k: 0 }); } }
    for (const m of live.slice()) { const { e } = m; if (e.gone || !e.alive) { live.splice(live.indexOf(m), 1); n++; continue; } if (on) m.k += this.dt / 4.6; const [x, y, z] = pt(clamp(m.k, 0, 1)); e.x = e.px = x; e.z = e.pz = z; e.y = y; e.yaw = A.a + PI; e.act = on ? 'ladder' : 'hold'; if (m.k >= 1) { live.splice(live.indexOf(m), 1); n++; Object.assign(e, { inCar: null, fixed: 0, safe: 0, act: null, lv: 0, keep: 0 }); if (/^up/.test(e.key || '')) e.key = null; HUD.obj(words(s.t) + ` (${n} of ${s.n})`, null, 'person'); Snd.play('clack', { x, z, v: .4 }); const t = this.at('engine') || q, w = snap(t.x + rnd(-3, 3), t.z + rnd(-2, 2), P, { r: 5 }); if (w) Crowd.send(e, w[0], w[1], { speed: 2.6, act: ['idle', 'cower', 'sitsad', 'hug'][n % 4] }); } }
    yield;
  }
  P.scenePose = null; this.offer('lad'); this.goal('');
};
// ---------- on the stretcher ----------
const care0 = WORK.care; WORK.care = function* (s, T) { const g = this.site.gur, last = s.steps?.some(q => /stretcher/i.test(q)); if (last && g && !this.skip) { const e = this.body(s.who); if (e) g.stand(e.x + 1.3, e.z + .2, e.yaw || 0); } yield* care0.call(this, s, T); if (last && g) { const e = this.body(s.who); if (this.skip) g.in = 1; g.load(e); Snd.play('metal', { v: .5 }); } };
const use0 = V.use; V.use = function* (s, T) { yield* use0.call(this, s, T); if (this.site?.gur && /stretcher|Push it out/i.test(s.t || '') && /Push/.test(s.label || '')) { const g = this.site.gur; if (/yard/.test(s.t)) { const q = this.at('back'); if (q) { g.in = 0; g.stand(q.x - sin(q.yaw) * -.6, q.z - cos(q.yaw) * -.6, q.yaw + PI); } } g.roll = /yard/.test(s.t) ? 3.2 : 5; } };
// ---------- two addresses at once: the board asks, then you drive ----------
const either1 = V.either; V.either = function* (s, T) { if (!s.drive || this.skip) return yield* either1.call(this, s, T); const W = s.ways.filter(w => T.ok(w[3])); this.askId = s.id; this.lock(); const A = HUD.ask(words(s.t), W.map(w => ({ t: words(w[2]), ic: 'car' }))); yield () => A.got !== null; this.unlock(); return W[A.got][0]; };
