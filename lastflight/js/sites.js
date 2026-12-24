// Where a story happens. A site is a real building or a real place of the map with a list of spots ("reg", "line2", "dock") in its own frame.
// Spots are put on ground you can really walk to, so a script may say 'office' and never land inside a shelf.
import { G, S, X, hyp, hashOf, clamp } from '../../engine/core.js';
import { City } from '../../engine/contracts.js';
import { Squares } from '../../engine/stream.js';
import { K } from '../../engine/city.js';
import { floorAt, P } from '../../engine/walk.js';
import { War } from '../../combat/index.js';
const PI = Math.PI, H = PI / 2;
export class Site {
  constructor(o) { Object.assign(this, { key: '', name: '', x: 0, z: 0, a: 0, w: 20, d: 14 }, o); this.spots = {}; this.got = {}; }
  w(u, v) { const c = Math.cos(this.a), s = Math.sin(this.a); return [this.x + u * c + v * s, this.z - u * s + v * c]; }
  l(x, z) { const c = Math.cos(this.a), s = Math.sin(this.a), dx = x - this.x, dz = z - this.z; return [dx * c - dz * s, dx * s + dz * c]; }
  set(name, u, v, yaw = 0, o) { const p = this.w(u, v); this.spots[name] = { x: p[0], z: p[1], yaw: this.a + yaw, ...o }; delete this.got[name]; }
  setW(name, x, z, yaw = 0, o) { this.spots[name] = { x, z, yaw, ...o }; delete this.got[name]; }
  many(o) { for (const k in o) this.set(k, ...o[k]); return this; }
  // the building as it stands, once its square is there
  get B() { if (this.b_ && Squares.has(this.b_.ci)) return this.b_.B; for (const [ci, q] of Squares) for (const B of q.blds) if (B.id === this.id) { this.b_ = { ci, B }; return B; } return null; }
  get doors() { const l = []; for (const q of Squares.values()) if (Math.abs(q.x + 24 - this.x) < 110 && Math.abs(q.z + 24 - this.z) < 110) for (const d of q.doors) if (d.bid === this.id && !d.gone) { const x = d.x + Math.cos(d.a) * d.w / 2, z = d.z - Math.sin(d.a) * d.w / 2, [u, v] = this.l(x, z); l.push({ d, x, z, u, v, ext: d.ext }); } return l; }
  furn(...t) { const B = this.B; return B ? B.furn.filter(f => t.includes(f.t)) : []; }
  // a spot in front of a piece of furniture
  by(f, out = .75) { const a = f.a || 0, k = (f.d || .6) / 2 + out; return [f.x + Math.sin(a) * k, f.z + Math.cos(a) * k, a + PI]; }
  has(name) { return !!this.spots[name]; }
  at(name) {
    if (!name) return null; if (typeof name === 'object') return name; if (name === 'you') return P; if (this.got[name]) return this.got[name]; let q = this.spots[name] || this.guess(name); if (!q) return null; const F = War.field; if (!q.raw && F && F.inside(q.x, q.z, 2)) { const p = snap(q.x, q.z, this.anchor || P); if (p) q = { ...q, x: p[0], z: p[1] }; } q = { ...q, y: q.y ?? floorAt(q.x, q.z, X.hgt(q.x, q.z) + (q.up || 0) + .4) }; if (F && F.inside(q.x, q.z, 2) || q.raw) this.got[name] = q; return q;
  }
  // words every building can answer to
  guess(name) {
    const D = this.doors, B = this.B, h = hashOf(this.id || 1, name) % 1000 / 1000, ext = D.filter(q => q.ext), front = ext.slice().sort((a, b) => b.v - a.v)[0], back = ext.slice().sort((a, b) => a.v - b.v)[0], room = k => B?.units.find(r => r.k.startsWith(k)), mid = r => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 0], f = (...t) => { const q = this.furn(...t)[0]; return q ? this.by(q) : null; }, W = p => { if (!p) return null; const [x, z] = this.w(p[0], p[1]); return { x, z, yaw: this.a + (p[2] || 0) }; }, side = front ? Math.sign(front.v) || 1 : 1;
    switch (name.replace(/\d+$/, '')) {
      case 'door': case 'doorA': case 'porch': return front ? W([front.u, front.v + side * (name === 'porch' ? 1.5 : 1.1), side > 0 ? PI : 0]) : W([0, this.d / 2 + 1, PI]);
      case 'front': case 'doorin': return front ? W([front.u, front.v - side * 1.1, side > 0 ? 0 : PI]) : W([0, this.d / 2 - 1.2]);
      case 'back': return back && back !== front ? W([back.u, back.v + (back.v < 0 ? 1.1 : -1.1), back.v < 0 ? PI : 0]) : W([0, -this.d / 2 + 1, PI]);
      case 'yard': return W([(back?.u || 0) + 2, -this.d / 2 - 4.5]);
      case 'kitchen': { const r = room('kitchen'); return W(f('stove', 'fridge', 'counter', 'sink') || (r ? mid(r) : [0, -1])); }
      case 'pantry': return W(f('fridge', 'counter', 'cabinet') || [1, -1]);
      case 'bed': return W(f('bed', 'bunk', 'sofa') || [0, 0]);
      case 'tub': return W(f('tub', 'shower', 'basin', 'sink') || [0, -2]);
      case 'tv': return W(f('tvstand', 'tv', 'sofa') || [0, 1]);
      case 'win': { const r = room('living'); return W([r ? (r.x0 + r.x1) / 2 + 1.1 : 2, this.d / 2 - .8]); }
      case 'noisy': return W(f('counter', 'desk', 'dresser', 'coffeetable') || [1, 1]);
      case 'stop': return this.road(24, h);
      case 'stopfar': return this.road(46, h);
      case 'street': case 'streetnear': return this.road(3, .5);
      case 'streetfar': case 'davila': return this.road(26, h);
      case 'lot': case 'lotcar': return W([(h - .5) * 20, this.d / 2 + 14]);
      case 'far': return W([(h - .5) * 90, this.d / 2 + 60 + h * 20]);
    }
    return W([(h - .5) * this.w * .6, ((h * 7.3) % 1 - .5) * this.d * .6]);
  }
  // a point on the nearest street, some meters along it
  road(along = 0) { const r = K.Map_.roadNear(this.x, this.z, 90); if (!r) return { x: this.x, z: this.z + this.d, yaw: 0 }; const M = K.Map_, q = roadPoint(r, this.x, this.z), t = q.dir; return { x: q.x + Math.sin(t) * along, z: q.z + Math.cos(t) * along, yaw: t }; }
}
// what roadNear gives back, as a point and a direction
export function roadPoint(r, x, z) { if (r.x0 !== undefined) { const dx = r.x1 - r.x0, dz = r.z1 - r.z0, l = dx * dx + dz * dz || 1, t = clamp(((x - r.x0) * dx + (z - r.z0) * dz) / l, 0, 1); return { x: r.x0 + dx * t, z: r.z0 + dz * t, dir: Math.atan2(dx, dz) }; } return { x: r.x ?? r.px ?? x, z: r.z ?? r.pz ?? z, dir: r.a ?? r.dir ?? 0 }; }
// the nearest place you can walk to from here. o: { r }
export function snap(x, z, from = P, o = {}) {
  const F = War.field; if (!F || !F.inside(x, z, 1)) return null; const a = F.inside(from.x, from.z, 1) ? from : P, f = F.flow('reach', [[a.x, a.z, 0]], 0, { slack: 3 }), t0 = performance.now(); while ((f.dirty || f.busy) && performance.now() - t0 < 120) f.run(performance.now() + 30);
  const ok = (px, pz) => { const k = F.at(px, pz); return k >= 0 && !(F.L[0].f[k] & 11) && !F.L[0].g[k] && f.dist(px, pz, 0) >= 0; }; if (ok(x, z)) return [x, z]; const c = F.c; for (let r = 1; r < (o.r || 9) / c; r++) { let b = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const px = x + i * c, pz = z + j * c, d = i * i + j * j; if (d < bd && ok(px, pz)) { bd = d; b = [px, pz]; } } if (b) return b; } return null;
}

