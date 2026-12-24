// Wayfarer: how a weapon is swung (Build 16.46). Every blow used to be a set of joint angles, and the weapon went wherever the hand
// happened to take it. Here the weapon comes first. A blow says where the grip is and which way the blade points, moment by moment; the
// arms are then bent to hold it there, the hips and shoulders turn with it and the feet take the step. So the edge crosses the line you
// aimed along at the very moment the blow lands, whoever is swinging and however big he is, and the streak behind it (trails.js) is
// drawn along the same path. The same goes for a weapon that is only being carried, or held ready.
//
// Places are in the swinger's own measure (1.72 tall = 1): [to his right, up, ahead]. Directions: az is degrees to his right of straight
// ahead, el is degrees above level (more than 90 leans back over his head).
import * as THREE from './three.js';
import { G, S, clamp } from './core.js';
const D2R = Math.PI / 180, V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

// ---------- the blows ----------
// Times in a blow run from 0 to 1: .35 drawn back as far as it goes, .5 the blow lands, .68 the end of the swing, 1 ready again.
// Channels: hx hy hz the grip · az el the blade · tw the shoulders, degrees turned to the right · ln lean ahead · sd lean to the right ·
// cr crouch · px pz the hips' shift · lx lz rx rz the feet · ox oy oz the free hand · g how far up the shaft the second hand sits · sp a turn of the whole body
const REST = { hx: .3, hy: .9, hz: .2, az: 15, el: 45, tw: 12, ln: 3, sd: 0, cr: .03, px: 0, pz: 0, lx: -.13, lz: .10, rx: .14, rz: -.10, ox: -.33, oy: .84, oz: .12, g: .3, sp: 0 };
const CH = Object.keys(REST), NC = CH.length, IX = Object.fromEntries(CH.map((c, i) => [c, i]));
const pol = (ph, r, y) => ({ hx: Math.sin(ph * D2R) * r, hz: Math.cos(ph * D2R) * r, hy: y });
// keys: { s: { channel: value } }; a channel that a key leaves out runs straight on to the next key that has it
function blow(keys, o = {}) { const T = []; for (let c = 0; c < NC; c++) { const k = CH[c], L = []; for (const s in keys) if (keys[s][k] !== undefined) L.push([+s, keys[s][k]]); L.sort((a, b) => a[0] - b[0]); if (!L.length) L.push([.5, REST[k]]);
    // slopes that never overshoot (Fritsch and Carlson), so an arm does not swing past where it was told to go
    const n = L.length, m = new Array(n).fill(0); if (n > 1) { const d = []; for (let i = 0; i < n - 1; i++) d.push((L[i + 1][1] - L[i][1]) / (L[i + 1][0] - L[i][0])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); }
    T.push(L.map((q, i) => [q[0], q[1], m[i]])); }
  const B = { T, tw: .08, tf: 1.5, ...o }, a = [], b = [], u = V(), v = V(); at(B, .43, a); at(B, .57, b); dirOf(a[IX.az], a[IX.el], u); dirOf(b[IX.az], b[IX.el], v); B.n = V().crossVectors(u, v); if (B.n.length() < .12) B.n.set(1, 0, 0); else B.n.normalize(); return B; }
function at(B, s, out) { for (let c = 0; c < NC; c++) { const L = B.T[c], n = L.length; if (n === 1 || s <= L[0][0]) { out[c] = L[0][1]; continue; } if (s >= L[n - 1][0]) { out[c] = L[n - 1][1]; continue; } let i = 1; while (L[i][0] < s) i++; const A = L[i - 1], C = L[i], h = C[0] - A[0], t = (s - A[0]) / h, t2 = t * t, t3 = t2 * t; out[c] = A[1] * (2 * t3 - 3 * t2 + 1) + A[2] * h * (t3 - 2 * t2 + t) + C[1] * (3 * t2 - 2 * t3) + C[2] * h * (t3 - t2); } return out; }
const dirOf = (az, el, v) => { const a = az * D2R, e = el * D2R, c = Math.cos(e); return v.set(-Math.sin(a) * c, Math.sin(e), Math.cos(a) * c); };

// a cut across, from the right (d 1) or from the left (d -1): ph where the hand goes round to, az where the blade does
const cut = (d, k, o) => blow({
  .35: { ...pol(d * k.ph[0], k.r[0], k.y[0]), az: d * k.az[0], el: k.el[0], tw: d * k.tw[0], ln: k.ln?.[0] ?? -2, sd: d * (k.sd?.[0] ?? 5), cr: k.cr?.[0] ?? .04, pz: -.07, px: d * .05, ...(d > 0 ? { lx: -.12, lz: .17, rx: .16, rz: -.17, ox: -.26, oy: 1.02, oz: .30 } : { lx: -.17, lz: -.15, rx: .12, rz: .17, ox: -.34, oy: .82, oz: -.02 }) },
  .5: { ...pol(d * k.ph[1], k.r[1], k.y[1]), az: d * k.az[1], el: k.el[1], tw: d * k.tw[1], ln: k.ln?.[1] ?? 10, sd: 0, cr: k.cr?.[1] ?? .08, pz: .08, px: 0, ...(d > 0 ? { lx: -.13, lz: .06, rx: .15, rz: .20, ox: -.38, oy: .90, oz: .02 } : { lx: -.15, lz: .20, rx: .13, rz: .05, ox: -.42, oy: .92, oz: -.10 }) },
  .68: { ...pol(d * k.ph[2], k.r[2], k.y[2]), az: d * k.az[2], el: k.el[2], tw: d * k.tw[2], ln: k.ln?.[2] ?? 12, sd: d * -(k.sd?.[2] ?? 6), cr: k.cr?.[2] ?? .09, pz: .11, px: d * -.05, ...(d > 0 ? { lx: -.13, lz: -.04, rx: .13, rz: .26, ox: -.40, oy: .86, oz: -.20 } : { lx: -.13, lz: .26, rx: .14, rz: -.05, ox: -.44, oy: .98, oz: -.18 }) },
}, o);
// a blow from above: the grip goes up beside the head and comes down ahead
const down = (k, o) => blow({
  .35: { hx: k.x[0], hy: k.y[0], hz: k.z[0], az: k.az?.[0] ?? 14, el: k.el[0], tw: k.tw?.[0] ?? 22, ln: k.ln[0], cr: k.cr?.[0] ?? 0, pz: -.08, sd: k.sd?.[0] ?? -3, lx: -.13, lz: .17, rx: .15, rz: -.17, ox: -.26, oy: 1.16, oz: .28 },
  .5: { hx: k.x[1], hy: k.y[1], hz: k.z[1], az: k.az?.[1] ?? 0, el: k.el[1], tw: k.tw?.[1] ?? -4, ln: k.ln[1], cr: k.cr?.[1] ?? .10, pz: .09, sd: 0, lx: -.14, lz: .02, rx: .14, rz: .24, ox: -.36, oy: .90, oz: .02 },
  .62: { hx: k.x[2], hy: k.y[2], hz: k.z[2], az: k.az?.[2] ?? -6, el: k.el[2], tw: k.tw?.[2] ?? -16, ln: k.ln[2], cr: k.cr?.[2] ?? .15, pz: .13 },
  .72: { hx: k.x[2], hy: k.y[2] - .01, hz: k.z[2], el: k.el[2] - 2, ln: k.ln[2], cr: k.cr?.[2] ?? .15, lx: -.14, lz: -.06, rx: .14, rz: .30, ox: -.42, oy: .84, oz: -.18 },
}, o);
// a thrust: drawn back beside the ribs, then straight along the line, the front knee going with it
const stab = (k, o) => blow({
  .35: { hx: k.x?.[0] ?? .30, hy: k.y[0], hz: k.z[0], az: k.az?.[0] ?? 7, el: k.el?.[0] ?? 3, tw: k.tw[0], ln: k.ln?.[0] ?? 0, cr: k.cr?.[0] ?? .07, pz: -.12, lx: -.12, lz: .18, rx: .16, rz: -.20, ox: -.24, oy: 1.04, oz: .40, g: k.g?.[0] ?? .5 },
  .5: { hx: k.x?.[1] ?? .07, hy: k.y[1], hz: k.z[1], az: k.az?.[1] ?? 0, el: k.el?.[1] ?? 0, tw: k.tw[1], ln: k.ln?.[1] ?? 14, cr: k.cr?.[1] ?? .14, pz: k.pz ?? .16, lx: -.14, lz: k.lz?.[1] ?? -.16, rx: .12, rz: k.rz?.[1] ?? .36, ox: -.42, oy: .94, oz: -.26, g: k.g?.[1] ?? .24 },
  .62: { hx: k.x?.[1] ?? .07, hy: k.y[1], hz: k.z[1] + .02, az: k.az?.[1] ?? 0, el: k.el?.[1] ?? 0, tw: k.tw[1] - 3, ln: (k.ln?.[1] ?? 14) + 2, cr: (k.cr?.[1] ?? .14) + .015, pz: (k.pz ?? .16) + .02, lz: (k.lz?.[1] ?? -.16) - .03, rz: (k.rz?.[1] ?? .36) + .02, ox: -.44, oy: .96, oz: -.30, g: k.g?.[1] ?? .24 },
  .72: { hz: k.z[1] - .10, tw: k.tw[1] + 8, g: (k.g?.[1] ?? .24) + .08 },
}, { thrust: 1, tw: .07, ...o });
// all the way round, the weapon held out: the body turns, the arm only has to hold on
const whirl = (k, o) => blow({
  .35: { ...pol(k.ph ?? 96, .40, k.y[0]), az: k.az?.[0] ?? 112, el: k.el?.[0] ?? 12, sp: -58, tw: 34, ln: 2, cr: .12, lx: -.17, lz: .10, rx: .18, rz: -.08, ox: -.36, oy: 1.0, oz: .20, g: k.g ?? .3 },
  .5: { ...pol((k.ph ?? 96) - 18, .52, k.y[1]), az: k.az?.[1] ?? 92, el: k.el?.[1] ?? 0, sp: 92, tw: 14, ln: 8, cr: k.cr ?? .13, lx: -.18, lz: .06, rx: .18, rz: -.04, ox: -.46, oy: .98, oz: -.04 },
  .62: { ...pol((k.ph ?? 96) - 20, .52, k.y[1]), az: k.az?.[1] ?? 92, el: k.el?.[1] ?? 0, sp: 232, tw: 8, ln: 8, cr: k.cr ?? .13 },
  .72: { ...pol((k.ph ?? 96) - 14, .48, k.y[1]), az: (k.az?.[1] ?? 92) + 6, el: 4, sp: 330, tw: 16, ln: 5, cr: .08 },
  .86: { sp: 360 }, 1: { sp: 360 },
}, { tw: .11, tf: 2.3, spin: 1, ...o });

