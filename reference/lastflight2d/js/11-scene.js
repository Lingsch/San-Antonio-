'use strict';
// ---------- per-frame scene list: gathers instances from chunks and game objects ----------
const Scene = { L: {}, LL: {}, S: { focus: [0, 0], inst: [], leafInst: [], skin: [], nch: 0, chunks: [], tall: [] } };
Scene.list = function (m) { let l = this.L[m]; if (!l) { const g = G_(m); l = this.L[m] = new InstList(M_(m), 32); l.empty = !g.ni; if (g.ni) this.S.inst.push(l); } return l; };
Scene.leaf = function (m) { let l = this.LL[m]; if (!l) { l = this.LL[m] = new InstList(M_(m), 32); this.S.leafInst.push(l); } return l; };
Scene.add = function (m, x, y, z, yaw = 0, s = 1, r = 1, g = 1, b = 1, p = 1, pitch = 0, roll = 0) { this.list(m).add(x - R.ro[0], y, z - R.ro[1], yaw, s, r, g, b, p, pitch, roll); };
Scene.begin = function (fx, fz) { for (const k in this.L) this.L[k].n = 0; for (const k in this.LL) this.LL[k].n = 0; this.S.focus[0] = fx; this.S.focus[1] = fz; this.S.chunks.length = 0; this.S.tall.length = 0; };
Scene.world = function (reach = 62) {
  const cx = R.cam.x, cz = R.cam.z, rx = R.ro[0], rz = R.ro[1]; for (const c of World.ch.values()) {
    if (!c.ready) continue; if (c.tall && dist2(c.tall.x, c.tall.z, cx, cz) < 200 * 200) this.S.tall.push(c.tall); const p = (c.pad || 14) - 14; if (c.x + CH < cx - reach - p || c.x > cx + reach + p || c.z + CH < cz - reach - p || c.z > cz + reach + p) continue; this.S.chunks.push(c);
    for (const g of c.pg) { const l = this.list(g.m), d = g.d; if (l.empty) continue; for (let i = 0; i < g.n; i++) { const o = i * 8, x = d[o], z = d[o + 2]; if (Math.abs(x - cx) > reach || Math.abs(z - cz) > reach) continue; l.add(x - rx, d[o + 1], z - rz, d[o + 3], d[o + 4], d[o + 5], d[o + 6], d[o + 7], 1); } }
    for (const t of c.trees) { if (Math.abs(t[1] - cx) > reach || Math.abs(t[2] - cz) > reach) continue; const l = this.list(t[0]); if (!l.empty) l.add(t[1] - rx, 0, t[2] - rz, t[3], t[4], 1, 1, 1, 1); this.leaf(t[0] + 'L').add(t[1] - rx, 0, t[2] - rz, t[3], t[4], t[5], t[6], t[7], 1); }
    for (const d of c.doors) if (!d.gone && Math.abs(d.x - cx) < reach && Math.abs(d.z - cz) < reach) { const a = d.a - (d.va === undefined ? d.open : d.va) * d.sw * 1.75; this.list(d.glass ? 'doorglass' : 'door').add(d.x - rx, 0, d.z - rz, a, d.w, d.col[0] * d.col[0], d.col[1] * d.col[1], d.col[2] * d.col[2], d.bid && d.bid === R.cutId[0] ? 3 : 1); for (let k = 0; k < Math.min(1, d.boards); k++) { const mx = d.x + Math.cos(d.a) * d.w / 2, mz = d.z - Math.sin(d.a) * d.w / 2; this.add('f_board', mx, 0, mz, d.a); } }
  }
};
// instance from a full basis (x axis, y axis, z axis)
Scene.addB = function (m, x, y, z, xx, xy, xz, yx, yy, yz, zx, zy, zz, s = 1, r = 1, g = 1, b = 1, p = 1) {
  const l = this.list(m); l.add(x - R.ro[0], y, z - R.ro[1], 0, s, r, g, b, p); const D = l.d, o = (l.n - 1) * 12, t = xx + yy + zz; let qx, qy, qz, qw; if (t > 0) { const k = Math.sqrt(t + 1) * 2; qw = k / 4; qx = (yz - zy) / k; qy = (zx - xz) / k; qz = (xy - yx) / k; } else if (xx > yy && xx > zz) { const k = Math.sqrt(1 + xx - yy - zz) * 2; qw = (yz - zy) / k; qx = k / 4; qy = (yx + xy) / k; qz = (zx + xz) / k; } else if (yy > zz) { const k = Math.sqrt(1 + yy - xx - zz) * 2; qw = (zx - xz) / k; qx = (yx + xy) / k; qy = k / 4; qz = (zy + yz) / k; } else { const k = Math.sqrt(1 + zz - xx - yy) * 2; qw = (xy - yx) / k; qx = (zx + xz) / k; qy = (zy + yz) / k; qz = k / 4; } D[o + 4] = qx; D[o + 5] = qy; D[o + 6] = qz; D[o + 7] = qw;
};
