// What the two big inside places of the weekend share (dome.js, church.js): flat pieces painted by themselves, a paint that has its own light, walls, and being indoors.
import * as THREE from '../../engine/three.js';
import { G, X, onFrame, hyp, fail } from '../../engine/core.js';
import { Solid } from '../../engine/solid.js';
// ---------- one large mesh out of flat pieces ----------
export class Quads {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.k = new THREE.Color(); }
  // a b c d against the clock, seen from the side one looks at
  q(a, b, c, d, col, v = 1) { const o = this.p.length / 3, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; this.k.set(col).multiplyScalar(v); for (const q of [a, b, c, d]) { this.p.push(q[0], q[1], q[2]); this.n.push(nx, ny, nz); this.c.push(this.k.r, this.k.g, this.k.b); } this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  // a floor, a lid that is seen from below, a wall along u (at v, seen from the side s of it) and one along v (at u)
  floor(u0, v0, u1, v1, y, c, k) { this.q([u0, y, v1], [u1, y, v1], [u1, y, v0], [u0, y, v0], c, k); }
  lid(u0, v0, u1, v1, y, c, k) { this.q([u0, y, v0], [u1, y, v0], [u1, y, v1], [u0, y, v1], c, k); }
  wallU(u0, u1, v, y0, y1, s, c, k) { s > 0 ? this.q([u0, y0, v], [u1, y0, v], [u1, y1, v], [u0, y1, v], c, k) : this.q([u1, y0, v], [u0, y0, v], [u0, y1, v], [u1, y1, v], c, k); }
  wallV(v0, v1, u, y0, y1, s, c, k) { s > 0 ? this.q([u, y0, v1], [u, y0, v0], [u, y1, v0], [u, y1, v1], c, k) : this.q([u, y0, v0], [u, y0, v1], [u, y1, v1], [u, y1, v0], c, k); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1)); return g; }
}
// ---------- a painted material that takes no sun: x y z the light in there, w how much of it is that ----------
export function hallMat(o = {}) { const m = X.plainMat(undefined, { own: true, side: o.side ?? THREE.FrontSide }), cut = '  c += base * lamps(n);'; m.uniforms.uHall = { value: new THREE.Vector4(1, .98, .92, .93) }; if (m.fragmentShader.includes(cut)) { m.fragmentShader = m.fragmentShader.replace('void main(', 'uniform vec4 uHall;\nvoid main(').replace(cut, '  c = mix(c, base * uHall.rgb * (.82 + .14 * n.y + .07 * n.x + .03 * n.z), uHall.a);\n' + cut); m.needsUpdate = true; } else console.warn('halls: the painted material has changed, the sun shines in'); return m; }
export const light = (m, r, g, b, a = .93) => m.uniforms.uHall?.value.set(r, g, b, a);
// ---------- walls that stop people, given by their two ends ----------
export const wallSolid = (w, y, u0, v0, u1, v1, h = 5, t = .3, y0 = -.2) => { const [x0, z0] = w(u0, v0), [x1, z1] = w(u1, v1), L_ = hyp(x1 - x0, z1 - z0); if (L_ < .05) return null; return Solid.add({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: L_ / 2, hd: t / 2, c: (x1 - x0) / L_, s: -(z1 - z0) / L_, y0: y + y0, y1: y + h, f: 1 }); };
export const boxSolid = (w, a, u, v, W, D, y0, y1) => { const [x, z] = w(u, v); return Solid.add({ x, z, hw: W / 2, hd: D / 2, c: Math.cos(a), s: Math.sin(a), y0, y1, f: 1 }); };
// ---------- being indoors: no rain on your head, the ear and the camera know it ----------
export const HALLS = []; // { id, name, in(x, z, y) -> true, y, lid, ground }
let was = null; const wrap = () => { if (X.insideOf === was && was) return; const f = X.insideOf; was = (x, z, y) => { for (const h of HALLS) try { if (h.in(x, z, y)) return h.rec ||= { id: 'lf:' + h.id, b: { id: 'lf:' + h.id, kind: 'hall', name: h.name, units: [], furn: [], x: h.x, z: h.z, w: 60, d: 60 }, room: { x0: -20, x1: 20, z0: -20, z1: 20, ground: h.ground || 'concrete', kind: 'hall' }, y: h.y, lid: h.y + (h.lid || 9), floor: 0 }; } catch (e) { fail('halls', e); } return f ? f(x, z, y) : null; }; X.insideOf = was; };
// the way across a hall stays inside it: arrows on the floor instead of turns on the street
let sam = null; const same = () => { if (X.sameHouse === sam && sam) return; const f = X.sameHouse; sam = (x, z) => { const id = G.indoors?.id; if (typeof id === 'string' && id.startsWith('lf:')) { const h = HALLS.find(h => 'lf:' + h.id === id); try { return !!h?.in(x, z, h.y); } catch (e) { return false; } } return f ? f(x, z) : false; }; X.sameHouse = sam; };
setInterval(() => { wrap(); same(); }, 900); wrap(); same();
// the rain that hangs round the camera like a curtain (art/weather.js) has no business in a hall that is larger than the curtain
let cur = null; onFrame(() => { const id = G.indoors?.id; if (typeof id !== 'string' || !id.startsWith('lf:') || !G.scene) return; if (!cur?.length) cur = G.scene.children.filter(o => o.isMesh && o.material?.uniforms?.uSl && o.material.uniforms.uAmt); for (const o of cur) o.visible = false; }, 99);