export const BLOWS = {
  'sword.slash': cut(1, { ph: [98, 6, -70], r: [.42, .56, .42], y: [1.30, 1.06, .86], az: [128, 0, -126], el: [46, -3, -14], tw: [56, -6, -46] }),
  'sword.backhand': cut(-1, { ph: [74, 2, -92], r: [.34, .56, .50], y: [.98, 1.06, 1.24], az: [132, 0, -128], el: [2, 0, 34], tw: [44, -4, -48] }),
  'sword.thrust': stab({ y: [1.06, 1.12], z: [-.16, .66], tw: [58, -26] }),
  'sword.spin': whirl({ y: [1.04, 1.02] }),
  'sword.charged': whirl({ y: [.96, .96], cr: .2 }, { tw: .13 }),
  'sword.sprint': cut(1, { ph: [112, 6, -78], r: [.42, .60, .46], y: [.92, 1.02, 1.30], az: [142, 0, -118], el: [-14, 2, 40], tw: [66, -8, -58], cr: [.14, .12, .06], ln: [14, 16, 8] }),
  'dagger.slash': cut(1, { ph: [82, 4, -62], r: [.36, .54, .40], y: [1.24, 1.10, .94], az: [112, -4, -118], el: [40, 0, -10], tw: [44, -8, -42] }, { tw: .062 }),
  'dagger.backhand': cut(-1, { ph: [68, 0, -80], r: [.32, .54, .46], y: [.98, 1.08, 1.20], az: [118, 0, -112], el: [0, 4, 24], tw: [38, -6, -42] }, { tw: .062 }),
  'dagger.short': stab({ y: [1.04, 1.12], z: [-.08, .60], tw: [42, -24] }, { tw: .058 }),
  'dagger.return': cut(1, { ph: [88, 2, -66], r: [.36, .54, .40], y: [.92, 1.08, 1.24], az: [118, 0, -112], el: [-12, 6, 30], tw: [46, -8, -44] }, { tw: .062 }),
  'dagger.lunge': stab({ y: [1.00, 1.10], z: [-.16, .70], tw: [58, -34], cr: [.10, .20], rz: [0, .46], lz: [0, -.26], pz: .22 }),
  'dagger.charged': stab({ y: [.98, 1.08], z: [-.18, .72], tw: [64, -38], cr: [.12, .22], rz: [0, .50], lz: [0, -.30], pz: .24 }),
  'dagger.sprint': stab({ y: [1.00, 1.10], z: [-.12, .70], tw: [56, -34], cr: [.10, .18], rz: [0, .46], lz: [0, -.26], pz: .22 }),
  'axe.chop': down({ x: [.26, .10, -.02], y: [1.52, 1.10, .86], z: [-.02, .54, .46], az: [26, 0, -18], el: [104, 6, -44], ln: [-9, 14, 20], tw: [36, -8, -26] }, { tw: .088 }),
  'axe.wide-slash': cut(1, { ph: [102, 4, -76], r: [.42, .56, .44], y: [1.16, 1.04, .94], az: [130, 0, -128], el: [30, -2, -8], tw: [62, -8, -52] }, { tw: .092 }),
  'axe.overhead-slam': down({ x: [.12, .04, .02], y: [1.62, 1.04, .72], z: [-.06, .54, .46], az: [6, 0, 0], el: [128, 0, -56], ln: [-15, 20, 32], cr: [-.02, .15, .24], tw: [10, 0, -4] }, { tw: .10, two: 1 }),
  'axe.charged-slam': down({ x: [.12, .04, .02], y: [1.66, 1.02, .68], z: [-.10, .56, .48], az: [8, 0, 0], el: [138, -2, -60], ln: [-20, 24, 38], cr: [-.03, .18, .29], tw: [16, 0, -6] }, { tw: .11, two: 1 }),
  'axe.lunging-chop': down({ x: [.24, .08, -.02], y: [1.56, 1.08, .84], z: [-.04, .58, .50], az: [22, 0, -12], el: [112, 4, -46], ln: [-8, 20, 26], cr: [.0, .15, .20], tw: [36, -10, -28] }, { tw: .09 }),
  'mace.backhand': cut(-1, { ph: [76, 0, -94], r: [.34, .55, .50], y: [.96, 1.08, 1.26], az: [128, 0, -122], el: [6, 2, 40], tw: [48, -6, -54] }, { tw: .092 }),
  'mace.chop': down({ x: [.28, .10, -.04], y: [1.50, 1.10, .88], z: [-.02, .52, .44], az: [30, 0, -22], el: [102, 8, -40], ln: [-9, 14, 20], tw: [38, -8, -28] }, { tw: .09 }),
  'mace.uppercut': blow({
    .35: { hx: .26, hy: .60, hz: -.12, az: 140, el: -46, tw: 44, ln: 16, sd: 8, cr: .22, pz: -.06, lx: -.13, lz: .18, rx: .16, rz: -.17, ox: -.28, oy: .96, oz: .32 },
    .44: { hx: .20, hy: .74, hz: .30, az: 14, el: -40 }, .5: { hx: .10, hy: 1.02, hz: .54, az: 0, el: 12, tw: -10, ln: 2, sd: 0, cr: .06, pz: .10, lx: -.14, lz: .04, rx: .14, rz: .22, ox: -.40, oy: .84, oz: -.04 },
    .68: { hx: -.02, hy: 1.52, hz: .28, az: -14, el: 108, tw: -34, ln: -10, sd: -4, cr: -.03, pz: .12, lx: -.13, lz: -.02, rx: .13, rz: .24, ox: -.44, oy: .82, oz: -.20 } }, { tw: .095 }),
  'mace.charged-uppercut': blow({
    .35: { hx: .30, hy: .54, hz: -.18, az: 146, el: -40, tw: 58, ln: 20, sd: 10, cr: .28, pz: -.08, lx: -.13, lz: .20, rx: .17, rz: -.20, ox: -.26, oy: .96, oz: .34 },
    .44: { hx: .22, hy: .70, hz: .30, az: 16, el: -40 }, .5: { hx: .10, hy: 1.04, hz: .56, az: 0, el: 16, tw: -14, ln: 0, sd: 0, cr: .04, pz: .12, lx: -.14, lz: .02, rx: .14, rz: .24, ox: -.42, oy: .84, oz: -.06 },
    .68: { hx: -.04, hy: 1.58, hz: .20, az: -16, el: 118, tw: -42, ln: -14, sd: -5, cr: -.05, pz: .13, lx: -.13, lz: -.04, rx: .13, rz: .26, ox: -.46, oy: .80, oz: -.24 } }, { tw: .105 }),
  'mace.lunging-chop': down({ x: [.26, .08, -.04], y: [1.54, 1.08, .86], z: [-.04, .56, .48], az: [26, 0, -16], el: [108, 6, -42], ln: [-8, 20, 26], cr: [.0, .15, .20], tw: [38, -10, -30] }, { tw: .09 }),
  'great.slash': cut(1, { ph: [92, 4, -70], r: [.36, .50, .40], y: [1.22, 1.02, .88], az: [126, 0, -132], el: [40, -4, -14], tw: [72, -8, -62], cr: [.05, .11, .12], ln: [-3, 14, 15] }, { tw: .105, two: 1 }),
  'great.backhand': cut(-1, { ph: [62, 0, -92], r: [.34, .50, .42], y: [.94, 1.04, 1.22], az: [130, 0, -126], el: [-4, 0, 34], tw: [60, -8, -66], cr: [.06, .11, .08], ln: [4, 12, 4] }, { tw: .105, two: 1 }),
  'great.slam': down({ x: [.12, .03, .0], y: [1.58, 1.02, .70], z: [-.06, .52, .46], az: [8, 0, 0], el: [130, -2, -58], ln: [-16, 22, 36], cr: [-.02, .17, .27], tw: [14, 0, -4] }, { tw: .11, two: 1 }),
  'great.spin': whirl({ y: [1.00, .98], cr: .18 }, { tw: .13, two: 1 }),
  'great.sprint': cut(1, { ph: [96, 4, -74], r: [.36, .52, .42], y: [1.10, 1.00, .96], az: [132, 0, -130], el: [24, -2, -6], tw: [74, -10, -66], cr: [.12, .15, .13], ln: [10, 18, 14] }, { tw: .10, two: 1 }),
  'hammer.wide-sweep': cut(1, { ph: [90, 4, -68], r: [.36, .50, .40], y: [1.02, .94, 1.00], az: [134, 0, -132], el: [16, -8, 14], tw: [74, -8, -64], cr: [.08, .14, .12], ln: [2, 15, 10] }, { tw: .12, two: 1 }),
  'hammer.ground-slam': down({ x: [.12, .03, .0], y: [1.58, 1.02, .66], z: [-.08, .52, .46], az: [8, 0, 0], el: [134, -4, -60], ln: [-18, 24, 40], cr: [-.02, .18, .30], tw: [16, 0, -4] }, { tw: .12, two: 1 }),
  'hammer.charged-slam': down({ x: [.12, .03, .0], y: [1.62, 1.00, .62], z: [-.12, .54, .48], az: [10, 0, 0], el: [146, -6, -62], ln: [-24, 26, 44], cr: [-.03, .20, .33], tw: [20, 0, -6] }, { tw: .13, two: 1 }),
  'hammer.lunging-slam': down({ x: [.12, .03, .0], y: [1.58, 1.02, .66], z: [-.06, .56, .50], az: [8, 0, 0], el: [130, -4, -58], ln: [-10, 26, 40], cr: [.0, .20, .30], tw: [16, 0, -4] }, { tw: .115, two: 1 }),
  'spear.thrust': stab({ x: [.24, .10], y: [.98, 1.04], z: [-.30, .26], el: [2, 0], az: [6, 0], tw: [52, 14], g: [.52, .30] }, { two: 1 }),
  'spear.quick': stab({ x: [.24, .10], y: [1.04, 1.10], z: [-.22, .24], el: [-2, -2], az: [6, 0], tw: [46, 16], cr: [.06, .10], g: [.50, .32] }, { tw: .06, two: 1 }),
  'spear.sweep': cut(1, { ph: [78, 6, -58], r: [.34, .40, .32], y: [1.00, .96, 1.02], az: [118, 0, -120], el: [10, -8, 10], tw: [68, 0, -56], cr: [.07, .12, .10] }, { tw: .11, two: 1, hold: .42 }),
  'spear.lunge': stab({ x: [.26, .08], y: [.94, 1.04], z: [-.34, .38], el: [2, 0], az: [6, 0], tw: [62, 0], cr: [.10, .22], rz: [0, .48], lz: [0, -.30], pz: .24, g: [.54, .22] }, { tw: .085, two: 1 }),
  'spear.triple': stab({ x: [.24, .10], y: [1.02, 1.08], z: [-.20, .24], el: [-1, -1], az: [6, 0], tw: [44, 14], cr: [.08, .13], g: [.50, .32] }, { tw: .06, two: 1 }),
  'spear.sprint': stab({ x: [.26, .08], y: [.96, 1.04], z: [-.30, .36], el: [2, 0], az: [6, 0], tw: [58, 2], cr: [.10, .18], rz: [0, .46], lz: [0, -.26], pz: .22, g: [.54, .24] }, { two: 1 }),
  'staff.thrust': stab({ x: [.24, .10], y: [.98, 1.08], z: [-.26, .26], el: [2, 2], az: [6, 0], tw: [50, 12], g: [.50, .30] }, { two: 1 }),
  'staff.back': cut(-1, { ph: [58, 0, -78], r: [.32, .44, .38], y: [.96, 1.06, 1.16], az: [122, 0, -118], el: [-2, 2, 26], tw: [54, -6, -58] }, { tw: .09, two: 1 }),
  'staff.sweep': cut(1, { ph: [80, 4, -62], r: [.34, .44, .36], y: [.98, .92, .98], az: [126, 0, -124], el: [8, -12, 6], tw: [70, -4, -60], cr: [.10, .15, .12] }, { tw: .10, two: 1 }),
  'staff.whirl': whirl({ y: [1.08, 1.06], cr: .12 }, { two: 1 }),
  'staff.charged': cut(1, { ph: [92, 4, -74], r: [.36, .48, .40], y: [1.08, .96, 1.08], az: [140, 0, -138], el: [18, -6, 18], tw: [80, -8, -72], cr: [.12, .17, .12] }, { tw: .12, two: 1 }),
  'staff.sprint': stab({ x: [.26, .08], y: [.96, 1.06], z: [-.28, .36], el: [2, 0], az: [6, 0], tw: [58, 2], cr: [.10, .18], rz: [0, .46], lz: [0, -.26], pz: .22, g: [.52, .26] }, { two: 1 }),
  // what the perks teach (fight.js): a long lunge, a whirl with an axe, an upward blow with a maul
  'sword.lunge': stab({ y: [1.00, 1.10], z: [-.20, .74], tw: [66, -36], cr: [.12, .22], rz: [0, .50], lz: [0, -.30], pz: .24 }, { tw: .08 }),
  'great.thrust': stab({ x: [.22, .07], y: [.98, 1.08], z: [-.22, .44], el: [4, 0], az: [6, 0], tw: [56, -6], cr: [.12, .22], rz: [0, .48], lz: [0, -.28], pz: .24, g: [.30, .27] }, { tw: .085, two: 1 }),
  'hammer.uppercut': blow({
    .35: { hx: .24, hy: .62, hz: -.02, az: 140, el: -44, tw: 52, ln: 20, sd: 8, cr: .24, pz: -.06, lx: -.14, lz: .18, rx: .17, rz: -.18, g: .32 },
    .44: { hx: .18, hy: .72, hz: .30, az: 14, el: -42 }, .5: { hx: .08, hy: .98, hz: .46, az: 0, el: 8, tw: -6, ln: 4, sd: 0, cr: .08, pz: .10, lx: -.14, lz: .04, rx: .14, rz: .22, g: .28 },
    .68: { hx: .02, hy: 1.46, hz: .22, az: -10, el: 112, tw: -30, ln: -14, sd: -3, cr: -.02, pz: .12, lx: -.13, lz: -.02, rx: .13, rz: .24, g: .26 } }, { tw: .12, two: 1 }),
  plunge: down({ x: [.12, .04, .02], y: [1.62, 1.00, .66], z: [-.06, .50, .44], az: [6, 0, 0], el: [128, -10, -58], ln: [-14, 22, 36], cr: [-.03, .20, .32], tw: [12, 0, -4] }, { tw: .10, two: 1 }),
};
// bare hands: hx.. is the right fist, ox.. the left
const fists = (keys, o) => blow(keys, { fist: 1, tw: .07, ...o });
Object.assign(BLOWS, {
  'fist.jab': fists({ .35: { hx: .17, hy: 1.10, hz: .22, ox: -.26, oy: 1.04, oz: .02, tw: -34, ln: 2, cr: .05, pz: -.05, lx: -.12, lz: .16, rx: .15, rz: -.16 }, .5: { hx: .24, hy: 1.08, hz: .10, ox: -.05, oy: 1.16, oz: .68, tw: 38, ln: 10, cr: .07, pz: .08, lx: -.11, lz: .28, rx: .15, rz: -.12 }, .62: { ox: -.05, oy: 1.16, oz: .69, tw: 40 }, .74: { ox: -.14, oy: 1.10, oz: .36, tw: 12 } }, { left: 1, tw: .055 }),
  'fist.cross': fists({ .35: { hx: .30, hy: 1.06, hz: -.06, ox: -.17, oy: 1.12, oz: .28, tw: 50, ln: 0, cr: .06, pz: -.08, lx: -.12, lz: .18, rx: .16, rz: -.18 }, .5: { hx: .04, hy: 1.16, hz: .70, ox: -.24, oy: 1.08, oz: .10, tw: -42, ln: 13, cr: .10, pz: .12, lx: -.12, lz: .10, rx: .13, rz: .22 }, .62: { hx: .03, hy: 1.16, hz: .71, tw: -46 }, .74: { hx: .15, hy: 1.10, hz: .36, tw: -10 } }),
  'fist.elbow': fists({ .35: { hx: .17, hy: 1.10, hz: .20, ox: -.46, oy: 1.10, oz: .04, tw: -52, ln: 2, sd: -4, cr: .07, pz: -.04, lx: -.14, lz: .12, rx: .15, rz: -.14 }, .5: { hx: .24, hy: 1.06, hz: .06, ox: -.02, oy: 1.16, oz: .54, tw: 42, ln: 8, sd: 3, cr: .09, pz: .08, lx: -.12, lz: .26, rx: .15, rz: -.10 }, .68: { ox: .30, oy: 1.12, oz: .30, tw: 66, cr: .08 } }, { left: 1 }),
  'fist.upper': fists({ .35: { hx: .30, hy: .70, hz: -.10, ox: -.17, oy: 1.12, oz: .28, tw: 48, ln: 18, sd: 8, cr: .22, pz: -.05, lx: -.13, lz: .16, rx: .16, rz: -.16 }, .5: { hx: .06, hy: 1.20, hz: .48, ox: -.28, oy: .98, oz: .06, tw: -30, ln: -2, sd: 0, cr: .03, pz: .12, lx: -.13, lz: .06, rx: .13, rz: .20 }, .68: { hx: .02, hy: 1.62, hz: .24, tw: -48, ln: -14, cr: -.05, ox: -.34, oy: .88, oz: -.10 } }, { tw: .085 }),
  'fist.haymaker': fists({ .35: { hx: .42, hy: 1.02, hz: -.24, ox: -.20, oy: 1.10, oz: .32, tw: 78, ln: 4, sd: 6, cr: .14, pz: -.12, lx: -.13, lz: .20, rx: .17, rz: -.22 }, .5: { hx: .05, hy: 1.16, hz: .66, ox: -.36, oy: .98, oz: -.06, tw: -44, ln: 14, sd: 0, cr: .14, pz: .16, lx: -.13, lz: -.08, rx: .13, rz: .32 }, .68: { hx: -.38, hy: 1.06, hz: .30, tw: -80, ln: 12, cr: .13, ox: -.42, oy: .90, oz: -.24 } }, { tw: .09 }),
  'fist.kick': fists({ .35: { hx: .20, hy: 1.10, hz: .26, ox: -.20, oy: 1.10, oz: .28, tw: 24, ln: 4, cr: .06, pz: -.04, lx: -.10, lz: .06, rx: .13, rz: -.34 }, .5: { hx: .36, hy: .96, hz: -.04, ox: -.32, oy: 1.04, oz: .16, tw: -18, ln: -10, cr: .02, pz: .06, lx: -.10, lz: -.04, rx: .06, rz: .66 }, .62: { rz: .64, ln: -11 }, .74: { rz: .26, ln: -4, cr: .05 } }, { knee: 1, kh: .24, tw: .08, level: 1 }),
  'fist.knee': fists({ .35: { hx: .20, hy: 1.12, hz: .30, ox: -.20, oy: 1.12, oz: .30, tw: 26, ln: 10, cr: .06, pz: -.04, lx: -.12, lz: .10, rx: .15, rz: -.24 }, .5: { hx: .22, hy: .94, hz: .02, ox: -.22, oy: .94, oz: .02, tw: -22, ln: -12, cr: -.03, pz: .14, lx: -.12, lz: -.06, rx: .10, rz: .34 }, .68: { hx: .24, hy: 1.0, hz: .10, ox: -.24, oy: 1.0, oz: .10, tw: -14, ln: -4, cr: .04, rz: .24 } }, { knee: 1, tw: .09 }),
});
// somebody twice your height does not box: he brings both fists down on you, or sweeps you off your feet
Object.assign(BLOWS, {
  'giant.smash': fists({ .35: { hx: .11, hy: 1.70, hz: -.06, ox: -.11, oy: 1.70, oz: -.06, tw: 6, ln: -17, cr: -.02, pz: -.08, lx: -.15, lz: .16, rx: .17, rz: -.16 }, .5: { hx: .10, hy: .66, hz: .74, ox: -.10, oy: .66, oz: .74, tw: 0, ln: 46, cr: .22, pz: .16, lx: -.16, lz: .10, rx: .17, rz: .20 }, .62: { hx: .10, hy: .40, hz: .70, ox: -.10, oy: .40, oz: .70, ln: 54, cr: .28, pz: .18 }, .74: { hy: .42, hz: .68, oy: .42, oz: .68, ln: 50, cr: .26 } }, { tw: .10, tf: 1.8, level: 1 }),
  'giant.swipe': fists({ .35: { hx: .50, hy: 1.02, hz: -.10, ox: -.26, oy: 1.00, oz: .30, tw: 66, ln: 16, sd: 8, cr: .10, pz: -.08, lx: -.15, lz: .16, rx: .18, rz: -.17 }, .5: { hx: .06, hy: .54, hz: .76, ox: -.40, oy: .92, oz: -.06, tw: -16, ln: 44, sd: 0, cr: .22, pz: .14, lx: -.16, lz: .06, rx: .17, rz: .20 }, .68: { hx: -.48, hy: .74, hz: .36, tw: -62, ln: 34, sd: -6, cr: .18, ox: -.46, oy: .90, oz: -.26 } }, { tw: .11, tf: 1.8, level: 1 }),
});
// a blow nobody drew a path for (a perk's move, a tool): the nearest thing, by the name of the blow
const KIN = { great: 'great', sword: 'sword', dagger: 'dagger', axe: 'axe', mace: 'mace', hammer: 'hammer', spear: 'spear', staff: 'staff', shovel: 'hammer', hoe: 'hammer', pick: 'axe', broom: 'staff', torch: 'mace', lantern: 'mace', rod: 'staff' };
const ANY = { slash1: { great: 'great.slash', sword: 'sword.slash', dagger: 'dagger.slash', axe: 'axe.wide-slash', mace: 'axe.wide-slash', hammer: 'hammer.wide-sweep', spear: 'spear.sweep', staff: 'staff.sweep' }, slash2: { sword: 'sword.backhand', dagger: 'dagger.backhand', axe: 'mace.backhand', mace: 'mace.backhand', hammer: 'great.backhand', great: 'great.backhand', spear: 'staff.back', staff: 'staff.back' },
  thrust: { great: 'great.thrust', sword: 'sword.thrust', dagger: 'dagger.short', axe: 'axe.lunging-chop', mace: 'mace.lunging-chop', hammer: 'hammer.lunging-slam', spear: 'spear.thrust', staff: 'staff.thrust' }, chop: { great: 'great.slam', sword: 'axe.chop', dagger: 'dagger.slash', axe: 'axe.chop', mace: 'mace.chop', hammer: 'hammer.ground-slam', spear: 'axe.chop', staff: 'axe.chop' },
  slam: { great: 'great.slam', sword: 'axe.overhead-slam', dagger: 'dagger.lunge', axe: 'axe.overhead-slam', mace: 'axe.overhead-slam', hammer: 'hammer.ground-slam', spear: 'axe.overhead-slam', staff: 'axe.overhead-slam' }, sweep: { great: 'great.slash', sword: 'sword.slash', dagger: 'dagger.slash', axe: 'axe.wide-slash', mace: 'axe.wide-slash', hammer: 'hammer.wide-sweep', spear: 'spear.sweep', staff: 'staff.sweep' },
  upper: { great: 'hammer.uppercut', sword: 'mace.uppercut', dagger: 'mace.uppercut', axe: 'mace.uppercut', mace: 'mace.uppercut', hammer: 'hammer.uppercut', spear: 'hammer.uppercut', staff: 'hammer.uppercut' },
  spin: { great: 'great.spin', sword: 'sword.spin', dagger: 'sword.spin', axe: 'sword.spin', mace: 'sword.spin', hammer: 'great.spin', spear: 'staff.whirl', staff: 'staff.whirl' }, lunge: { great: 'great.thrust', sword: 'sword.lunge', dagger: 'dagger.lunge', spear: 'spear.lunge', staff: 'staff.sprint' } };
