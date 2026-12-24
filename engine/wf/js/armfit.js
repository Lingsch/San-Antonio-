// Fitting armour to a body (Build 16.34). Pure arithmetic, no three.js: the modelling scripts run this same file.
// A suit is modelled once, on the human kit body. Each of its corners is kept not as a place but as a distance off the
// skin: which part it hangs on, which way round, how high, how far out. Any body can then be measured the same way, all
// sixteen peoples and the older drawn figures, and wear the same suit.
export const BODY = ['pelvis', 'spine', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const PI = Math.PI, TAU = PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// how a corner is held: round the trunk; round a limb; a scaled copy about a joint; inside a hand's or foot's box; round
// the skull; round the skull and its hair; a skirt, below the hips; a cloak, behind the back
export const MODE = { TRUNK: 0, LIMB: 1, JOINT: 2, BOX: 3, SKULL: 4, HAT: 5, SKIRT: 6, CAPE: 7 };
const END = { armL: 'foreL', foreL: 'handL', armR: 'foreR', foreR: 'handR', legL: 'shinL', shinL: 'footL', legR: 'shinR', shinR: 'footR' };
const TH = 32, TR = 18, LH = 16, LR = 7, HH = 24, HR = 13;
export const HAIRY = ['hair', 'cap', 'canopy', 'crest', 'hat', 'brows'];

// a table of the farthest skin each way: `h` steps round, `r` rows up
const table = (h, r) => ({ h, r, R: new Float32Array(h * r) });
const put = (T, th, v, q) => { const a = ((Math.floor((th / TAU + 1) * T.h + .5) % T.h) + T.h) % T.h, b = clamp(Math.round(v * (T.r - 1)), 0, T.r - 1), i = b * T.h + a; if (q > T.R[i]) T.R[i] = q; };
function settle(T, soft = 2) { const { h, r, R } = T; let any = 0; for (const v of R) if (v > 0) any++; if (!any) { R.fill(.05); return T; }
  for (let pass = 0; pass < 24; pass++) { let left = 0; const S = R.slice(); for (let b = 0; b < r; b++) for (let a = 0; a < h; a++) { if (S[b * h + a] > 0) continue; let s = 0, n = 0; for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = b + db; if (y < 0 || y >= r) continue; const v = S[y * h + (a + da + h) % h]; if (v > 0) { s += v; n++; } } if (n) R[b * h + a] = s / n; else left++; } if (!left) break; }
  for (let p = 0; p < soft; p++) { const S = R.slice(); for (let b = 0; b < r; b++) for (let a = 0; a < h; a++) R[b * h + a] = (S[b * h + (a + 1) % h] + S[b * h + (a + h - 1) % h] + 2 * S[b * h + a]) / 4; const Q = R.slice(); for (let b = 0; b < r; b++) for (let a = 0; a < h; a++) R[b * h + a] = (Q[Math.max(0, b - 1) * h + a] + Q[Math.min(r - 1, b + 1) * h + a] + 2 * Q[b * h + a]) / 4; }
  return T; }
export function look(T, th, v) { const { h, r, R } = T, x = (((th / TAU) * h) % h + h) % h, y = clamp(v, 0, 1) * (r - 1), a = Math.floor(x), b = Math.min(r - 2, Math.floor(y)), u = x - a, w = y - b, a1 = (a + 1) % h, a0 = a % h;
  return (R[b * h + a0] * (1 - u) + R[b * h + a1] * u) * (1 - w) + (R[(b + 1) * h + a0] * (1 - u) + R[(b + 1) * h + a1] * u) * w; }

