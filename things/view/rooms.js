// Puts the inside of buildings into the city: rooms with everything in them near you, a simpler picture of them further off, nothing beyond.
// It takes the ground floors over from the engine's own (FLAGS.rooms), hangs inner doors, makes floors, stairs, walls and furniture solid, and lights the lamps.
import * as THREE from '../three.js';
import { G, S, X, Bus, onStep, onFrame, clamp, fail } from '../../engine/core.js';
import { City, Slider } from '../../engine/contracts.js';
import { Stream, Squares, doorSolid, dirtyProps } from '../../engine/stream.js';
import { Solid } from '../../engine/solid.js';
import { Lights } from '../../engine/light.js';
import { insideOf } from '../../engine/doors.js';
import { P as You } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { KIND } from '../kinds/index.js';
import { floorsOf, useMaker, raw } from '../plans/index.js';
import { seen } from '../plans/fill.js';
import { model, ready, standIn } from '../models/load.js';
import { MAT } from '../kinds/core.js';
import { Pile, takeOut, setLit } from './pile.js';
import { roomMat, liveMat, lightOf, ROOMS } from './mat.js';
import { drawFloor, railsOf, stepsOf } from './walls.js';
import { Glow } from './glow.js';
import { Goods, GOODS, isStock } from './goods.js';
import { letters } from './glyphs.js';
export const Houses = new Map();              // building id -> what stands of it
export const FAR = { get d() { return G.low ? 44 : 64; } }, NEAR = { d: 13 }; const LIFT = .045;
const hex = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
// what a model's two paints are multiplied by to get the colors this thing has: the first color of the kind is already in the model
export function tintOf(t) { if (t.st?.look) { if (!KIND[t.st.look]?.tints) return [null, null]; const a = hex(KIND[t.st.look].tints[0]), b = hex(t.st.col ?? 0xffffff); return [b.map((v, i) => Math.min(9, (v + .004) / (a[i] + .004))), null]; } const d = KIND[t.k]; let f1 = null, f2 = null; if (t.t1 !== undefined && d.tints && t.t1 !== d.tints[0]) { const a = hex(d.tints[0]), b = hex(t.t1); f1 = b.map((v, i) => Math.min(9, (v + .004) / (a[i] + .004))); } if (t.t2 !== undefined && d.tints2 && t.t2 !== d.tints2[0]) { const a = hex(d.tints2[0]), b = hex(t.t2); f2 = b.map((v, i) => Math.min(9, (v + .004) / (a[i] + .004))); } return [f1, f2]; }
const box = d => standIn(d.size, d.tints ? d.tints[0] : (MAT[d.mat] || MAT.wood).dust);
export const shapeOf = k => { const d = KIND[k]; return ready(d.model) ? model(d.model) : { geo: box(d), far: box(d), glass: null, farGlass: null, parts: [] }; };
const big = t => { const [w, h, d] = KIND[t.k].size; return !t.on ? Math.max(w, h, d) > .48 : Math.max(w, h, d) > .6; };
export const inner = { list: () => [], put: null };      // use/ says what is in a thing and draws it (state.js, live.js)
export const lamps = { on: () => 0 };         // use/power.js says which lamps burn, and how brightly
function add(g, gl, t, far, slot) { const m = shapeOf(t.st?.look || t.k), [f1, f2] = tintOf(t), o = { f1, f2, room: slot, id: t.id, lit: t.lit ?? 0, dirt: t.st?.dirt || 0, pitch: t.pitch }; const a = far ? m.far || m.geo : m.geo, b = far ? m.farGlass : m.glass; if (a) g.add(a, t.x, t.y, t.z, t.yaw, o); if (b) gl.add(b, t.x, t.y, t.z, t.yaw, o); if (t.text && d0(t.k).sign && !far) wording(g, t, slot); }
const d0 = k => KIND[k];
// the words on a sign: the first line is the number or the name, the others stand below it. Both sides
function wording(g, t, slot) { const S = KIND[t.k].sign, L = t.text.split('|').filter(Boolean), c = Math.cos(t.yaw), s = Math.sin(t.yaw); for (const e of [1, -1]) { const at = (x0, y0) => (u, v) => { const x = e * (x0 + u), z = e * S.z; return [t.x + x * c + z * s, t.y + y0 + v, t.z - x * s + z * c]; }, n = [e * s, 0, e * c], o = { room: slot, b: .2 }; if (L.length === 1 || !/^\d+$/.test(L[0])) letters(g, L.join(' '), at(0, S.y), n, S.h * .62, S.w * .92, 0xfbf6e8, o); else { letters(g, L[0], at(-S.w * .36, S.y), n, S.h * .74, S.w * .24, 0xfbf6e8, o); const m = L.slice(1), lh = Math.min(S.h * .24, S.h * .8 / m.length * .74); m.forEach((w, i) => letters(g, w, at(S.w * .14, S.y + ((m.length - 1) / 2 - i) * lh * 1.42), n, lh, S.w * .62, 0xfbf6e8, o)); } } }
const mesh = (pile, glass, h, light, far) => { const geo = pile.geometry(); if (!geo) return null; const m = new THREE.Mesh(geo, roomMat({ glass, far })); m.matrixAutoUpdate = false; m.userData.noShade = true; /* inside, only the room's own light counts: the sun's shadow picture need not know the furniture */ if (glass) m.renderOrder = 4; lightOf(m, light); h.g.add(m); m.updateMatrixWorld(true); return m; };
class House {
  constructor(B, q) { this.id = B.id; this.B = B; this.q = q; this.rec = City.building(B.id) || { id: B.id, kind: B.kind, x: B.x, z: B.z, rich: .5 }; this.rec = { ...this.rec, id: B.id }; this.floors = floorsOf(this.rec, X.folkOf?.(B.id)); const at = this.at = this.floors.frame || { x: B.x, z: B.z, a: B.a }; this.y = (B.y ?? X.hgt(B.x, B.z)) + LIFT; this.a = at.a; this.c = Math.cos(at.a); this.s = Math.sin(at.a); this.near = new Map(); this.doors = []; this.glow = []; this.lit = []; this.dim = 1;
    const g = this.g = new THREE.Group(); g.position.set(at.x, this.y, at.z); g.rotation.y = at.a; g.name = 'house ' + B.id; G.still.add(g); g.updateMatrixWorld(true); this.tall = !!this.floors.lazy; if (this.tall) { this.box = { ...this.floors[0].box }; /* passages from the doors of a crooked outline reach out of it */ for (const r of this.floors[0].rooms) if (r.pass) { this.box.x0 = Math.min(this.box.x0, r.x0); this.box.x1 = Math.max(this.box.x1, r.x1); this.box.z0 = Math.min(this.box.z0, r.z0); this.box.z1 = Math.max(this.box.z1, r.z1); } } else { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const P of this.floors) for (const r of P.rooms) { x0 = Math.min(x0, r.x0); x1 = Math.max(x1, r.x1); z0 = Math.min(z0, r.z0); z1 = Math.max(z1, r.z1); } this.box = { x0, z0, x1, z1 }; } this.own = true; this.home = !!this.floors[0]?.home || this.tall;
    // what is drawn and hardened together: a small house as a whole, a tall one floor by floor
    this.parts = (this.tall ? this.floors.map((_, f) => [f]) : [this.floors.map((_, f) => f)]).map(idx => ({ idx, far: null, farGlass: null, spans: null, cutKey: '', hard: 0, hung: 0, solids: [], doors: [], light: { list: Array.from({ length: ROOMS }, () => new THREE.Vector4(0, 0, 0, .3)) } })); }
  // the square was made again (Fiesta week begins, the world moves on): the house stands on with all its rooms, only what came with the square is new
  relink(B, q) { if (Math.abs((B.y ?? X.hgt(B.x, B.z)) + LIFT - this.y) > .01) return false; this.B = B; this.q = q; B.took = 1; B.units = []; this.orphan = 0; this.paned = this.skinned = 0; this.old = null; if (this.parts.some(p => p.hard)) { this.softenOld(); this.openGarage(); for (const w of this.floors[0].walls) if (w.out && !w.annex && (w.mine || w.open.some(o => o.made && o.type !== 'window'))) this.openOut(w); } this.outV = 0; for (const d of this.doors) { if (!q.doors.includes(d)) q.doors.push(d); doorSolid(d); } dirtyProps(); return true; }
  to(x, z) { const dx = x - this.at.x, dz = z - this.at.z; return [dx * this.c - dz * this.s, dx * this.s + dz * this.c]; } from(u, v) { return [this.at.x + u * this.c + v * this.s, this.at.z - u * this.s + v * this.c]; }
  away(x, z) { const [u, v] = this.to(x, z), b = this.box, a = Math.max(b.x0 - u, u - b.x1, 0), c = Math.max(b.z0 - v, v - b.z1, 0); return Math.hypot(a, c); }
  part(f) { return this.tall ? this.parts[f] : this.parts[0]; } get hard() { return this.parts[0].hard; }
  slot = (q, f = 0) => ((this.tall ? 0 : f * 12) + (q ? q.id : 0)) % ROOMS;
  // which parts matter from here: the floor you are on and its neighbors, from outside the ground floor. yy: your feet above the house's ground
  wanted(yy, d) { if (!this.tall) return this.parts; if (d > 1.5) return yy < 5 ? [this.parts[0]] : this.parts.filter(p => Math.abs(this.floors[p.idx[0]].y - yy) < 5).slice(0, 2); return this.parts.filter(p => { const P = this.floors[p.idx[0]]; return P.y - yy - 1.8 < 2.6 && yy - (P.y + P.h) < 1.2; }); }
  // everything in one simple mesh, for looking in through the windows. thin: only the stairwell, for the floors above and below you
  drawFar(p, thin = 0) { run(this.farSteps(p, thin)); }
  *farSteps(p, thin = 0) {
    if (p.far || p.farGlass || p.none) return;
    yield* this.shineSteps(0, p); yield 'light'; if (this.gone) return;
    const g = new Pile(6000), gl = new Pile(400), R = new Map();
    let bit = 0;
    for (const f of p.idx) {
      const P = this.floors[f], by = new Map();
      for (const t of P.things) if (!t.gone && big(t)) (by.get(t.room) || by.set(t.room, []).get(t.room)).push(t);
      for (const q of P.rooms) {
        if (thin && !q.well) continue;
        const a = g.k, b = gl.k, shelves = [];
        drawFloor(g, P, { y: P.y, h: P.h, own: this.own, lite: 1, slot: r => this.slot(r, f), above: this.above(f), only: r => r === q });
        for (const t of by.get(q.id) || []) {
          if (inner.put && isStock(t)) shelves.push(t);
          else add(g, gl, { ...t, y: t.y + P.y }, 1, this.slot(q, f));
        }
        inner.extra?.(this, f, q, g, gl, this.slot(q, f), 1);
        R.set(f * 1000 + q.id, [a, g.k - a, b, gl.k - b]);
        // The detailed room excludes all stock. Retain each existing low-detail
        // fixture independently until its own stocked mesh takes over.
        for (const t of shelves) {
          const x = g.k, y = gl.k;
          add(g, gl, { ...t, y: t.y + P.y }, 1, this.slot(q, f));
          R.set(t, [x, g.k - x, y, gl.k - y]);
          if (g.k - bit > 9000) { bit = g.k; yield 'far'; if (this.gone) return; }
        }
        if (g.k - bit > 9000) { bit = g.k; yield 'far'; if (this.gone) return; }
      }
    }
    yield 'far'; if (this.gone || p.far) return;
    p.spans = R; p.thin = thin;
    p.far = mesh(g, 0, this, p.light, 1); p.farGlass = mesh(gl, 1, this, p.light, 1);
    p.none = !p.far && !p.farGlass;
    for (const o of [p.far, p.farGlass]) if (o) o.userData.ix = o.geometry.index.array.slice();
    p.cutKey = ''; if (this.near.size || this.goods?.length) cutFar(this, p, true);
    G.built++;
  }
  above(f) { const P = this.floors[f]; return P.lidholes || (this.tall ? null : this.floors[f + 1]?.holes); }
  // which lamps burn, and what that does to every room. Cheap when nothing has changed
  shine(force, only) { run(this.shineSteps(force, only)); }
  *shineSteps(force, only) { if (!this.floors.length) return; for (const p of only ? [only] : this.parts) { if (this.tall && !only && !p.hard && !p.far) continue; for (const f of p.idx) { const P = this.floors[f], L = P.lamps && P.lamps.n === P.things.length ? P.lamps : (P.lamps = Object.assign(P.things.filter(t => KIND[t.k].lamp), { n: P.things.length })); let key = ''; for (const t of L) if (!t.gone) { t.lit = lamps.on(this, P, t); if (t.lit) key += t.id.slice(-6) + (t.lit < 1 ? t.lit : '') + ','; } if (key === this.lit[f] && !force) continue; const was = this.lit[f]; this.lit[f] = key; const g = this.glow[f] ||= new Glow(P, this.tall); yield* g.steps(L.filter(t => t.lit && !t.gone).map(t => [t, t.lit]), this.tall ? r => this.near.has(f * 1000 + r.q.id) : null); if (this.gone || this.glow[f] !== g) return; for (const r of g.R) p.light.list[this.slot(r.q, f)].set(...r.avg); if (was !== undefined) for (const m of this.near.values()) if (m.f === f) for (const t of L) if (t.room === m.q.id) { m.solid && setLit(m.solid.geometry, t.id, t.lit ? 1 : 0); m.glass && setLit(m.glass.geometry, t.id, t.lit ? 1 : 0); } } } }
  // one room with every last thing in it
  drawRoom(f, q) { run(this.roomSteps(f, q)); return this.near.get(f * 1000 + q.id); }
  *roomSteps(f, q) { const key = f * 1000 + q.id, P = this.floors[f], g = new Pile(12000), gl = new Pile(1200), only = r => r === q; let bit = 0; yield* this.shineSteps(0, this.part(f)); if (this.gone) return; if (this.tall) this.glow[f].one(q); drawFloor(g, P, { y: P.y, h: P.h, own: this.own, slot: r => this.slot(r, f), above: this.above(f), only }); for (const t of P.things) if (t.room === q.id && !t.gone && !t.live && !(inner.put && isStock(t))) { add(g, gl, t.y || P.y ? { ...t, y: t.y + P.y } : t, 0, this.slot(q, f)); if (inner.put && (seen(t.k) || t.st?.liq) && !isStock(t)) for (const e of inner.list(t)) inner.put(g, gl, t, e, P.y, this.slot(q, f)); if (g.k - bit > 14000) { bit = g.k; yield 'room'; if (this.gone) return; } } inner.extra?.(this, f, q, g, gl, this.slot(q, f), 0); yield 'room'; if (this.gone || !this.glow[f]) return; this.dropRoom(key); const L = { tex: this.glow[f].tex, map: this.glow[f].map(q) }, m = { key, f, q, solid: mesh(g, 0, this, L), glass: mesh(gl, 1, this, L) }; this.near.set(key, m); cutFar(this, this.part(f)); return m; }
  // the shelves of a store have their own keeper
  stockUp() { if (this.goods) return; this.goods = []; if (!inner.put) return; const tools = { list: inner.list, put: inner.put, shapeOf, tintOf, add, updateShelves: f => { if (!this.gone) cutFar(this, this.part(f), true); } }; this.floors.forEach((P, f) => { if (this.tall && f) return; for (const q of P.rooms) if (P.things.some(t => t.room === q.id && !t.gone && isStock(t))) { if (!this.glow[f]) this.shine(1, this.part(f)); this.goods.push(new Goods(this, f, P, q, tools)); } }); }
  goodsOf(t) { return this.goods?.find(g => g.byId.has(t.id)); }
  // one thing out of its room's picture, at once; and a room's picture made anew, a moment later
  lose(t) { const s = this.goodsOf(t); if (s) { s.hide(t, true); return; } const m = this.near.get((t.f || 0) * 1000 + t.room); if (m) for (const o of [m.solid, m.glass]) if (o) takeOut(o.geometry, t.id); this.stale = 1; }
  again(f, room) { (this.redo ||= new Set()).add((f || 0) * 1000 + room); this.stale = 1; }
  gain(t) { if (this.goods && isStock(t)) { for (const g of this.goods) g.drop(); this.goods = null; } if (this.part(t.f)?.hard) this.hardThing(t, this.floors[t.f], this.part(t.f)); this.again(t.f, t.room); if (KIND[t.k].lamp) { this.glow[t.f]?.R.forEach(r => r.lamps.delete(t.id)); this.lit[t.f] = ''; } }
  freeSolid(t) { if (t.solid) { Solid.remove(t.solid); for (const p of this.parts) { const i = p.solids.indexOf(t.solid); if (i >= 0) p.solids.splice(i, 1); } t.solid = null; } }
  toB() { const n = G.org.x * 7 + G.org.z; if (this.inv && this.invAt === n) return this.inv; this.invAt = n; this.g.updateMatrixWorld(true); return this.inv = this.g.matrixWorld.clone().invert(); }
  dropRoom(key) { const m = this.near.get(key); if (!m) return; for (const o of [m.solid, m.glass]) if (o) { o.removeFromParent(); o.geometry.dispose(); } this.near.delete(key); }
  dropNear() { for (const k of [...this.near.keys()]) this.dropRoom(k); } dropFar(p) { for (const q of p ? [p] : this.parts) { for (const o of [q.far, q.farGlass]) if (o) { o.removeFromParent(); o.geometry.dispose(); } q.far = q.farGlass = null; q.none = 0; } }
  // ---------- what you bump into and stand on ----------
  solid(p, x0, z0, x1, z1, y0, y1, o = {}) { const [x, z] = this.from((x0 + x1) / 2, (z0 + z1) / 2); const c = Solid.add({ x, z, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, c: this.c, s: this.s, y0: this.y + y0, y1: this.y + y1, f: 1, bid: this.id, mine: 1, ...o }); p.solids.push(c); return c; }
  harden(p) { if (p.hard) return; p.hard = 1; this.softenOld(); this.openGarage(); for (const f of p.idx) { const P = this.floors[f];
      for (const w of P.walls) { if (w.out && f === 0 && !w.close && !w.annex) { if (!w.mine && !w.open.some(o => o.made && o.type !== 'window')) continue; this.openOut(w); } const L = Math.hypot(w.x1 - w.x0, w.z1 - w.z0), dx = (w.x1 - w.x0) / L, dz = (w.z1 - w.z0) / L, put = (a, b, y0, y1, o) => { if (b - a < .03) return; const m = (a + b) / 2, [x, z] = this.from(w.x0 + dx * m, w.z0 + dz * m), an = this.a + Math.atan2(-dz, dx); p.solids.push(Solid.add({ x, z, hw: (b - a) / 2, hd: w.t / 2 + .02, c: Math.cos(an), s: Math.sin(an), y0: this.y + P.y + y0, y1: this.y + P.y + y1, f: 1, bid: this.id, mine: 1, nostand: true, ...o })); }; let t = 0; const h = w.h || P.h; for (const o of w.open.slice().sort((a, b) => a.at - b.at)) { if (o.type === 'window') continue; put(t, o.at - o.w / 2, 0, h); put(o.at - o.w / 2, o.at + o.w / 2, o.y1, h); t = o.at + o.w / 2; } put(t, L, 0, h); }
      if (f === 0) for (const q of P.rooms) if (q.annex) this.solid(p, q.X0, q.Z0, q.X1, q.Z1, q.hh, q.hh + .3);
      if (f === 0) { for (const q of P.rooms) if (q.inner === undefined && !q.hollow) this.solid(p, q.x0 - .1, q.z0 - .1, q.x1 + .1, q.z1 + .1, -.3, 0); } else { let R = [{ ...P.box }]; for (const h of [...P.holes, ...P.rooms.filter(q => q.hollow)]) R = R.flatMap(q => cutOne(q, h)); for (const q of R) this.solid(p, q.x0 - .1, q.z0 - .1, q.x1 + .1, q.z1 + .1, P.y - .24, P.y); for (const h of P.holes) for (const [x0, z0, x1, z1] of railsOf(P, h)) this.solid(p, Math.min(x0, x1) - .04, Math.min(z0, z1) - .04, Math.max(x0, x1) + .04, Math.max(z0, z1) + .04, P.y, P.y + 1, { nostand: true }); }
      for (const l of P.links) { if (l.type === 'landing') { this.solid(p, l.x0, l.z0, l.x1, l.z1, P.y + l.y - .2, P.y + l.y, { stair: 1 }); continue; } if (l.type !== 'stairs' || l.from) continue; const n = stepsOf(l, l.rise), run = l.d / n, C = Math.cos(l.yaw), Z = Math.sin(l.yaw), y0 = P.y + (l.y0 || 0), al = Math.abs(Z) > .7; for (let i = 0; i < n; i++) { const v = -l.d / 2 + (i + .5) * run, x = l.x + v * Z, z = l.z + v * C, w = al ? run : l.w, d = al ? l.w : run, top = y0 + (i + 1) * l.rise / n; this.solid(p, x - w / 2, z - d / 2, x + w / 2, z + d / 2, l.slim ? Math.max(P.y, top - .5) : P.y, top, { stair: 1 }); } if (l.slim) { const u = Math.cos(l.yaw) * 0, m = l.w / 2 + .05, side = l.y0 ? 1 : -1; void u; void m; void side; } }
      for (const t of P.things) if (!t.gone) this.hardThing(t, P, p); } }
  // a garage is a room once the house has its rooms, not a block
  openGarage() { if (!this.floors[0]?.rooms?.some(q => q.annex === 'g')) return; const q = this.q; for (let i = q.solids.length - 1; i >= 0; i--) { const c = q.solids[i]; if (c.gar && c.bid === this.id) { Solid.remove(c); q.solids.splice(i, 1); } } }
  // the city's own wall is replaced by mine, where somebody cut a door into it
  openOut(w) { const q = this.q, L = Math.hypot(w.x1 - w.x0, w.z1 - w.z0), dx = (w.x1 - w.x0) / L, dz = (w.z1 - w.z0) / L; for (let i = q.solids.length - 1; i >= 0; i--) { const c = q.solids[i]; if (c.bid !== this.id || c.door || c.thing || c.mine) continue; const [u, v] = this.to(c.x, c.z), a = (u - w.x0) * dx + (v - w.z0) * dz, e = Math.abs((u - w.x0) * dz - (v - w.z0) * dx); if (e > .32 || a < (w.mine?.[0] ?? -.1) || a > (w.mine?.[1] ?? L + .1) || c.r) continue; const R = Math.max(c.hw, c.hd), an = Math.abs(dx) > .7 === Math.abs(c.hw > c.hd ? c.c * this.c + c.s * this.s : c.c * -this.s + c.s * this.c) > .7; if (R > .4 && !an) continue; Solid.remove(c); q.solids.splice(i, 1); } }
  hardThing(t, P, p) { const d = KIND[t.k], [w, h, dp] = d.size; if (t.on || t.solid || d.flat || h < .22 && !d.walk || t.y > 1.75 || d.ceil || d.wall !== undefined && dp < .16 || Math.max(w, dp) < .2) return; /* one walks between rows of seats: only their backs are hard */ const row = /^(theater_seats|pew)/.test(t.k), of = row ? -dp * .3 : 0; const [x, z] = this.from(t.x + Math.sin(t.yaw || 0) * of, t.z + Math.cos(t.yaw || 0) * of), a = this.a + t.yaw, low = d.seat && !d.bed && h > .8 ? 1 : 0; const c = Solid.add({ x, z, hw: w / 2, hd: row ? .1 : dp / 2, c: Math.cos(a), s: Math.sin(a), y0: this.y + P.y + t.y, y1: this.y + P.y + t.y + (d.bed ? .56 : h), f: h > 1.35 ? 1 : 2, bid: this.id, mine: 1, thing: t, nostand: h > 2.2 || !!low }); p.solids.push(c); Object.defineProperty(t, 'solid', { enumerable: false, value: c, writable: true, configurable: true }); }
  soften(p) { for (const c of p.solids) { Solid.remove(c); if (c.thing) c.thing.solid = null; } p.solids.length = 0; p.hard = 0; }
  // the engine's own inner walls and furniture of this building: gone while mine stand
  softenOld() { if (this.old) return; const R = raw(this.rec), q = this.q; this.old = []; if (!R || !q) return; const L = q.solids.filter(c => c.bid === this.id && !c.door), drop = new Set(); for (const p of R.iw) for (const k of p.k) drop.add(k); for (const f of R.furn) if (f.col) drop.add(f.col); if (L.length === R.cols.length) R.cols.forEach((k, i) => { if (drop.has(k)) { Solid.remove(L[i]); this.old.push(L[i]); } }); else for (const c of L) { const [u, v] = this.to(c.x, c.z), b = this.box; if (u > b.x0 + .3 && u < b.x1 - .3 && v > b.z0 + .3 && v < b.z1 - .3) { Solid.remove(c); this.old.push(c); } } for (const c of this.old) { const i = q.solids.indexOf(c); if (i >= 0) q.solids.splice(i, 1); } }
  // inner doors, handed to the engine: it swings them, and people open them
  hang(p) { if (p.hung) return; p.hung = 1; if (!this.home) return; for (const f of p.idx) { const P = this.floors[f]; for (const w of P.walls) for (const o of w.open) if (o.type === 'door' && (!w.out || o.made)) { const L = Math.hypot(w.x1 - w.x0, w.z1 - w.z0), dx = (w.x1 - w.x0) / L, dz = (w.z1 - w.z0) / L, flip = o.id % 2, t = o.at + (flip ? 1 : -1) * o.w / 2, sg = flip ? -1 : 1, [x, z] = this.from(w.x0 + dx * t, w.z0 + dz * t), d = { key: this.id + ':r' + f + '.' + o.id, bid: this.id, x, z, a: this.a + Math.atan2(-dz * sg, dx * sg), w: o.w, sw: this.swing(P, w, o, sg), glass: false, ext: !!w.out, inner: 1, floor: f, locked: false, open: 0, hp: 60, col: this.tall ? [.62, .48, .34] : [.93, .91, .85], y: this.y + P.y, va: 0 }; { const m = o.at, r = o.rooms || []; d.side = { u: w.x0 + dx * m, v: w.z0 + dz * m, nx: dz, nz: -dx, rooms: r.length > 1 ? r : this.atSide(P, w, m, dx, dz) ? [r[0], undefined] : [undefined, r[0]] }; } const s = S.city?.doors?.[d.key]; if (s) Object.assign(d, s); d.va = d.open; p.doors.push(d); this.doors.push(d); this.q.doors.push(d); doorSolid(d); } } dirtyProps(); }
  // is there a room on the side the wall's normal (dz, -dx) points to?
  atSide(P, w, m, dx, dz) { const e = w.t / 2 + .15, x = w.x0 + dx * m + dz * e, z = w.z0 + dz * m - dx * e; return P.rooms.some(q => x > q.x0 - .1 && x < q.x1 + .1 && z > q.z0 - .1 && z < q.z1 + .1); }
  swing(P, w, o, sg) { const R = (o.rooms || []).map(i => P.rooms[i]).filter(Boolean); if (R.length < 2) return 1; const into = R.reduce((a, b) => /hall|living|kitchen|corridor/.test(a.kind) && !/bath|closet/.test(b.kind) ? b : /bath|closet/.test(a.kind) ? b : a), L = Math.hypot(w.x1 - w.x0, w.z1 - w.z0), dx = (w.x1 - w.x0) / L * sg, dz = (w.z1 - w.z0) / L * sg, cx = (into.x0 + into.x1) / 2 - (w.x0 + w.x1) / 2, cz = (into.z0 + into.z1) / 2 - (w.z0 + w.z1) / 2; return dx * cz - dz * cx > 0 ? 1 : -1; }
  unhang(p) { for (const d of p.doors) { if (d.solid) { Solid.remove(d.solid); d.solid = null; } const i = this.q.doors.indexOf(d); if (i >= 0) this.q.doors.splice(i, 1); const j = this.doors.indexOf(d); if (j >= 0) this.doors.splice(j, 1); } p.doors.length = 0; p.hung = 0; dirtyProps(); }
  sleep(p) { this.soften(p); this.unhang(p); this.dropFar(p); for (const f of p.idx) { for (const k of [...this.near.keys()]) if (Math.floor(k / 1000) === f) this.dropRoom(k); this.glow[f]?.free(); this.glow[f] = null; this.lit[f] = undefined; } p.off = 1; }
  drop() { this.gone = 1; for (const g of this.goods || []) g.drop(); this.goods = null; this.dropNear(); for (const p of this.parts) { this.soften(p); this.unhang(p); this.dropFar(p); } for (const g of this.glow) g?.free(); this.glow = []; this.lit = []; this.g.removeFromParent(); this.floors.forEach(P => { if (this.tall && !P.awake) return; for (const t of P.things) if (t.obj) { t.obj.removeFromParent(); t.obj = null; t.live = 0; } }); hooks.drop?.(this); Houses.delete(this.id); }
}
export const hooks = { drop: null };
const cutOne = (q, h) => { const o = []; if (h.z0 > q.z0) o.push({ x0: q.x0, x1: q.x1, z0: q.z0, z1: h.z0 }); if (h.z1 < q.z1) o.push({ x0: q.x0, x1: q.x1, z0: h.z1, z1: q.z1 }); const a = Math.max(q.z0, h.z0), b = Math.min(q.z1, h.z1); if (h.x0 > q.x0) o.push({ x0: q.x0, x1: h.x0, z0: a, z1: b }); if (h.x1 < q.x1) o.push({ x0: h.x1, x1: q.x1, z0: a, z1: b }); return o; };
export const houseAt = (x, z, y) => { for (const h of Houses.values()) { if (!h.floors.length || h.away(x, z) > .25) continue; const [u, v] = h.to(x, z); for (let f = h.floors.length - 1; f >= 0; f--) { const P = h.floors[f]; if (y < h.y + P.y - .6) continue; const rs = P.rooms.filter(q => u > q.x0 - .12 && u < q.x1 + .12 && v > q.z0 - .12 && v < q.z1 + .12), r = rs.find(q => q.inner !== undefined) || rs[0]; if (r) return { h, f, P, room: r, u, v }; } } return null; };
let started = false; export function startRooms() {
  if (started) return; started = true; useMaker(X.K); Stream.rooms = -1; const clear = q => { if (q.inner) { q.inner.removeFromParent(); q.inner.geometry.dispose(); q.inner = null; } q.inn = 0; }; for (const q of Squares.values()) clear(q); Bus.on('gone', q => { const e = G.eye; for (const h of [...Houses.values()]) if (h.q === q) { if (h.floors.length && h.away(e.x, e.z) < 40) h.orphan = performance.now(); else h.drop(); } });
  Bus.on('square', q => { for (const B of q.blds) { const h = Houses.get(B.id); if (h && h.q !== q && !(B.enter && h.relink(B, q))) h.drop(); } });
  X.insideOf = (x, z, y) => { const a = houseAt(x, z, y); if (a) return { id: a.h.id, b: a.h.B, room: a.room, y: a.h.y + a.P.y, lid: a.h.y + a.P.y + a.P.h, floor: a.f, house: a.h }; return insideOf(x, z, y); };
}
// while building, what is near is counted from the place looked at, not from the camera above it. y: the floor
export const focus = { on: 0, x: 0, y: 0, z: 0 };
const wants = []; export const stats = { house: 0, room: 0, ms: 0, list: 0 };
// decides what ought to stand, then builds a little of it every picture
export function plan() {
  const e = focus.on ? focus : G.eye, fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
  wants.length = 0;
  const seen = new Set();
  for (const q of Squares.values()) {
    const dx = Math.max(q.x - e.x, e.x - q.x - 48, 0), dz = Math.max(q.z - e.z, e.z - q.z - 48, 0);
    // A supermarket can extend well outside the square that owns it.
    const reach = q.roomReach ??= q.blds.reduce((r, B) => B.enter ? Math.max(r, Math.hypot(B.w, B.d) / 2) : r, 6);
    if (dx * dx + dz * dz > (FAR.d + reach) ** 2) continue;
    for (const B of q.blds) {
      if (!B.enter || !B.units.length && !B.took) continue;
      const h = Houses.get(B.id), x = B.x - e.x, z = B.z - e.z;
      let d;
      if (h) d = h.away(e.x, e.z);
      else {
        const a = B.P ? 0 : B.a || 0, c = Math.cos(a), s = Math.sin(a);
        d = Math.hypot(Math.max(0, Math.abs(x * c - z * s) - B.w / 2), Math.max(0, Math.abs(x * s + z * c) - B.d / 2));
      }
      if (d < FAR.d) {
        seen.add(B.id);
        const back = d > 8 && x * fx + z * fz < 0 ? 30 : 0;
        wants.push([d + back, B, q]);
      }
    }
  }
  wants.sort((a, b) => a[0] - b[0]);
  for (const h of [...Houses.values()]) if (!seen.has(h.id) && (h.away(e.x, e.z) > FAR.d + 8 || h.orphan && (performance.now() - h.orphan > 30000 || Squares.get(h.q.ci) && Squares.get(h.q.ci) !== h.q))) h.drop();
}
// Everything slow is cut into bites (generators): build() goes on with them for a few milliseconds of every picture and starts again from the nearest house when all is done.
export const run = it => { let s; do s = it.next(); while (!s.done); return s.value; };
let going = null, did = 0, buildUntil = 0; export const bites = {};
export function build(ms = 5) { const t0 = performance.now(); buildUntil = t0 + ms; did = 0; if (!going) going = steps(); for (;;) { const a = performance.now(); let s; try { s = going.next(); } catch (e) { going = null; fail('rooms', e); return did; } const d = performance.now() - a; if (s.value) { const m = bites[s.value] ||= [0, 0, 0]; m[0]++; m[1] += d; if (d > m[2]) m[2] = d; } if (s.done) { going = null; return did; } if (performance.now() - t0 > ms) return did || 1; } }
export const busy = () => !!going;
// the house you stand in or right before is not finished: it comes first, and gets more time
export const here = () => { const q = wants[0]; if (!q || q[0] > 3) return false; const h = Houses.get(q[1].id); return h ? !!h.floors.length && !h.all && !h.gone : true; };
function* steps() { const e = focus.on ? focus : G.eye, fast = () => You.car && Math.abs(You.car.speed || 0) > 9; if (fast()) return;
  const first = wants[0]?.[1]; for (const [, B, q] of wants.slice()) { if (fast() || wants[0] && wants[0][1] !== first && here()) return; let h = Houses.get(B.id); if (!h) { if (Squares.get(q.ci) !== q || Houses.has(B.id)) continue; const rec = City.building(B.id); if (rec) for (const _ of floorsOf.steps(rec, X.folkOf?.(rec.id))) yield 'plan'; { const F0 = floorsOf.peek(B.id)?.[0]; if (F0?.waking) for (const _ of F0.waking()) yield 'floor'; } if (Squares.get(q.ci) !== q) continue; try { h = new House(B, q); } catch (err) { fail('house', err); B.enter = false; continue; } Houses.set(B.id, h); B.took = 1; B.units = []; did++; yield 'house'; } if (!h.floors.length || h.gone) continue; const d = h.away(e.x, e.z), close = d < NEAR.d, yy = (focus.on ? focus.y : You.y) - h.y; if (h.tall) for (const p of h.wanted(yy, d)) for (const f of p.idx) { const w = h.floors[f].waking; if (w) for (const _ of w()) { yield 'floor'; } } if (h.gone) continue; const W = h.wanted(yy, d); if (h.tall) for (const p of h.parts) if (!W.includes(p) && (p.hard || p.far || p.hung || p.none)) h.sleep(p);
    if (d < 34) for (const p of W) { if (!p.hard) { h.harden(p); did++; yield 'harden'; if (h.gone) break; } if (!p.hung) { h.hang(p); did++; yield 'hang'; if (h.gone) break; } } else if (d > 46) for (const p of h.parts) { if (p.hard) h.soften(p); if (p.hung) h.unhang(p); } if (h.gone) continue;
    if (h.ask) { h.ask = 0; yield* h.shineSteps(); yield 'light'; if (h.gone) continue; }
    for (const p of W) { const thin = h.tall && d < 1 && Math.abs(h.floors[p.idx[0]].y - yy) > 1.4 ? 1 : 0; if ((p.far || p.none) && p.thin && !thin) h.dropFar(p); if (!p.far && !p.none) { did++; yield* h.farSteps(p, thin); yield 'far'; if (h.gone) break; } } if (h.gone) continue;
    if (close) { const [u, v] = h.to(e.x, e.z); let miss = null, md = 1e9; const keep = new Set(); for (const p of W) for (const f of p.idx) { const P = h.floors[f], dy = Math.abs(P.y - yy); if (dy > 3.4 && !(h.tall && dy < 5)) continue; for (const r of P.rooms) { if (h.tall && dy > 1.4 && !r.well) continue; const a = Math.max(r.x0 - u, u - r.x1, 0), b = Math.max(r.z0 - v, v - r.z1, 0), rd = Math.hypot(a, b) + dy * .6; if (rd > (h.tall ? 9 : NEAR.d)) continue; const key = f * 1000 + r.id; keep.add(key); if (!h.near.has(key) && rd < md) { md = rd; miss = [f, r]; } } } for (const k of [...h.near.keys()]) if (!keep.has(k)) { const old = h.near.get(k); h.dropRoom(k); cutFar(h, h.part(old.f)); } h.all = !miss; if (!miss && h.redo?.size) { const k = h.redo.values().next().value; h.redo.delete(k); if (h.near.has(k)) { const f = Math.floor(k / 1000), q = h.floors[f].rooms.find(r => r.id === k % 1000); if (q) { did++; yield* h.roomSteps(f, q); yield 'room'; } } } if (miss) { h.redo?.delete(miss[0] * 1000 + miss[1].id); did++; yield* h.roomSteps(...miss); yield 'room'; } if (h.gone) continue; } else if (h.near.size && d > NEAR.d + 3) { h.dropNear(); h.all = false; if (h.stale) { h.stale = 0; for (const p of W) { h.dropFar(p); did++; yield* h.farSteps(p); if (h.gone) break; } } } if (h.gone) continue;
    for (const p of W) if (p.far || p.farGlass) cutFar(h, p);
    if (d < GOODS.far) { h.stockUp(); if (h.goods.length) { const [u, v] = h.to(e.x, e.z); for (const g of h.goods || []) { const limit = performance.now() + 3; if (g.step(u, v, Math.abs(g.P.y - yy) > 2 ? 4 : 0, G.low ? Math.min(buildUntil, limit) : limit)) did++; yield 'goods'; if (h.gone) break; } } } else if (h.goods && d > GOODS.far + 10) { for (const g of h.goods) g.drop(); h.goods = null; }
    yield 'look'; } }
