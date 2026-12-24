'use strict';
// ---------- pathfinding: one distance field around the player, shared by everybody who wants to reach them ----------
const Nav = { N: 136, S: .75, ox: 0, oz: 0, b: new Uint8Array(136 * 136), c: new Uint8Array(136 * 136), d: new Uint16Array(136 * 136), f: new Uint16Array(136 * 136), ver: -1, t: 0, bt: 0, bk: Array.from({ length: 256 }, () => []), ok: false };
const INF = 65535;
Nav.build = function (px, pz) {
  const N = this.N, S = this.S, H = N * S / 2; this.ox = Math.floor((px - H) / S) * S; this.oz = Math.floor((pz - H) / S) * S; const b = this.b, c = this.c, ox = this.ox, oz = this.oz; b.fill(0); c.fill(0);
  World.each(px, pz, H, q => {
    if (q.off || q.f === 9) return; const g = .27, ex = q.r ? q.r + g : q.hw * Math.abs(q.c) + q.hd * Math.abs(q.s) + g * 1.4, ez = q.r ? q.r + g : q.hw * Math.abs(q.s) + q.hd * Math.abs(q.c) + g * 1.4; const i0 = Math.max(0, Math.floor((q.x - ex - ox) / S)), i1 = Math.min(N - 1, Math.floor((q.x + ex - ox) / S)), j0 = Math.max(0, Math.floor((q.z - ez - oz) / S)), j1 = Math.min(N - 1, Math.floor((q.z + ez - oz) / S));
    const kind = q.door ? 2 : q.fs ? (q.fs.k === 'wire' ? 4 : q.gate ? 3 : 2) : 1, cost = q.door ? 60 : q.fs ? clamp(Math.round(q.fs.hp / 5), 14, 110) : 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = ox + (i + .5) * S - q.x, z = oz + (j + .5) * S - q.z; let inside; if (q.r) inside = x * x + z * z < (q.r + g) * (q.r + g); else { const u = Math.abs(x * q.c - z * q.s), v = Math.abs(x * q.s + z * q.c); inside = u < q.hw + g && v < q.hd + g; } if (!inside) continue; const k = j * N + i; if (kind === 1) b[k] = 1; else if (b[k] !== 1) { b[k] = kind; c[k] = Math.max(c[k], cost); } }
  });
  // water is not walkable
  if (Map_.rivIn(Map_.ci(px, pz)).length || this.wet(px, pz)) for (let j = 0; j < N; j += 1) for (let i = 0; i < N; i += 1) { if (b[j * N + i] === 1) continue; if (World.inWater(ox + (i + .5) * S, oz + (j + .5) * S)) b[j * N + i] = 1; }
  this.ver = World.version; this.ok = true;
};
Nav.wet = (x, z) => { const M = Map_; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const c = M.ci(x + u * CH, z + v * CH); if (c >= 0 && M.rivIn(c).length) return true; } for (const l of M.lakesIn(M.ci(x, z))) if (x > l.x0 - 50 && x < l.x1 + 50 && z > l.z0 - 50 && z < l.z1 + 50) return true; return false; };
Nav.flood = function (D, x, z, friend) {       // Dial's algorithm, small integer costs
  const N = this.N, b = this.b, c = this.c, B = this.bk; D.fill(INF); let i0 = clamp(Math.floor((x - this.ox) / this.S), 0, N - 1), j0 = clamp(Math.floor((z - this.oz) / this.S), 0, N - 1); for (const q of B) q.length = 0; let left = 1; D[j0 * N + i0] = 0; B[0].push(j0 * N + i0); let cur = 0;
  while (left > 0) {
    const q = B[cur & 255]; while (q.length) {
      const k = q.pop(); left--; const dk = D[k]; if (dk !== cur) continue; const i = k % N, j = (k - i) / N; for (let m = 0; m < 8; m++) {
        const di = m === 0 || m === 4 || m === 5 ? 1 : m === 1 || m === 6 || m === 7 ? -1 : 0, dj = m === 2 || m === 4 || m === 6 ? 1 : m === 3 || m === 5 || m === 7 ? -1 : 0, u = i + di, v = j + dj; if (u < 0 || v < 0 || u >= N || v >= N) continue; const n = v * N + u, t = b[n]; if (t === 1) continue; let w = m < 4 ? 10 : 14; if (m >= 4 && (b[j * N + u] === 1 || b[v * N + i] === 1 || b[j * N + u] === 2 || b[v * N + i] === 2)) continue;
        if (t === 2) { if (friend) { w += c[n] < 61 && c[n] === 60 ? 20 : 240; } else w += c[n]; } else if (t === 3) w += friend ? 0 : c[n]; else if (t === 4) w += friend ? 60 : 12; const nd = dk + w; if (nd < D[n] && nd < 60000) { D[n] = nd; B[nd & 255].push(n); left++; }
      }
    } cur++; if (cur > 60000) break;
  }
};
Nav.update = function (px, pz, dt, friends) {
  this.t -= dt; this.bt -= dt; const N = this.N, cx = this.ox + N * this.S / 2, cz = this.oz + N * this.S / 2, far = Math.abs(px - cx) > 9 || Math.abs(pz - cz) > 9; if (!this.ok || far || (this.ver !== World.version && this.bt <= 0)) { this.build(px, pz); this.bt = .5; this.t = 0; }
  if (this.t <= 0) { this.t = .24; this.flood(this.d, px, pz, false); if (friends) this.flood(this.f, px, pz, true); }
};
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
// writes a unit direction towards the player into o; returns the walking distance in metres (or -1 when unknown)
Nav.dir = function (x, z, o, friend) {
  const N = this.N, S = this.S, D = friend ? this.f : this.d; let i = Math.floor((x - this.ox) / S), j = Math.floor((z - this.oz) / S); if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1) return -1; let k = j * N + i, best = D[k]; const start = best; let ti = i, tj = j;
  if (best === INF) { for (const n of NB) { const q = D[(j + n[1]) * N + i + n[0]]; if (q < best) { best = q; ti = i + n[0]; tj = j + n[1]; } } if (best === INF) return -1; } else for (let s = 0; s < 2; s++) { let bi = ti, bj = tj, bd = D[tj * N + ti]; for (let m = 0; m < 8; m++) { const u = ti + NB[m][0], v = tj + NB[m][1]; if (u < 0 || v < 0 || u >= N || v >= N) continue; const q = D[v * N + u]; if (q >= bd) continue; if (m > 3 && (D[tj * N + u] === INF || D[v * N + ti] === INF)) continue; bd = q; bi = u; bj = v; } if (bi === ti && bj === tj) break; if (s && this.b[bj * N + bi] !== 0) break; ti = bi; tj = bj; }
  const dx = this.ox + (ti + .5) * S - x, dz = this.oz + (tj + .5) * S - z, l = hyp(dx, dz) || 1; o[0] = dx / l; o[1] = dz / l; return (start === INF ? best : start) / 10 * S;
};
Nav.distAt = function (x, z) { const i = Math.floor((x - this.ox) / this.S), j = Math.floor((z - this.oz) / this.S); if (i < 0 || j < 0 || i >= this.N || j >= this.N) return -1; const d = this.d[j * this.N + i]; return d === INF ? -1 : d / 10 * this.S; };
Nav.free = function (x, z) { const i = Math.floor((x - this.ox) / this.S), j = Math.floor((z - this.oz) / this.S); return i >= 0 && j >= 0 && i < this.N && j < this.N && this.b[j * this.N + i] === 0; };