// P: corners, three to a triangle. J: a number per corner into `names`. at: name -> [x, y, z], where each joint sits at rest.
export function measure(P, J, names, at) {
  const M = { at, trunk: table(TH, TR), limb: {}, box: {}, skull: table(HH, HR), hat: table(HH, HR) }, n = J.length, id = names.map(x => x), hy = at.head[1], py = at.pelvis[1];
  M.y0 = py - (hy - py) * .22; M.y1 = hy; for (const k in END) M.limb[k] = table(LH, LR);
  // the skull: its middle, from the corners that belong to the head and nothing that grows out of it
  let top = -1; for (let i = 0; i < n; i++) if (id[J[i]] === 'head') { const y = P[i * 3 + 1]; if (y > top) top = y; }
  if (top < 0) top = hy + .5; const cy = hy + (top - hy) * .5, cr = hy + (top - hy) * .66; let za = 9, zb = -9; for (let i = 0; i < n; i++) if (id[J[i]] === 'head' && P[i * 3 + 1] > cr) { const z = P[i * 3 + 2]; if (z < za) za = z; if (z > zb) zb = z; }      // front to back across the crown, clear of any snout
  M.c = [0, cy, zb > za ? (za + zb) / 2 : 0]; M.top = top;
  let es = 0, en = 0; for (let i = 0; i < n; i++) if (/^eye/.test(id[J[i]])) { es += P[i * 3 + 1]; en++; } M.eye = en ? es / en : null;
  const S = [[1 / 3, 1 / 3], [.05, .05], [.9, .05], [.05, .9], [.5, .45], [.05, .5], [.5, .05], [.2, .6], [.6, .2], [.2, .2]], q = [0, 0, 0];
  for (let i = 0; i + 2 < n; i += 3) { const nm = id[J[i]], hairy = HAIRY.includes(nm); if (!hairy && !BODY.includes(nm)) continue; const a = i * 3;
    const e1 = Math.abs(P[a + 3] - P[a]) + Math.abs(P[a + 4] - P[a + 1]) + Math.abs(P[a + 5] - P[a + 2]), e2 = Math.abs(P[a + 6] - P[a]) + Math.abs(P[a + 7] - P[a + 1]) + Math.abs(P[a + 8] - P[a + 2]), e = Math.max(e1, e2), ns = e < .045 ? 1 : e < .09 ? 4 : 10;      // small triangles need one look, wide ones ten
    for (let si = 0; si < ns; si++) { const u = S[si][0], w = S[si][1], t = 1 - u - w; for (let k = 0; k < 3; k++) q[k] = P[a + k] * t + P[a + 3 + k] * u + P[a + 6 + k] * w;
      if (nm === 'pelvis' || nm === 'spine') put(M.trunk, Math.atan2(q[0], q[2]), (q[1] - M.y0) / (M.y1 - M.y0), Math.hypot(q[0], q[2]));
      else if (nm === 'head' || hairy) { const x = q[0], y = q[1] - cy, z = q[2] - M.c[2], r = Math.hypot(x, y, z), th = Math.atan2(x, z), v = Math.acos(clamp(-y / (r || 1), -1, 1)) / PI; if (!hairy) put(M.skull, th, v, r); if (nm !== 'crest') put(M.hat, th, v, r); }
      else if (END[nm]) { const A = at[nm], B = at[END[nm]]; put(M.limb[nm], Math.atan2(q[0] - A[0], q[2] - A[2]), (A[1] - q[1]) / (A[1] - B[1]), Math.hypot(q[0] - A[0], q[2] - A[2])); }
      else { const b = M.box[nm] || (M.box[nm] = [9, 9, 9, -9, -9, -9]); for (let k = 0; k < 3; k++) { if (q[k] < b[k]) b[k] = q[k]; if (q[k] > b[k + 3]) b[k + 3] = q[k]; } } } }
  settle(M.trunk); settle(M.skull); { const raw = M.hat.R.slice(); settle(M.hat); for (let i = 0; i < raw.length; i++) if (raw[i] * .99 > M.hat.R[i]) M.hat.R[i] = raw[i] * .99; } for (const k in M.limb) settle(M.limb[k], 1);
  for (const k of ['handL', 'handR', 'footL', 'footR']) if (!M.box[k]) { const A = at[k]; M.box[k] = [A[0] - .05, A[1] - .09, A[2] - .06, A[0] + .05, A[1] + .02, A[2] + .1]; }
  // sizes to scale loose parts by: the whole trunk, a shoulder, a hip, the head
  const mean = T => T.R.reduce((s, v) => s + v, 0) / T.R.length; M.size = { trunk: mean(M.trunk), arm: mean(M.limb.armL), leg: mean(M.limb.legL), head: mean(M.skull), tall: hy };
  { const z = M.c[2], r = look(M.skull, 0, .5), dy = M.eye == null ? 0 : M.eye - M.c[1]; M.ev = clamp(Math.acos(clamp(-dy / Math.hypot(dy, r) , -1, 1)) / PI, .3, .7); }      // how far up the face the eyes are
  M.hipx = (look(M.trunk, PI / 2, .2) + look(M.trunk, -PI / 2, .2)) / 2; M.hipz = (look(M.trunk, 0, .2) + look(M.trunk, PI, .2)) / 2;
  return M; }

