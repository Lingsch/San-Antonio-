'use strict';
// ---------- mesh builder ----------
// vertex = 32 bytes: xyz uv (f32) | tint rgb + layer (u8) | normal xyz + ao (i8) | building id, flags (u16)
const VF = { TINT: 1, EMIT: 2, GLOSS: 4, METAL: 8, NOFADE: 16, GLASS: 32, LEAF: 64, SWAY: 128, GROUND: 256, LAMP: 512, FLOW: 1024 };
class Geo {
  constructor(cap = 1024) { this.cap = cap; this.alloc(cap); this.n = 0; this.ix = new Uint32Array(cap * 2); this.ni = 0; this.id = 0; this.fl = 0; this.layer = 0; this.tw = 2; this.th = 2; this.r = this.g = this.b = 255; this.tx = this.ty = this.tz = 0; this.cs = 1; this.sn = 0; this.sc = 1; this.ao = 1; this.st = []; }
  alloc(cap) { const b = new ArrayBuffer(cap * 32); if (this.vb) new Uint8Array(b).set(new Uint8Array(this.vb, 0, this.n * 32)); this.vb = b; this.F = new Float32Array(b); this.U8 = new Uint8Array(b); this.I8 = new Int8Array(b); this.U16 = new Uint16Array(b); this.cap = cap; }
  // --- state
  push() { this.st.push([this.tx, this.ty, this.tz, this.cs, this.sn, this.sc]); return this; }
  pop() { [this.tx, this.ty, this.tz, this.cs, this.sn, this.sc] = this.st.pop(); return this; }
  at(x, y, z, a = 0, s = 1) { const c = this.cs, n = this.sn, k = this.sc; this.tx += (x * c + z * n) * k; this.tz += (-x * n + z * c) * k; this.ty += y * k; const ca = Math.cos(a), sa = Math.sin(a); this.cs = c * ca - n * sa; this.sn = n * ca + c * sa; this.sc = k * s; return this; }
  reset() { this.tx = this.ty = this.tz = 0; this.cs = 1; this.sn = 0; this.sc = 1; this.st.length = 0; return this; }
  mat(name, c, fl) { const m = MATS[name]; this.layer = m[0]; this.tw = m[1]; this.th = m[2]; if (c !== undefined) this.col(c); if (fl !== undefined) this.fl = fl; return this; }
  col(c) { if (typeof c === 'number') { this.r = c >> 16 & 255; this.g = c >> 8 & 255; this.b = c & 255; } else { this.r = clamp(c[0] * 255, 0, 255); this.g = clamp(c[1] * 255, 0, 255); this.b = clamp(c[2] * 255, 0, 255); } return this; }
  v(x, y, z, nx, ny, nz, u, w, ao = 1) {
    if (this.n >= this.cap) this.alloc(this.cap * 2);
    const i = this.n++, f = i * 8, b = i * 32, c = this.cs, s = this.sn, k = this.sc, F = this.F;
    F[f] = this.tx + (x * c + z * s) * k; F[f + 1] = this.ty + y * k; F[f + 2] = this.tz + (-x * s + z * c) * k; F[f + 3] = u; F[f + 4] = w;
    const U = this.U8, I = this.I8; U[b + 20] = this.r; U[b + 21] = this.g; U[b + 22] = this.b; U[b + 23] = this.layer;
    I[b + 24] = clamp((nx * c + nz * s) * 127, -127, 127); I[b + 25] = clamp(ny * 127, -127, 127); I[b + 26] = clamp((-nx * s + nz * c) * 127, -127, 127); I[b + 27] = clamp(ao * this.ao * 127, 0, 127);
    this.U16[i * 16 + 14] = this.id; this.U16[i * 16 + 15] = this.fl; return i;
  }
  tri(a, b, c) { if (this.ni + 3 > this.ix.length) { const n = new Uint32Array(this.ix.length * 2); n.set(this.ix); this.ix = n; } this.ix[this.ni++] = a; this.ix[this.ni++] = b; this.ix[this.ni++] = c; }
  // quad p0..p3 counter-clockwise seen from its front; uv in metres from p0
  quad(p0, p1, p2, p3, o = {}) {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p3[0] - p0[0], by = p3[1] - p0[1], bz = p3[2] - p0[2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const U = Math.hypot(ax, ay, az) * this.sc / this.tw, V = Math.hypot(bx, by, bz) * this.sc / this.th, u0 = (o.u || 0) / this.tw, v0 = (o.v || 0) / this.th;
    let u1 = u0 + U, v1 = v0 + V, ua = u0, va = v0; if (o.uv) { ua = o.uv[0]; va = o.uv[1]; u1 = o.uv[2]; v1 = o.uv[3]; }
    const a = o.ao || [1, 1, 1, 1], N = o.n;
    const i = this.v(p0[0], p0[1], p0[2], N ? N[0][0] : nx, N ? N[0][1] : ny, N ? N[0][2] : nz, ua, va, a[0]); this.v(p1[0], p1[1], p1[2], N ? N[1][0] : nx, N ? N[1][1] : ny, N ? N[1][2] : nz, u1, va, a[1]);
    this.v(p2[0], p2[1], p2[2], N ? N[2][0] : nx, N ? N[2][1] : ny, N ? N[2][2] : nz, u1, v1, a[2]); this.v(p3[0], p3[1], p3[2], N ? N[3][0] : nx, N ? N[3][1] : ny, N ? N[3][2] : nz, ua, v1, a[3]);
    this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3); return this;
  }
  tri3(p0, p1, p2, o = {}) {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const al = Math.hypot(ax, ay, az) || 1, ux = ax / al, uy = ay / al, uz = az / al, vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux, pu = bx * ux + by * uy + bz * uz, pv = bx * vx + by * vy + bz * vz, s = this.sc, u0 = (o.u || 0) / this.tw, v0 = (o.v || 0) / this.th;
    const i = this.v(p0[0], p0[1], p0[2], nx, ny, nz, u0, v0); this.v(p1[0], p1[1], p1[2], nx, ny, nz, u0 + al * s / this.tw, v0); this.v(p2[0], p2[1], p2[2], nx, ny, nz, u0 + pu * s / this.tw, v0 + pv * s / this.th); this.tri(i, i + 1, i + 2); return this;
  }
  // axis-aligned box standing on y0. skip: string of faces to leave out (t b n s e w)
  box(cx, y0, cz, w, h, d, skip = '', aoB = 1) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y0 + h, S = c => skip.indexOf(c) < 0, A = [aoB, aoB, 1, 1];
    if (S('s')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], { ao: A });
    if (S('n')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], { ao: A });
    if (S('e')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], { ao: A });
    if (S('w')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], { ao: A });
    if (S('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (S('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); return this;
  }
  // chamfered box: the little bevels are what catch the light
  bbox(cx, y0, cz, w, h, d, b = .04, o = {}) {
    b = Math.min(b, w * .45, h * .45, d * .45); const X = [cx - w / 2, cx + w / 2], Y = [y0, y0 + h], Zz = [cz - d / 2, cz + d / 2], q = (p, o2) => this.quad(p[0], p[1], p[2], p[3], o2), k = .7071, ao = o.ao === undefined ? .8 : o.ao, A = [ao, ao, 1, 1];
    const x0 = X[0], x1 = X[1], y1 = Y[1], z0 = Zz[0], z1 = Zz[1], yb = o.base ? y0 : y0 + b;
    q([[x0 + b, yb, z1], [x1 - b, yb, z1], [x1 - b, y1 - b, z1], [x0 + b, y1 - b, z1]], { ao: A }); q([[x1 - b, yb, z0], [x0 + b, yb, z0], [x0 + b, y1 - b, z0], [x1 - b, y1 - b, z0]], { ao: A });
    q([[x1, yb, z1 - b], [x1, yb, z0 + b], [x1, y1 - b, z0 + b], [x1, y1 - b, z1 - b]], { ao: A }); q([[x0, yb, z0 + b], [x0, yb, z1 - b], [x0, y1 - b, z1 - b], [x0, y1 - b, z0 + b]], { ao: A });
    q([[x0 + b, y1, z1 - b], [x1 - b, y1, z1 - b], [x1 - b, y1, z0 + b], [x0 + b, y1, z0 + b]]);
    q([[x0 + b, y1 - b, z1], [x1 - b, y1 - b, z1], [x1 - b, y1, z1 - b], [x0 + b, y1, z1 - b]]); q([[x1 - b, y1 - b, z0], [x0 + b, y1 - b, z0], [x0 + b, y1, z0 + b], [x1 - b, y1, z0 + b]]);
    q([[x1, y1 - b, z1 - b], [x1, y1 - b, z0 + b], [x1 - b, y1, z0 + b], [x1 - b, y1, z1 - b]]); q([[x0, y1 - b, z0 + b], [x0, y1 - b, z1 - b], [x0 + b, y1, z1 - b], [x0 + b, y1, z0 + b]]);
    q([[x1 - b, yb, z1], [x1, yb, z1 - b], [x1, y1 - b, z1 - b], [x1 - b, y1 - b, z1]], { ao: A }); q([[x0, yb, z1 - b], [x0 + b, yb, z1], [x0 + b, y1 - b, z1], [x0, y1 - b, z1 - b]], { ao: A });
    q([[x1, yb, z0 + b], [x1 - b, yb, z0], [x1 - b, y1 - b, z0], [x1, y1 - b, z0 + b]], { ao: A }); q([[x0 + b, yb, z0], [x0, yb, z0 + b], [x0, y1 - b, z0 + b], [x0 + b, y1 - b, z0]], { ao: A });
    this.tri3([x1 - b, y1 - b, z1], [x1, y1 - b, z1 - b], [x1 - b, y1, z1 - b]); this.tri3([x0, y1 - b, z1 - b], [x0 + b, y1 - b, z1], [x0 + b, y1, z1 - b]); this.tri3([x1, y1 - b, z0 + b], [x1 - b, y1 - b, z0], [x1 - b, y1, z0 + b]); this.tri3([x0 + b, y1 - b, z0], [x0, y1 - b, z0 + b], [x0 + b, y1, z0 + b]);
    return this;
  }
  // lathe around Y: prof=[[r,y],...] from bottom to top
  lathe(cx, cz, prof, seg = 12, o = {}) {
    const a0 = o.a0 || 0, a1 = o.a1 === undefined ? TAU : o.a1; let vd = 0;
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], dl = Math.hypot(r1 - r0, y1 - y0); if (dl < 1e-6) continue; const ny = (r0 - r1) / dl, nr = (y1 - y0) / dl;
      let n0 = [nr, ny], n1 = [nr, ny];
      if (o.smooth) { const nb = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; }; const me = nb(prof[i], prof[i + 1]); const pr = i > 0 ? nb(prof[i - 1], prof[i]) : me, nx = i < prof.length - 2 ? nb(prof[i + 1], prof[i + 2]) : me; const nn = (a, b) => { if (a[0] * b[0] + a[1] * b[1] < (o.crease || .3)) return null; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }; n0 = nn(pr, me) || me; n1 = nn(me, nx) || me; }
      const st = this.n; for (let s = 0; s <= seg; s++) { const a = a0 + (a1 - a0) * s / seg, c = Math.cos(a), sn = Math.sin(a), u = (a - a0) * Math.max(r0, r1) * this.sc / this.tw; this.v(cx + c * r0, y0, cz + sn * r0, c * n0[0], n0[1], sn * n0[0], u, vd / this.th); this.v(cx + c * r1, y1, cz + sn * r1, c * n1[0], n1[1], sn * n1[0], u, (vd + dl * this.sc) / this.th); }
      for (let s = 0; s < seg; s++) { const k = st + s * 2; this.tri(k, k + 1, k + 3); this.tri(k, k + 3, k + 2); } vd += dl * this.sc;
    } return this;
  }
  cyl(cx, y0, cz, r0, r1, h, seg = 10, cap = 't') { this.lathe(cx, cz, [[r0, y0], [r1, y0 + h]], seg); if (cap.includes('t')) this.disc(cx, y0 + h, cz, r1, seg); if (cap.includes('b')) this.disc(cx, y0, cz, r0, seg, -1); return this; }
  disc(cx, y, cz, r, seg = 12, up = 1, ao = 1) { const c = this.v(cx, y, cz, 0, up, 0, cx / this.tw, cz / this.th, ao), s = this.n; for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; this.v(x, y, z, 0, up, 0, x / this.tw, z / this.th, ao); } for (let i = 0; i < seg; i++) up > 0 ? this.tri(c, s + i + 1, s + i) : this.tri(c, s + i, s + i + 1); return this; }
  // smooth ellipsoid (lumpy if noise given)
  ball(cx, cy, cz, rx, ry, rz, seg = 12, rings = 8, o = {}) {
    const st = this.n, N = o.lump || 0, r = o.rng, y0 = o.half ? 0 : -1; const L = []; for (let j = 0; j <= rings; j++) { const row = []; for (let i = 0; i < seg; i++) row.push(1 + (N ? (r() - .5) * N : 0)); L.push(row); }
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) { const t = lerp(o.half ? Math.PI / 2 : Math.PI, 0, j / rings), a = i / seg * TAU, k = L[j][i % seg], x = Math.sin(t) * Math.cos(a), y = Math.cos(t), z = Math.sin(t) * Math.sin(a), nl = Math.hypot(x / rx, y / ry, z / rz); this.v(cx + x * rx * k, cy + y * ry * k, cz + z * rz * k, x / rx / nl, y / ry / nl, z / rz / nl, a * rx / this.tw, (Math.PI - t) * ry / this.th, o.ao ? lerp(o.ao, 1, sat(y * .5 + .5)) : 1); }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = st + j * (seg + 1) + i, b = a + seg + 1; this.tri(a, b, b + 1); this.tri(a, b + 1, a + 1); } return this;
  }
  // round bar between two points
  bar(p, q, r0, r1 = r0, seg = 6, caps = false) {
    let dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; let ux, uy, uz; if (Math.abs(dy) < .9) { ux = dz; uy = 0; uz = -dx; } else { ux = 1; uy = 0; uz = 0; const d = ux * dx; ux -= d * dx; uy -= d * dy; uz -= d * dz; } let k = 1 / Math.hypot(ux, uy, uz); ux *= k; uy *= k; uz *= k;
    const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux, s = this.n;
    for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, c = Math.cos(a), n = Math.sin(a), nx = ux * c + vx * n, ny = uy * c + vy * n, nz = uz * c + vz * n; this.v(p[0] + nx * r0, p[1] + ny * r0, p[2] + nz * r0, nx, ny, nz, i / seg * r0 * 6 / this.tw, 0); this.v(q[0] + nx * r1, q[1] + ny * r1, q[2] + nz * r1, nx, ny, nz, i / seg * r0 * 6 / this.tw, l / this.th); }
    for (let i = 0; i < seg; i++) { const a = s + i * 2; this.tri(a, a + 2, a + 3); this.tri(a, a + 3, a + 1); }
    if (caps) for (const [c, r, d] of [[p, r0, -1], [q, r1, 1]]) { const m = this.v(c[0], c[1], c[2], dx * d, dy * d, dz * d, 0, 0), t = this.n; for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, C = Math.cos(a) * r, S = Math.sin(a) * r; this.v(c[0] + ux * C + vx * S, c[1] + uy * C + vy * S, c[2] + uz * C + vz * S, dx * d, dy * d, dz * d, C, S); } for (let i = 0; i < seg; i++) d > 0 ? this.tri(m, t + i, t + i + 1) : this.tri(m, t + i + 1, t + i); }
    return this;
  }
  // flat polygon (counter-clockwise seen from above) at height y, uv from position
  poly(P, y, up = 1, ao = 1) { const T = earcut(P), s = this.n; for (const p of P) this.v(p[0], y, p[1], 0, up, 0, p[0] / this.tw, p[1] / this.th, ao); for (let i = 0; i < T.length; i += 3) up > 0 ? this.tri(s + T[i], s + T[i + 1], s + T[i + 2]) : this.tri(s + T[i], s + T[i + 2], s + T[i + 1]); return this; }
  // vertical walls around a polygon
  ring(P, y0, y1, inward = false, vOff = 0) { let u = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (!inward) this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], { u: 0, v: vOff }); else this.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], { u: 0, v: vOff }); u += l; } return this; }
  // loft: closed sections (arrays of [x,y,z]) joined in order, smooth normals
  loft(S, o = {}) {
    const m = S[0].length, k = S.length, N = []; const cl = o.closed !== false, mm = cl ? m : m - 1;
    for (let j = 0; j < k; j++) { N.push([]); for (let i = 0; i < m; i++) { const a = S[Math.max(0, j - 1)][i], b = S[Math.min(k - 1, j + 1)][i], c = S[j][cl ? (i + m - 1) % m : Math.max(0, i - 1)], d = S[j][cl ? (i + 1) % m : Math.min(m - 1, i + 1)]; const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]; let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const l = Math.hypot(x, y, z) || 1; N[j].push([x / l, y / l, z / l]); } }
    const st = this.n; for (let j = 0; j < k; j++) for (let i = 0; i <= mm; i++) { const p = S[j][i % m], n = N[j][i % m]; this.v(p[0], p[1], p[2], n[0], n[1], n[2], i * .25, j * .25); }
    const w = mm + 1; for (let j = 0; j < k - 1; j++) for (let i = 0; i < mm; i++) { const a = st + j * w + i; this.tri(a, a + 1, a + w + 1); this.tri(a, a + w + 1, a + w); }
    return this;
  }
  // stamp another Geo at the current transform
  add(g, x = 0, y = 0, z = 0, a = 0, s = 1, tint) {
    this.push().at(x, y, z, a, s); const m = g.n; while (this.n + m > this.cap) this.alloc(this.cap * 2); while (this.ni + g.ni > this.ix.length) { const n = new Uint32Array(this.ix.length * 2); n.set(this.ix); this.ix = n; }
    const b0 = this.n, c = this.cs, sn = this.sn, k = this.sc; this.U8.set(new Uint8Array(g.vb, 0, m * 32), b0 * 32);
    for (let i = 0; i < m; i++) { const f = (b0 + i) * 8, b = (b0 + i) * 32, F = this.F, I = this.I8, X = F[f], Zz = F[f + 2], nx = I[b + 24], nz = I[b + 26]; F[f] = this.tx + (X * c + Zz * sn) * k; F[f + 1] = this.ty + F[f + 1] * k; F[f + 2] = this.tz + (-X * sn + Zz * c) * k; I[b + 24] = nx * c + nz * sn; I[b + 26] = -nx * sn + nz * c; const w = (b0 + i) * 16; this.U16[w + 14] = this.id; if (tint && (this.U16[w + 15] & VF.TINT)) { const U = this.U8; U[b + 20] = U[b + 20] * tint[0]; U[b + 21] = U[b + 21] * tint[1]; U[b + 22] = U[b + 22] * tint[2]; } }
    for (let i = 0; i < g.ni; i++) this.ix[this.ni++] = g.ix[i] + b0; this.n += m; this.pop(); return this;
  }
}
function earcut(P) {      // small ear clipper, enough for our simple footprints
  const n = P.length, V = []; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
  for (let i = 0; i < n; i++) V.push(A < 0 ? i : n - 1 - i);     // A<0 means counter-clockwise on screen (z down)
  const T = []; let g = 0; const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), up = (i, j, k) => { const q = cr(P[i], P[j], P[k]); if (q < 0) T.push(i, j, k); else if (q > 1e-9) T.push(i, k, j); };
  while (V.length > 3 && g++ < 500) {
    let ok = false; for (let i = 0; i < V.length; i++) {
      const i0 = V[(i + V.length - 1) % V.length], i1 = V[i], i2 = V[(i + 1) % V.length], a = P[i0], b = P[i1], c = P[i2]; if (cr(a, b, c) >= -1e-9) continue; let inside = false;
      for (const j of V) { if (j === i0 || j === i1 || j === i2) continue; const p = P[j]; if (cr(a, b, p) <= 0 && cr(b, c, p) <= 0 && cr(c, a, p) <= 0) { inside = true; break; } }
      if (inside) continue; T.push(i0, i1, i2); V.splice(i, 1); ok = true; break;
    } if (!ok) {     // the outline crosses itself: take the smallest corner off, right side up, and carry on, so that no hole is left
      let bi = 0, ba = 1e18; for (let i = 0; i < V.length; i++) { const q = Math.abs(cr(P[V[(i + V.length - 1) % V.length]], P[V[i]], P[V[(i + 1) % V.length]])); if (q < ba) { ba = q; bi = i; } }
      up(V[(bi + V.length - 1) % V.length], V[bi], V[(bi + 1) % V.length]); V.splice(bi, 1);
    }
  } if (V.length === 3) up(V[0], V[1], V[2]); return T;
}
const VBO_POOL = [];
function uploadGeo(g, inst) {
  if (!g.ni) return null; const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(g.vb, 0, g.n * 32), gl.STATIC_DRAW); statAttribs();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); const small = g.n < 65536, ix = small ? new Uint16Array(g.ix.subarray(0, g.ni)) : g.ix.subarray(0, g.ni); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  const m = { vao, vb, ib, n: g.ni, type: small ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, verts: g.n };
  if (inst) instAttribs(m); gl.bindVertexArray(null); return m;
}
function statAttribs() {
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 32, 20);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.BYTE, true, 32, 24); gl.enableVertexAttribArray(4); gl.vertexAttribIPointer(4, 2, gl.UNSIGNED_SHORT, 32, 28);
}
// per-instance: vec4 (pos xyz, scale) vec4 (rotation quaternion) vec4 (tint rgb, param)
function instAttribs(m) { m.inst = gl.createBuffer(); m.icap = 0; m.icount = 0; gl.bindBuffer(gl.ARRAY_BUFFER, m.inst); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(5 + i); gl.vertexAttribPointer(5 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(5 + i, 1); } }
function freeMesh(m) { if (!m) return; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); if (m.inst) gl.deleteBuffer(m.inst); }
// growing list of instances for one mesh
class InstList {
  constructor(mesh, cap = 64) { this.mesh = mesh; this.d = new Float32Array(cap * 12); this.n = 0; }
  clear() { this.n = 0; }
  // yaw rotation plus optional pitch/roll
  add(x, y, z, yaw = 0, s = 1, r = 1, g = 1, b = 1, p = 0, pitch = 0, roll = 0) {
    if ((this.n + 1) * 12 > this.d.length) { const d = new Float32Array(this.d.length * 2); d.set(this.d); this.d = d; } const o = this.n++ * 12, D = this.d; D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = s;
    const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2); if (pitch || roll) { const cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2), cr = Math.cos(roll / 2), sr = Math.sin(roll / 2); D[o + 4] = cy * sp * cr + sy * cp * sr; D[o + 5] = sy * cp * cr - cy * sp * sr; D[o + 6] = cy * cp * sr - sy * sp * cr; D[o + 7] = cy * cp * cr + sy * sp * sr; } else { D[o + 4] = 0; D[o + 5] = sy; D[o + 6] = 0; D[o + 7] = cy; }
    D[o + 8] = r; D[o + 9] = g; D[o + 10] = b; D[o + 11] = p;
  }
  flush() { const m = this.mesh; if (!m || !this.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, m.inst); if (this.n > m.icap) { m.icap = Math.max(this.n * 2, 32); gl.bufferData(gl.ARRAY_BUFFER, m.icap * 48, gl.DYNAMIC_DRAW); } gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, this.n * 12); }
}
