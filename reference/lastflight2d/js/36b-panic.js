'use strict';
// ---------- the minute a packed place comes apart ----------
// distance to the nearest of several spots, for the whole grid at once, so that forty people can run without forty searches
Grid.flow = function (T) {
  const nx = this.nx, nz = this.nz, D = new Int32Array(nx * nz).fill(1e9), Q = Array.from({ length: 15 }, () => []); let n = 0;
  for (const p of T) { const a = this.at(p[0], p[1]), c = this.free(a[0], a[1]); if (!c) continue; const k = c[1] * nx + c[0]; D[k] = 0; Q[0].push(k); n++; }
  for (let d = 0; n > 0; d++) { const q = Q[d % 15]; for (let e = 0; e < q.length; e++) { const k = q[e]; n--; if (D[k] !== d) continue; const i = k % nx, j = (k / nx) | 0; for (let s = 0; s < 8; s++) { const u = i + [1, -1, 0, 0, 1, 1, -1, -1][s], v = j + [0, 0, 1, -1, 1, -1, 1, -1][s]; if (!this.ok(u, v) || (s > 3 && (!this.ok(u, j) || !this.ok(i, v)))) continue; const m = v * nx + u, w = d + (s > 3 ? 14 : 10); if (w < D[m]) { D[m] = w; Q[w % 15].push(m); n++; } } } q.length = 0; } return D;
};
// walk downhill on it. returns way points, corners cut where there is a clear view
Grid.down = function (D, x, z) {
  const nx = this.nx, a = this.at(x, z), s = this.free(a[0], a[1], x, z); if (!s) return null; let i = s[0], j = s[1]; const Q = [[i, j]]; if (D[j * nx + i] >= 1e9) return null;
  for (let g = 0; g < 3000 && D[j * nx + i] > 0; g++) { let b = null, bd = D[j * nx + i]; for (let q = 0; q < 8; q++) { const u = i + [1, -1, 0, 0, 1, 1, -1, -1][q], v = j + [0, 0, 1, -1, 1, -1, 1, -1][q]; if (!this.ok(u, v) || (q > 3 && (!this.ok(u, j) || !this.ok(i, v)))) continue; const w = D[v * nx + u]; if (w < bd) { bd = w; b = [u, v]; } } if (!b) break; [i, j] = b; Q.push(b); }
  const O = []; let k = 0; while (k < Q.length - 1) { let b = Math.min(Q.length - 1, k + 50); for (let e = k + 1; e < b; e++) if (this.X.has(Q[e][1] * nx + Q[e][0])) { b = e; break; } while (b > k + 1 && !this.sight(Q[k], Q[b])) b--; O.push(this.pos(...Q[b])); k = b; } return O;
};
const Panic = {
  // people going about their day: spots are [x, z, facing, pose, cart]
  fill(S, L, n, look) { const O = []; const C = L.slice(); for (let i = 0; i < n && C.length; i++) { const q = C.splice(Math.floor(S.r() * C.length), 1)[0], p = S.npc({ x: q[0], z: q[1], a: q[2] === undefined ? S.r() * 6 : q[2], act: q[3] === undefined ? pick([null, 'text', 'hold', 'shelf', null]) : q[3], look: { ...(look || {}), ...(S.r() < .16 ? { kid: 0 } : {}) } }); if (q[4]) { p.cart = 1; p.act = 'push'; } O.push(p); } return O; },
  // shoppers wander from spot to spot
  stroll(S, L, spots, sp = 1.1) { for (const n of L) S.bg((function* () { yield rand(1, 9); while (!S.hot && !S.dim && n.npc && n.dead === undefined) { if (n.path) { yield 1; continue; } const q = pick(spots); S.send(n, q[0] + rand(-.5, .5), q[1] + rand(-.5, .5), { sp: sp * rand(.8, 1.15), a: q[2], act: n.cart ? 'push' : null, then: k => { k.act = k.cart ? 'push' : pick(['shelf', 'hold', 'text', 'shelf', null]); } }); yield rand(7, 16); } })()); },
  // o: exits [{ in: [x, z], out: [[x, z], ...] }], from [x, z], cap, stay (share that hides instead of running)
  start(S, o) {
    const A = { S, o, t: 0, cap: o.cap || (Game.low ? 11 : 20), D: o.exits.map(e => Grid.flow([S.w(...e.in)])), out: 0, lost: 0, next: 5, st: 0, sc: .1, off: false }; S.pan = A; const not = new Set((o.not || NONE).map(q => S.one(q))); for (const n of Game.Ss) if (n.npc && !n.follow && !n.keep && n.dead === undefined && !n.pn && !not.has(n)) this.scare(A, n, o.from); S.fx.push(dt => { if (!A.off) this.step(A, dt); }); return A;
  },
  scare(A, n, from) {
    const S = A.S, p = from ? S.w(...from) : [P.x, P.z], d = hyp(n.x - p[0], n.z - p[1]); n.pn = 1; n.wait = d / 11 + S.r() * 1.1 + (n.seat ? .5 : 0); n.hide = S.r() < (A.o.stay === undefined ? .14 : A.o.stay) ? rand(5, 24) : 0; n.run = rand(3.1, 4.5) * (n.s < 1 ? .85 : 1); n.exit = -1; n.look2 = { x: p[0], z: p[1] }; if (n.path) n.path = null; n.then = null;
  },
  go(A, n, not = -1) {
    const S = A.S, E = A.o.exits, c = Grid.at(n.x, n.z), f = Grid.free(c[0], c[1]); if (!f) return; let b = -1, bs = 1e18; E.forEach((e, i) => { if (i === not && E.length > 1) return; const d = A.D[i][f[1] * Grid.nx + f[0]] * (S.r() < .18 ? 2.2 : 1) * (e.w || 1); if (d < bs) { bs = d; b = i; } }); if (b < 0) return; const w = Grid.down(A.D[b], n.x, n.z); if (!w) { n.act = 'cower'; n.scared = 1; return; } for (const q of E[b].out) w.push(S.w(q[0] + rand(-1.2, 1.2), q[1] + rand(-.8, .8))); const l = E[b].far || 9, q = E[b].out[E[b].out.length - 1]; w.push(S.w(q[0] + rand(-l, l), q[1] + rand(2, l))); n.path = w; n.sp = n.run; n.off = true; n.scared = 1; n.seat = 0; n.y = 0; n.act = null; n.look2 = null; n.want = undefined; n.exit = b; n.end = null; if (n.cart) { n.cart = 0; (S.carts || (S.carts = [])).push({ x: n.x + Math.sin(n.yaw) * .75, z: n.z + Math.cos(n.yaw) * .75, a: n.yaw + rand(-.9, .9), v: rand(.6, 2.2), da: rand(-1, 1) }); }
  },
  step(A, dt) {
    const S = A.S, L = []; A.t += dt; for (const n of Game.Ss) if (n.npc && n.dead === undefined && !n.gone) L.push(n);
    for (const n of L) { if (!n.pn || n.follow) continue; if (n.wait > 0) { n.wait -= dt; if (n.wait <= 0) { if (n.hide) { n.seat = 0; n.y = 0; n.scared = 1; n.act = 'cower'; } else this.go(A, n); if (S.r() < .4) sfx(n.fem ? 'shriek' : 'yell', n.x, n.z, .45, rand(.88, 1.18)); } continue; } if (n.hide > 0) { n.hide -= dt; if (n.hide <= 0) { n.hide = 0; this.go(A, n); } }
      // one of them in the way: another door, or down on the floor
      if ((n.tk = (n.tk || RND() * .4) - dt) <= 0) { n.tk = .35; if (n.path) for (const e of Game.Zs) { const dx = e.x - n.x, dz = e.z - n.z, d = hyp(dx, dz); if (d < 3 && d > .1 && (dx * Math.sin(n.yaw) + dz * Math.cos(n.yaw)) / d > .5) { if (RND() < .55) this.go(A, n, n.exit); break; } } if (n.path && n.dn > 2 && !n.trip && RND() < .035) { n.trip = 1.7; n.act = 'lie'; n.keepP = n.path; n.path = null; sfx(n.fem ? 'shriek' : 'yell', n.x, n.z, .5, 1.1); } } if (n.trip > 0) { n.trip -= dt; if (n.trip <= 0) { n.trip = -1; n.act = null; n.path = n.keepP || null; n.keepP = null; } } }
    // elbows
    for (const n of L) n.dn = 0; for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.seat || a.act === 'lie') continue; for (let j = i + 1; j < L.length; j++) { const b = L[j], dx = b.x - a.x, dz = b.z - a.z, q = dx * dx + dz * dz; if (q > .9) continue; a.dn++; b.dn++; if (q > .29 || q < 1e-5 || b.seat || b.act === 'lie') continue; const l = Math.sqrt(q), k = (.54 - l) * Math.min(1, dt * 9) * .5 / l; if (!a.keep || a.follow) { a.x -= dx * k; a.z -= dz * k; } if (!b.keep || b.follow) { b.x += dx * k; b.z += dz * k; } } if (a.path && a.pn) { const dx = P.x - a.x, dz = P.z - a.z, q = dx * dx + dz * dz; if (q < .34 && q > 1e-5 && !P.busy) { const l = Math.sqrt(q), k = (.58 - l) * Math.min(1, dt * 8) / l; P.x += dx * k * .2; P.z += dz * k * .2; a.x -= dx * k * .8; a.z -= dz * k * .8; World.push(P, .32); } } }
    // carts roll on
    for (const c of S.carts || NONE) if (c.v > .05) { c.x += Math.sin(c.a) * c.v * dt; c.z += Math.cos(c.a) * c.v * dt; c.a += c.da * dt; c.v *= Math.exp(-1.6 * dt); if (World.push(c, .35)) c.v = 0; }
    // screaming, and more of them the longer it lasts
    if ((A.sc -= dt) <= 0) { const M = L.filter(n => n.pn && (n.path || n.hide)); A.sc = clamp(6 / (M.length + 4), .16, 1.4) * rand(.6, 1.4); if (M.length) { const n = pick(M); sfx(pick(n.fem ? ['shriek', 'shriek', 'yell'] : ['yell', 'yell', 'shriek']), n.x, n.z, rand(.3, .6), rand(.85, 1.2)); } S.amb.crowd = damp(S.amb.crowd || 0, clamp(M.length * .016, 0, .42), 3, .3); }
    if ((A.next -= dt) <= 0) { const want = Math.min(A.cap, 4 + A.t * (A.o.grow || .17)), live = Game.Zs.filter(e => e.hp > 0).length + Game.Ss.filter(n => n.npc && n.rise).length; A.next = lerp(6, 2.4, sat(A.t / 80)); if (live < want) this.more(A, L); }
  },
  // somebody who felt fine this morning, where you are not looking; or one comes in from outside
  more(A, L) {
    const S = A.S, far = L.filter(n => n.pn && !n.id && !n.follow && !n.keep && hyp(n.x - P.x, n.z - P.z) > 8), q = R.toScreen; if (far.length && RND() < .7) { const n = pick(far); S.drop(n, rand(1.2, 2.6)); n.rt = RND() < .3 ? 'run' : 'walk'; return; } const E = A.o.exits.filter(e => !e.safe), at = [...E.map(e => e.out[0]), ...(A.o.spawn || NONE)].map(p => S.w(...p)).filter(p => hyp(p[0] - P.x, p[1] - P.z) > 9); if (!at.length) return; const p = pick(at), k = { x: p[0] + rand(-1, 1), z: p[1] + rand(-1, 1) }; World.push(k, .4); const e = spawnZ(k.x, k.z, RND() < .22 ? 'run' : 'walk', { horde: 1 }); e.hp *= .75; e.state = 'hunt';
  },
  draw(S, inV) { for (const c of S.carts || NONE) if (inV(c.x, c.z)) Scene.add('cart', c.x, .035, c.z, c.a, 1, 1, 1, 1, 1); for (const n of Game.Ss) if (n.cart && n.dead === undefined && inV(n.x, n.z)) Scene.add('cart', n.x + Math.sin(n.yaw) * .74, .035, n.z + Math.cos(n.yaw) * .74, n.yaw, 1, 1, 1, 1, 1); }
};
{ // the people who fall in a crowd get up again as long as there is room for more
  const d0 = Play.prototype.drop; Play.prototype.drop = function (id, rise = 4) { const n = this.one(id), A = this.pan; if (A && !A.off && !rise && n && n.npc) { const m = Game.Zs.length + Game.Ss.filter(q => q.npc && q.rise).length; if (m < A.cap && RND() < .85) rise = rand(2.6, 6.2); } if (n && n.cart) { n.cart = 0; (this.carts || (this.carts = [])).push({ x: n.x + Math.sin(n.yaw) * .75, z: n.z + Math.cos(n.yaw) * .75, a: n.yaw + 1, v: .8, da: 1 }); } return d0.call(this, id, rise); };
  const w0 = Story.draw; Story.draw = function (dt, inV) { w0.call(this, dt, inV); if (this.S) Panic.draw(this.S, inV); };
}
