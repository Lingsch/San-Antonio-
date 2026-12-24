// Swings swing, rocking chairs rock, a porch swing goes to and fro while somebody sits on it. The body follows the seat.
import { G, onFrame, Bus, S } from '../../engine/core.js';
import { KIND } from '../kinds/index.js';
import { LIVE, wakeUp, settle, Yard } from './live.js';
import { bodyOf } from './aim.js';
import { gain } from './verbs.js';
const { sin, cos, sqrt, min, max } = Math;
// piv: how high the point is that it hangs from (a swing) or rolls on (a rocking chair: 0), top: how far it goes, in radians, up: seconds until then
const SWAY = { swing_set: { piv: 2.04, top: .62, up: 9, each: 1, fun: .5 }, porch_swing: { piv: 2.1, top: .13, up: 4, calm: .35 }, rocking_chair: { piv: 0, top: .11, up: 2.5, w: 2.6, calm: .35 } };
const on = new Map(), key = (t, i) => t.id + ':' + (SWAY[t.k].each ? i : 'x');
Bus.on('use', e => { if (e.verb !== 'sit' || !e.spot || !SWAY[e.thing?.k]) return; const t = e.thing, k = key(t, e.spot.i), old = on.get(k); on.set(k, { t, i: e.spot.i, who: [...(old?.who || []).filter(q => q.who !== e.who), { who: e.who, p: e.spot, x: e.spot.x, y: e.spot.y, z: e.spot.z, h: e.spot.h }], a: old?.a || 0, ph: old?.ph || 0, amp: old?.amp || 0 }); });
onFrame(dt => { for (const [k, o] of on) { const { t, i } = o, D = SWAY[t.k], live = LIVE.get(t.id) || Yard.get(t.id) || wakeUp(t); o.who = o.who.filter(q => bodyOf(q.who)?.sits?.t === t); const busy = o.who.length > 0; if (!live || t.gone) { on.delete(k); continue; } live.keep = 1; const seat = KIND[t.k].seat[i] || [0, .45, 0], R = D.piv ? D.piv - seat[1] : 1; o.amp += busy ? (D.top - o.amp) * min(1, dt / D.up * 1.6) : -o.amp * min(1, dt * .55); const w = D.w || sqrt(9.8 / max(.4, R)); o.ph += dt * w; o.a = sin(o.ph) * o.amp;
    const part = live.parts.find(p => p.name === (D.each ? 'sw' + i : 'all')); if (part) part.piv.rotation.x = -o.a; const yaw = t.yaw0 ?? o.who[0]?.p.yaw ?? 0; for (const q of o.who) { const s = D.piv ? R * sin(o.a) : -seat[1] * sin(o.a) * -1, u = D.piv ? R * (1 - cos(o.a)) : 0; q.p.x = q.x + sin(q.p.yaw) * s; q.p.z = q.z + cos(q.p.yaw) * s; q.p.y = q.y + u; const b = bodyOf(q.who); if (b?.pose) b.pose.seatSurface = q.h + u * 0; } void yaw;
    if (busy && (o.gt = (o.gt || 0) + dt) > 2) { for (const q of o.who) gain(q.who, { ...(D.fun ? { fun: D.fun * o.gt } : {}), ...(D.calm ? { calm: D.calm * o.gt } : {}) }); o.gt = 0; }
    if (!busy && o.amp < .008) { if (part) part.piv.rotation.x = 0; on.delete(k); if (![...on.values()].some(q => q.t === t)) { live.keep = 0; if (live.house && !live.want) settle(t); } } } }, 73.6);
void G; void S;