const TURNS = { 'sword.backhand': 'sword.slash', 'sword.slash': 'sword.backhand', 'dagger.backhand': 'dagger.slash', 'dagger.slash': 'dagger.backhand', 'fist.jab': 'fist.cross' };      // three quick ones go to and fro
const NAME = new Map(); export const nameOf = B => { if (!NAME.size) for (const k in BLOWS) NAME.set(BLOWS[k], k); return NAME.get(B); };
const HAND = { slash1: 'fist.haymaker', slash2: 'fist.elbow', thrust: 'fist.cross', punchL: 'fist.jab', chop: 'fist.haymaker', slam: 'fist.haymaker', sweep: 'fist.haymaker', upper: 'fist.upper' };
export function blowFor(name, clip, type, o = {}) { if (o.plunge) return BLOWS.plunge; if (clip && BLOWS[clip]) return BLOWS[clip]; if (!type) return HAND[name] ? BLOWS[o.power && name === 'upper' ? 'fist.haymaker' : HAND[name]] : null; const k = KIN[o.two && (type === 'sword' || type === 'axe') ? 'great' : type]; if (!k) return null; const way = o.spin ? 'spin' : name === 'thrust' && o.lunge > 6 && ANY.lunge[k] ? 'lunge' : name; return ANY[way] ? BLOWS[ANY[way][k]] : null; }

