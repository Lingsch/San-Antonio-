// Whoever follows you gets into the car with you and out again with you. Seats come from the model: beside you, then row by row behind.
import { onStep, onFrame, hyp, lerp, wrapA, Bus } from '../../engine/core.js';
import { Art } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { Crowd } from '../../combat/index.js';
import { snap } from './sites.js';
import { decks } from './decks.js';
import { L } from './state.js';
const { sin, cos, abs, min } = Math; let cur = null, wait = 0, A = 1; const on = new Map();
onFrame((dt, a) => { A = a; }, 39);
const DEF = { bus: [[-.6, .93, 4.3]] };
export function seatsOf(c) {
  if (c.seats_) return c.seats_; const i = Art.info?.('veh_' + c.model), s = i?.sit || [.41, .8, .1], n = c.s || {}, LL = n.L || 4.6, l = [], W = abs(s[0]) || .4; l.push([-s[0], s[1], s[2]]); if (c.model === 'bus' || c.model === 'schoolbus') { l.length = 0; for (let k = 0; k < 9; k++) for (const u of [-.98, -.52, .52, .98]) l.push([u, 1.02, 2.6 - k * .86]); } else if (/motor|bike|scooter|atv|jetski/.test(c.model)) { l.length = 0; l.push([0, s[1] + .06, s[2] - .55]); } else { const back = -LL / 2 + 1.05; for (let z = s[2] - .95; z > back && l.length < 8; z -= .9) for (const u of [-W, W]) l.push([u, s[1], z]); } void DEF; return c.seats_ = l;
}
const poseIn = (c, q) => () => { const x = lerp(c.px ?? c.x, c.x, A), z = lerp(c.pz ?? c.z, c.z, A), y = lerp(c.py ?? c.y, c.y, A), yaw = (c.pyaw ?? c.yaw) + wrapA(c.yaw - (c.pyaw ?? c.yaw)) * A, s = sin(yaw), k = cos(yaw); return [x + q[0] * k + q[2] * s, y + q[1] - .46, z - q[0] * s + q[2] * k, yaw]; };
function getIn(e, c, i) { const q = seatsOf(c)[i]; on.set(e, { q, i, act: e.act, safe: e.safe }); e.inCar = c; e.fixed = 1; e.safe = 1; e.path = null; e.st = null; e.act = 'sit'; e.hidden = q ? 0 : 1; e.pose0 = q ? poseIn(c, q) : null; }
export function getOut(c) { let n = 0; for (const [e, o] of on) { e.inCar = null; e.fixed = 0; e.safe = o.safe; e.act = null; e.hidden = 0; e.pose0 = null; if (e.gone) continue; const s = n % 2 ? -1 : 1, v = .6 - (n >> 1) * .9, a = c.yaw, w = (c.s?.W || 2) / 2 + .7, x = c.x + s * w * cos(a) + v * sin(a), z = c.z - s * w * sin(a) + v * cos(a), p = snap(x, z, P, { r: 5 }) || [x, z]; e.x = e.px = p[0]; e.z = e.pz = p[1]; e.lv = 0; n++; } on.clear(); }
onStep(dt => {
  if (!L.on) { if (on.size) { getOut(cur || P); cur = null; } return; } const c = P.car; if (c !== cur) { if (cur) getOut(cur); cur = c; wait = .35; } if (!c) return; if ((wait -= dt) <= 0) { wait = .3; if (c.speed < 4) { const S = seatsOf(c), used = new Set([...on.values()].map(o => o.i)); for (const e of Crowd.L) { if (!e.follow || e.dead || !e.alive || on.has(e) || e.state === 'turning' || hyp(e.x - c.x, e.z - c.z) > 9 + (c.s?.L || 5) / 2) continue; let i = 0; while (used.has(i)) i++; used.add(i); getIn(e, c, i); void S; } } }
  for (const [e, o] of on) { if (e.gone || !e.alive || e.dead) { on.delete(e); e.inCar = null; e.pose0 = null; continue; } const q = o.q || [0, 1, 0], s = sin(c.yaw), k = cos(c.yaw); e.x = c.x + q[0] * k + q[2] * s; e.z = c.z - q[0] * s + q[2] * k; e.y = c.y + q[1] - .46; e.yaw = c.yaw; e.vx = e.vz = 0; e.face = null; }
}, 62);
// people on a floor that travels are drawn between two steps of that floor, not between two of their own
onStep(() => { for (const d of decks) for (const [e, q] of d.on) if (!e.pose0) e.pose0 = () => { if (e.deck !== d) { e.pose0 = null; return null; } const c = d.c, x = lerp(c.px ?? c.x, c.x, A), z = lerp(c.pz ?? c.z, c.z, A), y = lerp(c.py ?? c.y, c.y, A), yaw = (c.pyaw ?? c.yaw) + wrapA(c.yaw - (c.pyaw ?? c.yaw)) * A, s = sin(yaw), k = cos(yaw); return [x + q.u * k + q.v * s, y + d.y + (q.gu === undefined ? q.up : 0) + (d.lift?.(q.u, q.v) || 0), z - q.u * s + q.v * k, q.gu !== undefined ? e.yaw : yaw + q.a]; }; }, 63);
export const riding = on; void Bus; void min;
