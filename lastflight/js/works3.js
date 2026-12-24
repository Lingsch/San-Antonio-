// Words of the newer days: leading a group about, going through a wall by a small door, holding gates that are really there.
import { Bus, clamp, hyp, wrapA } from '../../engine/core.js';
import { P, teleport } from '../../engine/walk.js';
import { Crowd, War } from '../../combat/index.js';
import './works.js'; import './works2.js'; import './weekendstage.js';
import { WORK } from './works.js';
import { Stage } from './stage.js';
import { L, words } from './state.js';
import { HUD } from './hud.js';
import { snap } from './sites.js';
const { sin, cos, PI, min, max, random, atan2 } = Math, V = Stage.prototype, rnd = (a, b) => a + random() * (b - a);
// ---------- a group walks behind you and stands round you when you stop ----------
V.lead = function* (s) {
  const q0 = this.at(s.at), G0 = () => Crowd.L.filter(e => e.tour && e.alive && !e.dead && e.state !== 'flee'); for (const id of this.site.tour || []) { const e = this.body(id); if (e && e !== P) { e.tour = 1; e.fixed = 0; } } if (this.skip) { this.skipTo(s.at); for (const e of G0()) this.put(e, { x: P.x + rnd(-3, 3), z: P.z + rnd(-3, 3) }); return; }
  this.goal(s.t, s.at, 'person'); let t = 0, wait = 0; for (; ;) { const q = this.at(s.at) || q0; if ((t -= this.dt) <= 0) { t = .55; G0().forEach((e, i) => { const d = hyp(e.x - P.x, e.z - P.z), want = 2 + (i >> 1) * .75; if (d > want + 1.2) { const k = (i % 2 ? 1 : -1) * (.35 + (i % 3) * .22), a = P.yaw + PI + k, p = snap(P.x + sin(a) * want, P.z + cos(a) * want, P, { r: 3 }); if (p) { e.act = null; Crowd.send(e, p[0], p[1], { speed: d > 12 ? 2.6 : clamp(d * .28, 1.2, 1.9) }); } } }); } if (hyp(q.x - P.x, q.z - P.z) < 2.6 && ((wait += this.dt) > 9 || G0().filter(e => hyp(e.x - P.x, e.z - P.z) < 12).length > G0().length * .7)) break; yield; }
  this.goal(''); const l = G0(), y = q0.yaw ?? P.yaw; l.forEach((e, i) => { const n = l.length, row = i % 2, a = y + ((i + .5) / n - .5) * 2.3, r = 2.7 + row * 1.15, p = snap(P.x + sin(a) * r, P.z + cos(a) * r, P, { r: 3 }) || [P.x + sin(a) * r, P.z + cos(a) * r]; Crowd.send(e, p[0], p[1], { speed: 1.5, yaw: atan2(P.x - p[0], P.z - p[1]), act: ['idle', 'crossed', 'idle2', 'text', 'hips'][i % 5] }); }); P.yaw = P.pyaw = y; for (let k = 0; k < 2.4; k += this.dt) yield;
};
// ---------- everybody goes through a door that the building doesn't have ----------
V.through = function* (s) { const q = this.at(s.to); if (!q) return; const near = Crowd.L.filter(e => !e.dead && e.alive && hyp(e.x - P.x, e.z - P.z) < (s.r || 26)).slice(0, 26); if (this.skip) { this.skipTo(s.to); return; } this.lock(); HUD.fade(1); yield .55; for (const e of Crowd.L.slice()) if (e.dead && e.alive && !e.key) Crowd.drop(e); teleport(q.x, q.z, q.yaw ?? P.yaw, q.y); War.field.fill(P.x, P.z); this.site.got = {}; for (const e of near) { const p = snap(q.x + rnd(-3, 3), q.z + rnd(-3, 3), P, { r: 5 }); if (p) { const f = e.follow; this.put(e, { x: p[0], z: p[1] }); if (f) { e.follow = 1; e.state = 'follow'; } } } yield .3; HUD.fade(0); this.unlock(); };
// ---------- a gate that is really there: people run in, and you decide when it is enough ----------
const gate0 = WORK.gate; WORK.gate = function* (s) {
  const D = this.site, W = D.leaves?.[s.at]; if (!W) return yield* gate0.call(this, s); if (this.skip) { W.set(1, 1); return; } W.set(0, 1); const q = this.at(s.at), yaw = W.yaw, ox = sin(yaw), oz = cos(yaw), hall = { x: q.x - ox * 6, z: q.z - oz * 6 }, inn = new Set(); this.goal(s.t, s.at, 'gate'); if (s.hint) HUD.card(words(s.t), words(s.hint), 'gate'); let n = 0, dead = 0, t = 0, gap = .4, k = 0, on = 0; const offer = () => this.offer('gate', { label: 'Shut it', at: s.at, r: 2.6, top: 7, act: () => { on = 1; } }); offer();
  while (k < 1) {
    t += this.dt; if (n < s.crowd && (gap -= this.dt) <= 0) { gap = rnd(.22, .62) * (24 / max(18, s.crowd)) + .12; n++; const z = random() < .06 + t * .009, p = snap(q.x + ox * rnd(9, 17) + oz * rnd(-6, 6), q.z + oz * rnd(9, 17) - ox * rnd(-6, 6), P, { r: 6 }); if (p) { const e = Crowd.one(z ? (random() < .4 ? 'run' : 'walk') : 'person', p[0], p[1], .3, { place: 'fiesta' }); if (e && !z) { e.script = 1; e.brave = 1; const a = snap(hall.x + rnd(-6, 6), hall.z + rnd(-6, 6), P, { r: 5 }) || [hall.x, hall.z]; Crowd.send(e, a[0], a[1], { speed: rnd(2.6, 3.4), then: u => { inn.add(u.id); u.act = ['cower', 'sitsad', 'idle', 'hips', 'talk'][Math.floor(random() * 5)]; u.ref = 1; } }); } else if (e) { e.horde = 1; dead++; } } }
    if (on) { if (hyp(P.x - q.x, P.z - q.z) > 3.2 || P.hp <= 0) { on = 0; P.scenePose = null; HUD.hold(null); offer(); } else { this.offers.delete('gate'); k = min(1, k + this.dt / 2.4); P.scenePose = 'brace'; P.yaw = yaw; HUD.hold(k, 'gate'); W.set(k * .98); } } yield;
  }
  W.set(1); P.scenePose = null; HUD.hold(null); this.offer('gate'); this.goal(''); for (const e of Crowd.L.slice()) if (!e.dead && e.script && !e.key && e.state === 'go' && (e.x - q.x) * ox + (e.z - q.z) * oz > .5) { e.script = 0; e.brave = 0; Crowd.scare(e, q.x, q.z, { force: 1 }); } L.F.letin = inn.size; return { letin: inn.size, gatedead: dead };
};
// shutting and opening by the script
const shut0 = V.shut, open0 = V.open; V.shut = function (s) { for (const at of s.at) this.site.leaves?.[at]?.set(1, this.skip); return shut0.call(this, s); }; V.open = function (s) { for (const at of s.at) this.site.leaves?.[at]?.set(0, this.skip); return open0.call(this, s); };
void cos; void wrapA; void Bus;