// ---------- the store of the cashier: a real one, on its real floor plan ----------
export const stores = () => K.Stores.real().map(l => ({ key: l.key, name: l.name, x: l.x, z: l.z, l }));
function store(s, l) {
  const g = K.Stores.frame(l), rows = []; for (const q of g.lanes) if (Math.abs(q.a) > 3) { let r = rows.find(m => Math.abs(m[0].z - q.z) < 2.5); if (!r) rows.push(r = []); r.push(q); } rows.sort((a, b) => b.length - a.length || b[0].z - a[0].z); const row = (rows[0] || [{ x: 0, z: g.zf - 8 }, { x: 3, z: g.zf - 8 }]).slice().sort((a, b) => a.x - b.x), me = clamp(2, 0, Math.max(0, row.length - 2)), X0 = row[me].x, Z = row[me].z, R4 = row[me + 1] || { x: X0 + 4, z: Z }, by = (A, v) => A.slice().sort((a, b) => Math.abs(a - v) - Math.abs(b - v)), D = by(g.doors, X0), gt = by(g.gates, X0)[0], w = l.w, d = l.d, dep = n => g.dept(n);
  s.row = row; s.me = me; s.frame = g; s.lane = { X: X0, Z }; const line = k => [X0 - .85, Z - .2 - k * 1.35, k ? 0 : H * .9], dairy = dep('Dairy') || [gt - 6, g.zb + 5], d1 = D[1] ?? D[0] + 2.4, dock = [w / 2 - w * .24, w / 2 - w * .8].sort((a, b) => Math.abs(a - gt) - Math.abs(b - gt))[0], raw = { raw: 1 };
  s.many({ reg: [X0 + .85, Z + .5, -H, raw], reg4: [R4.x + .85, R4.z + .5, -H, raw], bag: [X0 + .1, Z + 2.3, PI, raw], aisle9: [X0 + 12, Z - 12], spill: [X0 + 5, Z - 6.5], mop: [X0 + 7.5, Z + 2.5], aisle: [X0 + 9, Z - 13], dairy: [dairy[0], dairy[1]], office: [X0 + 9.5, Z + 3.5, -H], swing: [gt, g.zb + 1.6, PI], stock: [gt, g.zb - 1.7, 0], dock: [dock, -d / 2 + 1.5, PI], doorA: [D[0], g.zf - 1.5, 0], doorB: [d1, g.zf - 1.5, 0], carts: [D[0] + 2.6, g.zf - 2.6, 0], lot: [D[0], g.zf + 9, 0], front: [D[0], g.zf + 2.5, 0], doorl: [D[0] - 1.9, g.zf + 1.6, 0], doorr: [D[0] + 1.9, g.zf + 1.6, 0], doorin: [D[0] + 1.6, g.zf - 2.2, 0], dockyard: [dock, -d / 2 - 7, 0], hebin: [X0 + 2, Z - 8, 0], home: [X0, Z - 9, 0], aisle3: [X0 - 6, Z - 13, 0], aisle5: [X0 + 3, Z - 13, 0] });
  for (let i = 0; i < 10; i++) { s.set('line' + i, ...line(Math.min(i, 5)), raw); if (i > 5) s.set('line' + i, D[0] + (i - 5) * 1.5, g.zf + 3.2, -H); } s.gates = g.gates; s.zb = g.zb; s.zf = g.zf; s.D = D; s.out = { doorA: [[D[0], g.zf + 1.6], [D[0], g.zf + 8]], doorB: [[d1, g.zf + 1.6], [d1, g.zf + 8]], dock: [[dock, -d / 2 - 2], [dock, -d / 2 - 9]] }; s.depts = ['Produce', 'Bakery', 'Dairy', 'Market', 'Deli', 'Frozen', 'Pharmacy', 'Floral'].map(dep).filter(Boolean); return s;
}
// the line outside, Friday morning
const lineOut = s => { const g = s.frame, D = s.D; for (let i = 0; i < 12; i++) s.set('line' + i, D[0] + 2.5 + i * 1.35, g.zf + 2.6, -H); s.set('line', D[0] + 14, g.zf + 2.6, -H); return s; };