// ---------- carried, and held ready ----------
// c: walking about with it drawn, so that you can see from behind what he has in his hand. r: a fight is on. b: turning a blow with it.
const P1 = (h, az, el, o = {}) => ({ hx: h[0], hy: h[1], hz: h[2], az, el, ...o }), stance = (c, r, b, o = {}) => { const f = k => { const a = new Array(NC); for (let i = 0; i < NC; i++) a[i] = k[CH[i]] ?? REST[CH[i]]; return a; }; return { c: f({ tw: 0, ln: 0, cr: 0, lx: -.095, lz: 0, rx: .095, rz: 0, ox: -.30, oy: .70, oz: .02, ...c }), r: f(r), b: f({ ...r, ...b }), f: f({ ...r, tw: 10, cr: 0, ln: 0, ox: -.30, oy: .92, oz: .36, hx: .25, hy: 1.02, hz: .44, ...o.eye }), e: f({ ...r, ...b, tw: 0, cr: 0, hy: (b.hy ?? r.hy) + .10, hz: (b.hz ?? r.hz) + .13 }), ...o }; };      // f and e: held ready and turning a blow, as you see it through your own eyes
const HOLDS = {
  sword: stance(P1([.33, .66, -.02], 146, -24), P1([.32, .92, .20], 20, 54, { tw: 20 }), P1([.26, 1.10, .36], -72, 26, { ox: -.28, oy: 1.04, oz: .34, tw: 8, cr: .06 })),
  dagger: stance(P1([.31, .68, .03], 140, -14), P1([.25, .96, .30], -14, 30, { tw: 24, cr: .07, ox: -.24, oy: 1.0, oz: .30 }), P1([.20, 1.12, .36], -64, 34, { ox: -.22, oy: 1.08, oz: .36, cr: .07 })),
  axe: stance(P1([.33, .66, .0], 128, -34), P1([.33, .98, .14], 44, 66, { tw: 22 }), P1([.26, 1.08, .36], -70, 28, { ox: -.26, oy: 1.04, oz: .34, tw: 8, cr: .06 }), { eye: { az: 8, el: 42 } }),
  mace: stance(P1([.33, .66, .0], 128, -34), P1([.33, .98, .14], 44, 66, { tw: 22 }), P1([.26, 1.08, .36], -70, 28, { ox: -.26, oy: 1.04, oz: .34, tw: 8, cr: .06 }), { eye: { az: 8, el: 42 } }),
  great: stance(P1([.21, .99, .20], 170, 40), P1([.22, .86, .22], 52, 56, { tw: 26, cr: .06, g: .27 }), P1([.30, 1.04, .34], -84, 10, { tw: 6, cr: .07, g: .46 }), { two: 1, eye: { hx: .19, hy: .98, hz: .40, az: 14, el: 44 } }),
  hammer: stance(P1([.21, .99, .20], 170, 40), P1([.22, .84, .22], 56, 54, { tw: 28, cr: .07, g: .30 }), P1([.30, 1.02, .34], -84, 8, { tw: 6, cr: .07, g: .50 }), { two: 1, eye: { hx: .19, hy: .98, hz: .40, az: 14, el: 44 } }),
  spear: stance(P1([.33, .98, .12], 20, 84), P1([.26, .90, -.10], -4, 14, { tw: 40, cr: .07, g: .50 }), P1([.32, 1.02, .30], -86, 12, { tw: 10, cr: .07, g: .58 }), { two: 1, eye: { hx: .24, hy: .98, hz: .10, el: 9 } }),
  staff: stance(P1([.33, .98, .12], 20, 84), P1([.24, .84, .18], -52, 46, { tw: 18, cr: .06, g: .46 }), P1([.32, 1.02, .32], -86, 8, { tw: 6, cr: .07, g: .58 }), { two: 1, eye1: 1, eye: { hx: .31, hy: .96, hz: .44, az: 12, el: 64 } }),
  fist: stance(P1([.30, .70, .02], 0, 0), P1([.17, 1.08, .28], 0, 0, { tw: 14, cr: .06, ox: -.17, oy: 1.10, oz: .34 }), P1([.13, 1.18, .28], 0, 0, { ox: -.13, oy: 1.18, oz: .28, cr: .08 }), { eye: { hx: .19, hy: 1.13, hz: .46, ox: -.19, oy: 1.15, oz: .50 } }),
};
HOLDS.shovel = HOLDS.hoe = HOLDS.broom = HOLDS.staff; HOLDS.pick = HOLDS.axe; HOLDS.rod = HOLDS.spear;
// A blade true to life is a thread at the distance the game is seen from. In the hand they are made a little broader and longer than they lie on a table: [thickness and breadth, length]
export const BULK = { sword: [1.45, 1.14], dagger: [1.4, 1.28], axe: [1.18, 1.16], mace: [1.2, 1.2], hammer: [1.12, 1.1], spear: [1.35, 1.04], staff: [1.25, 1.08], great: [1.12, 1.12] };
export const bulk = (mesh, type, twoH) => { const b = BULK[twoH && type === 'axe' ? 'great' : type]; if (b && mesh) mesh.scale.set(b[0], b[1], b[0]); return mesh; };
export const holdFor = (type, twoH) => HOLDS[twoH && type === 'axe' ? 'great' : type] || null;

