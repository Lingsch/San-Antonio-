// Wayfarer: the model builder. Everything in the game is assembled from simple shapes into one merged mesh per thing,
// coloured per vertex (flat colours and soft top-to-bottom gradients, the way a painted GameCube texture reads),
// with an optional painted surface (tile) per shape.
import * as THREE from './three.js';

const _m = new THREE.Matrix4(), _f = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(),
  _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3(), _c = new THREE.Color(), _c2 = new THREE.Color();
export const hexRGB = h => { _c.set(h); return [_c.r, _c.g, _c.b]; };
export const mix = (a, b, t) => { _c.set(a); _c2.set(b); _c.lerp(_c2, t); return _c.getHex(); };
export const shade = (h, k) => { _c.set(h); _c.multiplyScalar(k); _c.r = Math.min(1, _c.r); _c.g = Math.min(1, _c.g); _c.b = Math.min(1, _c.b); return _c.getHex(); };

export class GB {
  constructor() { this.P = []; this.N = []; this.C = []; this.UV = []; this.FX = []; this.M = new THREE.Matrix4(); this.st = []; }
  get count() { return this.P.length / 3; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
    this.st.push(this.M.clone()); _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? _s.set(s, s, s) : _s.set(s[0], s[1], s[2])); this.M.multiply(_m); return this;
  }
  pop() { this.M.copy(this.st.pop()); return this; }
  // o: { p:[x,y,z], r:[rx,ry,rz], s:n|[x,y,z], col: hex | [bottomHex, topHex] | fn(v,color), tile, uvS, uvFit, sway, swayY, glow, def:fn(v), flat,
  //      puff:[cx,cy,cz,k] lights the shape as part of one ball centred there (k = how much; for tree crowns) }
  add(geo, o = {}) {
    let g = geo;
    if (o.def) { const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { _v.fromBufferAttribute(pa, i); o.def(_v); pa.setXYZ(i, _v.x, _v.y, _v.z); } g.computeVertexNormals(); }
    if (g.index) { const g2 = g.toNonIndexed(); g.dispose(); g = g2; }
    if (o.flat) g.computeVertexNormals();
    const pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, n = pa.count;
    const sc = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s, pp = o.p || [0, 0, 0], rr = o.r || [0, 0, 0];
    _m.compose(_p.set(pp[0], pp[1], pp[2]), _q.setFromEuler(_e.set(rr[0], rr[1], rr[2], 'YXZ')), _s.set(sc[0], sc[1], sc[2]));
    _f.multiplyMatrices(this.M, _m); _nm.getNormalMatrix(_f);
    let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const y = pa.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; } const yr = (y1 - y0) || 1;
    const col = o.col ?? 0xffffff, grad = Array.isArray(col), fn = typeof col === 'function';
    let c0, c1; if (grad) { c0 = hexRGB(col[0]); c1 = hexRGB(col[1]); } else if (!fn) c0 = hexRGB(col);
    const tile = o.tile ?? -1, uvS = o.uvS ?? .5, sway = o.sway || 0, glow = o.glow ? (o.glow >= 3 ? 3 : o.glow >= 2 ? 2 : 1) : 0, P = this.P, N = this.N, C = this.C, UV = this.UV, FX = this.FX, pf = o.puff, pk = pf ? pf[3] ?? .75 : 0;
    for (let i = 0; i < n; i++) {
      const lx = pa.getX(i), ly = pa.getY(i), lz = pa.getZ(i), nx = na.getX(i), ny = na.getY(i), nz = na.getZ(i), t = (ly - y0) / yr;
      _v.set(lx, ly, lz).applyMatrix4(_f); P.push(_v.x, _v.y, _v.z);
      _n.set(nx, ny, nz).applyMatrix3(_nm).normalize(); if (pf) { const dx = _v.x - pf[0], dy = _v.y - pf[1], dz = _v.z - pf[2], dl = Math.hypot(dx, dy, dz) || 1; _n.set(_n.x * (1 - pk) + dx / dl * pk, _n.y * (1 - pk) + dy / dl * pk, _n.z * (1 - pk) + dz / dl * pk).normalize(); } N.push(_n.x, _n.y, _n.z);
      if (fn) { _v.set(lx, ly, lz); col(_v, _c, t); C.push(_c.r, _c.g, _c.b); } else if (grad) C.push(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t); else C.push(c0[0], c0[1], c0[2]);
      if (tile < 0) UV.push(0, 0); else if (o.uvFit && ua) UV.push(ua.getX(i), ua.getY(i));
      else { const qx = lx * sc[0], qy = ly * sc[1], qz = lz * sc[2], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
        if (ay > ax && ay > az) UV.push(qx * uvS, qz * uvS); else if (ax > az) UV.push(qz * uvS, qy * uvS); else UV.push(qx * uvS, qy * uvS); }
      FX.push(tile, o.swayY ? sway * t : sway, glow);
    }
    g.dispose(); return this;
  }
  box(w, h, d, o) { return this.add(new THREE.BoxGeometry(w, h, d), o); }
  cyl(rt, rb, h, seg = 8, o) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!(o && o.open)), o); }
  cone(r, h, seg = 8, o) { return this.add(new THREE.ConeGeometry(r, h, seg), o); }
  sph(r, ws = 10, hs = 8, o) { return this.add(new THREE.SphereGeometry(r, ws, hs), o); }
  ico(r, det = 0, o) { return this.add(new THREE.IcosahedronGeometry(r, det), o); }
  torus(r, t, rs = 6, ts = 12, o) { return this.add(new THREE.TorusGeometry(r, t, rs, ts), o); }
  plane(w, h, o) { return this.add(new THREE.PlaneGeometry(w, h), o); }
  lathe(pts, seg = 10, o) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), o); }
  // a flat convex polygon from points [[x,y,z],...] (fan); o.ds = both sides
  poly(pts, o = {}) {
    const pos = []; for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0], ...pts[i], ...pts[i + 1]);
    if (o.ds) for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0], ...pts[i + 1], ...pts[i]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.computeVertexNormals(); return this.add(g, o);
  }
  // a frozen copy that can be stamped many times
  proto() { return { P: new Float32Array(this.P), N: new Float32Array(this.N), C: new Float32Array(this.C), UV: new Float32Array(this.UV), FX: new Float32Array(this.FX) }; }
  stamp(pr, x, y, z, ry = 0, s = 1, tint = null, sy = s) {
    const c = Math.cos(ry), sn = Math.sin(ry), P = this.P, N = this.N, C = this.C, UV = this.UV, FX = this.FX, n = pr.P.length / 3;
    const m = this.st.length ? this.M.elements : null, ms = m ? Math.hypot(m[0], m[1], m[2]) : 1;       // inside a push() the stamp follows the builder; otherwise x, y, z are the world's
    for (let i = 0; i < n; i++) {
      const px = pr.P[i * 3] * s, py = pr.P[i * 3 + 1] * sy, pz = pr.P[i * 3 + 2] * s, nx = pr.N[i * 3], nz = pr.N[i * 3 + 2];
      const X = px * c + pz * sn + x, Y = py + y, Z = -px * sn + pz * c + z, A = nx * c + nz * sn, B = pr.N[i * 3 + 1], D = -nx * sn + nz * c;
      if (m) { P.push(m[0] * X + m[4] * Y + m[8] * Z + m[12], m[1] * X + m[5] * Y + m[9] * Z + m[13], m[2] * X + m[6] * Y + m[10] * Z + m[14]); N.push((m[0] * A + m[4] * B + m[8] * D) / ms, (m[1] * A + m[5] * B + m[9] * D) / ms, (m[2] * A + m[6] * B + m[10] * D) / ms); }
      else { P.push(X, Y, Z); N.push(A, B, D); }
      if (tint) C.push(pr.C[i * 3] * tint[0], pr.C[i * 3 + 1] * tint[1], pr.C[i * 3 + 2] * tint[2]); else C.push(pr.C[i * 3], pr.C[i * 3 + 1], pr.C[i * 3 + 2]);
      UV.push(pr.UV[i * 2], pr.UV[i * 2 + 1]); FX.push(pr.FX[i * 3], pr.FX[i * 3 + 1] * s * ms, pr.FX[i * 3 + 2]);
    }
    return this;
  }
  build(noFx) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.N), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.C), 3));
    if (!noFx) { g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.UV), 2)); g.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(this.FX), 3)); }
    g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
  mesh(mat, noFx) { const m = new THREE.Mesh(this.build(noFx), mat); if (this.log) m.userData.log = this.log; return m; }
}
