// art/arms.js (Chat 2): my weapons, tools and carried things in everybody's hands. Chat 4's arms.js, fighter.js and figure.js stay as they are: their shapes are filled in place.
//   takeOver({ arms, rig, Figure, FighterView, Combat, Mine, Mats })      index.js calls it
//   arm(id, { paint, on }) -> THREE.Group in the hand's frame: grip at 0, a blade up (+y) with its edge ahead (+z), a barrel ahead (+z) with its top up. userData.parts: slide mag pump bolt cylinder lever barrels hammer trigger arrow
//   Art.get('wpn_pistol') is the same thing lying about, base at y = 0. manifest hold: { at, lie } leads from one to the other; tip g2 mz top rail: end of the blade, second hand, muzzle, where a scope and a light go
import * as THREE from '../engine/three.js';
import { fill } from './art.js';
import { fists } from './people.js';
let Mine = null, Mats = null; const skin = () => Mats.ride || Mats.gloss; const near = new Map(), wpn = id => 'wpn_' + id;
// from the way it lies to the way a hand holds it
const turn = (a, h) => { const P = a.P, N = a.N, [ax, ay, az] = h.at, l = h.lie || 0; for (let i = 0; i < P.length; i += 3) { const x = P[i] - ax, y = P[i + 1] - ay, z = P[i + 2] - az, u = N[i], v = N[i + 1], w = N[i + 2]; if (l === 1) { P[i] = y; P[i + 1] = z; P[i + 2] = x; N[i] = v; N[i + 1] = w; N[i + 2] = u; } else if (l === 2) { P[i] = x; P[i + 1] = -z; P[i + 2] = y; N[i] = u; N[i + 1] = -w; N[i + 2] = v; } else { P[i] = x; P[i + 1] = y; P[i + 2] = z; } } return a; };
const geoOf = a => { const g = new THREE.BufferGeometry(); put(g, a); return g; }, put = (g, a) => { const B = (v, k, n) => new THREE.BufferAttribute(v, k, n); g.setAttribute('position', B(a.P, 3)); g.setAttribute('normal', B(a.N, 3)); g.setAttribute('color', B(a.C, 3, true)); g.setAttribute('uv', B(a.U, 2)); g.setAttribute('aFx', B(a.F, 3)); g.setIndex(B(a.I, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
const paints = (i, paint) => (i.paint || []).map((p, k) => paint?.[k] ?? p.c);
// the whole weapon with its moving parts, once for every finish
export function shape(id, paint) { const key = id + '|' + (paint || ''); let q = near.get(key); if (q) return q; const i = Mine.info(wpn(id)); q = { id, body: null, parts: [], ready: null }; near.set(key, q); if (!i?.file) return q;
  q.ready = Mine.ready(wpn(id)).then(L => { const h = i.hold, by = new Map(); for (const n of L) { const k = n.root ? '' : n.name; (by.get(k) || by.set(k, []).get(k)).push(n); } for (const [k, l] of by) { const a = turn(fill(l, paints(i, paint), 2, undefined, true), h); if (!k) { q.body = geoOf(a); continue; } const c = { P: Float32Array.from(l[0].at || [0, 0, 0]), N: new Float32Array(3) }; turn(c, h); for (let j = 0; j < a.P.length; j++) a.P[j] -= c.P[j % 3]; q.parts.push({ n: k, g: geoOf(a), at: [...c.P] }); } return q; }).catch(e => { near.delete(key); console.warn('art:', id, e.message); return q; }); return q; }
// what is screwed on, and where it goes
const MODS = { suppressor: 'mz', scope: 'top', reddot: 'top', light: 'rail' };
export function dress(m, id, o = {}) { const u = m.userData; u.arm = id; u.want = id + (o.on || ''); const w = u.want, q = shape(id, o.paint), lay = () => { if (u.want !== w || !q.body) return; for (const c of u.kids || []) c.removeFromParent(); u.kids = []; u.parts = {}; m.geometry = q.body; m.material = skin(); const add = (g, at) => { const c = new THREE.Mesh(g, skin()); c.position.set(...at); c.castShadow = m.castShadow; c.frustumCulled = m.frustumCulled; m.add(c); u.kids.push(c); return c; }; for (const p of q.parts) { const c = add(p.g, p.at); c.userData.at = p.at; u.parts[p.n] = c; } const h = Mine.info(wpn(id)).hold;
    for (const k of o.on || []) { const at = h[MODS[k]]; if (k === 'bigmag' && u.parts.mag) u.parts.mag.scale.y = 1.45; if (!at || k === 'scope' && h.scope || !Mine.has('wpn_mod_' + k)) continue; const s = shape('mod_' + k); s.ready.then(() => { if (u.want === w && s.body && m.geometry === q.body) add(s.body, at); }); } };
  if (q.body) lay(); else q.ready?.then(lay); return m; }
export function arm(id, o = {}) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BufferGeometry(), skin()); m.castShadow = o.shadow !== false; g.add(m); dress(m, id, o); g.userData = m.userData; g.name = wpn(id); return g; }
// ---------- what moves on it ----------
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, hump = (a, b, c, d, x) => S(a, b, x) - S(c, d, x);
export function work(m, w, f, H) { const q = m.userData.parts; if (!q) return; const st = f?.shotT ?? 9, rate = w.rate || .5, r = f && f.rel > 0 && f.relT ? 1 - f.rel / f.relT : -1, at = (n, x = 0, y = 0, z = 0) => { const p = q[n], a = p.userData.at; p.position.set(a[0] + x, a[1] + y, a[2] + z); }, empty = H && H.mag !== undefined && H.mag <= 0;
  if (q.trigger) q.trigger.rotation.x = st < .12 ? .32 * (1 - st / .12) : 0;
  if (q.slide) at('slide', 0, 0, -.034 * (st < .09 ? hump(0, .02, .04, .09, st) : empty && r < 0 ? 1 : r > .74 && r < .86 ? 1 - S(.80, .86, r) : 0));
  if (q.bolt) { if (w.pump) { const k = r >= 0 ? hump(.06, .16, .82, .94, r) : hump(rate * .22, rate * .42, rate * .55, rate * .78, st); at('bolt', 0, 0, -.075 * k); q.bolt.rotation.z = -.9 * (r >= 0 ? k : hump(rate * .14, rate * .24, rate * .76, rate * .9, st)); } else at('bolt', 0, 0, -.045 * (st < .08 ? hump(0, .02, .03, .08, st) : 0)); }
  if (q.pump) at('pump', 0, 0, -.085 * (r >= 0 ? hump(.84, .90, .92, .98, r) : hump(rate * .28, rate * .5, rate * .56, rate * .8, st)));
  if (q.lever) q.lever.rotation.x = -.95 * (r >= 0 ? hump(.86, .91, .92, .98, r) : hump(rate * .2, rate * .45, rate * .55, rate * .85, st));
  if (q.cylinder) { const n = H?.mag ?? 0; const u = m.userData; if (u.n !== n) { u.n = n; u.spin = (u.spin || 0) + 1; } u.turn = (u.turn ?? u.spin) + ((u.spin || 0) - (u.turn ?? u.spin)) * .35; q.cylinder.rotation.z = u.turn * Math.PI / 3; at('cylinder', r >= 0 ? -.034 * hump(.10, .20, .80, .90, r) : 0, r >= 0 ? -.012 * hump(.10, .20, .80, .90, r) : 0, 0); }
  if (q.hammer) q.hammer.rotation.x = st < .3 ? .5 * (1 - S(.12, .3, st)) : 0;
  if (q.barrels) q.barrels.rotation.x = r >= 0 ? .85 * hump(.08, .22, .78, .92, r) : 0;
  if (q.mag) { const out = r >= 0 && !w.pump ? hump(.22, .36, .48, .64, r) : 0; at('mag', 0, -.16 * out, -.02 * out); q.mag.visible = !(r > .37 && r < .47) || !!w.pump; }
  if (q.arrow) q.arrow.visible = !empty && !(r >= 0 && r < .7) && st > .1; }
// ---------- everybody's hands ----------
export const EXTRA = ['hunting_knife', 'cleaver', 'nail_bat', 'brass_knuckles', 'stun_gun', 'smoke_bomb', 'cane', 'umbrella', 'broom', 'briefcase', 'suitcase', 'flowers', 'balloon', 'newspaper', 'sign', 'megaphone'];
// what lies in an open hand; everything else is held in the fist
const FLAT = new Set(['phone', 'tray', 'box', 'clip', 'book', 'newspaper', 'fists']);
let done = false; export async function takeOver(o) { if (done) return true; Mine = o.Mine; Mats = o.Mats; await Mine.init(); const { arms, Figure, FighterView, Combat } = o, A = arms.ARMS; if (!A || !arms.armGeo || !Mine.has('wpn_bat')) return false; done = true;
  for (const id of EXTRA) if (!A[id] && Mine.has(wpn(id))) A[id] = [A.pipe[0], .5];
  const ids = Object.keys(A).filter(id => Mine.has(wpn(id))); for (const id of ids) { const h = Mine.info(wpn(id)).hold, q = A[id]; if (h.tip !== undefined) q[1] = h.tip; if (h.g2) q[2] = h.g2; if (h.mz) q[3] = h.mz; }
  // a crowd's: the light version, in the very shapes Chat 4 hands out
  Promise.all(ids.map(async id => { const L = await Mine.ready(wpn(id), 1), i = Mine.info(wpn(id)); put(arms.armGeo(id), turn(fill(L, paints(i), 2, undefined, true), i.hold)); })).catch(e => console.warn('art: weapons', e.message));
  // up close: all of it, and it works
  const model = w => w.id === 'bat' && w.on?.includes('nails') && Mine.has('wpn_nail_bat') ? 'nail_bat' : w.id;
  for (const C of [FighterView, Figure]) { if (!C) continue; const h0 = C.prototype.hold; C.prototype.hold = function (id) { const was = this.arm, had = this.armId; h0.call(this, id); if (this.arm && this.arm !== was) { if (Mine.has(wpn(id))) dress(this.arm, id); if (this.f?.m) { const e = this.arm.matrix.elements; e[12] -= .008 * e[0]; e[13] += .004 * e[0]; this.arm.matrixWorldNeedsUpdate = true; } } if (id !== had && this.f?.m?.folk) { const c = !!id && !FLAT.has(id); fists(this.f.m, c, c && !!arms.armInfo(id).g2); } }; }
  // figure.js counts on hips .95 m up. The skeleton is Wayfarer's now (crowd.js), whose hips are lower: without this everybody stands in the ground up to the ankles
  if (Figure && o.rig) { const s0 = Figure.prototype.set; Figure.prototype.set = function (M, ...a) { const r = s0.call(this, M, ...a), f = this.f; if (this.ok && f.hip) { const k = f.hip / o.rig.REST[0][1]; f.m.B.pelvis.parent.position.set(M[3] * k, M[7] * k - f.hip, M[11] * k); } return r; }; }
  if (FighterView) for (const n of ['draw', 'drawFig']) { const d0 = FighterView.prototype[n]; FighterView.prototype[n] = function (p, ...a) { const r = d0.call(this, p, ...a), m = n === 'drawFig' ? this.fig?.arm : this.fig ? null : this.arm; if (m) { const w = Combat.weapon(p.hand), id = model(w), key = id + (w.on || ''); if (w.id === this.armId && Mine.has(wpn(id)) && m.userData.want !== key) dress(m, id, { on: w.on }); const H = typeof p.hand === 'object' && p.hand ? p.hand : p.guns?.[w.id]; if (w.c === 'gun') work(m, w, Combat.fight(p), H); } return r; }; }
  return true; }
