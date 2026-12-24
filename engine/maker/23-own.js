'use strict';
// ---------- landmarks drawn by the art chat, true to size (art/landmarks.js, art/land.js): the maker leaves its small ones out, keeps their ground free and lays it even ----------
// LM[key] = { name, x, z, yaw, r, box, clear and flat [[x0, z0, x1, z1], ...] in meters round (x, z) turned by yaw, old [[x, z, r], ...] what stands elsewhere and goes, skin + bid: a real building that keeps its rooms and gets new walls }
const Own = { list: [], gone: new Set(), skins: new Set() };
function adopt(LM) {
  const M = Map_, NC = M.NC, HF = M.HALF; for (const key in LM) {
    const q = LM[key]; let l = M.lm.find(k => k.key === key); if (!l) M.lm.push(l = { key, name: q.name }); const x0 = l.x, z0 = l.z, B = q.box, c = Math.cos(q.yaw || 0), s = Math.sin(q.yaw || 0), rect = r => { const u = (r[0] + r[2]) / 2, v = (r[1] + r[3]) / 2; return { x: q.x + u * c + v * s, z: q.z - u * s + v * c, a: q.yaw || 0, w: r[2] - r[0], d: r[3] - r[1] }; };
    Object.assign(l, { x: q.x, z: q.z, a: q.yaw || 0, w: B[2] - B[0], d: B[3] - B[1], art: q, r: q.r + 4, clear: q.clear.map(rect), flats: q.flat.map(rect), old: (q.old || NONE).filter(o => x0 === undefined || hyp(o[0] - x0, o[1] - z0) > 4) }); delete l.rc; delete l.py; Own.list = Own.list.filter(k => k !== l); Own.list.push(l); if (q.skin) Own.skins.add(q.bid);
    if (key === 'majestic') M.maj = -1;
    // houses and outlines on its ground go
    const R = l.r + 60, hit = L => l.clear.some(r => boxHit(r.x, r.z, Math.max(.5, r.w / 2 - 2), Math.max(.5, r.d / 2 - 2), r.a, L.x, L.z, L.w / 2, L.d / 2, L.a)) || Own.at(l, L.x, L.z); for (let j = Math.max(0, Math.floor((l.z - R + HF) / CH)); j <= Math.min(NC - 1, Math.floor((l.z + R + HF) / CH)); j++) for (let i = Math.max(0, Math.floor((l.x - R + HF) / CH)); i <= Math.min(NC - 1, Math.floor((l.x + R + HF) / CH)); i++) { const ci = j * NC + i;
      if (City.on) for (const L of City.real0(ci)) if (hit(L)) Own.gone.add(L.n); const D = M.dtIn(ci); for (let k = D.length; k--;) { const o = D[k]; if (Own.skins.has(3e8 + o.i)) continue; const n = o.P.filter(p => Own.at(l, p[0], p[1])).length; if (n > o.P.length * .34 || Own.at(l, o.x, o.z)) { o.out = 1; D.splice(k, 1); } } }
  }
  if (City.on) { City.cells.clear(); City.mix.clear(); City.pl = null; } Lots.C.clear(); if (LAND && LAND.fresh) LAND.fresh();
}
// is this point on the ground of one of them (m meters round it)?
Own.at = (l, x, z, m = 0) => { for (const r of l.clear) { const c = Math.cos(r.a), s = Math.sin(r.a), dx = x - r.x, dz = z - r.z; if (Math.abs(dx * c - dz * s) < r.w / 2 + m && Math.abs(dx * s + dz * c) < r.d / 2 + m) return true; } for (const o of l.old) if (hyp(x - o[0], z - o[1]) < o[2]) return true; return false; };
Own.touch = (X, Zz, S = CH) => Own.list.filter(l => l.clear.length && l.x + l.r > X && l.x - l.r < X + S && l.z + l.r > Zz && l.z - l.r < Zz + S || l.old.some(o => o[0] + o[2] > X && o[0] - o[2] < X + S && o[1] + o[2] > Zz && o[1] - o[2] < Zz + S));
// a square without whatever still stands on such ground: lamps, signs, flags, trees, parked cars
Own.weed = c => { const l = Own.touch(c.x, c.z); if (!l.length) return false; const on = (x, z) => l.some(q => Own.at(q, x, z)); c.props = c.props.filter(p => !on(p[1], p[3])); c.trees = c.trees.filter(t => !on(t[1], t[2])); c.cars = c.cars.filter(q => !on(q.x, q.z)); c.lamps = c.lamps.filter(q => !on(q[0], q[1])); c.conts = c.conts.filter(q => !on(q.x, q.z)); c.cols = c.cols.filter(k => { if (!on(k.x, k.z)) return true; World.remCol(k); return false; });
  for (const k of ['solid', 'leaf']) { const m = c[k]; if (!m) continue; const p = m.pos, ix = m.ix; let n = 0; for (let i = 0; i < m.ni; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, d = ix[i + 2] * 3; if (on(c.x + (p[a] + p[b] + p[d]) / 3, c.z + (p[a + 2] + p[b + 2] + p[d + 2]) / 3)) continue; ix[n++] = ix[i]; ix[n++] = ix[i + 1]; ix[n++] = ix[i + 2]; } if (n < m.ni) { m.ni = n; m.ix = ix.slice(0, n); } } return true; };
// how high its even ground lies
Own.y = l => l.y ?? (l.y = LAND && l.flats.length ? LAND.pad(l.flats[0]) : undefined);
