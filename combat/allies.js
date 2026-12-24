// The living who fight beside you: whoever has a weapon in the hand and has made up their mind not to run. For both games.
//   Allies.arm(person, 'pistol', { skill, might })     skill 1 is an average shot, 1.5 a trained one, .6 somebody who has never held one
//   Allies.order(person, 'follow' | 'wait' | 'guard' | 'free', { x, z, y, yaw, r })
//   person.hush = 1     no shooting unless one of them is right there
// Everything they do goes through the same Combat.hurt as your own blows, so limbs, falls and noise are the same.
import { Crowd } from './crowd.js';
import { Combat } from './combat.js';
import { W } from './weapons.js';
import { CLIPS } from './rig.js';
const { sin, cos, atan2, hypot, min, max, random } = Math, rnd = (a, b) => a + random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const opt = { aim: 1, reach: 1, ammo: 0 };
export const Allies = {
  opt,
  arm(e, id, o = {}) { const w = W[id] && id !== 'fists' ? W[id] : null; e.held = w ? id : null; const A = e.ally ||= { look: 0, cd: 0, rel: 0, skill: 1, might: 1, burst: 0, leash: 5.5 }; Object.assign(A, o); A.mag = w?.mag || 0; A.swing = null; A.foe = null; e.brave = 1; e.brain = think; e.stand = w?.c === 'gun' ? (w.hands === 2 ? 'low2' : 'low1') : 'idle'; return e; },
  disarm(e) { e.held = null; e.ally = null; if (e.brain === think) e.brain = null; e.stand = 'idle'; },
  order(e, what, p) { const A = e.ally ||= { look: 0, cd: 0, rel: 0, skill: 1, might: 1, burst: 0, leash: 5.5 }; if (!e.brain) e.brain = think; e.ord = what; e.path = null; e.act = null; e.fixed = 0; e.sit = 0; if (what === 'follow') { e.follow = 1; e.state = 'follow'; A.post = null; } else { e.follow = 0; A.post = what === 'free' ? null : { x: p?.x ?? e.x, z: p?.z ?? e.z, y: p?.y, yaw: p?.yaw ?? e.yaw, r: p?.r ?? (what === 'guard' ? 4 : 1.5) }; if (hypot((A.post?.x ?? e.x) - e.x, (A.post?.z ?? e.z) - e.z) > .8) Crowd.send(e, A.post.x, A.post.z, { speed: 1.8, yaw: A.post.yaw, y: A.post.y }); else e.state = 'stand'; } },
  foes: () => Crowd.deadNear || []
};
const leaderOf = e => e.leader || Crowd.players[0];
function pickFoe(e, A, w, gun) {
  const F = Crowd.field, high = A.post?.y > e.floor + 1.5 || e.high, base = e.follow ? leaderOf(e) : A.post || e, far = gun ? (high ? 30 : 15 + 3 * A.skill) * opt.reach : A.leash + 1.5; let b = null, bs = 1e9;
  for (const z of Allies.foes()) { if (!z.alive || z.gone || z.hidden || !gun && z.lv !== e.lv && !z.st) continue; const d = hypot(z.x - e.x, z.z - e.z); if (d > far) continue; const own = z.tgt === e, holds = z.state === 'hold', busy = z.state === 'hunt' || z.state === 'attack' || z.horde || own; if (gun && e.hush && d > 2.6 && !holds) continue; if (!gun && hypot(z.x - base.x, z.z - base.z) > A.leash + (own ? 2 : 0)) continue; if (!busy && !(d < 5) && !e.watch) continue; let s = d - (holds ? 9 : 0) - (own ? 2 : 0) + (z.down ? 2 : 0); if (s >= bs) continue; if (d > 1.6 && !high && F && (z.lv === e.lv && !z.st ? !F.sees(e.x, e.z, z.x, z.z, e.lv) : F.ray(e.x, e.z, (z.x - e.x) / d, (z.z - e.z) / d, Math.max(.1, d - .5), e.y + 1.4, (z.y + 1 - e.y - 1.4) / d, 0))) continue; b = z; bs = s; }
  return b;
}
export function think(e, dt) {
  const A = e.ally; if (!A || !e.alive || e.dead || e.downT > 0 || e.inCar || e.st) return false; const w = W[e.held] || W.fists, gun = w.c === 'gun'; if (A.cd > 0) A.cd -= dt; if (A.rel > 0) A.rel -= dt;
  if ((A.look -= dt) <= 0) { A.look = rnd(.2, .36); const f = pickFoe(e, A, w, gun); if (f && !A.foe) A.see = .28 / A.skill; A.foe = f; } const f = A.foe && A.foe.alive && !A.foe.gone ? A.foe : null;
  if (A.swing) { const s = A.swing; s.t += dt; if (!s.hit && s.t > s.T * .42) { s.hit = 1; const z = s.f; if (z.alive && hypot(z.x - e.x, z.z - e.z) < w.reach + .55) { const d = hypot(z.x - e.x, z.z - e.z) || 1; Combat.hurt({ to: z, by: e, dmg: (w.dmg || 13) * .85 * A.might * rnd(.85, 1.2), type: w.edge === 'cut' ? 'blade' : 'blunt', edge: w.edge, part: z.down || z.kind === 'crawl' ? 'head' : random() < .3 * A.skill ? 'head' : random() < .25 ? (random() < .5 ? 'armL' : 'armR') : 'body', dir: [(z.x - e.x) / d, (z.z - e.z) / d], kb: (w.kb || 2) * .8 }); Crowd.env.emit?.('landed', { e, w }); } } else if (s.t < s.T * .42 && s.f.alive) e.yaw += clamp(Math.atan2(sin(atan2(s.f.x - e.x, s.f.z - e.z) - e.yaw), cos(atan2(s.f.x - e.x, s.f.z - e.z) - e.yaw)), -9 * dt, 9 * dt); Crowd.move(e, 0, 0, 0, dt, 9, 8, e.yaw); if (s.t >= s.T) A.swing = null; return true; }
  if (!f) { if (A.rel > 0 && gun) { Crowd.setClip(e, w.hands === 2 ? 'reload2' : 'reload1', (CLIPS[w.hands === 2 ? 'reload2' : 'reload1']?.dur || .8) / (w.rel * 1.3), {}); if (!e.follow) return true; } A.see = 0; return false; }
  const dx = f.x - e.x, dz = f.z - e.z, d = hypot(dx, dz) || .01, face = atan2(dx, dz), L = e.follow ? leaderOf(e) : null, off = L ? hypot(L.x - e.x, L.z - e.z) : 0;
  if (gun) {
    if (L && off > 8.5 && d > 3) return false; let mx = 0, mz = 0, sp = 0; if (d < 2.4 && !e.high) { mx = -dx / d; mz = -dz / d; sp = 1.7; } Crowd.move(e, mx, mz, sp, dt, 8, 10, face); if (A.rel > 0) { const c = w.hands === 2 ? 'reload2' : 'reload1'; Crowd.setClip(e, c, (CLIPS[c]?.dur || .8) / (w.rel * 1.3), {}); return true; }
    const turned = Math.abs(Math.atan2(sin(face - e.yaw), cos(face - e.yaw))) < .16; if (A.see > 0) A.see -= dt; if ((A.shotT = (A.shotT || 0) - dt) <= 0) Crowd.setClip(e, w.hands === 2 ? 'aim2' : 'aim1', 1, { fade: .14 }); if (turned && A.see <= 0 && A.cd <= 0) shoot(e, A, w, f, d, dx / d, dz / d); return true;
  }
  if (d > (w.reach || 1.15) + .1) { if (L && off > A.leash + 1.5) return false; const F = Crowd.field; let mx = dx / d, mz = dz / d; if (d > 2 && F && !F.clear(e.x, e.z, f.x, f.z, e.lv, 0)) { if (!e.path || (e.rp = (e.rp || 0) - dt) <= 0) { e.rp = .6; e.path = F.path(e.x, e.z, f.x, f.z, e.lv, 0); e.pi = 0; } if (e.path && Crowd.along(e, dt)) { mx = Crowd.mx; mz = Crowd.mz; } } Crowd.move(e, mx, mz, d > 3 ? 3.4 : 2.1, dt, 8, 9, null); const v = hypot(e.vx, e.vz); Crowd.setClip(e, v > 2.7 ? 'run' : v > .3 ? 'hurry' : 'ready' + (w.hands === 2 ? 2 : 1), v > .3 ? clamp(v / 2.4, .6, 1.5) : 1, { fade: .15 }); return true; }
  e.path = null; if (A.cd > 0) { Crowd.move(e, 0, 0, 0, dt, 9, 9, face); Crowd.setClip(e, w.id === 'fists' ? 'readyfist' : w.hands === 2 ? 'ready2' : 'ready1', 1, { fade: .15 }); return true; }
  const T = (w.t || .5) * 1.35, C = w.chain || ['s0.right'], c = C[A.burst++ % C.length]; A.swing = { t: 0, T, f }; A.cd = T + rnd(.15, .5) / A.skill; Crowd.setClip(e, c, (CLIPS[c]?.dur || .6) / T, { u: 0, again: 1, fade: .08 }); Crowd.env.emit?.('swing', { e }); Combat.env.noise?.(e.x, e.z, w.noise || 5, e, 'blow'); return true;
}
function shoot(e, A, w, f, d, ux, uz) {
  const p = clamp((1.18 - d / ((w.near || 18) * 1.5 + 8)) * A.skill * opt.aim * (f.sp > 2.5 ? .7 : 1), .10, .95), hit = random() < p, y0 = (e.y || 0) + 1.38 * (e.look?.tall || 1), low = f.down || f.kind === 'crawl', y1 = f.y + (low ? .3 : 1.15), q = hit ? 1 : 1 + rnd(.2, 1.2), side = hit ? 0 : rnd(-1, 1) * .09 * d, x1 = e.x + ux * d * q + uz * side, z1 = e.z + uz * d * q - ux * side; const dy = (y1 - y0) / d;
  Crowd.env.emit?.('shot', { who: e, w, hits: [{ x: x1, y: y1 + (hit ? 0 : rnd(-.3, .5)), z: z1, e: hit ? f : null }], m: [e.x + ux * .7 - uz * .1, y0 - .04, e.z + uz * .7 + ux * .1], dx: ux, dy, dz: uz }); Combat.env.noise?.(e.x, e.z, w.noise || 34, e, w.noise > 14 ? 'shot' : 'quiet');
  if (hit) Combat.hurt({ to: f, by: e, dmg: (w.dmg || 30) * (w.pel ? w.pel * clamp(1.15 - d / 24, .2, .85) : 1), type: 'gun', part: low ? 'head' : random() < .22 * A.skill ? 'head' : random() < .3 ? (random() < .5 ? 'legL' : 'legR') : 'body', dir: [ux, uz], kb: w.kb || 1, pen: w.pen });
  const c = w.hands === 2 ? 'recoil2' : 'recoil1'; Crowd.setClip(e, c, 1, { u: 0, again: 1, fade: .04 }); A.shotT = .2; A.mag--; A.burst++; A.cd = w.auto ? (A.burst % 3 ? (w.rate || .1) * 1.1 : rnd(.65, 1.15) / A.skill) : max(.3, (w.rate || .3) * 1.35) * rnd(.95, 1.5) / A.skill; if (A.mag <= 0) { A.mag = w.mag || 10; A.rel = (w.rel || 1.5) * 1.3; Crowd.env.emit?.('reload', { who: e, w }); }
}
