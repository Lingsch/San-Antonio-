// Fills a place with the people who would be there: a store on Thursday of Fiesta week, a line, a park, a field of cots. They stroll, queue, talk and sit.
import './carts.js';
import { X, clamp, hyp } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { G } from '../../engine/core.js';
import { Slider } from '../../engine/contracts.js';
import { War, Crowd } from '../../combat/index.js';
import { snap } from './sites.js';
import { dress } from './dress.js';
import { Stage } from './stage.js';
const { PI, sin, cos, random } = Math, H = PI / 2, rnd = (a, b) => a + random() * (b - a), pick = a => a[Math.floor(random() * a.length)];
Slider.add({ id: 'packed', group: 'People', name: 'How full places are', min: .2, max: 1.6, step: .1, value: 1 });
const LOOK = { shop: 'shop', campus: 'campus', office: 'office', hospital: 'hospital', park: 'park', fiesta: 'fiesta', ramp: 'ramp', downtown: 'downtown', army: 'army', folk: undefined };
// who wears the clothes of the place, and how many of them
const WEAR = { army: ['m_army', 'f_army', 'soldier', 1], ramp: ['m_worker', 'f_worker', 'rampworker', .85] };
const one = (mix, x, z, yaw, o = {}) => { const W = WEAR[mix], look = W && !o.look && random() < W[3] ? dress({ body: random() < .28 ? W[1] : W[0], wear: W[2] }, mix + random()) : null, e = Crowd.one('person', x, z, 0, { place: LOOK[mix], yaw, ...(look ? { look } : {}), ...o }); if (e) { e.face = yaw; e.brave = 0; } return e; };
// somebody who walks about: a goal now and then, a while of standing in between
function stroll(e, pts, act) { let t = rnd(1, 9); e.brain = (q, dt) => { if (q.state !== 'stand') return false; if ((t -= dt) > 0) return false; t = rnd(4, 14); const p = pick(pts); if (p) Crowd.send(q, p[0], p[1], { speed: q.push ? rnd(.7, 1) : rnd(.9, 1.35), yaw: p[2], act: q.push ? null : p[3] ?? act ?? pick([null, 'shelf', null, 'text', 'hips']) }); return false; }; }
Stage.prototype.crowdOf = function (s) {
  if (this.skip && !s.keep) return; const k = Slider.get('packed') ?? 1, n = Math.round(s.n * k * (G.low ? .6 : 1)), D = this.site; if (s.at === 'store') return fillStore(this, n); if (this.site.fill?.(this, s, n)) return; if (PLACE[s.at] && D.set === PLACE[s.at]) return fillPlace(this, s, n); const q = this.at(s.at) || P;
  if (s.q) { for (let i = 0; i < n; i++) { const p = this.site.has('line' + i) ? this.at('line' + i) : null; if (!p) break; if (Crowd.L.some(e => hyp(e.x - p.x, e.z - p.z) < .5)) continue; const e = one(s.mix, p.x, p.z, p.yaw ?? 0, { act: pick(['idle', 'text', 'crossed', 'hold', 'phone']) }); if (e) e.queue = i; } return; }
  const R = { dome: 24, church: 8, plaza: 16, market: 14, street: 20, campus: 18, zoo: 20, park: 20, river: 14 }[s.at] || clamp(4 + n * .35, 5, 16), pts = []; for (let i = 0; i < n + 8; i++) { const a = rnd(0, 6.28), r = R * Math.sqrt(random()), p = snap(q.x + sin(a) * r, q.z + cos(a) * r, this.site.anchor || P, { r: 4 }); if (p && !pts.some(o => hyp(o[0] - p[0], o[1] - p[1]) < .7)) pts.push([p[0], p[1], rnd(0, 6.28)]); }
  pts.slice(0, n).forEach((p, i) => { const sit = s.sit || s.cots && random() < .6, e = one(s.mix, p[0], p[1], p[2], { act: sit ? pick(['sitground', 'sitsad', 'sitground', 'lie']) : pick(['idle', 'idle2', 'talk', 'text', 'phone', 'crossed', 'hips', 'talk2', 'listen', 'laugh', 'look']) }); if (!e) return; if (sit) e.fixed = 1; else if (i % 3 === 0) stroll(e, pts); if (s.mix === 'army') { e.held = 'carbine'; e.brave = 1; e.act = 'hold'; } });
};
// the other places people work: a phone floor, a lecture hall, a concourse. where: the word in the script, set: where it means that
const PLACE = { floor: 'office', seats: 'college', campus: 'college', park: 'park', mall: 'mall' };
function fillPlace(st, s, n) {
  const D = st.site, a = D.a, put = (u, v, y, o) => { const p = D.w(u, v); if (Crowd.L.some(e => hyp(e.x - p[0], e.z - p[1]) < .55) || hyp(P.x - p[0], P.z - p[1]) < .7) return null; const e = one(s.mix, p[0], p[1], a + y, o); return e; };
  if (s.at === 'floor') { const l = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) for (const u of [-1, 1]) for (const k of [-1, 1]) l.push([-29.4 + c * 4.6 + u, -14.9 + r * 5 + k * 1.24, k > 0 ? PI : 0]); l.sort(() => random() - .5); for (const [u, v, y] of l.slice(0, n)) { const e = put(u, v, y, { act: pick(['type', 'sitphone', 'type', 'sit']) }); if (e) e.fixed = 1; } return; }
  if (s.at === 'seats') { const l = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if (c !== 4) l.push([-6.4 + c * 1.72, -16.62 + r * 1.22]); l.sort(() => random() - .5); let k = 0; for (const [u, v] of l) { if (k >= n) break; const e = put(u, v, PI, { act: pick(['sit', 'type', 'sit', 'sitphone']) }); if (e) { e.fixed = 1; k++; } } return; }
  const pts = [], F = War.field; for (let i = 0; i < n * 4 && pts.length < n + 12; i++) { const c = pick(random() < .55 && D.stroll ? D.stroll : D.depts || [[0, 0]]), q = D.w(c[0] + rnd(-4.6, 4.6), c[1] + rnd(-2.6, 2.6)); if (!F.inside(q[0], q[1], 2)) continue; const p = snap(q[0], q[1], D.anchor || P, { r: 3 }); if (p && !pts.some(o => hyp(o[0] - p[0], o[1] - p[1]) < .8)) pts.push([p[0], p[1], a + pick([0, PI, H, -H])]); }
  pts.slice(0, n).forEach((p, i) => { const e = one(s.mix, p[0], p[1], p[2], { act: pick(['idle', 'talk', 'text', 'phone', 'crossed', 'hips', 'talk2', 'idle2', 'listen', 'look']) }); if (e && i % 2 === 0) stroll(e, pts); });
}
// a grocery store: a cashier and a line at the other registers, carts in the aisles, people coming and going
function fillStore(st, n) {
  const s = st.site, w = (u, v) => s.w(u, v), a = s.a, low = G.low, row = s.row, L = []; let left = n;
  row.forEach((r, i) => { const e = Math.abs(i - s.me); if (!e || e > (low ? 1 : 3)) return; if (i !== s.me + 1) { const p = w(r.x + .85, r.z + .5), c = one('shop', p[0], p[1], a - H, { act: 'scan', body: random() < .5 ? 'f_apron' : 'm_apron' }); if (c) { c.fixed = 1; c.brave = 1; } } for (let k = 0, m = low ? 2 : 2 + Math.floor(rnd(0, 3)); k < m && left > 0; k++, left--) { const p = w(r.x - .85, r.z - .2 - k * 1.45), c = one('shop', p[0], p[1], k ? a : a + H, { act: k ? pick(['pushidle', 'text', 'idle']) : pick(['idle', 'text']) }); if (c && c.act === 'pushidle') c.push = 1; } });
  const pts = [], X0 = s.lane.X, Z = s.lane.Z; for (const d of s.depts) for (let i = 0; i < 4; i++) pts.push([d[0] + rnd(-3.4, 3.4), d[1] + rnd(-3, 3)]); for (let i = 0; i < 46; i++) pts.push([X0 + rnd(-24, 24), Z - rnd(6, 34)]); const at = []; pts.sort((p, q) => hyp(p[0] - X0, p[1] - Z) - hyp(q[0] - X0, q[1] - Z)); for (const p of pts) { const c = w(p[0], p[1]), q = snap(c[0], c[1], P, { r: 4 }); if (q && !at.some(o => hyp(o[0] - q[0], o[1] - q[1]) < 1.1)) at.push([q[0], q[1], a + pick([0, PI, H, -H])]); }
  at.slice(0, Math.max(0, left)).forEach((p, i) => { const push = random() < .4, e = one('shop', p[0], p[1], p[2], { act: push ? null : pick(['shelf', 'idle', 'text', 'shelf', 'talk']) }); if (!e) return; if (push) e.push = 1; if (i % 2 === 0) stroll(e, at); L.push(e); });
  // more come in, and some go out with full carts
  st.run(function* () { for (; ;) { yield rnd(3, 8); if (st.hot || st.done || !at.length) return; if (Crowd.count(false) > n + 12) continue; const d = pick(s.fronts), p = w(d, s.zf + 5), e = one('shop', p[0], p[1], a + PI); if (!e) continue; if (random() < .5) e.push = 1; const q = pick(at); Crowd.send(e, q[0], q[1], { speed: 1.2, then: () => { const o = w(d, s.zf + 14); setTimeout(() => { if (!e.gone && e.alive && !e.dead) Crowd.send(e, o[0], o[1], { speed: 1.2, then: () => Crowd.drop(e) }); }, 9000); } }); } }(), { bg: 1 });
}
// who stands at register three moves up when somebody leaves
Stage.prototype.lineOf = function (at) { return null; };
export { stroll, one };
