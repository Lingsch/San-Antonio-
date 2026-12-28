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
const onRoof = (x, z, top) => { const t = X.roofTop ? X.roofTop(x, z) : null; return t !== null && t <= top ? t : -1e9; };
export const floorAt = (x, z, y, r = .2, up = WALK.step) => Math.max(X.hgt(x, z), Solid.top(x, z, y, r, up), X.deckAt(x, z, y + Math.max(up, .5)), onRoof(x, z, y + Math.max(up, .3)));
X.pushOut = (e, r = .3) => Solid.push(e, r, e.h || 1.7, WALK.step);
let body = null; export const setBody = async (look, wear) => { await Folk.load(); if (body) { body.root.removeFromParent(); body.dispose(); } body = P.body = Folk.make(look?.seed ?? 'rod', look || {}, wear || {}); G.moving.add(body.root); P.model = body.m; };
export function teleport(x, z, yaw = P.yaw, y) { P.x = P.px = x; P.z = P.pz = z; P.yaw = P.pyaw = yaw; P.vx = P.vz = P.vy = 0; P.y = P.py = y ?? floorAt(x, z, X.hgt(x, z) + .5); if (S.players) Object.assign(Player('you'), { x, z, yaw }); cam.yaw = yaw; X.moved?.(); }
// what is right ahead at knee to head height that could be climbed
function ledge() { const s = Math.sin(P.yaw), c = Math.cos(P.yaw), h = Solid.ray(P.x, P.y + .6, P.z, s, 0, c, .95) || Solid.ray(P.x, P.y + 1.1, P.z, s, 0, c, .95); if (!h) return null; const x = h.x + s * .35, z = h.z + c * .35, t = Math.max(Solid.top(x, z, P.y + 2.35, .12, 0), onRoof(x, z, P.y + 2.35)), g = Math.max(t, -1e8), up = g - P.y; if (up < .5 || up > 2.35) return null; if (Solid.ray(x, g + .15, z, 0, 1, 0, 1.2, q => q !== h.c && q.y0 > g)) return null; return { x, z, y: g, up }; }
// pushed against the edge of a doorway, a shelf or a car, you take a step to the side by yourself, if there is a way through within a meter
const T = { x: 0, y: 0, z: 0 }, room = (x, z, h) => { T.x = x; T.y = P.y; T.z = z; Solid.push(T, P.r, h, WALK.step); return hyp(T.x - x, T.z - z) < .04; };
function slip(dx, dz, dt) { const h = P.duck > .5 ? 1.15 : 1.72; let way = 0, far = 9; for (const s of [1, -1]) for (const d of [.25, .5, .75, 1, 1.25, 1.5]) { if (d >= far) break; const x = P.x - dz * s * d, z = P.z + dx * s * d; if (!room(x, z, h)) break; if (room(x + dx * .4, z + dz * .4, h) && room(x + dx * .8, z + dz * .8, h)) { way = s; far = d; break; } } if (way) { const q = Math.min(far, 2.4 * dt); P.x -= dz * way * q; P.z += dx * way * q; } }
// One world-space direction for the next physics tick. It cannot latch,
// override a thumbstick, or become input for a vehicle or another action.
let guidance = null;
export function guideStep(direction = null) { guidance = direction; }
function move(dt) {
  const guide = guidance; guidance = null;
  P.px = P.x; P.py = P.y; P.pz = P.z; P.pyaw = P.yaw; if (P.car) return; if (P.act) { const a = P.act; a.t += dt; const u = clamp(a.t / a.d, 0, 1); a.fn(u, dt); if (u >= 1) { P.act = null; a.end?.(); } return; }
  const locked = P.frozen > 0 || G.menu || cam.scene, mx = locked ? 0 : In.mx, mz = locked ? 0 : In.mz;
  const guided = guide && !locked && hyp(mx, mz) <= .05, cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw);
  const wx = guided ? guide.x : -mx * cs - mz * sn, wz = guided ? guide.z : mx * sn - mz * cs;
  const l = Math.min(1, guided ? hyp(wx, wz) : hyp(mx, mz)), hot = l > .05;
  if (!locked && Input.hit('duck')) P.ducked = !P.ducked; const run = !locked && !guided && (Input.held('run') || P.autorun) && l > .5 && !(P.tired > 0), lv = X.waterLevel ? X.waterLevel(P.x, P.z) : null, depth = lv === null || lv === undefined ? 0 : Math.max(0, lv - floorAt(P.x, P.z, P.y)); P.swim = depth > 1.25; const duck = P.ducked && !P.swim; if (run && duck) P.ducked = false; P.duck = damp(P.duck, P.ducked ? 1 : 0, 10, dt);
  let v = P.swim ? WALK.swim : duck ? WALK.duck : run ? WALK.run : l < .55 ? WALK.stroll : WALK.walk; v *= hot ? Math.max(l, .5) : 0; if (P.slow) v *= P.slow; if (depth > .3 && !P.swim) v *= .6; P.running = run && hot;
  const k = P.ground ? (hot ? 11 : 14) : 2.2, tx = hot ? wx / (l || 1) * v : 0, tz = hot ? wz / (l || 1) * v : 0; P.vx = damp(P.vx, tx, k, dt); P.vz = damp(P.vz, tz, k, dt);
  if (cam.first) P.yaw = cam.yaw; else if (cam.tight && !P.car && !cam.scene) P.yaw = turnTo(P.yaw, cam.yaw, dt * 14); else if (P.face !== undefined && P.face !== null) P.yaw = turnTo(P.yaw, P.face, dt * 12); else if (hot) P.yaw = turnTo(P.yaw, Math.atan2(wx, wz), dt * (P.ground ? 11 : 4));
  P.x += P.vx * dt; P.z += P.vz * dt; const x0 = P.x, z0 = P.z; P.hit = Solid.push(P, P.r, P.duck > .5 ? 1.15 : 1.72, WALK.step); if (P.hit) { const nx = P.x - x0, nz = P.z - z0, n = hyp(nx, nz); if (n > 1e-5) { const d = (P.vx * nx + P.vz * nz) / n; if (d < 0) { P.vx -= nx / n * d; P.vz -= nz / n * d; } } }
  if (P.hit && hot && P.ground && l > .5) { const ux = wx / l, uz = wz / l; if (((P.x - P.px) * ux + (P.z - P.pz) * uz) / dt < v * .3) slip(ux, uz, dt); }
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
// the hips stay on the seat however far it leans (on a motorcycle in a corner, in a banking plane)
const _hip = new THREE.Vector3(), onSeat = r => { _hip.set(0, P.hipUp ?? .46, 0).applyEuler(r.rotation); r.position.set(P.seat.x - _hip.x, P.seat.y - _hip.y, P.seat.z - _hip.z); };
onFrame((dt, a) => { const x = lerp(P.px, P.x, a), y = lerp(P.py, P.y, a), z = lerp(P.pz, P.z, a), yaw = P.pyaw + wrapA(P.yaw - P.pyaw) * a; P.at = { x, y, z, yaw }; if (!body) return; const r = body.root; r.position.set(x, y, z); r.rotation.y = yaw; r.visible = !P.hidden && !P.unseen && !(cam.first && !cam.showMe) && !(cam.tight && !cam.scene && !cam.first && !P.car); if (P.car && P.seat) { r.rotation.order = 'YXZ'; r.rotation.set(-(P.seat.pitch || 0), P.seat.yaw, P.seat.roll || 0); onSeat(r); } else if (r.rotation.x || r.rotation.z) r.rotation.set(0, yaw, 0);
  body.tick(dt, P.pose ? { ...P.pose } : { speed: P.car ? 0 : P.speed || 0, air: !P.ground && !P.swim && !P.act, swim: P.swim, sneak: P.duck > .5, sit: P.car ? 1 : 0, climb: !!P.act }); if (P.car && body.m?.B?.pelvis) { body.m.B.pelvis.updateWorldMatrix(true, false); const A = body.m.B.pelvis.matrixWorld.elements, B = r.matrixWorld.elements, k = Math.hypot(B[4], B[5], B[6]) || 1; P.hipUp = clamp(((A[12] - B[12]) * B[4] + (A[13] - B[13]) * B[5] + (A[14] - B[14]) * B[6]) / k, .2, 1.1); if (P.seat) onSeat(r); const H = body.m.B.head, s = P.car.s, roof = s.open ? 9 : P.car.y + s.H - .05 - (P.seat?.y ?? P.car.y), was = r.scale.y; if (H && s.H < 2) { H.updateWorldMatrix(true, false); const need = (H.matrixWorld.elements[13] - body.m.B.pelvis.matrixWorld.elements[13]) / was + .42; r.scale.setScalar(clamp(roof / need, .68, 1)); } } else if (r.scale.y !== 1) r.scale.setScalar(1); }, 20);
