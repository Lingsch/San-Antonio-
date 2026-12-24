// Wayfarer: the dead, the makers' machines, the woken stone and the man of straw (Build 16.37). They stand on the same fifteen
// joints as everybody else (chars.js), so they swing, fall and are hurt the same way; only what hangs on the joints is different.
// Every piece is modelled in Blender (art branch, art/studies/armoury-18/f_foe.py) and they all come in one file, asked for the
// first time one of them is met. Until then, and if it never arrives, chars.js builds its plain shapes.
import * as THREE from './three.js';
import { X, clamp } from './core.js';
import { unzip, openPacked } from './packed.js';
import { shade, mix } from './geo.js';

let index = null, bytes = null, asked = null; const open = new Map();
const ask = () => asked ||= fetch(new URL('../art/beasts/foes.bin?v=1', import.meta.url)).then(r => { if (!r.ok) throw Error('foe art ' + r.status); return r.arrayBuffer(); }).then(unzip).then(b => { const n = b[0] | b[1] << 8 | b[2] << 16 | b[3] << 24; index = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))); bytes = b.subarray(4 + n); X.newPeopleLoaded?.(); return true; }).catch(e => { console.warn('foe art:', e.message); return false; });
const piece = k => { let s = open.get(k); if (!s) { const [o, l] = index[k]; s = openPacked(bytes.subarray(o, o + l)); open.set(k, s); } return s; };
export const foeReady = () => !!index, foeAsk = ask;

const LIMB = ['arm', 'fore', 'hand', 'leg', 'shin', 'foot'];
const whole = (a, add = {}, legs = 1) => { const o = { head: [a + '_head'], spine: [a + '_spine'], pelvis: [a + '_pelvis'] }; LIMB.forEach((l, i) => { if (i < 3 || legs) for (const s of 'LR') o[l + s] = [(s === 'R' ? '-' : '') + a + '_' + l]; }); for (const k in add) if (k === 'head' || k === 'spine' || k === 'pelvis' || k === 'jaw') (o[k] ||= []).push(...add[k]); else for (const s of 'LR') o[k + s].push(...add[k].map(p => (s === 'R' ? '-' : '') + p)); return o; };
const RAGS = { spine: ['rs_x_shirt'], pelvis: ['rs_x_hips'], arm: ['rs_x_sleeve'], leg: ['rs_x_legs'], shin: ['rs_x_shins'] };
const SETS = {
  bones: whole('sk', { head: ['sk_eyes'], jaw: ['sk_jaw'] }), bonescloth: whole('sk', { head: ['sk_eyes'], jaw: ['sk_jaw'], pelvis: ['sk_x_cloth'] }), bonesarrow: whole('sk', { head: ['sk_eyes'], jaw: ['sk_jaw'], spine: ['sk_x_arrow'] }),
  risen: whole('rs', { head: ['rs_hair', 'rs_eyes'], ...RAGS }), bald: whole('rs', { head: ['rs_eyes'], ...RAGS }), drowned: whole('rs', { ...RAGS, head: ['rs_eyes', 'dr_head'], spine: ['rs_x_shirt', 'dr_spine'] }),
  wraith: whole('wr', { head: ['wr_eyes'] }, 0), sack: whole('sa'), rust: whole('ru'), warden: whole('wn'), shell: whole('sh'), tally: whole('ta'), auditor: whole('ta', { spine: ['ta_x_scales'] }), golem: whole('go'),
};
SETS.engine = { ...SETS.warden, head: ['en_head'], spine: ['en_spine'] };
// how wide each stands, against the plain frame's shoulders; a machine's bulk is modelled in, not blown up
const WIDE = { warden: 1.18, engine: 1.25, golem: 1.32, shell: 1.12, tally: 1, auditor: 1.04, rust: 1.04 }, CLOTHS = [0x8a3a34, 0x3a4a7a, 0x4a5a3a, 0x6a5a2a, 0x5a3a5a];
// which body a look wants: null for ordinary people, for ghosts (they are people still) and while the file is on its way
export function foeFor(L) { const k = L.kind; if (!k || k === 'ghost' || X.plainFoes) return null; const sd = Math.abs(L.sd || 0);
  const set = L.body || (k === 'skeleton' ? ['bones', 'bonescloth', 'bones', 'bonesarrow', 'bonescloth'][sd % 5] : k === 'risen' ? (L.wet ? 'drowned' : L.hairStyle === 0 || sd % 3 === 1 ? 'bald' : 'risen') : k === 'wraith' || k === 'sack' ? k : null); if (!SETS[set]) return null; if (!index) { ask(); return null; }
  const eye = L.iris && L.iris[0] === '#' ? parseInt(L.iris.slice(1), 16) : 0x9cf2ff, t = set.startsWith('bones') ? [L.skin ?? 0xefe8d4, CLOTHS[sd % CLOTHS.length], 0xffffff, eye] : k === 'risen' ? [L.skin, L.legs, L.top, mix(eye, 0xf0f8c0, .6)] : set === 'wraith' ? [mix(L.top ?? 0x1c2630, 0x3a4658, .5), 0, 0, eye] : set === 'sack' ? [L.top, L.legs] : set === 'shell' ? [shade(L.skin, 1.45), 0x7a2a3a, 0xc8a050, eye] : set === 'tally' ? [0xd8ac5c, 0, 0xa87838, eye] : set === 'auditor' ? [0xeedcaa, 0, 0xc89a4a, eye] : [0xffffff, 0xffffff, 0xffffff, eye];
  return { set, parts: SETS[set], girth: WIDE[set] ?? clamp(L.girth || 1, .8, set.startsWith('bones') ? 1.35 : 1.2), tints: t, hair: L.hair }; }
