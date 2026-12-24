// The outsides of buildings as the art chat makes them (art/shell.js), put together square by square. Runs in the worker.
import { shell, loadKit, facade, KINDS } from '../art/shell.js';
import { outside } from '../things/plans/ground.js';
const KNOWN = new Set(Object.values(KINDS).join(' ').split(/\s+/)); let kit = null;
export const start = () => kit ||= loadKit().then(n => n, () => 0);
export const known = rec => KNOWN.has(rec.kind);
class Pile { constructor() { this.n = 0; this.k = 0; this.parts = []; }
  add(m, c, s, x, y, z, id) { if (!m || !m.P.length) return; this.parts.push([m, c, s, x, y, z, id]); this.n += m.P.length / 3; this.k += m.I.length; }
  done() { const n = this.n; if (!n) return null; const o = { n, pos: new Float32Array(n * 3), nrm: new Int8Array(n * 4), col: new Uint8Array(n * 4), uv: new Float32Array(n * 2), fx: new Float32Array(n * 3), id: new Uint16Array(n), ix: n < 65536 ? new Uint16Array(this.k) : new Uint32Array(this.k) }; let a = 0, b = 0, x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (const [m, c, s, X, Y, Z, id] of this.parts) { const k = m.P.length / 3; for (let i = 0; i < k; i++) { const p = i * 3, q = (a + i) * 3, u = m.P[p], w = m.P[p + 2], x = X + u * c + w * s, y = Y + m.P[p + 1], z = Z - u * s + w * c; o.pos[q] = x; o.pos[q + 1] = y; o.pos[q + 2] = z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; const nx = m.N[p], nz = m.N[p + 2], r = (a + i) * 4; o.nrm[r] = (nx * c + nz * s) * 127; o.nrm[r + 1] = m.N[p + 1] * 127; o.nrm[r + 2] = (-nx * s + nz * c) * 127; o.col[r] = m.C[p]; o.col[r + 1] = m.C[p + 1]; o.col[r + 2] = m.C[p + 2]; o.col[r + 3] = 255; o.id[a + i] = id; } o.uv.set(m.U, a * 2); o.fx.set(m.F, a * 3); for (let i = 0; i < m.I.length; i++) o.ix[b + i] = m.I[i] + a; a += k; b += m.I.length; } o.box = [x0, y0, z0, x1, y1, z1]; this.parts.length = 0; return o; } }
// list: [{ rec, B, y }]; X, Z the square's corner. Gives { lod, solid, glass, lights, doors }
export function houses(list, lod, X, Z) {
  const S = new Pile(), G = new Pile(), lights = []; for (const q of list) { try { const { rec, B, y } = q, w = lod && B.enter && B.ow ? q.walls ||= outside(B) : undefined, s = shell(rec, { lod, leaf: false, walls: w && w.length ? w : undefined }), c = Math.cos(rec.yaw), n = Math.sin(rec.yaw), x = rec.x - X, z = rec.z - Z; S.add(s.solid, c, n, x, y, z, 0); G.add(s.glass, c, n, x, y, z, 0); q.top = s.top; if (lod > 1) for (const l of s.lights || []) lights.push({ ...l, bx: rec.x, by: y, bz: rec.z, c, s: n }); } catch (e) { q.bad = String(e && e.message); } }
  return { lod, solid: S.done(), glass: G.done(), lights, bad: list.filter(q => q.bad).map(q => q.rec.kind + ': ' + q.bad).slice(0, 5) };
}
