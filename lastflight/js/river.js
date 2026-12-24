// The River Walk barge: forty seats, three miles an hour. The boat keeps to the river by itself, you keep it off the walls and choose how fast.
import { G, S, X, Bus, onStep, onFrame, clamp, lerp, damp, wrapA, hyp } from '../../engine/core.js';
import { In } from '../../engine/input.js';
import { Cars, Art } from '../../engine/contracts.js';
import { K } from '../../engine/city.js';
import { P, teleport } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { Crowd, FX } from '../../combat/index.js';
import { Deck } from './decks.js';
import { L, words } from './state.js';
import { HUD } from './hud.js';
import { Snd } from './snd.js';
import { one } from './crowds.js';
import { Stage } from './stage.js';
import { prop, unprop } from './effects.js';
import { mesh, box, bar, tube } from './kit.js';
import { Solid } from '../../engine/solid.js';
const { sin, cos, atan2, min, max, abs, random, PI } = Math, rnd = (a, b) => a + random() * (b - a), pick = a => a[Math.floor(random() * a.length)], V = Stage.prototype, H = PI / 2;
// ---------- the way: the loop downtown, then the old river north or south ----------
const line = n => { const p = K.Map_.rivers.find(r => r.name === n)?.P || [], o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
const arc = P0 => { const A = [0]; for (let i = 1; i < P0.length; i++) A.push(A[i - 1] + hyp(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1])); return { P: P0, A, L: A[A.length - 1] }; };
const along = (W, s) => { const A = W.A; let i = 1; while (i < A.length - 1 && A[i] < s) i++; const a = W.P[i - 1], b = W.P[i], l = A[i] - A[i - 1] || 1, u = (s - A[i - 1]) / l; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), atan2(b[0] - a[0], b[1] - a[1])]; };
export const River = {
  loop: null, way: null, branch: null, C: 0,
  build() { if (this.loop) return this; const W = arc(line('River Walk')), M = line('San Antonio River'), e = W.P[W.P.length - 1]; let k = 0, bd = 1e9; M.forEach((p, i) => { const d = hyp(p[0] - e[0], p[1] - e[1]); if (d < bd) { bd = d; k = i; } }); const up = M[k][1] < e[1] ? k : k - 1, down = M[k][1] < e[1] ? k + 1 : k; this.loop = W; this.north = [e, ...M.slice(max(0, up - 5), up + 1).reverse()]; this.south = [e, ...M.slice(down, down + 5)]; this.fork(null); return this; },
  fork(b) { this.branch = b; this.way = arc([...this.loop.P, ...(b === 'north' ? this.north : this.south).slice(1)]); this.C = this.loop.L; },
  // arcs of the stops
  get stops() { const C = this.C; return { dock: 468, b1: 546, cypress: 600, b2: 637, theater: 738, b3: 861, landing: 902, b4: 932, basin: 988, lock: C + 78, southdam: C + 100 }; },
  // how far the boat may go to a side: the loop downtown is narrow, the old river is wide
  half(s) { return s > this.C + 14 ? (this.branch === 'north' ? 3.15 : 5.7) : 3.15; }, moor(s) { return s > this.C + 14 && this.branch === 'south' ? 5.5 : 3.1; }, dir(s) { return along(this.way, s)[2]; },
  // a place on the bank: arc, side (+1 left bank going down, -1 right), how far from the middle
  bank(s, side = 1, off = 6.8) { const [x, z, a] = along(this.way, s); return { x: x + cos(a) * off * side, z: z - sin(a) * off * side, yaw: a - H * side }; }
};
export const Boat = {
  c: null, deck: null, s: 0, v: 0, off: 0, vo: 0, want: null, steering: 0, limit: 1e9, top: 3.3, hold: 0, bump: 0, wob: 0,
  launch(s0 = 468, off = 3.1) {
    this.end(); River.build(); X.noBarges = 1; for (const c of (X.barges || []).splice(0)) Cars.remove(c.id); const [x, z, a] = along(River.way, s0), c = this.c = { x: x + cos(a) * off, z: z - sin(a) * off, y: -7.9, yaw: a, roll: 0, v: 0, keepOld() { this.px = this.x; this.py = this.y; this.pz = this.z; this.pyaw = this.yaw; } }; c.keepOld(); const o = this.o = Art.get('veh_barge', { size: [2.7, 1.4, 8.5] }); o.rotation.order = 'YXZ'; o.traverse(m => { m.frustumCulled = false; }); (G.moving || G.root).add(o); this.s = s0; this.off = this.want = off; this.v = 0; this.limit = s0;
    const seats = []; for (let i = 0; i < 9; i++) for (const k of [-1, 1]) seats.push([k * .98, 2.45 - i * .6, -k * H, .02]); for (const u of [-.5, .1, .62]) seats.push([u, 3.05, PI, .02]); const st = []; for (let i = 0; i < 6; i++) for (const u of [-.3, .3]) st.push([u, 2.1 - i * .72, rnd(-1, 1)]);
    this.deck = new Deck(c, { y: .17, box: [-.98, -3.95, .98, 3.2], seats, stand: st, open: 1, gap: 1, spots: { helm: [.3, -3.3, 0], bow: [0, 2.1, 0], stern: [0, -2.6, PI], seat0: [-.98, 1.25, H, .02, 1], seat0b: [-.98, .65, H, .02, 1], seat1: [.98, .65, -H, .02, 1], seat2: [.98, -.55, -H, .02, 1], seat3: [-.98, -1.75, H, .02, 1], aisle: [0, 0, 0], paco: [-.5, -2.9, .6], rail: [.7, 2.6, H] } }); this.put(); return this;
  },
  put() { const c = this.c, [x, z, a] = along(River.way, this.s); c.keepOld(); const w = X.waterLevel(x, z); c.x = x + cos(a) * this.off; c.z = z - sin(a) * this.off; if (this.yaw === undefined || abs(wrapA(this.yaw - a)) > 1.2) this.yaw = a; c.yaw = this.yaw; c.y = (w ?? c.y) + sin(G.time * 1.25) * .014; c.v = this.v; c.roll = sin(G.time * .9) * .006 + this.vo * .02; },
  step(dt) {
    const c = this.c; if (!c) return; const D = this.deck, st = this.steering, idle = !st || P.frozen > 0 && !this.auto; let want = 0; if (this.hold > 0) this.hold -= dt; else if (st) want = this.top * (idle ? .45 : 1 + clamp(-In.mz, -.72, .36)); else if (this.auto) want = this.auto; else if (D.pin && D.me) want = .5; want = min(want, max(0, (this.limit - this.s) * .7)); this.v = damp(this.v, want, want > this.v ? .8 : 1.5, dt); this.s += this.v * dt;
    // sideways: you, the current, and the wish to be at the bank or in the middle
    const lim = River.half(this.s); this.wob += dt; let k = 0; if (st && !idle && abs(In.mx) > .15) { k = In.mx * -1.25; this.lazy = 0; } else { this.lazy = (this.lazy || 0) + dt; const goal = this.want ?? 0; k = this.want !== null || this.lazy > 1.6 ? clamp((goal - this.off) * .5, -.7, .7) : 0; } if (st && !idle) k += sin(this.wob * .5) * .32 * min(1, this.v); this.vo = damp(this.vo, k * min(1, .25 + this.v), 2.4, dt); this.off += this.vo * dt; if (abs(this.off) > lim) { const hit = abs(this.vo); this.off = clamp(this.off, -lim, lim); if (hit > .32 && this.want === null && this.bump <= 0) { this.bump = 3; Snd.play('thud', { v: .6 }); cam.shake = .35; this.v *= .5; Bus.emit('noise', { x: c.x, z: c.z, radius: 18, by: 'you', type: 'bump' }); if (random() < .5) L.stage?.bub({ w: 'paco', t: pick(['Wall, boss.', 'That\'s the wall.', 'It was there yesterday, too.']), sec: 2.4 }); } this.vo = 0; } if (this.bump > 0) this.bump -= dt;
    const [, , a] = along(River.way, this.s + 1.2); this.yaw = (this.yaw ?? a) + clamp(wrapA(a - this.vo * .16 * (1) - (this.yaw ?? a)), -.55 * dt, .55 * dt); this.put(); D.open = this.v < .15 && abs(this.off) > River.moor(this.s) - .5 ? 1 : 0; if (D.pin) { P.scenePose = P.scenePose && P.scenePose !== 'pushidle' ? P.scenePose : 'pushidle'; if (st && !idle) P.yaw = c.yaw; if (!st && !(P.frozen > 0) && abs(In.mx) + abs(In.mz) > .5) this.letGo(); } if (this.v > .4) { this.wake = (this.wake || 0) - dt; if (this.wake <= 0) { this.wake = .05; const [x, z] = D.w(rnd(-1.1, 1.1), -4.35), b = c.yaw + PI + rnd(-.5, .5); FX.add?.({ x, y: c.y + .04, z, vx: sin(b) * .5, vy: rnd(.1, .5), vz: cos(b) * .5, g: 2.4, life: .7, s: .035, s1: .06, c: [.86, .93, .95], a: .75, k: 1 }); } } Snd.bed?.('water', .18 + this.v * .1);
  },
  letGo() { this.deck.pin = null; if (P.scenePose === 'pushidle') P.scenePose = null; },
  take() { const D = this.deck; D.me = 1; D.pin = D.spots.helm; const [x, z] = D.w(.3, -3.3); teleport(x, z, this.c.yaw, D.fy); cam.yaw = this.c.yaw; cam.pitch = .2; },
  jump(s, off = 0) { this.s = s; this.off = off; this.want = abs(off) > 2 ? off : null; this.limit = s; this.v = 0; this.yaw = undefined; this.put(); },
  // people take the seats, then stand
  fill(n, mix, sit) { const D = this.deck; for (let i = 0; i < n; i++) { const s = D.free(), t = s ? null : D.free(D.stand); if (!s && !t || !s && sit && i > 24) break; const [x, z] = D.w(...(s || t)); const e = one(mix, x, z, 0, {}); if (!e) continue; e.script = 1; e.boat = 1; s ? D.sit(e, s, { act: pick(['sit', 'sit', 'sitphone', 'sit']) }) : D.standing(e); } },
  end() { this.deck?.end(); if (this.c) { if (P.scenePose === 'pushidle') P.scenePose = null; this.o?.removeFromParent(); this.o = null; } this.c = this.deck = null; this.steering = 0; this.auto = 0; this.hold = 0; X.noBarges = 0; }
};
Bus.on('strike', () => { Boat.end(); Works.clear(); }); onStep(dt => { if (!Boat.c || !L.on || G.menu) return; if (!Boat.deck.me && hyp(P.x - Boat.c.x, P.z - Boat.c.z) > 260) return Boat.end(); Boat.step(dt); }, 61);
onFrame((dt, a) => { const c = Boat.c, o = Boat.o; if (!c || !o) return; o.position.set(lerp(c.px, c.x, a), lerp(c.py, c.y, a) - .36, lerp(c.pz, c.z, a)); o.rotation.set(0, c.pyaw + wrapA(c.yaw - c.pyaw) * a, c.roll); const w = o.userData.parts?.steer; if (w) w.rotation.y = damp(w.rotation.y, Boat.steering ? In.mx * -.9 : 0, 6, dt); }, 44);
// ---------- what stands along the river: a lock with two gates, a landing of planks, the old boat in its cradle ----------
export const Works = {
  parts: [], gates: [], clear() { for (const p of this.parts) { p.m?.removeFromParent(); if (p.solid) Solid.remove(p.solid); } this.parts = []; this.gates = []; this.on = null; },
  // a block along the river from arc k0 to k1, between two distances from the middle, its top at y
  block(k0, k1, side, o0, o1, y, h, c) { const m = (k0 + k1) / 2, q = River.bank(m, side, (o0 + o1) / 2), a = River.dir(m), g = mesh([box(c, o1 - o0, h, k1 - k0, 0, -h / 2, 0), box(0xb8b0a0, o1 - o0 + .14, .14, k1 - k0 + .1, 0, -.02, 0)]); g.position.set(q.x, y, q.z); g.rotation.y = a; (G.moving || G.root).add(g); const solid = Solid.add({ x: q.x, z: q.z, hw: (o1 - o0) / 2, hd: (k1 - k0) / 2, c: cos(a), s: sin(a), y0: y - h, y1: y + .05, f: 1 }); this.parts.push({ m: g, solid }); return g; },
  gate(k, side, open) { const q = River.bank(k, side, 4.75), a = River.dir(k), W = 5, H0 = 3.1, l = [], D = 0x5b4630, E = 0x6d553a, I = 0x33363a; for (let i = 0; i < 9; i++) l.push(box(i % 2 ? D : E, W / 9 - .02, H0, .16, (i + .5) * W / 9, 0, 0)); for (const y of [-1.1, .2, 1.35]) l.push(box(0x4a3826, W, .24, .3, W / 2, y, .16)); l.push(bar(0x4a3826, [.2, -1.1, .2], [W - .2, 1.3, .2], .1), box(I, .3, H0 + .5, .34, 0, .2, 0), box(0x7a6243, W * 1.25, .26, .34, W * .42, H0 / 2 + .16, 0)); const g = mesh(l), w = X.waterLevel(q.x, q.z) ?? -7.8; g.position.set(q.x, w + .25, q.z); const shut = a + (side > 0 ? PI : 0) + (side > 0 ? .28 : -.28), wide = shut + side * -1.32 * (side > 0 ? 1 : 1); g.rotation.y = open ? wide : shut; (G.moving || G.root).add(g); this.parts.push({ m: g }); const G0 = { g, shut, wide, k: open ? 0 : 1 }; if (open) this.gates.push(G0); return G0; },
  build(way) {
    if (this.on === way) return; this.clear(); this.on = way; const C = River.C; if (way === 'north') { const q = River.bank(C + 78, 1, 0), y = (X.waterLevel(q.x, q.z) ?? -7.7) + .52, S0 = 0xa9a294; this.block(C + 56, C + 104, 1, 4.9, 9.4, y, 4.2, S0); this.block(C + 56, C + 104, -1, 4.9, 9.4, y, 4.2, S0); for (const s of [1, -1]) { this.gate(C + 62, s, 1); this.gate(C + 98, s, 0); }
      const w = River.bank(C + 68, 1, 6.1), g = mesh([tube(0x33363a, .07, .07, 1.05, 0, .52, 0), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; return bar(0xb03a2c, [cos(a) * .46, 1.06, sin(a) * .46], [cos(b) * .46, 1.06, sin(b) * .46], .035); }), ...[0, 1, 2, 3].map(i => bar(0xb03a2c, [0, 1.06, 0], [cos(i * 1.571) * .46, 1.06, sin(i * 1.571) * .46], .025))]); g.position.set(w.x, y, w.z); (G.moving || G.root).add(g); this.parts.push({ m: g }); this.wheel = g; }
    else { const q = River.bank(C + 100, 1, 0), y = (X.waterLevel(q.x, q.z) ?? -9.1) + .5; const g = this.block(C + 92, C + 108, 1, 6.9, 10.6, y, .34, 0x8a6b47); g.add(mesh([-1, 1].flatMap(s => [-7, -2.4, 2.4, 7].map(v => tube(0x5a4630, .16, .16, 3.4, s * 1.5, -.7, v))))); const b = River.bank(C + 90, 1, 17), o = Art.get('veh_barge', { size: [2.7, 1.4, 8.5], paint: [[.42, .27, .15], [.30, .19, .11]] }), Y = X.hgt(b.x, b.z); o.position.set(b.x, Y + .62, b.z); o.rotation.y = River.dir(C + 90) + .12; (G.moving || G.root).add(o); this.parts.push({ m: o, solid: Solid.add({ x: b.x, z: b.z, hw: 1.3, hd: 4.2, c: cos(o.rotation.y), s: sin(o.rotation.y), y0: Y, y1: Y + 1.9, f: 1 }) }); const cr = mesh([-2.6, 0, 2.6].flatMap(v => [box(0x7a5a38, 2.9, .2, .24, 0, .5, v), box(0x7a5a38, .2, .62, .24, -1.2, .3, v), box(0x7a5a38, .2, .62, .24, 1.2, .3, v), bar(0x7a5a38, [-1.3, .5, v], [-1.5, 1.2, v], .07), bar(0x7a5a38, [1.3, .5, v], [1.5, 1.2, v], .07)])); cr.position.set(b.x, Y, b.z); cr.rotation.y = o.rotation.y; (G.moving || G.root).add(cr); this.parts.push({ m: cr }); }
  }
};
// the gates swing shut while somebody turns the wheel
onStep(dt => { if (!Works.gates.length || !L.on) return; const st = L.stage, h = L.F.scene === 'lock' && Boat.s > River.C + 60 ? st?.heldK || 0 : 0; for (const q of Works.gates) { q.k = max(q.k, h); q.g.rotation.y = lerp(q.wide, q.shut, q.k * q.k * (3 - 2 * q.k)); } if (Works.wheel && P.scenePose === 'brace' && h > 0) Works.wheel.rotation.y += dt * 2.4; }, 63);
// ---------- the words of the script ----------
V.steer = function* (s) {
  const B = Boat, T = River.stops[s.to] ?? River.stops.basin, stop = ['landing', 'lock', 'southdam', 'dock'].includes(s.to), side = s.to === 'landing' ? 1 : s.to === 'lock' ? 1 : 1; if (!B.c) return; if (this.skip) { B.jump(T, stop ? River.moor(T) * side : 0); B.take(); B.letGo(); return; } if (s.t) this.course = s.t;
  if (!B.deck.pin || !B.deck.me) { let got = false; this.goal('Take the wheel', () => B.deck.at('helm'), 'boat'); this.offer('wheel', { label: 'Take the wheel', at: () => B.deck.at('helm'), r: 4.6, top: 8, act: () => { got = true; } }); yield () => got; this.offer('wheel'); this.goal(''); B.take(); if (!B.told) { B.told = 1; HUD.tip?.(In.using === 'touch' ? 'Left and right keep her off the walls, up and down for speed' : 'A and D keep her off the walls, W and S for speed'); } }
  this.goal(this.course || 'Down the river', () => { const [x, z] = along(River.way, T); return { x, z, y: B.c?.y }; }, 'boat'); B.steering = 1; B.want = null; B.limit = T; const near = max(14, B.top * 6); let load = 0, n = 0;
  for (; ;) { const d = T - B.s; if (stop && d < near) B.want = River.moor(T) * side; if (s.load && d < 18 && n < (s.hold ? 9 : 5) && (load -= this.dt) <= 0) { load = .9; n++; this.jumper(side); } if (d < (stop ? .8 : 2.2)) break; yield; }
  B.steering = 0; this.goal(''); B.limit = stop ? T : T + 16; if (s.hold) { B.hold = s.hold; for (let t = 0; t < s.hold; t += this.dt) { if (s.load && n < 12 && (load -= this.dt) <= 0) { load = .8; n++; this.jumper(side); } yield; } } if (s.to === 'landing') { yield .5; B.limit = T + 20; B.want = null; }
};
// somebody on the bank jumps for it
V.jumper = function (side = 1) { const D = Boat.deck, q = D.free(D.stand) || [rnd(-.5, .5), rnd(-2, 2), 0], [x, z] = D.w(side * rnd(4.6, 5.4), rnd(-2, 3)), e = one('fiesta', x, z, 0, {}); if (!e) return; e.script = 1; e.boat = 1; D.board(e, q[0], q[1], q[2], { act: pick(['idle', 'idle2', 'hold']) }); const r = D.on.get(e); if (r) r.fast = 1; L.F.picked = (L.F.picked || 0) + 1; };
// a man goes over the rail of the bridge above you
V.fallon = function* (s) { const e = this.body(s.w), D = Boat.deck; if (!e || !D) return; if (this.skip) { D.board(e, 0, 2.1, 0, { now: 1 }); return; } const x0 = e.x, y0 = e.y, z0 = e.z, T = Math.sqrt(2 * max(1, y0 - D.fy) / 9.8); e.script = 1; e.deck = D; e.act = 'fallback'; for (let t = 0; t < T; t += this.dt) { const q = D.at('bow'), k = t / T; e.x = lerp(x0, q.x, k); e.z = lerp(z0, q.z, k); e.y = e.py = y0 - 4.9 * t * t; e.fixed = 1; yield; } const q = D.at('bow'); e.x = q.x; e.z = q.z; e.y = D.fy; e.deck = null; e.loose = D; e.fixed = 0; Snd.play('bang', { x: q.x, z: q.z, v: 1 }); cam.shake = .8; Crowd.drops(e, 1e6); FX.pool?.(q.x, D.fy, q.z, 1); };
const either0 = V.either; V.either = function* (s, T) { if (!s.boat || !Boat.c || this.skip) return yield* either0.call(this, s, T); const B = Boat; B.want = null; B.limit = River.stops.basin; B.auto = 2.2; HUD.obj('The basin is ahead', null, 'boat'); yield () => B.s > River.stops.basin - 3; HUD.obj(''); const W = s.ways.filter(w => T.ok(w[3])); this.lock(); const A = HUD.ask(words(s.t), W.map(w => ({ t: words(w[2]) }))); yield () => A.got !== null; this.unlock(); B.auto = 0; const v = W[A.got][0]; River.fork(v); L.site.river?.(v); return v; };
void S;