// cloth that hangs loose: how much, by piece and by how far down it is
const HANG = { wr_pelvis: y => (.04 - y) / .62, wr_spine: y => (.34 - y) / .5 * .35, wr_fore: y => (-.06 - y) / .22 * .5, sk_x_cloth: y => (.02 - y) / .32 * .8, rs_x_shins: y => (-.04 - y) / .2 * .3, dr_head: y => (.10 - y) / .3 * .5, ta_spine: (y, z) => z > .168 ? (.12 - y) / .4 * .6 : 0, sh_spine: (y, z, t) => t === 1 ? (.28 - y) / .6 * .9 : 0, rs_hair: y => (.16 - y) / .2 * .4 };
const NAMES = ['pelvis', 'spine', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'jaw'];
const rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export function foeBody(F, B) {
  const jaw = F.parts.jaw ? new THREE.Group() : null; if (jaw) { jaw.position.set(0, .172, .030); B.head.add(jaw); } const bOf = n => n === 'jaw' ? jaw : B[n], list = []; let nv = 0, ni = 0;
  for (const j in F.parts) for (const q of F.parts[j]) { const flip = q[0] === '-', k = flip ? q.slice(1) : q, s = piece(k); list.push([j, k, s, flip]); nv += s.nv; ni += s.ni; }
  B.pelvis.parent.updateWorldMatrix(true, true); const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), bones = new Uint8Array(nv), CW = new Float32Array(nv), ix = new Uint32Array(ni), wp = new THREE.Vector3(), base = B.pelvis.parent.getWorldPosition(new THREE.Vector3()), G = Math.abs(B.armL.position.x) / .225, T = F.tints.map(rgb), hair = rgb(F.hair ?? 0x4a3a2a); let v = 0, o = 0;
  for (const [j, k, s, flip] of list) { bOf(j).getWorldPosition(wp).sub(base); const bi = NAMES.indexOf(j), trunk = j === 'spine' || j === 'pelvis', gx = trunk ? G : j === 'head' || j === 'jaw' ? 1 + (G - 1) * .35 : 1 + (G - 1) * .5, hang = HANG[k], m = flip ? -1 : 1;
    for (let i = 0; i < s.nv; i++) { const a = i * 3, b = (v + i) * 3, x = s.lo[0] + s.q[a] / 65535 * s.sz[0], y = s.lo[1] + s.q[a + 1] / 65535 * s.sz[1], z = s.lo[2] + s.q[a + 2] / 65535 * s.sz[2]; P[b] = wp.x + x * m * gx; P[b + 1] = wp.y + y; P[b + 2] = wp.z + z * gx; N[b] = s.n[a] / 127 * m; N[b + 1] = s.n[a + 1] / 127; N[b + 2] = s.n[a + 2] / 127;
      const t = s.z[i] < 255 ? k === 'rs_hair' ? hair : T[s.z[i]] || [1, 1, 1] : null; for (let c = 0; c < 3; c++) C[b + c] = t ? Math.min(1, t[c] * s.c[a + c] / 127.5) : s.c[a + c] / 255; bones[v + i] = bi; if (hang) CW[v + i] = clamp(hang(y, z, s.z[i]), 0, 1); }
    for (let i = 0; i < s.ni; i += 3) { ix[o + i] = v + s.ix[i]; ix[o + i + 1] = v + s.ix[i + (flip ? 2 : 1)]; ix[o + i + 2] = v + s.ix[i + (flip ? 1 : 2)]; } v += s.nv; o += s.ni; }
  return { P, N, C, CW, bones, names: jaw ? NAMES : NAMES.slice(0, 15), bOf, index: ix, extra: null, foe: { set: F.set, jaw } }; }
