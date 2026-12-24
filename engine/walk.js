// You on foot: walking, running, jumping, ducking, climbing over things, swimming, floors and steps.
import * as THREE from './three.js';
import { G, S, X, Bus, onStep, onFrame, clamp, damp, turnTo, wrapA, hyp, lerp } from './core.js';
import { Act, City, Input, Player, Slider, Ents } from './contracts.js';
import { In } from './input.js';
import { Solid } from './solid.js';
import { Folk } from './folk.js';
import { cam } from './cam.js';
export const WALK = { stroll: 1.6, walk: 3.3, run: 6.1, duck: 1.35, swim: 1.5, jump: 5.7, fall: 17, step: .46 };
// the player as the world sees it: P.x, P.y, P.z, P.yaw. S.players[0] holds what is saved
export const P = G.player = { id: 'you', kind: 'person', x: 0, y: 0, z: 0, yaw: 0, r: .3, h: 1.75, vx: 0, vy: 0, vz: 0, ground: true, duck: 0, wet: 0, hp: 100, px: 0, py: 0, pz: 0, pyaw: 0, act: null, car: null, frozen: 0, breath: 1 };
export const floorAt = (x, z, y, r = .2, up = WALK.step) => Math.max(X.hgt(x, z), Solid.top(x, z, y, r, up), X.deckAt(x, z, y + Math.max(up, .5)));
X.pushOut = (e, r = .3) => Solid.push(e, r, e.h || 1.7, WALK.step);
let body = null; export const setBody = async (look, wear) => { await Folk.load(); if (body) { body.root.removeFromParent(); body.dispose(); } body = P.body = Folk.make(look?.seed ?? 'rod', look || {}, wear || {}); G.moving.add(body.root); P.model = body.m; };
export function teleport(x, z, yaw = P.yaw, y) { P.x = P.px = x; P.z = P.pz = z; P.yaw = P.pyaw = yaw; P.vx = P.vz = P.vy = 0; P.y = P.py = y ?? floorAt(x, z, X.hgt(x, z) + .5); if (S.players) Object.assign(Player('you'), { x, z, yaw }); cam.yaw = yaw; X.moved?.(); }
// what is right ahead at knee to head height that could be climbed
function ledge() { const s = Math.sin(P.yaw), c = Math.cos(P.yaw), h = Solid.ray(P.x, P.y + .6, P.z, s, 0, c, .95) || Solid.ray(P.x, P.y + 1.1, P.z, s, 0, c, .95); if (!h) return null; const x = h.x + s * .35, z = h.z + c * .35, t = Solid.top(x, z, P.y + 2.35, .12, 0), g = Math.max(t, -1e8), up = g - P.y; if (up < .5 || up > 2.35) return null; if (Solid.ray(x, g + .15, z, 0, 1, 0, 1.2, q => q !== h.c && q.y0 > g)) return null; return { x, z, y: g, up }; }
function move(dt) {
  P.px = P.x; P.py = P.y; P.pz = P.z; P.pyaw = P.yaw; if (P.car) return; if (P.act) { const a = P.act; a.t += dt; const u = clamp(a.t / a.d, 0, 1); a.fn(u, dt); if (u >= 1) { P.act = null; a.end?.(); } return; }
  const locked = P.frozen > 0 || G.menu || cam.scene; let mx = locked ? 0 : In.mx, mz = locked ? 0 : In.mz; const l = Math.min(1, hyp(mx, mz)), cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw), wx = -mx * cs - mz * sn, wz = mx * sn - mz * cs; const hot = l > .05;
  if (!locked && Input.hit('duck')) P.ducked = !P.ducked; const run = !locked && (Input.held('run') || P.autorun) && l > .5 && !(P.tired > 0), depth = X.depth ? X.depth(P.x, P.z) : 0; P.swim = depth > 1.25; const duck = P.ducked && !P.swim; if (run && duck) P.ducked = false; P.duck = damp(P.duck, P.ducked ? 1 : 0, 10, dt);
  let v = P.swim ? WALK.swim : duck ? WALK.duck : run ? WALK.run : l < .55 ? WALK.stroll : WALK.walk; v *= hot ? Math.max(l, .5) : 0; if (P.slow) v *= P.slow; if (depth > .3 && !P.swim) v *= .6; P.running = run && hot;
  const k = P.ground ? (hot ? 11 : 14) : 2.2, tx = hot ? wx / (l || 1) * v : 0, tz = hot ? wz / (l || 1) * v : 0; P.vx = damp(P.vx, tx, k, dt); P.vz = damp(P.vz, tz, k, dt);
  if (cam.first) P.yaw = cam.yaw; else if (P.face !== undefined && P.face !== null) P.yaw = turnTo(P.yaw, P.face, dt * 12); else if (hot) P.yaw = turnTo(P.yaw, Math.atan2(wx, wz), dt * (P.ground ? 11 : 4));
  P.x += P.vx * dt; P.z += P.vz * dt; const x0 = P.x, z0 = P.z; P.hit = Solid.push(P, P.r, P.duck > .5 ? 1.15 : 1.72, WALK.step); if (P.hit) { const nx = P.x - x0, nz = P.z - z0, n = hyp(nx, nz); if (n > 1e-5) { const d = (P.vx * nx + P.vz * nz) / n; if (d < 0) { P.vx -= nx / n * d; P.vz -= nz / n * d; } } }
  const lim = 29940; P.x = clamp(P.x, -lim, lim); P.z = clamp(P.z, -lim, lim);
  const f = floorAt(P.x, P.z, P.y); if (P.swim) { P.y = damp(P.y, f + depth - 1.32, 6, dt); P.vy = 0; P.ground = false; P.drop = 0; } else if (P.ground) { if (f > P.y - .5) { P.y = f > P.y ? damp(P.y, f, 18, dt) : Math.max(f, P.y - dt * 7); if (Math.abs(P.y - f) < .01) P.y = f; } else { P.ground = false; P.vy = 0; P.top = P.y; } } if (!P.ground && !P.swim) { P.vy -= WALK.fall * dt; P.y += P.vy * dt; P.top = Math.max(P.top ?? P.y, P.y); if (P.y <= f && P.vy <= 0) { const fell = P.top - f; P.y = f; P.vy = 0; P.ground = true; if (fell > 3.4) Bus.emit('fell', { who: 'you', height: fell }); Bus.emit('land', { who: 'you', height: fell }); P.top = null; } }
  if (!locked && Input.hit('jump')) { const q = ledge(); if (q && !P.swim) climb(q); else if (P.ground) { P.vy = WALK.jump; P.ground = false; P.top = P.y; P.ducked = false; } else if (P.swim && q) climb(q); }
  P.speed = hyp(P.x - P.px, P.z - P.pz) / dt; P.stepT = (P.stepT || 0) + P.speed * dt; if (P.ground && P.stepT > (P.running ? 1.5 : .82)) { P.stepT = 0; Bus.emit('foot', { x: P.x, z: P.z, run: P.running, duck: P.duck > .5, on: underfoot() }); if (P.running) Bus.emit('noise', { x: P.x, z: P.z, radius: 11, by: 'you', type: 'steps' }); }
}
// what you walk on, for the sound of it
function underfoot() { const I = G.indoors; if (I) { const k = I.room && (I.room.ground || ''); return I.b && (I.b.kind === 'house' || I.b.kind === 'apartments') && !/tile|concrete|vct|polished/.test(k) ? 'wood' : 'hard'; } const K = X.K; if (!K || !K.Map_.roadNear) return 'hard'; if (X.deckAt(P.x, P.z, P.y + .4) > P.y - .3) return 'hard'; const r = K.Map_.roadNear(P.x, P.z, 26); if (r && r.d < r.e.hw + (r.e.sw || 1.6) + .3) return 'hard'; if (K.City.onLane && K.City.onLane(P.x, P.z, 0)) return 'hard'; const z = K.Map_.zoneAt(P.x, P.z); return z === 11 || z === 2 || z === 3 ? 'hard' : 'soft'; }
function climb(q) { const a = [P.x, P.y, P.z], high = q.up > 1.2; P.vx = P.vz = P.vy = 0; P.act = { t: 0, d: high ? .85 : .45, name: high ? 'climb' : 'vault', fn(u) { const k = u * u * (3 - 2 * u), up = clamp(u * 1.5, 0, 1); P.y = lerp(a[1], q.y, up); P.x = lerp(a[0], q.x, clamp(k * 1.6 - .6, 0, 1)); P.z = lerp(a[2], q.z, clamp(k * 1.6 - .6, 0, 1)); }, end() { P.ground = true; P.y = q.y; Bus.emit('climbed', { who: 'you', up: q.up }); } }; }
onStep(move, 20);
Act.verb('goto', (who, a) => { teleport(a.x, a.z, a.yaw); return true; });
// the picture between two steps
onFrame((dt, a) => { const x = lerp(P.px, P.x, a), y = lerp(P.py, P.y, a), z = lerp(P.pz, P.z, a), yaw = P.pyaw + wrapA(P.yaw - P.pyaw) * a; P.at = { x, y, z, yaw }; if (!body) return; const r = body.root; r.position.set(x, y, z); r.rotation.y = yaw; r.visible = !P.hidden && !(cam.first && !cam.showMe); if (P.car && P.seat) { r.position.set(P.seat.x, P.seat.y - .46, P.seat.z); r.rotation.y = P.seat.yaw; }
  body.tick(dt, P.pose ? { ...P.pose } : { speed: P.car ? 0 : P.speed || 0, air: !P.ground && !P.swim && !P.act, swim: P.swim, sneak: P.duck > .5, sit: P.car ? 1 : 0, climb: !!P.act }); }, 20);
