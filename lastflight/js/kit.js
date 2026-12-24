// Things put together from boxes, tubes and balls, painted by the corner, as one mesh: a coaster car, a small train, a giraffe.
import * as THREE from '../../engine/three.js';
import { X } from '../../engine/core.js';
const C = new THREE.Color();
export const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); C.set(c); for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return g.translate(x, y, z); };
export const box = (c, w, h, d, x, y, z, rx, ry, rz) => put(paint(new THREE.BoxGeometry(w, h, d), c), x, y, z, rx, ry, rz);
export const tube = (c, r, r2, h, x, y, z, rx, ry, rz, n = 10) => put(paint(new THREE.CylinderGeometry(r2, r, h, n), c), x, y, z, rx, ry, rz);
export const ball = (c, a, b, d, x, y, z, rx, ry, rz) => put(paint(new THREE.SphereGeometry(1, 12, 9).scale(a, b, d), c), x, y, z, rx, ry, rz);
// a bar from one point to another
export const bar = (c, p, q, r, r2 = r, n = 7) => { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz) || .001, g = paint(new THREE.CylinderGeometry(r2, r, l, n), c); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / l, dy / l, dz / l))); return g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); };
export function merge(l) { let n = 0, m = 0; for (const g of l) { n += g.attributes.position.count; m += g.index.count; } const p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3), ix = new Uint32Array(m); let a = 0, b = 0; for (const g of l) { p.set(g.attributes.position.array, a * 3); q.set(g.attributes.normal.array, a * 3); c.set(g.attributes.color.array, a * 3); const I = g.index.array; for (let i = 0; i < I.length; i++) ix[b++] = I[i] + a; a += g.attributes.position.count; g.dispose(); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(q, 3)); o.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.setIndex(new THREE.BufferAttribute(ix, 1)); return o; }
export const mesh = l => { const m = new THREE.Mesh(Array.isArray(l) ? merge(l) : l, X.plainMat ? X.plainMat() : new THREE.MeshBasicMaterial({ vertexColors: true })); m.castShadow = true; return m; };
