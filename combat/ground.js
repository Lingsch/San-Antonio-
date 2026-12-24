// The crowd's ground, read from the city: every wall, tree, table and door the engine stands up (engine/solid.js) goes into half-meter squares round you.
// Bumping into things and bullets use the engine's own solids, so that what stops you stops them.
import { G as Run, S, X, Bus, hyp } from '../engine/core.js';
import { Solid } from '../engine/solid.js';
import { Squares, dirtyProps } from '../engine/stream.js';
import { Doors } from '../engine/doors.js';
import { Plan, isReal } from '../engine/contracts.js';
import { Field, Gate, SOLID, LOW, BLIND, WET } from './field.js';
import { Floors } from './floors.js';
const { min, max, abs, floor, ceil, sqrt, cos, sin } = Math;
const kept = () => ((S.combat ||= { v: 1 }).gates ||= {});
// a door of the city as something that can be boarded, beaten on and broken. what is new about it (boards, a bar) is kept in our own part of the save
export class CityDoor extends Gate {
  constructor(d) { super({ id: 'd' + d.key, type: 'door', x: d.x + cos(d.a) * d.w / 2, z: d.z - sin(d.a) * d.w / 2, y: d.y, yaw: d.a, w: d.w, h: 2.15, glass: !!d.glass, max: d.glass ? 34 : 120, ...(kept()[d.key] || {}) }); this.d = d; d.gate = this; this.key = d.key; const s = S.city?.doors?.[d.key]; d.hp = s && s.hp !== undefined && s.hp <= this.max ? s.hp : this.max; }
  get open() { return this.d ? this.d.open > .5 : false; } set open(v) { const d = this.d; if (d && (d.open > .5) !== !!v) { Doors.open(d, !!v, 'key'); this.told?.(); } }
  get locked() { return !!this.d?.locked; } set locked(v) { if (this.d) this.d.locked = !!v; }
  get hp() { return this.d ? (this.d.gone ? 0 : this.d.hp) : 1; } set hp(v) { const d = this.d; if (!d || d.gone) return; if (v <= 0) { d.hp = 0; Doors.hit(d, 0, this.by || 'dead'); } else d.hp = v; }
  keep() { const o = {}; if (this.boards) { o.boards = this.boards; o.bhp = Math.round(this.bhp); } if (this.block) { o.block = Math.round(this.block); o.bmax = this.bmax; } if (this.boards || this.block) kept()[this.key] = o; else delete kept()[this.key]; }
}
export const gateOf = d => d.gate || new CityDoor(d);
// a window of a floor plan (Chat 3): glass that breaks, a sill to climb over, and it can be boarded like a door
export class CityWindow extends Gate {
  constructor(key, o) { super({ id: 'w' + key, type: 'window', inside: -1, ...o, ...(kept()[key] || {}) }); this.key = key; }
  keep() { const o = {}; if (this.boards) { o.boards = this.boards; o.bhp = Math.round(this.bhp); } if (this.block) { o.block = Math.round(this.block); o.bmax = this.bmax; } if (this.hp <= 0) o.hp = 0; if (Object.keys(o).length) kept()[this.key] = o; else delete kept()[this.key]; }
}
const wins = new Map(); Bus.on('fresh', () => wins.clear());
export function windowsOf(B) { let l = wins.get(B.id); if (l) return l; l = []; try { const p = Plan.of(B.id, 0); if (p && p.home) for (const w of p.walls) { if (!w.out) continue; const L = Math.hypot(w.x1 - w.x0, w.z1 - w.z0) || 1, dx = (w.x1 - w.x0) / L, dz = (w.z1 - w.z0) / L; for (const o of w.open) if (o.type === 'window') { const u = w.x0 + dx * o.at, v = w.z0 + dz * o.at; let nx = dz, nz = -dx; if (u * nx + v * nz < 0) { nx = -nx; nz = -nz; } const c = cos(B.a), s = sin(B.a); l.push(new CityWindow(B.id + ':w' + o.id, { x: B.x + u * c + v * s, z: B.z - u * s + v * c, y: X.hgt(B.x, B.z), yaw: B.a + Math.atan2(nx, nz), w: o.w, h: o.y1, sill: o.y0, bid: B.id })); } } } catch (e) { console.error('windows', e); } wins.set(B.id, l); if (wins.size > 120) wins.delete(wins.keys().next().value); return l; }
Floors.pane = (key, o) => new CityWindow(key, o); Bus.on('fresh', () => Floors.glass.clear());
export class CityField extends Field {
  constructor(n = 256, cell = .5) { super(n, cell); this.furnished = new Set(); this.extra = []; this.took = 0; this.n0 = 0; }
  // everything round a point, new. cheap enough to do every time you have walked twenty meters
  fill(cx, cz) {
    const t0 = performance.now(); this.reset(cx, cz); this.cx0 = cx; this.cz0 = cz; const R = this.n * this.c / 2, l = this.L[0]; this.n0 = 0; this.todo = []; const list = []; Solid.each(cx, cz, R + 3, c => { if (!c.mover) list.push(c); }); this.furnished = new Set(); for (const c of list) { if (c.mine) this.furnished.add(c.bid); this.put(c, l); } Floors.lay(this, this.eye || { x: cx, z: cz, y: X.hgt(cx, cz) });
    for (const q of Squares.values()) { if (q.x > cx + R || q.x + 48 < cx - R || q.z > cz + R || q.z + 48 < cz - R) continue; for (const d of q.doors) { const g = gateOf(d); if (d.floor > 0) { const s = Floors.slot(d); if (s < 1) continue; g.lv = s; } else g.lv = 0; this.door(g); } } if (isReal(Plan, 'of')) for (const q of Squares.values()) if (abs(q.x + 24 - cx) < 74 && abs(q.z + 24 - cz) < 74) for (const B of q.blds) if (B.enter && abs(B.x - cx) + abs(B.z - cz) < 80) { if (!wins.has(B.id)) { this.todo.push(B); continue; } for (const g of windowsOf(B)) if (abs(g.x - cx) < R && abs(g.z - cz) < R) this.door(g); } for (const g of this.extra) if (abs(g.x - cx) < R && abs(g.z - cz) < R) this.door(g); for (const g of Floors.panes) this.door(g); Floors.join(this); if (X.depth) this.wet(cx, cz, R, l); this.took = performance.now() - t0; return this;
  }
  // the floor plan of a house costs milliseconds: one house at a time, the nearest first, and none while you drive past
  more(p) { const T = this.todo; if (!T?.length) return false; let b = 0, bd = 1e9; for (let i = 0; i < T.length; i++) { const d = abs(T[i].x - p.x) + abs(T[i].z - p.z); if (d < bd) { bd = d; b = i; } } if (Plan.ready && !Plan.ready(T[b].id)) { Plan.ask(T[b].id, 7); return false; } const B = T.splice(b, 1)[0], R = this.n * this.c / 2; let n = 0; for (const g of windowsOf(B)) if (abs(g.x - this.cx0) < R && abs(g.z - this.cz0) < R) { this.door(g); n++; } if (n) { this.ver++; for (const f of this.flows.values()) f.dirty = 1; } return true; }
  door(g) { if (g.d?.gone) return; if (!this.gates.length) this.gates.push(null); this.gates.push(g); const i = this.gates.length - 1, l = this.L[g.lv || 0] || this.L[0], c = cos(g.yaw), s = -sin(g.yaw), n = this.n, hw = g.w / 2; for (let q = -hw + .1; q <= hw - .05; q += .2) for (const o of [-.16, 0, .16]) { const k = this.at(g.x + c * q - s * o, g.z + s * q + c * o); if (k >= 0) { l.g[k] = i; l.f[k] &= ~(SOLID | LOW | BLIND); } } }
  put(c, l, on) {
    if (c.off && !c.gate || c.door || c.gate) return; const b = on ?? c.base ?? (c.base = X.hgt(c.x, c.z)), top = c.y1 - b, low = c.y0 - b; if (low > 1.55 || top < .48 || c.walk || c.land && top < .62) return; this.n0++;      // walk: a floor one steps up to
    const thin = c.r ? c.r < .3 : false, fence = !c.r && min(c.hw, c.hd) < .12 && top < 2.35 && c.bid === undefined, thick = !c.r && min(c.hw, c.hd) > .46 || c.r > .46, fl = c.stair ? SOLID : top <= 1.25 ? (thick ? SOLID : LOW) : fence ? LOW | (top > 1.45 ? BLIND : 0) : SOLID | (top > 1.45 && !thin ? BLIND : 0), n = this.n, cs = this.c, f = l.f, g = l.g;
    if (c.r) { const r = max(.27, c.r + .17), i0 = max(0, floor((c.x - r - this.x0) / cs)), i1 = min(n - 1, floor((c.x + r - this.x0) / cs)), j0 = max(0, floor((c.z - r - this.z0) / cs)), j1 = min(n - 1, floor((c.z + r - this.z0) / cs)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = this.x0 + (i + .5) * cs - c.x, z = this.z0 + (j + .5) * cs - c.z; if (x * x + z * z < r * r) f[j * n + i] |= fl; } return; }
    const m = c.thing ? .07 : .17, q0 = c.thing ? .18 : .27, hw = max(q0, c.hw + m), hd = max(q0, c.hd + m), C = abs(c.c), Q = abs(c.s), ex = hw * C + hd * Q, ez = hw * Q + hd * C, i0 = max(0, floor((c.x - ex - this.x0) / cs)), i1 = min(n - 1, floor((c.x + ex - this.x0) / cs)), j0 = max(0, floor((c.z - ez - this.z0) / cs)), j1 = min(n - 1, floor((c.z + ez - this.z0) / cs));
    for (let j = j0; j <= j1; j++) { const z = this.z0 + (j + .5) * cs - c.z; for (let i = i0; i <= i1; i++) { const x = this.x0 + (i + .5) * cs - c.x, u = x * c.c - z * c.s, v = x * c.s + z * c.c; if (u > hw || u < -hw || v > hd || v < -hd) continue; f[j * n + i] |= fl; } }
  }
  wet(cx, cz, R, l) { const n = this.n; for (let j = 0; j < n; j += 8) for (let i = 0; i < n; i += 8) { const x = this.x0 + (i + 4) * this.c, z = this.z0 + (j + 4) * this.c; if (X.depth(x, z) <= .02 && X.depth(x - 1.9, z - 1.9) <= .02 && X.depth(x + 1.9, z + 1.9) <= .02) continue; for (let b = j; b < j + 8 && b < n; b++) for (let a = i; a < i + 8 && a < n; a++) if (X.depth(this.x0 + (a + .5) * this.c, this.z0 + (b + .5) * this.c) > .35) l.f[b * n + a] |= WET; } }
  // out of the walls, the way the engine does it for you. o: { through: gate, opens, over: how high they climb }
  push(p, r, o = {}) {
    let hit = null; const y = p.y || 0; for (let n = 0; n < 2; n++) { let moved = false; Solid.each(p.x, p.z, r, c => {
      if (c.y1 <= y + .46 || c.y0 >= y + 1.55 || c.id !== undefined && c.id === p.id) return; const g = c.door ? gateOf(c.door) : c.gate; if (g) { if (o.through === g || !g.shut && g.type !== 'window') return; if (o.opens && !g.boards && !g.block && !g.locked && g.type === 'door') return; } else if (o.over && c.y1 - y <= o.over) return;
      const dx = p.x - c.x, dz = p.z - c.z; if (c.r) { const d2 = dx * dx + dz * dz, m = r + c.r; if (d2 >= m * m) return; const d = sqrt(d2), k = d > 1e-5 ? m / d : 0; p.x = k ? c.x + dx * k : c.x + m; p.z = k ? c.z + dz * k : c.z; }
      else { const u = dx * c.c - dz * c.s, v = dx * c.s + dz * c.c, qx = u < -c.hw ? -c.hw : u > c.hw ? c.hw : u, qz = v < -c.hd ? -c.hd : v > c.hd ? c.hd : v, ax = u - qx, az = v - qz, d2 = ax * ax + az * az; if (d2 >= r * r) return; let nu, nv; if (d2 > 1e-9) { const k = r / sqrt(d2); nu = qx + ax * k; nv = qz + az * k; } else { nu = u; nv = v; if (c.hw - abs(u) < c.hd - abs(v)) nu = (u < 0 ? -1 : 1) * (c.hw + r); else nv = (v < 0 ? -1 : 1) * (c.hd + r); } p.x = c.x + nu * c.c + nv * c.s; p.z = c.z - nu * c.s + nv * c.c; }
      moved = true; if (!hit || g) hit = { gate: g || null, h: c.y1 - y, c, kind: c.kind || 'wall' }; }); if (!moved) break; } return hit;
  }
  lowNear(x, z, lv = 0, y = 0) { let S = null, bd = 2; Solid.each(x, z, 2, c => { if (c.off || c.door || c.gate || c.r) return; const h = c.y1 - y; if (h > 2.5 || h < .46 || c.y0 > y + 1.2 || min(c.hw, c.hd) > .46) return; const dx = x - c.x, dz = z - c.z, u = dx * c.c - dz * c.s, v = dx * c.s + dz * c.c, wide = c.hw >= c.hd, a = wide ? max(-c.hw, min(c.hw, u)) : max(-c.hd, min(c.hd, v)), pu = wide ? a : 0, pv = wide ? 0 : a, cx = c.x + pu * c.c + pv * c.s, cz = c.z - pu * c.s + pv * c.c, d = hyp(cx - x, cz - z); if (d < bd) { bd = d; S = { s: c, d, cx, cz, nx: wide ? c.s : c.c, nz: wide ? c.c : -c.s, h }; } }); return S; }
  // the wall is solid where a window is: a shot or a stone finds the glass here
  windowAt(x, y, z) { for (const g of this.gates) if (g && g.type === 'window') { const dx = x - g.x, dz = z - g.z; if (dx * dx + dz * dz > 3) continue; if (abs(dx * cos(g.yaw) - dz * sin(g.yaw)) < g.w / 2 && abs(dx * sin(g.yaw) + dz * cos(g.yaw)) < .4 && y > g.y + g.sill && y < g.y + g.h) return g; } return null; }
  ray(x, z, dx, dz, L, y = 1.3, dy = 0, lv = 0, skip) { let sg = null; const h = Solid.ray(x, y, z, dx, dy, dz, L, c => { const g = c.door ? gateOf(c.door) : c.gate || null; if (g && !g.shut) return false; if (skip) { sg = { gate: g, c, h: c.y1 - c.y0, kind: c.kind || 'wall' }; if (skip(sg)) return false; } return true; }); if (!h) return null; const g = h.c.door ? gateOf(h.c.door) : h.c.gate || null; if (!g && h.c.bid !== undefined) { const wg = this.windowAt(x + dx * (h.t + .1), y + dy * h.t, z + dz * (h.t + .1)); if (wg) { if (wg.shut) return { t: h.t, seg: { gate: wg, c: h.c, h: wg.h, kind: 'window' }, nx: h.nx, ny: h.ny, nz: h.nz }; const o = h.t + .45; if (o < L) { const r = this.ray(x + dx * o, z + dz * o, dx, dz, L - o, y + dy * o, dy, lv, skip); if (r) r.t += o; return r; } return null; } } return { t: h.t, seg: { gate: g, c: h.c, h: h.c.y1 - h.c.y0, kind: h.c.kind || 'wall' }, nx: h.nx, ny: h.ny, nz: h.nz }; }
}
export { SOLID, LOW, BLIND, WET, Floors };
