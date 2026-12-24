// Wayfarer: shared helpers, the runtime (G), the saved state (S) and a tiny event bus.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const irnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
export const pick = a => a[(Math.random() * a.length) | 0];
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function hash2(x, z, s = 0) { let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
export function strSeed(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function makeNoise(seed) {
  const n2 = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    const a = hash2(xi, zi, seed), b = hash2(xi + 1, zi, seed), c = hash2(xi, zi + 1, seed), d = hash2(xi + 1, zi + 1, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, z, o = 4) => { let s = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += n2(x * f, z * f) * a; n += a; a *= .5; f *= 2.03; } return s / n; };
  return { n2, fbm };
}
// distance from a point to a polyline [[x,z],...]; returns {d, t (0..1 along), x, z}
export function polyDist(pts, x, z) {
  let best = 1e9, bx = 0, bz = 0, bt = 0, acc = 0, total = 0;
  for (let i = 0; i < pts.length - 1; i++) total += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], dx = pts[i + 1][0] - ax, dz = pts[i + 1][1] - az, L2 = dx * dx + dz * dz, L = Math.sqrt(L2);
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (L2 || 1), 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best) { best = d; bx = px; bz = pz; bt = (acc + L * t) / (total || 1); }
    acc += L;
  }
  return { d: best, x: bx, z: bz, t: bt };
}
export const X = {};            // cross-module hooks (filled in by each module as it loads)
export const WIND = { yaw: Math.atan2(.809, .588), x: .809, z: .588 };      // where the wind blows to (wind.js turns it; world.js keeps the grass and the ribbons in step)
export const G = {              // runtime only, never saved
  scene: null, cam: null, renderer: null, cell: null, cells: {}, player: null, ents: [], time: 0, dt: 0, paused: false, menu: null,
  input: { mx: 0, mz: 0, sprint: false, atk: false, atkDown: false, atkUp: false, alt: false, jump: false, use: false, lock: false, sneak: false, camDX: 0, camDY: 0, zoom: 0 },
  camYaw: 0, camPitch: .32, camDist: 5.2, focus: null, lockOn: null, touch: false, quality: 1,
};
export const S = {};            // the save: replaced in place by Save.newGame / Save.load
export function setState(o) { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, o); }
const L = {};
export const on = (e, f) => { (L[e] = L[e] || []).push(f); };
export const emit = (e, ...a) => { for (const f of L[e] || []) { try { f(...a); } catch (err) { console.error('event ' + e, err); } } };
// an animal's strike: draws back first (the warning), reaches full stretch exactly when the blow lands (h), then recovers
export const strike = (u, h = .55) => { const a = h * .62; if (u < a) return -.35 * Math.sin(u / a * Math.PI / 2); if (u < h) { const t = (u - a) / (h - a); return -.35 + 1.35 * t * t * (3 - 2 * t); } const t = Math.min(1, (u - h) / .38); return 1 - t * t * (3 - 2 * t); };
export const hourOf = () => (S.clock / 60) % 24;                 // S.clock counts game minutes since day 1, 00:00
export const dayOf = () => Math.floor(S.clock / 1440) + 1;
export const isNight = () => { const h = hourOf(); return h < 5.5 || h >= 20.5; };
export const fmtTime = () => { const h = Math.floor(hourOf()), m = Math.floor(S.clock % 60); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