// ---------- the clock ----------
// Where in the blow he is, t seconds into an act of `dur` whose blow lands at `hit`. However long the act, the stroke itself is quick: what is left over goes
// into drawing back, which is what warns you (the more time there is, the more evenly he draws), and into getting ready again.
export function phase(B, t, dur, hit, slow = 1) { const tw = Math.min(B.tw * slow, hit * .55), t0 = hit - tw, tf = Math.min(tw * B.tf, (dur - hit) * .62);
  if (t < t0) { const q = t / t0, e = t0 < .16 ? 2.2 : Math.max(1.35, 2.2 - (t0 - .16) * 3.4); return .35 * (1 - (1 - q) ** e); }
  if (t < hit) { const q = (t - t0) / tw; return .35 + .15 * q ** 1.55; } if (t < hit + tf) { const q = (t - hit) / tf; return .5 + .18 * (1 - (1 - q) ** 1.9); } const q = clamp((t - hit - tf) / Math.max(.02, dur - hit - tf), 0, 1); return .68 + .32 * sm(q); }

// ---------- bending the body to it ----------
const G0 = new THREE.Quaternion(), qP = Q(), qS = Q(), qA = Q(), qB = Q(), qW = Q(), qT = Q(), qU = Q(), e1 = new THREE.Euler(), mB = new THREE.Matrix4(), X1 = V(), Y1 = V(), Z1 = V(), S1 = V(), W1 = V(), E1 = V(), U1 = V(), F1 = V(), P2 = V(), H1 = V(), H2 = V(), D1 = V(), D2 = V(), N1 = V(), N2 = V(), T1 = V(), POLE = V(), N0 = new THREE.Vector3(1, 0, 0);
const turn = (q, x, y, z, order = 'YXZ') => q.setFromEuler(e1.set(x, y, z, order));
// turn a weapon so that it points along d with its edge leading the way round n
const face = (d, n, q) => { X1.crossVectors(n, d); if (X1.lengthSq() < 1e-4) X1.set(0, -1, 0).addScaledVector(d, d.y); if (X1.lengthSq() < 1e-4) X1.set(0, 0, 1); X1.normalize(); Z1.crossVectors(X1, d).normalize(); return q.setFromRotationMatrix(mB.makeBasis(X1, d, Z1)); };
// where a set of channels puts the grip (h) and the weapon (q) on this body; mir -1 is the same thing done with the left hand
function place(C, n, mir, K, h, q) { let x = -C[0], y = C[1], z = C[2]; h.set((x * K.arm + Math.sign(x) * K.wide * Math.min(1, Math.abs(x) / .2)) * mir, K.sh + (y - 1.1) * K.arm, z * K.arm); dirOf(C[3], C[4], D2); D2.x *= mir; if (mir > 0) N2.copy(n); else N2.set(n.x, -n.y, -n.z); face(D2, N2, q); }
// keep the grip out of his own ribs when it has to cross in front of him
function round(h, K) { if (h.y > K.sh + .12 || h.y < K.sh - .6) return h; const r = Math.hypot(h.x, h.z * 1.25), R = .30 * K.arm; if (r < R) { if (r < .05) h.z = R * .8; else { const k = R / r; h.x *= k; h.z *= k; } } return h; }
// two bones from S to W with the joint bulging towards `pole`; par is how the bone they hang from is turned. Everything in the body's own space. An elbow bends forward (1), a knee back (-1).
function limb(up, low, S, W, L1, L2, pole, par, w, way) { U1.subVectors(W, S); let d = U1.length(); if (d < 1e-4) return; U1.divideScalar(d); d = clamp(d, Math.abs(L1 - L2) + .02, (L1 + L2) * .994); const a = (L1 * L1 + d * d - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); P2.copy(pole).addScaledVector(U1, -pole.dot(U1)); if (P2.lengthSq() < 1e-6) P2.set(0, 0, -1).addScaledVector(U1, U1.z); P2.normalize();
  E1.copy(U1).multiplyScalar(a).addScaledVector(P2, h); F1.copy(U1).multiplyScalar(d).sub(E1).normalize(); Y1.copy(E1).normalize().negate(); Z1.copy(P2).multiplyScalar(-way); Z1.addScaledVector(Y1, -Z1.dot(Y1)).normalize(); X1.crossVectors(Y1, Z1); qB.setFromRotationMatrix(mB.makeBasis(X1, Y1, Z1)); const bend = Math.acos(clamp(-Y1.dot(F1), -1, 1)) * way;
  up.quaternion.slerp(qT.copy(par).invert().multiply(qB), w); low.quaternion.slerp(qB.setFromAxisAngle(N0, -bend), w); }