const landmark = key => { const l = K.Map_.lm.find(q => q.key === key); return l && { x: l.x, z: l.z, a: l.a || 0, w: l.w || 30, d: l.d || 24, key, lm: l }; };
// which place belongs to a job. o: { store: name of the store }
export function siteOf(job, o = {}) {
  if (job.site.set === 'store') { const L = stores(), q = L.find(s => s.name === o.store) || L.find(s => /Olmos Park/.test(s.name)) || L[0], s = new Site({ key: q.key, name: q.name, x: q.l.x, z: q.l.z, a: q.l.a, w: q.l.w, d: q.l.d, set: 'store' }); s.id = idNear(q.l.x, q.l.z, /market|bigbox/); return store(s, q.l); }
  const lm = { college: 'nvc', office: 'usaa', hospital: 'stoneoak', park: 'seaworld', mall: 'rolling', alamo: 'alamo', airport: 'sat', zoo: 'zoo' }[job.site.set]; const q = lm && landmark(lm); if (q) return new Site({ ...q, set: job.site.set, name: job.site.find[0], id: idNear(q.x, q.z) });
  for (const t of job.site.find) { const f = City.find(t)[0]; if (f) { const b = City.near(f.x, f.z, 90)[0]; return new Site({ key: job.site.set, set: job.site.set, name: f.name || t, x: b?.x ?? f.x, z: b?.z ?? f.z, a: b?.yaw || 0, w: b?.w || 20, d: b?.d || 14, id: b?.id }); } } return new Site({ set: job.site.set, name: job.place });
}
const idNear = (x, z, kind) => { const l = City.near(x, z, 60).filter(b => !kind || kind.test(b.kind)); l.sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z)); return l[0]?.id; };
export const outside = s => s.set === 'store' ? lineOut(s) : s;