// The Many-Headed Titan, and anything else a look gives more than one head to: copies of the head, a size down, on either shoulder
export function moreHeads(NB, B, n) { const hi = NB.names.indexOf('head'); if (hi < 0) return; const own = NB.bones, src = []; for (let i = 0; i < own.length; i++) if (own[i] === hi) src.push(i); if (!src.length) return; const hp = B.head.getWorldPosition(new THREE.Vector3()), nv = own.length, m = n - 1, big = (a, w) => { const r = new a.constructor(a.length + src.length * m * w); r.set(a); return r; }, idx = NB.index || Uint32Array.from({ length: nv }, (_, i) => i), at = new Map(src.map((v, i) => [v, i])), tri = []; for (let i = 0; i + 2 < idx.length; i += 3) if (at.has(idx[i]) && at.has(idx[i + 1]) && at.has(idx[i + 2])) tri.push(idx[i], idx[i + 1], idx[i + 2]);
  const P = big(NB.P, 3), N = big(NB.N, 3), C = big(NB.C, 3), J = big(NB.bones, 1), CW = big(NB.CW || new Float32Array(nv), 1), ix = new Uint32Array(idx.length + tri.length * m); ix.set(idx); const names = [...NB.names], heads = [], bOf0 = NB.bOf, map = {};
  for (let h = 0; h < m; h++) { const s = h % 2 ? -1 : 1, g = new THREE.Group(); g.position.set(s * (Math.abs(B.armL.position.x) * .92), .40, -.02); B.spine.add(g); g.updateWorldMatrix(true, false); const wp = g.getWorldPosition(new THREE.Vector3()), nm = 'head' + (h + 2), bi = names.push(nm) - 1; map[nm] = g; heads.push([g, s]); src.forEach((v, i) => { const q = nv + h * src.length + i, k = .78; for (let c = 0; c < 3; c++) { const p = NB.P[v * 3 + c] - hp.getComponent(c); P[q * 3 + c] = wp.getComponent(c) + p * k; N[q * 3 + c] = NB.N[v * 3 + c]; C[q * 3 + c] = NB.C[v * 3 + c]; } J[q] = bi; CW[q] = NB.CW?.[v] || 0; }); tri.forEach((v, i) => { ix[idx.length + h * tri.length + i] = nv + h * src.length + at.get(v); }); }
  Object.assign(NB, { P, N, C, bones: J, CW, index: ix, names, bOf: n => map[n] || bOf0(n), foe: { set: 'heads', heads } }); }
// ---------- how they carry themselves ----------
// T: this frame's turns for every joint, before they are eased (chars.js). Only a lean on top of what everyone does.
export function foePose(m, T, st, sp) { const s = m.foe.set, t = m.pose.t, on = !st.act && !st.dead && !st.sleep && !st.sit && !st.work, add = (b, x, y, z) => { const q = T[b]; if (q) { q[0] += x; q[1] += y; q[2] += z; } }; if (st.dead) return;
  if (s === 'risen' || s === 'bald' || s === 'drowned') { const ph = Math.sin(t * 1.3), w = Math.min(1, sp / 1.5); add('head', .10, 0, .20 + ph * .05); add('spine', .12, ph * .06, -.07); if (on) { add('armL', -.55 * w - .12, 0, .06); add('armR', -.30 * w - .05, 0, -.05); add('foreL', -.35 * w - .2, 0, 0); add('foreR', -.20 * w - .1, 0, 0); } }
  else if (s === 'wraith') { add('spine', .10, 0, 0); add('head', .08 + Math.sin(t * .9) * .05, 0, Math.sin(t * .7) * .06); if (on) { add('armL', -.35, 0, .22); add('armR', -.35, 0, -.22); add('foreL', -.55, 0, 0); add('foreR', -.55, 0, 0); } }
  else if (s === 'golem') { if (on) { add('armL', -.05, 0, .20); add('armR', -.05, 0, -.20); add('foreL', -.25, 0, 0); add('foreR', -.25, 0, 0); } add('spine', .06, 0, 0); }
  else if (s === 'sack') { const q = Math.sin(t * 2.1); add('head', Math.sin(t * 1.7) * .08, 0, q * .16); add('spine', 0, 0, q * .06); if (on) { add('armL', 0, 0, .38 + q * .10); add('armR', 0, 0, -.38 + q * .10); } }
  else if (s === 'tally' || s === 'auditor' || s === 'engine') { const k = Math.floor(t * 3) + Math.min(1, (t * 3 % 1) * 6); add('head', 0, Math.sin(k * 1.3) * .22, Math.sin(k * 2.1) * .10); }      // clockwork: it does not turn its head, it ticks it round
  else if (s === 'rust') { add('head', 0, Math.sin(Math.floor(t * 2.2) * 1.9) * .18, Math.sin(t * 31) * .008); add('spine', .05, 0, 0); if (on) { add('foreL', -.35, 0, 0); add('foreR', -.35, 0, 0); } } }
export function foeTick(m, dt, st) { const f = m.foe, t = m.pose.t, k = 1 - Math.exp(-22 * dt); if (f.jaw) { const a = st.act ? st.act.u < (st.act.h || .5) ? .42 : .08 : st.hurt > .1 ? .35 : st.dead ? .30 : Math.max(0, Math.sin(t * .8)) > .93 ? Math.abs(Math.sin(t * 17)) * .16 : .03; f.jaw.rotation.x += (a - f.jaw.rotation.x) * k; }
  if (f.heads) f.heads.forEach(([g, s], i) => { const q = t * .8 + i * 2.4; g.rotation.set(.10 + Math.sin(q) * .08 + (st.act ? .18 : 0) + (st.dead ? .5 : 0), Math.sin(q * .7) * .35, -s * (.34 + Math.sin(q * 1.3) * .05)); }); }
X.foeTest = { SETS, ready: foeReady, ask, foeFor, names: () => index && Object.keys(index), piece };
