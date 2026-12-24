// From the shapes of a model to what the game draws: works out the shade (how much open air each corner sees), paints it into the colors,
// joins equal corners, and packs it small (meshopt, the way Wayfarer does it).
import { nrm, cross } from './mod.mjs';
const RAYS = 56, DIR = Array.from({ length: RAYS }, (_, i) => { const u = (i + .5) / RAYS, a = i * 2.399963, r = Math.sqrt(u); return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });
// chunks of one mesh -> flat arrays; corners that are the same in every way become one
function weld(chunks) {
  const at = new Map(), P = [], N = [], C = [], S = [], I = [], L = [];
  for (const c of chunks) { const map = new Int32Array(c.P.length / 3); for (let i = 0; i < map.length; i++) { const a = i * 3, k = [Math.round(c.P[a] * 2e4), Math.round(c.P[a + 1] * 2e4), Math.round(c.P[a + 2] * 2e4), Math.round(c.N[a] * 60), Math.round(c.N[a + 1] * 60), Math.round(c.N[a + 2] * 60), Math.round(c.C[a] * 255), Math.round(c.C[a + 1] * 255), Math.round(c.C[a + 2] * 255), c.s, c.t, c.lit].join(); let v = at.get(k); if (v === undefined) { v = P.length / 3; at.set(k, v); P.push(c.P[a], c.P[a + 1], c.P[a + 2]); N.push(c.N[a], c.N[a + 1], c.N[a + 2]); C.push(c.C[a], c.C[a + 1], c.C[a + 2]); S.push(c.s, c.t); L.push(c.lit); } map[i] = v; }
    for (let i = 0; i < c.I.length; i += 3) { const a = map[c.I[i]], b = map[c.I[i + 1]], d = map[c.I[i + 2]]; if (a !== b && b !== d && a !== d) I.push(a, b, d); } }
  return { P: new Float64Array(P), N: new Float64Array(N), C: new Float64Array(C), S, L, I }; }
function tris(chunks) { const T = []; for (const c of chunks) { if (c.see) continue; for (let i = 0; i < c.I.length; i += 3) { const a = c.I[i] * 3, b = c.I[i + 1] * 3, d = c.I[i + 2] * 3; T.push(c.P[a], c.P[a + 1], c.P[a + 2], c.P[b] - c.P[a], c.P[b + 1] - c.P[a + 1], c.P[b + 2] - c.P[a + 2], c.P[d] - c.P[a], c.P[d + 1] - c.P[a + 1], c.P[d + 2] - c.P[a + 2]); } } return new Float64Array(T); }
// how much is in the way around a corner: 1 nothing, 0 everything
function openness(m, T, o) {
  const n = m.P.length / 3, A = new Float64Array(n), R = o.reach, eps = Math.min(.002, R * .02), nt = T.length;
  for (let i = 0; i < n; i++) { const nx = m.N[i * 3], ny = m.N[i * 3 + 1], nz = m.N[i * 3 + 2], ux0 = Math.abs(ny) < .9 ? [0, 1, 0] : [1, 0, 0], u = nrm(cross(ux0, [nx, ny, nz])), v = cross([nx, ny, nz], u), ox = m.P[i * 3] + nx * eps, oy = m.P[i * 3 + 1] + ny * eps, oz = m.P[i * 3 + 2] + nz * eps; let s = 0;
    for (let k = 0; k < RAYS; k++) { const d = DIR[k], dx = u[0] * d[0] + v[0] * d[1] + nx * d[2], dy = u[1] * d[0] + v[1] * d[1] + ny * d[2], dz = u[2] * d[0] + v[2] * d[1] + nz * d[2]; let best = R;
      if (o.floor && dy < -1e-4) { const t = (oy + .001) / -dy; if (t * o.fk < best) best = Math.max(0, t * o.fk); } if (o.back && dz < -1e-4) { const t = (oz - o.zb + .001) / -dz; if (t * o.fk < best) best = Math.max(0, t * o.fk); }
      for (let q = 0; q < nt; q += 9) { const ex = T[q + 3], ey = T[q + 4], ez = T[q + 5], fx = T[q + 6], fy = T[q + 7], fz = T[q + 8], px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz; if (det > -1e-14 && det < 1e-14) continue; const iv = 1 / det, tx = ox - T[q], ty = oy - T[q + 1], tz = oz - T[q + 2], a = (tx * px + ty * py + tz * pz) * iv; if (a < 0 || a > 1) continue; const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, b = (dx * qx + dy * qy + dz * qz) * iv; if (b < 0 || a + b > 1) continue; const t = (fx * qx + fy * qy + fz * qz) * iv; if (t > 1e-5 && t < best) best = t; }
      s += best / R; }
    A[i] = s / RAYS; }
  return A; }
export function bake(g, o = {}) {
  const d = g.k, H = d.size[1], diag = Math.hypot(...d.size), reach = Math.max(.02, Math.min(.42, diag * .34)), names = ['', ...Object.keys(g.parts)], out = [], hung = d.wall != null, up = d.ceil != null;
  let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]; for (const c of g.chunks) for (let i = 0; i < c.P.length; i++) { const a = i % 3; if (c.P[i] < min[a]) min[a] = c.P[i]; if (c.P[i] > max[a]) max[a] = c.P[i]; }
  let list = g.chunks; if (g.far) { const L = [...g.chunks].filter(c => !c.see || c.area > .1).sort((a, b) => b.area - a.area); let n = 0; list = []; for (const c of L) { const t = c.I.length / 3; if (n + t > (o.budget ?? 72) && n > 0) continue; n += t; list.push(c); } }
  const body = tris(list.filter(c => !c.part));
  for (const nm of names) for (const see of [0, 1]) { const ch = list.filter(c => c.part === nm && c.see === see); if (!ch.length) continue; const m = weld(ch), own = nm ? tris(ch) : body, A = openness(m, own, { reach, floor: !hung && !up && !g.k.lay2, back: hung, zb: -d.size[2] / 2, fk: Math.max(.9, reach / .3) }), n = A.length, RGBA = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { const a = Math.pow(A[i], .8), ny = m.N[i * 3 + 1], lift = .93 + .085 * (ny * .5 + .5) + .05 * Math.max(0, Math.min(1, (m.P[i * 3 + 1] - min[1]) / Math.max(.05, H))), k = m.L[i] ? 1 : (.34 + .66 * a) * lift, sh = m.L[i] ? 0 : 1 - a, w = [1 + .03 * sh, 1 - .035 * sh, 1 + .02 * sh];
      for (let c = 0; c < 3; c++) RGBA[i * 4 + c] = Math.max(0, Math.min(255, Math.round(m.C[i * 3 + c] * k * w[c] * 255))); RGBA[i * 4 + 3] = m.L[i] ? 255 : 0; }
    out.push({ part: nm, see, P: m.P, N: m.N, RGBA, S: m.S, I: m.I }); }
  return { meshes: out, min, max, tris: out.reduce((a, m) => a + m.I.length / 3, 0) }; }