// ---------- the place you go home to ----------
// three houses not far from work, or near a street you name. never a number, never an owner
export function homes(x, z, n = 3, near = 300, far = 900) { const L = City.near(x, z, far, 'house').filter(b => { const d = hyp(b.x - x, b.z - z); return d > near && b.w > 7 && b.d > 7 && b.w < 22 && b.d < 22; }); const o = []; for (const want of [near * 1.25, (near + far) / 2, far * .93]) { const q = L.filter(b => !o.some(p => hyp(p.x - b.x, p.z - b.z) < 160)).map(b => [Math.abs(hyp(b.x - x, b.z - z) - want) + hashOf(b.id) % 90, b]).sort((a, b) => a[0] - b[0])[0]; if (q) o.push(q[1]); if (o.length >= n) break; } return o; }
export const homeSite = b => new Site({ key: 'home', set: 'home', name: 'Home', id: b.id, x: b.x, z: b.z, a: b.yaw || 0, w: b.w, d: b.d });

// ---------- everything else the weekend needs ----------
export function placeOf(id, L) {
  if (id === 'work') return L.site; if (id === 'home') return L.home; if (id === 'heb' || id === 'hebin') { if (L.site.set === 'store') return id === 'heb' ? lineOut(L.site) : store(L.site, L.site.l_ ||= stores().find(q => q.name === L.site.name).l); if (!L.shop) { const q = stores().filter(s => s.key === 'heb').sort((a, b) => hyp(a.x - L.home.x, a.z - L.home.z) - hyp(b.x - L.home.x, b.z - L.home.z))[0], s = L.shop = new Site({ key: 'heb', name: q.name, x: q.l.x, z: q.l.z, a: q.l.a, w: q.l.w, d: q.l.d, set: 'store', id: idNear(q.l.x, q.l.z, /market|bigbox/), l_: q.l }); store(s, q.l); } return id === 'heb' ? lineOut(L.shop) : store(L.shop, L.shop.l_); }
  if (id === 'dome') { const q = landmark('alamodome'); return L.dome ||= dome(new Site({ ...q, id: idNear(q.x, q.z), set: 'dome', name: 'The Alamodome' })); }
  if (id === 'church') { const q = landmark('sanfernando'); return L.church ||= church(new Site({ ...q, id: idNear(q.x, q.z), set: 'church', name: 'San Fernando Cathedral' })); }
  if (id === 'pad') { const z = K.Map_.lz?.[L.base], q = z ? { x: z[0], z: z[1], a: 0 } : landmark('taj'); return L.pad ||= pad(new Site({ ...q, w: 120, d: 80, set: 'pad', name: L.base === 'lackland' ? 'Lackland' : 'Randolph' })); }
}
const dome = s => s.many({ gate: [0, 26, PI], desk: [4, 18, PI], ward: [-18, 6, H], band: [10, 4, PI], cot: [-6, 8, PI], row9: [-8, -2, 0], dock: [24, -6, H], out: [34, -8, H], west: [-28, 0, -H], north: [0, -26, PI], dome: [0, 0, 0], street: [0, 40, 0] });
const church = s => s.many({ step: [0, 8.6, 0], pew: [-2.4, 1.5, PI], church: [0, 0, 0], bed: [-2.4, 1.5, PI], front: [0, 5.8, 0], street: [0, 16, 0] });
const pad = s => s.many({ fence: [0, 44, PI], h: [0, 0, 0], hangar: [-34, -18, H], ramp: [3, 5, PI], heli: [0, -4, 0], lift: [0, 0, 0] });