// an arm: the hand goes to W; what it was reaching from is the back (qS, D1)
function reach(B, side, W, w) { const s = side === 'L' ? 1 : -1, arm = B['arm' + side], fore = B['fore' + side], hand = B['hand' + side]; S1.copy(arm.position).applyQuaternion(qS).add(D1); const up = clamp((W.y - S1.y + .25) / .55, 0, 1); POLE.set(s * (.75 + up * .35), mix(-.85, .25, up), -.45); limb(arm, fore, S1, W, -fore.position.y, -hand.position.y + .035, POLE, qS, w, 1); }
// put the weapon in that hand the way it should lie. The fist follows the shaft as far as a wrist will bend; the rest is the shaft turning in the fist. Gives back where the grip came to (W) and which way the shaft runs (N1)
function grip(B, side, q, w, W) { const arm = B['arm' + side], fore = B['fore' + side], hand = B['hand' + side], wrist = B['w' + side]; qA.copy(qS).multiply(arm.quaternion); W.copy(arm.position).applyQuaternion(qS).add(D1).add(T1.copy(fore.position).applyQuaternion(qA)); qA.multiply(fore.quaternion); W.add(T1.copy(hand.position).applyQuaternion(qA));
  N1.set(0, 1, 0).applyQuaternion(q); T1.copy(N1).applyQuaternion(qB.copy(qA).invert()); hand.quaternion.slerp(qT.setFromAxisAngle(N0, clamp(Math.atan2(-T1.y, T1.z), -.95, .95)), w); qA.multiply(hand.quaternion); W.add(T1.copy(wrist.position).applyQuaternion(qA)); wrist.quaternion.slerp(qB.copy(qA).invert().multiply(q), w); }

