// Floors above: the rooms upstairs in the house round you are levels of the crowd's ground, joined by their stairs. Whoever goes up or down walks the steps.
// In a tall building the ground floor and the floors next to yours are laid out; whoever comes from the street needs a while for the floors between.
import { X, hyp } from '../engine/core.js';
import { Solid } from '../engine/solid.js';
import { SOLID, BLIND } from './field.js';
const { min, max, abs, floor, sin, cos } = Math;
export const Floors = {
  h: null, at: [{ f: 0, y: 0 }], routes: [], panes: [], glass: new Map(), pane: null,
  house(p) { const a = X.insideOf?.(p.x, p.z, p.y)?.house; if (a?.floors?.length > 1 && a.away) return a; const h = this.h; return h && h.g?.parent && h.away(p.x, p.z) < 30 ? h : null; },
  pick(h, y) { if (!h.tall) return h.floors.map((_, f) => f).slice(0, 4); let f = 0; h.floors.forEach((P, i) => { if (h.y + P.y <= y + 1) f = i; }); return [...new Set([0, f - 1, f, f + 1])].filter(q => q >= 0 && q < h.floors.length).sort((a, b) => a - b); },
  slot(d) { return this.h && d.bid === this.h.id ? this.at.findIndex(q => q.f === d.floor) : -1; },
  // the rooms of every floor above, into levels 1, 2, 3 of the field
  lay(F, p) {
    const h = this.h = this.house(p); this.at = [{ f: 0, y: 0 }]; this.routes = []; this.panes = []; if (!h) return; const b = h.box, [cx, cz] = h.from((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2), R = hyp(b.x1 - b.x0, b.z1 - b.z0) / 2 + .6; this.at[0].y = h.y;
    for (const f of this.pick(h, p.y)) { if (!f) continue; const P = h.floors[f], y = h.y + P.y, l = F.level(this.at.length, y), rooms = P.rooms.filter(q => !q.hollow), holes = P.holes || []; this.at.push({ f, y }); l.f.fill(SOLID | BLIND); for (const g of this.windows(h, f, y)) { g.lv = this.at.length - 1; this.panes.push(g); }
      const i0 = max(0, floor((cx - R - F.x0) / F.c)), i1 = min(F.n - 1, floor((cx + R - F.x0) / F.c)), j0 = max(0, floor((cz - R - F.z0) / F.c)), j1 = min(F.n - 1, floor((cz + R - F.z0) / F.c)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const [u, v] = h.to(F.x0 + (i + .5) * F.c, F.z0 + (j + .5) * F.c), k = j * F.n + i; if (!rooms.some(q => u > q.x0 - .1 && u < q.x1 + .1 && v > q.z0 - .1 && v < q.z1 + .1)) continue; l.f[k] = holes.some(q => u > q.x0 && u < q.x1 && v > q.z0 && v < q.z1) ? SOLID : 0; }
      Solid.each(cx, cz, R, c => { if (c.bid === h.id && !c.mover) F.put(c, l, y); }); }
  },
  // the glass upstairs: it breaks when you shoot out of it, and it can be boarded
  windows(h, f, y) { const id = h.id + ':u' + f; let l = this.glass.get(id); if (l) return l; l = []; for (const w of h.floors[f].walls) if (w.out) { const L = hyp(w.x1 - w.x0, w.z1 - w.z0) || 1, dx = (w.x1 - w.x0) / L, dz = (w.z1 - w.z0) / L; for (const o of w.open) if (o.type === 'window') { const u = w.x0 + dx * o.at, v = w.z0 + dz * o.at, k = u * dz - v * dx < 0 ? -1 : 1, [x, z] = h.from(u, v); l.push(this.pane(id + '.' + o.id, { x, z, y, yaw: h.a + Math.atan2(dz * k, -dx * k), w: o.w, h: o.y1, sill: o.y0, bid: h.id })); } } this.glass.set(id, l); if (this.glass.size > 60) this.glass.delete(this.glass.keys().next().value); return l; },
  same(r) { const a = r.pts[0], b = r.pts[r.pts.length - 1]; for (const q of this.routes) for (const s of [q, q.rev]) { const c = s.pts[0], d = s.pts[s.pts.length - 1]; if (abs(c[0] - a[0]) + abs(c[1] - a[1]) + abs(c[2] - a[2]) + abs(d[0] - b[0]) + abs(d[1] - b[1]) + abs(d[2] - b[2]) < .1) return s; } return null; },
  // the stairs, once all walls and doors stand
  join(F) {
    const h = this.h; if (!h || this.at.length < 2) return; const W = (u, v, y) => { const [x, z] = h.from(u, v); return [x, y, z]; };
    const chains = f => { const P = h.floors[f], all = P.links.filter(l => l.type === 'stairs' && !l.from), O = []; for (const l0 of all.filter(l => !(l.y0 > .1))) { const C = [l0]; let l = l0; for (let n = 0; n < 4; n++) { const top = (l.y0 || 0) + l.rise, ex = l.x + sin(l.yaw) * l.d / 2, ez = l.z + cos(l.yaw) * l.d / 2; let b = null, bd = 4; for (const q of all) if (abs((q.y0 || 0) - top) < .15 && !C.includes(q)) { const d = hyp(q.x - sin(q.yaw) * q.d / 2 - ex, q.z - cos(q.yaw) * q.d / 2 - ez); if (d < bd) { bd = d; b = q; } } if (!b) break; C.push(l = b); } const y = h.y + P.y, pts = []; C.forEach((q, i) => { const s = sin(q.yaw), c = cos(q.yaw), a = q.d / 2, y0 = y + (q.y0 || 0), y1 = y0 + q.rise; pts.push(W(q.x - s * (a + .5), q.z - c * (a + .5), y0), W(q.x - s * a, q.z - c * a, y0), W(q.x + s * a, q.z + c * a, y1), W(q.x + s * (a + .5), q.z + c * (a + .5), y1)); void i; }); O.push({ pts, w: max(.08, l0.w / 2 - .34) }); } return O; };
    const put = (la, lb, pts, w, wait = 0) => { const r = { la, lb, pts, w, wait }; r.rev = { la: lb, lb: la, pts: pts.slice().reverse(), w, wait, rev: r }; const a = F.near(pts[0][0], pts[0][2], la, 1, 3), b = F.near(pts[pts.length - 1][0], pts[pts.length - 1][2], lb, 1, 3); if (a < 0 || b < 0) return; let L = 0; for (let i = 1; i < pts.length; i++) L += hyp(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); F.join(la, a, lb, b, wait ? wait * 30 : Math.round(L * 26), r); this.routes.push(r); };
    for (let s = 0; s < this.at.length; s++) { const t = this.at.findIndex(q => q.f === this.at[s].f + 1); if (t > 0) for (const c of chains(this.at[s].f)) put(s, t, c.pts, c.w); }
    if (this.at[1].f > 1) { const A = chains(0), B = chains(this.at[1].f); A.forEach((c, i) => { const d = B[i] || B[0]; if (d) put(0, 1, [c.pts[0], d.pts[0]], .1, this.at[1].f * 5); }); }
  },
  // which level somebody stands on
  lv(x, z, y) { const h = this.h, A = this.at; if (!h || A.length < 2 || h.away(x, z) > .35) return 0; let s = 0; for (let i = 1; i < A.length; i++) if (y > A[i].y - 1.2 && (!s || A[i].y > A[s].y)) s = i; return s; },
  // the stairs somebody is on right now, or null
  on(p) { if (!this.routes.length || p.car) return null; for (const r of this.routes) { if (r.wait) continue; const P = r.pts; if (p.y < P[0][1] + .3 || p.y > P[P.length - 1][1] - .3) continue; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], L = hyp(dx, dz) || 1e-3, t = ((p.x - a[0]) * dx + (p.z - a[2]) * dz) / (L * L); if (t < -.05 || t > 1.05 || abs((p.x - a[0]) * dz - (p.z - a[2]) * dx) / L > r.w + .5) continue; if (abs(a[1] + (b[1] - a[1]) * t - p.y) < .7) return r; } } return null; },
  // the way for one person over all floors: points, and between them [x, z, stairs]
  path(F, ax, az, la, bx, bz, lb, most) { if (la === lb || !this.at[la] || !this.at[lb]) return F.path(ax, az, bx, bz, la, 0, most); const up = this.at[lb].y > this.at[la].y; let b = null, bd = 1e9; for (const q of this.routes) { const r = up ? q : q.rev; if (r.la !== la) continue; const d = hyp(r.pts[0][0] - ax, r.pts[0][2] - az); if (d < bd) { bd = d; b = r; } } if (!b) return null; const s = b.pts[0], e = b.pts[b.pts.length - 1], p = F.path(ax, az, s[0], s[2], la, 0, most), q = p && this.path(F, e[0], e[2], b.lb, bx, bz, lb, most); return q ? [...p, [s[0], s[2], b], ...q] : null; }
};