// A room can be detailed while a distant aisle is still a single simple mesh.
// Compact the active ranges so hidden triangles never reach the GPU.
function cutFar(h, p, stockChanged = false) {
  if (!p?.far && !p?.farGlass) return;
  const key = [...h.near.keys()].sort().join();
  if (!stockChanged && key === p.cutKey) return;
  p.cutKey = key;
  for (const [i, o] of [[0, p.far], [2, p.farGlass]]) if (o) {
    const { index } = o.geometry, ix = o.userData.ix;
    let left = 0;
    for (const [k, r] of p.spans) {
      const a = r[i], n = r[i + 1]; if (!n) continue;
      if (typeof k === 'object') {
        const unit = h.goodsOf(k)?.byId.get(k.id);
        if (k.gone || k.live || unit?.off || (unit?.lvl >= 0 && unit.lvl < 4)) continue;
      } else if (h.near.has(k)) continue;
      index.array.set(ix.subarray(a, a + n), left); left += n;
    }
    o.visible = left > 0;
    o.geometry.setDrawRange(0, left);
    if (left) {
      index.clearUpdateRanges(); index.addUpdateRange(0, left); index.needsUpdate = true;
    }
  }
}
// a curtain drawn: the room gets darker, or lighter
Bus.on('thing', e => { const t = e?.thing; if (!t || !e.changed?.includes('on') || !KIND[t.k]?.shuts) return; const h = Houses.get(t.bld), g = h?.glow[t.f || 0]; if (!g) return; for (const r of g.R) { const q = r.q; if (t.x > q.x0 - 6 && t.x < q.x1 + 6 && t.z > q.z0 - 6 && t.z < q.z1 + 6) r.day = null; } h.lit[t.f || 0] = ''; h.shine(1); });