const BASE = ['pelvis', 'spine', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'wR', 'wL'], LIGHTS = { torch: 1, lantern: 1, rod: 1 };
// Give the bones back as the walk and the rest of it left them (animate eases on from there) before this frame's turn at them
export function unswing(m) { const F = m.fp; if (!F || !F.on) return; for (const [o, q] of F.keep) o.quaternion.copy(q); m.B.pelvis.position.copy(F.pp); m.body.rotation.y = 0; F.on = false; }
const holder = () => ({ h: V(), q: Q(), h0: V(), q0: Q(), id: null, live: false });
const body0 = B => { const sh = B.pelvis.position.y + B.spine.position.y + B.armR.position.y, arm = (-B.foreR.position.y - B.handR.position.y + .035) / .515; return { sh, arm, wide: (Math.abs(B.armR.position.x) - .219) * .8, leg: (-B.shinR.position.y - B.footR.position.y) / .57, hip: Math.abs(B.legR.position.x) - .095, py: B.pelvis.position.y }; };

// What he is doing with what he has in his hands. st.fight: { B the blow, s how far into it, id the act, seg which of its strokes, off 1 the left hand's, 2 both } or null;
// st.hold: 'c' carried, 'r' held ready, 'b' turning a blow, or nothing.
export function swingPose(m, dt, st) { const B = m.B; if (!B.wR || !B.wL) return; const f = st.fight || null, wR = m.mounts?.weapon, wL = m.mounts?.off, tR = wR && wR.parent === B.wR && !m.bow ? m.gear.weapon.type : null, tL = wL && wL.parent === B.wL && !LIGHTS[m.gear.offhand?.type] ? m.gear.offhand.type : null;
  const bare = !tR && !(wR && !m.bow) && !m.bow, HR = tR ? holdFor(tR, m.gear.weapon.twoH) || HOLDS.sword : bare && (f || (st.hold && st.hold !== 'c')) ? HOLDS.fist : null, want = !!(HR && (f || st.hold));
  let F = m.fp; if (!want && !(F && F.w > .002)) return; if (!F) F = m.fp = { w: 0, lw: 0, on: false, keep: BASE.filter(b => B[b]).map(b => [B[b], Q()]), pp: V(), A: null, A0: null, R: holder(), L: holder(), K: body0(B), id: null, C: new Array(NC), O: new Array(NC) };
  for (const [o, q] of F.keep) q.copy(o.quaternion); F.pp.copy(B.pelvis.position); F.on = true; if (HR) F.HR = HR; const K = F.K, H = F.HR || HOLDS.sword, hk = st.hold || 'r', main = f && f.off === 1 && tL ? -1 : 1, s = f ? f.s : 0, fresh = !F.A || F.w < .02, ease = 1 - Math.exp(-dt * (hk === 'c' ? 9 : 13));
  // ---- the body: turn, lean ahead, lean aside, crouch, hips aside and ahead, the whirl, left foot, right foot, the free hand
  const lay = (C, mir, o) => { const l = mir > 0 ? 'l' : 'r', r = mir > 0 ? 'r' : 'l', g = k => C[IX[k]]; o[0] = g('tw') * mir; o[1] = g('ln'); o[2] = g('sd') * mir; o[3] = g('cr'); o[4] = -g('px') * mir; o[5] = g('pz'); o[6] = 0; o[7] = -g(l + 'x') * mir; o[8] = g(l + 'z'); o[9] = -g(r + 'x') * mir; o[10] = g(r + 'z'); o[11] = -g('ox') * mir; o[12] = g('oy'); o[13] = g('oz'); o[14] = g('g'); return o; };
  const A = F.A || (F.A = lay(H[hk] || H.r, 1, [])), T = F.T || (F.T = []); let z = 0, k = 1, C = null;
  if (f) { C = at(f.B, Math.min(s, .72), F.C); k = sm(s / .27); z = sm((s - .74) / .26); if (F.id !== f.id || F.seg !== f.seg) { F.id = f.id; F.seg = f.seg; F.A0 = A.slice(); F.R.h0.copy(F.R.h); F.R.q0.copy(F.R.q); F.L.h0.copy(F.L.h); F.L.q0.copy(F.L.q); F.fresh = fresh; }
    lay(C, main, T); lay(H[st.back || 'r'], 1, F.O); for (let i = 0; i < 15; i++) { let x = F.fresh ? T[i] : mix(F.A0[i], T[i], k); if (z > 0) x = mix(x, F.O[i], z); A[i] = x; } A[6] = f.B.spin ? at(f.B, s, F.O)[IX.sp] * main * (s < .35 ? k : 1) : 0; }
  else { F.id = null; lay(H[hk] || H.c, 1, T); for (let i = 0; i < 15; i++) A[i] = fresh ? T[i] : A[i] + (T[i] - A[i]) * ease; A[6] = 0; }
  F.w = clamp(F.w + dt * (want ? f ? 18 : 7 : -10), 0, 1); const w = sm(F.w); if (w <= .001) { F.A = null; F.w = 0; return; }
  { const want2 = f && !f.B.level ? f.tilt || 0 : 0; F.tilt = F.fresh && f ? want2 : (F.tilt || 0) + (want2 - (F.tilt || 0)) * (1 - Math.exp(-dt * 16)); } const tilt = F.tilt * (f ? f.B.spin ? .6 : f.B.two && f.B.tw > .09 && !f.B.thrust ? .7 : 1 : 1);
  const planted = f || hk !== 'c'; F.lw += ((planted && !(st.speed > .6) && !st.air && !st.sneak ? 1 : 0) - F.lw) * (1 - Math.exp(-dt * 14)); const lw = F.lw * w, calm = f ? 0 : Math.sin(m.pose.t * 1.9), tw = A[0] * D2R, ln = A[1] * D2R + tilt * .42, sd = A[2] * D2R;
  B.pelvis.position.set(mix(F.pp.x, A[4], lw), F.pp.y - ((A[3] + Math.max(0, tilt) * .13) * K.leg - calm * .004) * Math.max(lw, f ? w * .6 : 0), mix(F.pp.z, A[5], lw));
  if (planted) { turn(qP, ln * .30, -tw * .42, sd * .4); if (lw < .98) qP.slerp(qT.copy(B.pelvis.quaternion).multiply(turn(qB, 0, -tw * .25, 0)), 1 - lw); B.pelvis.quaternion.slerp(qP, w); B.spine.quaternion.slerp(turn(qS, ln * .70 + calm * .012 + (st.speed || 0) * .012, -tw * .58, sd * .6), w); B.head.quaternion.slerp(turn(qS, -ln * .55, clamp(tw * .92, -1.25, 1.25), -sd * .5), w * .92); }
  m.body.rotation.y = A[6] * D2R;
  // ---- the legs: planted where the blow puts them, unless he is on the move
  if (lw > .01) for (const e of [1, -1]) { const L = e > 0 ? 'L' : 'R', leg = B['leg' + L], shin = B['shin' + L], foot = B['foot' + L], i = e > 0 ? 7 : 9, x = A[i] + Math.sign(A[i]) * K.hip, fz = A[i + 1]; qP.copy(B.pelvis.quaternion); S1.copy(leg.position).applyQuaternion(qP).add(B.pelvis.position); const step = f && s > .36 && s < .54 && Math.abs(fz) > .1 ? Math.sin((s - .36) / .18 * Math.PI) * .05 : 0, kn = f?.B.knee && e < 0 ? sm((s - .37) / .12) * (1 - sm((s - .6) / .14)) : 0;
    W1.set(x, .07 * K.leg + step + kn * (f?.B.kh || .46), fz); POLE.set(e * .16, 0, 1); limb(leg, shin, S1, W1, -shin.position.y, -foot.position.y, POLE, qP, lw, -1); qA.copy(qP).multiply(leg.quaternion).multiply(shin.quaternion); foot.quaternion.slerp(qA.invert().multiply(turn(qT, kn * .5, e * .14, 0)), lw); }
  // ---- the weapon in each hand
  qP.copy(B.pelvis.quaternion); qS.copy(qP).multiply(B.spine.quaternion); D1.copy(B.spine.position).applyQuaternion(qP).add(B.pelvis.position); const run = clamp((st.speed || 0) / 5, 0, 1.2), swing = Math.sin(m.pose.cyc);
  const tip = (h, q) => { if (Math.abs(tilt) < .01) return; const y = h.y - K.sh, c = Math.cos(tilt), n = Math.sin(tilt); h.y = K.sh + y * c - h.z * n; h.z = y * n + h.z * c; q.premultiply(qU.setFromAxisAngle(N0, tilt)); };
  const hold = (X, HH, mir, blowing) => { if (blowing) { place(C, f.B.n, mir, K, H1, qW); tip(H1, qW); if (!F.fresh && k < 1) { round(H1.lerpVectors(X.h0, H1, k), K); qW.copy(qU.copy(X.q0).slerp(qW, k)); } if (z > 0) { place(HH[st.back || 'r'], N0, mir, K, H2, qU); round(H1.lerp(H2, z), K); qW.slerp(qU, z); } X.h.copy(H1); X.q.copy(qW); return; }
    place(HH[hk] || HH.c, N0, mir, K, H1, qW); if (hk === 'f' && m.fpX < 1) { H1.x *= m.fpX; qW.premultiply(qU.setFromAxisAngle(Y1.set(0, 1, 0), (1 - m.fpX) * .5 * mir)); } if (hk === 'c') { H1.z += -swing * mir * .10 * run; H1.y += Math.abs(swing) * .02 * run; } if (fresh || !X.live) { X.h.copy(H1); X.q.copy(qW); } else { round(X.h.lerp(H1, ease), K); X.q.slerp(qW, ease); } };
  const both = f && f.off === 2 && tL, onR = f && (main > 0 || both), onL = f && (main < 0 || both); hold(F.R, H, 1, onR); F.R.live = true; F.R.on = !!(onR && tR); reach(B, 'R', F.R.h, w);
  if (tR) grip(B, 'R', F.R.q, w, W1); else B.handR.quaternion.slerp(G0, w);
  // ---- the other arm: a second weapon, both hands on one shaft, a shield, or out to the side for balance
  F.L.on = false; if (tL) { const HL = holdFor(tL, m.gear.offhand.twoH) || HOLDS.sword; hold(F.L, HL, -1, onL); F.L.live = true; F.L.on = !!onL; reach(B, 'L', F.L.h, w); grip(B, 'L', F.L.q, w, T1); return; } F.L.live = false;
  if (tR && !m.gear.shield && !m.gear.offhand && (f ? f.B.two : H.two && hk !== 'c' && !(hk === 'f' && H.eye1))) { H2.copy(W1).addScaledVector(N1, A[14] * K.arm); F.two = Math.min(1, (F.two || 0) + dt * 9); reach(B, 'L', H2, w * sm(F.two)); } else { F.two = 0;
    if (m.gear.shield) { if (f) { const u = (s < .5 ? sm(s / .35) : 1 - sm((s - .5) / .25) * (1 - z)) * (st.back === 'f' ? .15 : 1); B.armL.quaternion.slerp(turn(qT, -.55 - u * .55, 0, .16 + (1 - u) * .24, 'XYZ'), w); B.foreL.quaternion.slerp(turn(qT, -1.0 + (1 - u) * .35, 0, 0, 'XYZ'), w); } }
    else if (!m.gear.offhand && planted) { H2.set(A[11] * K.arm, K.sh + (A[12] - 1.1) * K.arm, A[13] * K.arm); if (f?.B.fist) tip(H2, qT); reach(B, 'L', round(H2, K), w); } } }