// heights on the trunk run between joints, so a belt stays a belt on short legs and long
const knots = M => [0, M.at.footL[1], M.at.shinL[1], M.at.pelvis[1], M.at.spine[1], M.at.armL[1], M.at.head[1], M.top];
export function lift(A, B, y) { const a = A.kn || (A.kn = knots(A)), b = B.kn || (B.kn = knots(B)); let i = 0; while (i < a.length - 2 && y > a[i + 1]) i++; const w = a[i + 1] - a[i] || 1e-6; return b[i] + (y - a[i]) / w * (b[i + 1] - b[i]); }
// from a place on body M to its measure, and back
export function toFit(M, mode, bone, x, y, z) { switch (mode) {
  case MODE.TRUNK: { const th = Math.atan2(x, z); return [th, y, Math.hypot(x, z) - look(M.trunk, th, (y - M.y0) / (M.y1 - M.y0))]; }
  case MODE.LIMB: { const A = M.at[bone], B = M.at[END[bone]], th = Math.atan2(x - A[0], z - A[2]), v = (A[1] - y) / (A[1] - B[1]); return [th, v, Math.hypot(x - A[0], z - A[2]) - look(M.limb[bone], th, v)]; }
  case MODE.JOINT: { const A = M.at[bone]; return [x - A[0], y - A[1], z - A[2]]; }
  case MODE.BOX: { const b = M.box[bone]; return [(x - b[0]) / (b[3] - b[0]), (y - b[1]) / (b[4] - b[1]), (z - b[2]) / (b[5] - b[2])]; }
  case MODE.SKULL: case MODE.HAT: { const c = M.c, dx = x - c[0], dy = y - c[1], dz = z - c[2], r = Math.hypot(dx, dy, dz) || 1e-6, th = Math.atan2(dx, dz), v = Math.acos(clamp(-dy / r, -1, 1)) / PI; return [th, v, r - look(mode === MODE.SKULL ? M.skull : M.hat, th, v)]; }
  case MODE.SKIRT: return [x / M.hipx, y, z / M.hipz];
  default: { const th = Math.atan2(x, z), v = (Math.max(y, M.at.spine[1]) - M.y0) / (M.y1 - M.y0); return [th, y, Math.hypot(x, z) - look(M.trunk, th, v)]; } } }
// REF: the measure of the body a suit was modelled on; M: the body it is being put on
export function fromFit(REF, M, mode, bone, a, b, c, out) { switch (mode) {
  case MODE.TRUNK: { const y = lift(REF, M, b), r = look(M.trunk, a, (y - M.y0) / (M.y1 - M.y0)) + c * M.k; out[0] = Math.sin(a) * r; out[1] = y; out[2] = Math.cos(a) * r; return; }
  case MODE.LIMB: { const A = M.at[bone], B = M.at[END[bone]], r = look(M.limb[bone], a, b) + c * M.k; out[0] = A[0] + Math.sin(a) * r; out[1] = A[1] - b * (A[1] - B[1]); out[2] = A[2] + Math.cos(a) * r; return; }
  case MODE.JOINT: { const A = M.at[bone], s = bone[0] === 'a' || bone[0] === 'f' && bone[1] === 'o' && bone[2] === 'r' ? M.ka : bone === 'head' ? M.kh : bone === 'spine' || bone === 'pelvis' ? M.k : M.kl; out[0] = A[0] + a * s; out[1] = A[1] + b * s; out[2] = A[2] + c * s; return; }
  case MODE.BOX: { const q = M.box[bone]; out[0] = q[0] + a * (q[3] - q[0]); out[1] = q[1] + b * (q[4] - q[1]); out[2] = q[2] + c * (q[5] - q[2]); return; }
  case MODE.SKULL: case MODE.HAT: { b = b < REF.ev ? b * M.ev / REF.ev : 1 - (1 - b) * (1 - M.ev) / (1 - REF.ev); const r = look(mode === MODE.SKULL ? M.skull : M.hat, a, b) + c * M.kh, s = Math.sin(b * PI); out[0] = M.c[0] + Math.sin(a) * s * r; out[1] = M.c[1] - Math.cos(b * PI) * r; out[2] = M.c[2] + Math.cos(a) * s * r; return; }
  case MODE.SKIRT: out[0] = a * M.hipx; out[1] = lift(REF, M, b); out[2] = c * M.hipz; return;
  default: { const y = lift(REF, M, b), v = (Math.max(y, M.at.spine[1]) - M.y0) / (M.y1 - M.y0), r = look(M.trunk, a, v) + (c + (M.over ? out9(M.over, b) : 0)) * M.k ; out[0] = Math.sin(a) * r; out[1] = y; out[2] = Math.cos(a) * r; } } }
// A cloak hangs outside whatever is worn beneath it. Each top knows (worked out when it was modelled) how much farther out than
// a bare back it holds a cloak, at nine heights from the shoulders to the hem, and how much it lifts one off the shoulders.
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function drape(M, V, sh) { const k = V[0] > 0 ? 'armL' : 'armR', A = M.at[k], ax = Math.abs(A[0]), x = V[0] - A[0], y = V[1] - A[1], z = V[2] - A[2], l = Math.hypot(x, y, z), e = sh * M.ka * ease(.30 * ax, .85 * ax, Math.abs(V[0])) * ease(-.16 * M.k, -.03 * M.k, y);
  if (e > 0 && l > 1e-4) { V[0] += x / l * e; V[1] += y / l * e; V[2] += z / l * e; } }
const out9 = (by, y) => { const u = clamp((1.08 - y) / .12, 0, 7.999), i = Math.floor(u); return by[i] + (by[i + 1] - by[i]) * (u - i); };
export function scaleTo(REF, M) { M.k = clamp((M.size.trunk / REF.size.trunk + M.size.tall / REF.size.tall) / 2, .5, 1.7); M.ka = clamp(M.size.arm / REF.size.arm, .5, 2.2); M.kl = clamp(M.size.leg / REF.size.leg, .5, 2.2); M.kh = clamp(M.size.head / REF.size.head, .6, 1.8); return M; }