// ---------- which blow, and how far into it ----------
const SWUNG = new Set(['slash1', 'slash2', 'thrust', 'chop', 'slam', 'sweep', 'upper', 'punchL']);
// what someone is doing right now, for animate(): null when it is not a blow with the hands
// How far down (or up) the other one is from his shoulder: a rat is not cut at the height of a man's chest, nor somebody further up the hill
const WAY = {}, aimTilt = (e, t) => { if (!t || t.gone || (S.opts?.fp && e === G.player)) return 0; const k = e.model.L?.h || 1, sh = (e.y || 0) + 1.06 * k, th = (t.y || 0) + Math.min((t.h || 1.6) * .62, 1.25 * k), d = Math.max(.75 * k, Math.hypot(t.x - e.x, t.z - e.z) - (t.r || .4) * .4); return clamp(Math.atan2(sh - th, d), -.5, .8); };
export function strokeOf(e, out = {}) { const a = e.act, m = e.model; if (!a || !SWUNG.has(a.name) || a.shot || m.kind !== 'human' || m.bow) return null; const w = m.mounts?.weapon, held = w && w.parent === m.B.wR, type = held ? m.gear.weapon.type : null; if (w && !held && !a.clip?.startsWith('fist')) return null;
  WAY.plunge = a.mv?.plunge; WAY.spin = a.mv?.spin; WAY.lunge = a.mv?.lunge || 0; WAY.power = a.kind === 'power'; WAY.two = held && m.gear.weapon.twoH; let B = blowFor(a.name, a.clip, type, WAY); if (!B) return null; out.B = B; out.id = a; out.seg = 0; out.off = a.off || 0; const slow = a.swing ? 1 : 1.3; out.tilt = a.mv?.plunge || a.mv?.aoe ? 0 : aimTilt(e, a.foe || a.tgt); if (B.fist && !B.level && (a.kicks ??= out.tilt > .42)) out.B = BLOWS['fist.kick'];      // nobody punches a rat
  if (a.mv?.plunge) { if (a.landT === undefined) out.s = .35 * sm(a.t / .16); else { const q = a.t - a.landT; out.s = q < .1 ? .5 + .18 * (1 - (1 - q / .1) ** 1.9) : .68 + .32 * sm((q - .16) / Math.max(.1, a.dur - a.landT - .16)); } return out; }
  const H = a.mv?.multi; if (H) { let i = 0; while (i < H.length - 1 && a.t > (H[i] + (H[i + 1] - H[i]) * .55) * a.dur) i++; const b0 = i ? (H[i - 1] + (H[i] - H[i - 1]) * .55) * a.dur : 0, b1 = i < H.length - 1 ? (H[i] + (H[i + 1] - H[i]) * .55) * a.dur : a.dur; out.seg = i; if (i % 2 && TURNS[nameOf(B)]) out.B = B = BLOWS[TURNS[nameOf(B)]]; out.s = phase(B, a.t - b0, b1 - b0, H[i] * a.dur - b0, slow); if (i < H.length - 1) out.s = Math.min(out.s, .72); return out; }
  out.s = phase(B, a.t, a.dur, a.dur * (a.hitU > 1 ? .5 : a.hitU || .5), slow); return out; }
// Which way the edge is travelling as the blow lands, as he sees it himself: an angle up from level to his right; null for a thrust or a fist
export function cutLine(e) { const f = e?.act && strokeOf(e); if (!f || f.B.thrust || f.B.fist) return null; const B = f.B; if (B.cut === undefined) { const a = [], b = [], u = V(), v = V(); at(B, .44, a); at(B, .54, b); dirOf(a[IX.az], a[IX.el], u); dirOf(b[IX.az], b[IX.el], v); const dx = (b[0] - v.x * .8) - (a[0] - u.x * .8) + (b[IX.sp] - a[IX.sp]) * D2R, dy = (b[1] + v.y * .8) - (a[1] + u.y * .8); B.cut = Math.atan2(dy, dx); } return f.off === 1 ? Math.PI - B.cut : B.cut; }
export const swingTest = { at, CH, IX, HOLDS, phase };
