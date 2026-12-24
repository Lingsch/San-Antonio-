// Wayfarer: the people (Build 16.48). Rod (22 December): "I'm unhappy with the character models", then of these "So much better, now build the
// other 15 races in a similar style, but bringing back their racial identity", and "a large variety with sliders, so people can make the
// character look how they want, like Skyrim", with clothes that fit every one of them. One set of corners serves every head and one every body.
// A people is a head and a body of its own on those corners; a slider is a way for the corners to move; horns, gills, hair, wings and clothes
// are tied to the corners and go where they go. The heads are smooth: eyes, brows and mouth are drawn flat on the skin by the shader (toon.js,
// drawnFace), so a face moves by changing a drawing. The modelling is code too (wayfarer-art, art/studies/people).
import * as THREE from './three.js';
import { G, X, S } from './core.js';
import { unzip } from './packed.js';

const BASE = new URL('../art/people/', import.meta.url).href, V = 3, TY = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array };
let K = null, get = null, HA = null, getH = null, asked = null; const PT = {};
const lite = () => !!G.touch || (G.quality ?? 1) < 1;
export const folkReady = () => !!K && !!HA && !!PT.b;
export const folkOn = () => X.folkAll !== false && S.opts?.newPeople !== false && folkReady();

// ---------- the files ----------
function opener(b) { const n = b[4] | b[5] << 8 | b[6] << 16 | b[7] << 24, H = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n))), o0 = 8 + n, done = new Map();
  return [H, q => { let a = done.get(q); if (a) return a; const [o, len, ty, c] = q, out = a = new TY[ty](len), m = len / c, p = o0 + o; if (ty[1] === '1') for (let k = 0; k < c; k++) { let v = 0, r = p + k * m; for (let i = 0; i < m; i++) { v = v + b[r + i] & 255; out[i * c + k] = v; } }
    else for (let k = 0; k < c; k++) { let v = 0, r = p + k * m; for (let i = 0; i < m; i++) { v = v + b[r + i] + (b[r + len + i] << 8) & 65535; out[i * c + k] = v; } } done.set(q, out); return a; }]; }
const file = f => fetch(BASE + f + '?v=' + V).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.arrayBuffer(); }).then(unzip);
const picture = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(f)); i.src = BASE + f + '?v=' + V; });
export function loadFolk() { return asked || (asked = Promise.all([file('folk.bin'), file(lite() ? 'hairlite.bin' : 'hair.bin'), picture('folk-paint.webp')]).then(([b, h, im]) => {
  const [H, g] = opener(b); [HA, getH] = opener(h); get = g; K = H; K.byStyle = Object.fromEntries(H.styles.map(s => [s.k, s])); prepare(); paints(im); X.folkLoaded?.(); return H; }).catch(e => { (window.wfArtErrors ||= []).push('people: ' + (e?.message || e)); asked = null; return null; })); }
export const folkData = () => K;
// ---------- the painted pictures ----------
function pixels(im) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }
function tex(T, R, wrap) { const t = new THREE.DataTexture(T, R, R, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
// grey tiles side by side -> one picture with a tile in each of its colours
function weave(D, W, R, tiles, T = new Uint8Array(R * R * 4)) { for (let k = 0; k < tiles.length; k++) { const q = tiles[k]; if (!q) continue; for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) T[((R - 1 - j) * R + i) * 4 + k] = D[((j + q[1] * R) * W + q[0] * R + i) * 4]; } return T; }
function paints(im) { const R = im.height; PT.b = tex(weave(pixels(im), im.width, R, [[0, 0], [1, 0], [2, 0], [3, 0]]), R); PT.none = tex(new Uint8Array(4 * 4 * 4), 4); }
const later = (t, R, fill) => { t.dispose(); t.image = { data: fill, width: R, height: R }; t.needsUpdate = true; };
const COAT = {}; function coatOf(kin) { if (!K.kin[kin]?.coat) return PT.none; if (!COAT[kin]) { const t = COAT[kin] = tex(new Uint8Array(4 * 4 * 4), 4); picture(`coat-${kin}.webp`).then(im => later(t, im.height, weave(pixels(im), im.width, im.height, [[0, 0], [1, 0], [2, 0]]))).catch(e => (window.wfArtErrors ||= []).push(String(e?.message || e))); } return COAT[kin]; }
const MARK = new Map(); function markOf(w, s) { if (w == null && s == null) return PT.none; const k = w + ',' + s; let t = MARK.get(k); if (t) return t; t = tex(new Uint8Array(4 * 4 * 4), 4); MARK.set(k, t); if (MARK.size > 40) { const o = MARK.keys().next().value; MARK.get(o).dispose(); MARK.delete(o); }
  Promise.all([w, s].map(i => i == null ? null : picture(`war/${i}.webp`))).then(q => { const R = (q[0] || q[1]).height, T = new Uint8Array(R * R * 4); q.forEach((im, i) => { if (im) { const one = weave(pixels(im), im.width, R, [[0, 0]]); for (let j = 0; j < R * R; j++) T[j * 4 + i] = one[j * 4]; } }); later(t, R, T); }).catch(e => (window.wfArtErrors ||= []).push(String(e?.message || e))); return t; }

// ---------- arithmetic ----------
const ROLES = ['skin', 'hair', 'fix', 'horn', 'acc', 'acc2', 'dark', 'x1', 'x2', 'x3', 'x4'];
export const rgb = h => typeof h === 'number' ? [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255] : typeof h === 'string' ? rgb(parseInt(h.slice(1), 16)) : h;
function triN(P, F, n) { const N = new Float32Array(n * 3); for (let t = 0; t < F.length; t += 3) { const a = F[t] * 3, b = F[t + 1] * 3, c = F[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]); if (l > 1e-12) { N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } } return N; }
// how a surface faces after it has moved: as it did, and as much more as its triangles have turned
function turned(N0, T0, P, F, n) { const T = triN(P, F, n), N = new Float32Array(n * 3); for (let i = 0; i < N.length; i += 3) { let x = N0[i] + T[i] - T0[i], y = N0[i + 1] + T[i + 1] - T0[i + 1], z = N0[i + 2] + T[i + 2] - T0[i + 2]; const l = Math.hypot(x, y, z) || 1; N[i] = x / l; N[i + 1] = y / l; N[i + 2] = z / l; } return N; }
const metres = q => { const a = get(q), o = new Float32Array(a.length), s = K.PS; for (let i = 0; i < a.length; i++) o[i] = a[i] * s; return o; };
const unit3 = a => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] / 126; return o; }, unit = q => unit3(get(q));
export const both = (P, m) => { const o = new Float32Array(m * 6); o.set(P.subarray(0, m * 3)); for (let i = 0; i < m * 3; i += 3) { o[m * 3 + i] = -P[i]; o[m * 3 + i + 1] = P[i + 1]; o[m * 3 + i + 2] = P[i + 2]; } return o; };
const Z = {};      // what never changes: the plain body, and each people's head
function prepare() { const h = K.head, b = K.body; Z.ht = get(h.tri); Z.bt = get(b.tri); Z.h0 = metres(h.pos); Z.b0 = metres(b.pos); Z.bn = unit(b.nor); Z.bT = triN(Z.b0, Z.bt, b.n); Z.B0 = both(Z.b0, b.n); { const j = get(b.j), w = get(b.w), arm = k => /^(arm|fore|hand)/.test(b.joints[k]); Z.bu = new Float32Array(b.n * 2); for (let i = 0; i < b.n; i++) { const a = (arm(j[i * 2]) ? 255 - w[i] : 0) + (arm(j[i * 2 + 1]) ? w[i] : 0) > 127, f = Math.max(0, Math.min(1, Z.bn[i * 3 + 2] * 1.5 - Math.abs(Z.b0[i * 3]) * 4.5)); Z.bu[i * 2] = a ? 3.6 : 4 + .5 * f; Z.bu[i * 2 + 1] = Z.b0[i * 3 + 1]; } } Z.H0 = both(Z.h0, h.face); Z.BN = both(Z.bn, b.n); Z.heads = {}; Z.pieces = new Map(); }
function headOf(id) { let q = Z.heads[id]; if (!q) { const e = K.heads[id], P = metres(e.pos); q = Z.heads[id] = { P, N: unit(e.nor), T: triN(P, Z.ht, K.head.n), m: e.marks, F: both(P, K.head.face) }; } return q; }
export const base0 = () => Z, headData = k => get(K.head[k]);

// ---------- pieces: hair, horns, ears, tails ----------
function near3(P, n, C) { const m = C.length / 3, cell = .09, M = new Map(), key = (a, b, c) => (a + 60) * 16384 + (b + 60) * 128 + c + 60, f = v => Math.floor(v / cell); for (let i = 0; i < m; i++) { const k = key(f(C[i * 3]), f(C[i * 3 + 1]), f(C[i * 3 + 2])); let l = M.get(k); if (!l) M.set(k, l = []); l.push(i); }
  const I = new Uint16Array(n * 3), W = new Float32Array(n * 3); for (let v = 0; v < n; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], cx = f(x), cy = f(y), cz = f(z); let a = -1, b = -1, c = -1, da = 1e9, db = 1e9, dc = 1e9; const look = i => { const dx = C[i * 3] - x, dy = C[i * 3 + 1] - y, dz = C[i * 3 + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < da) { c = b; dc = db; b = a; db = da; a = i; da = d; } else if (d < db) { c = b; dc = db; b = i; db = d; } else if (d < dc) { c = i; dc = d; } };
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const l = M.get(key(cx + i, cy + j, cz + k)); if (l) for (const q of l) look(q); } if (dc > cell * cell) { a = b = c = -1; da = db = dc = 1e9; for (let i = 0; i < m; i++) look(i); }
    const wa = 1 / (Math.sqrt(da) + .004) ** 2, wb = 1 / (Math.sqrt(db) + .004) ** 2, wc = 1 / (Math.sqrt(dc) + .004) ** 2, s = wa + wb + wc; I[v * 3] = a; I[v * 3 + 1] = b; I[v * 3 + 2] = c; W[v * 3] = wa / s; W[v * 3 + 1] = wb / s; W[v * 3 + 2] = wc / s; } return { I, W }; }
function pieceOf(name) { let q = Z.pieces.get(name); if (q !== undefined) return q; const inHair = HA.pieces[name], e = inHair || K.pieces[name]; if (!e) { Z.pieces.set(name, null); return null; } const g = inHair ? getH : get, a = g(e.pos), P = new Float32Array(a.length); for (let i = 0; i < a.length; i++) P[i] = a[i] * K.PS; const n = P.length / 3, F = g(e.tri), sh = g(e.shade), one = sh.length === n;
  q = { name, n, P, F, N: e.nor ? unit3(g(e.nor)) : triN(P, F, n), sh, one, role: e.role ? g(e.role) : null, rl: e.rl, joints: e.joints, j: e.j ? g(e.j) : null, mode: e.mode, host: e.mode === 'body' ? Z.B0 : e.host === 'base' ? Z.H0 : headOf(e.host).F, half: e.mode === 'body' ? K.body.n : K.head.face, cloth: e.cloth ? g(e.cloth) : null, tw: e.tw ? g(e.tw) : null, rid: e.rid ? g(e.rid) : null, roots: e.roots?.map(r => ({ p: r[0], i: r[1], w: r[2], j: r[3], ever: r[4] })), beard: e.joints[0] === 'beard' };
  if (q.mode === 'skin') { const t = near3(P, n, q.host); q.I = t.I; q.W = t.W; } Z.pieces.set(name, q); return q; }

// ---------- a person ----------
// R (folkwho.js, full): { kin, fem, face: {slider: -1..1}, draw: {what is drawn, see look below}, body: {slider}, head, hand (sizes), leg, arm, nk, fwd,
//      col: {skin, hair, acc, acc2, horn, ca, cb, cc, x1..x4, belly, handc, footc, bodyc, beard}, styles: [hair and beard], feats: {group: which}, fsize, fturn, claws, paint }
const mix1 = (list, val, P, m, at) => { for (const e of list) { let v = val[e.k]; if (!v) continue; let s = v > 0 ? e.hi : e.lo, k = Math.abs(v); if (!s) { s = e.hi || e.lo; k = -k; } const d = get(s.d), q = s.s * k; for (let i = 0; i < d.length; i++) P[i] += d[i] * q; if (m) for (let i = 0; i < m.length; i++) m[i] += s.m[i] * k; if (at) for (const j in s.at) for (let i = 0; i < 3; i++) at[j][i] += s.at[j][i] * k; } };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), nameL = (n, L) => /L$/.test(n) ? (L ? n : n.slice(0, -1) + 'R') : n;
// what a hat hides, besides pressing down the hair
const UNDERHAT = new Set(['cap', 'crest', 'crown', 'mane', 'top', 'spikes', 'fin', 'planks']);
const shapeId = R => JSON.stringify([R.kin, R.fem ? 1 : 0, R.face, R.body, R.head, R.hand, R.leg, R.arm, R.nk, R.fwd]);
export function makeFolk(R) { const H = K.head, n = H.n, f = H.face, id = R.kin + (R.fem ? 'f' : 'm'), Q = headOf(id), hp = Q.P.slice(), mk = Q.m.slice(); mix1(K.hm, R.face || {}, hp, mk); const hn = turned(Q.N, Q.T, hp, Z.ht, n), HF = both(hp, f), hs = K.HU * (R.head || 1), my = mk[5], mz = mk[6];
  const b = K.body, m = b.n, bp = Z.b0.slice(), at = {}; for (const k in b.at) at[k] = b.at[k].slice(); { const o = K.bodies[id], d = get(o.d); for (let i = 0; i < d.length; i++) bp[i] += d[i] * o.s; for (const j in o.at) for (let i = 0; i < 3; i++) at[j][i] += o.at[j][i]; } const bv = { ...(R.body || {}) }; if (!R.fem) bv.bust = 0; mix1(K.bm, bv, bp, null, at);
  // longer or shorter legs and arms
  const kl = 1 + (R.leg || 0), ka = 1 + (R.arm || 0), bj = get(b.j), bw = get(b.w), hy = at.legL[1], ay = at.armL[1], isA = k => b.joints[k].startsWith('arm') || b.joints[k].startsWith('fore') || b.joints[k].startsWith('hand'); if (kl !== 1 || ka !== 1) { const up = hy * (kl - 1); for (let i = 0; i < m; i++) { const w = bw[i] / 255, a = (isA(bj[i * 2]) ? 1 - w : 0) + (isA(bj[i * 2 + 1]) ? w : 0); let y = bp[i * 3 + 1]; if (a > 0 && y < ay) y = ay + (y - ay) * (1 + (ka - 1) * a); bp[i * 3 + 1] = (a > .5 || y > hy ? y + up : y * kl); }
    for (const k in at) { const q = at[k]; if (k === 'foreL' || k === 'handL') q[1] = ay + (q[1] - ay) * ka; q[1] = k === 'shinL' || k === 'footL' || k === 'legL' ? q[1] * kl : q[1] + up; } }
  const bn = turned(Z.bn, Z.bT, bp, Z.bt, m), BF = both(bp, m), up = at.head[1] + (K.up - b.at.head[1]) + (R.nk || 0), hz = K.hz + (R.fwd || 0), hd = (x, y, z) => [x * hs, y * hs + up, z * hs + hz];
  // ---------- the joints
  const joints = {}, J = (name, x, y, z, parent) => { joints[name] = { w: V3(x, y, z), parent }; }; J('pelvis', ...at.pelvis, null); J('spine', ...at.spine, 'pelvis'); J('head', ...at.head, 'spine');
  for (const L of [1, 0]) { const s = L ? 'L' : 'R', sd = L ? 1 : -1; for (const [k, p] of [['arm', 'spine'], ['fore', 'arm'], ['hand', 'fore'], ['leg', 'pelvis'], ['shin', 'leg'], ['foot', 'shin']]) { const a = at[k + 'L']; J(k + s, a[0] * sd, a[1], a[2], p === 'spine' || p === 'pelvis' ? p : p + s); }
    const h = at.handL; J('open' + s, h[0] * sd, h[1], h[2], 'hand' + s); J('grip' + s, h[0] * sd, h[1], h[2], 'hand' + s); }
  J('jaw', ...hd(0, my + .15, -.04), 'head'); J('hair', ...hd(0, .60, -.05), 'head'); J('beard', ...hd(0, .20, .15), 'jaw');
  // ---------- the pieces: which, and where their roots are now
  const list = []; for (const k of R.styles || []) { const q = pieceOf(k); if (q) list.push({ q, grp: null }); } for (const g of K.feats[R.kin] || []) { const o = g.o[(R.feats?.[g.k] ?? (R.fem ? g.f : g.m)) % g.o.length] || []; for (let i = 1; i < o.length; i++) { const q = pieceOf(o[i]); if (q) list.push({ q, grp: g.k }); } }
  const PARENT = { ear: 'head', ant: 'head', tail: 'pelvis', wing: 'spine', wingb: 'spine', key: 'spine' };
  for (const e of list) { const q = e.q; if (q.mode === 'skin') continue; const now = q.mode === 'body' ? BF : HF; e.root = q.roots.map(r => { const p = r.p.slice(); for (let k = 0; k < 4; k++) { const i = r.i[k], v = (i & 32767) + (i > 32767 ? q.half : 0); for (let a = 0; a < 3; a++) p[a] += (now[v * 3 + a] - q.host[v * 3 + a]) * r.w[k]; } const jn = q.joints[r.j]; if (!joints[jn]) { const w = q.mode === 'body' ? p : hd(...p); J(jn, ...w, PARENT[jn.replace(/[LR]$/, '')] || 'head'); } return p; }); }
  const names = Object.keys(joints), ix = Object.fromEntries(names.map((k, i) => [k, i]));
  // ---------- how much of everything, then all of it
  const hands = K.hands; let nv = 2 * n + 2 * m, ni = 2 * Z.ht.length + 2 * Z.bt.length; for (const h of hands) { nv += 2 * (h.pos[1] / 3); ni += 2 * h.tri[1]; } for (const e of list) { nv += e.q.n; ni += e.q.F.length; }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), C = new Uint8Array(nv * 3), SI = new Uint8Array(nv * 4), SW = new Uint8Array(nv * 4), UV = new Float32Array(nv * 2), IX = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, io = 0; const cl = v => v <= 0 ? 0 : v >= 1 ? 255 : v * 255;
  const tris = (T, at, flip) => { for (let t = 0; t < T.length; t += 3) { IX[io++] = T[t] + at; IX[io++] = T[t + (flip ? 2 : 1)] + at; IX[io++] = T[t + (flip ? 1 : 2)] + at; } }, part = {};
  const Cc = R.col, pal = ROLES.map(k => k === 'fix' ? [1, 1, 1] : k === 'dark' ? [.17, .12, .14] : rgb(Cc[k] ?? Cc.skin)), skin = pal[0], beard = rgb(Cc.beard ?? Cc.hair), some = k => Cc[k] == null ? null : rgb(Cc[k]), handc = some('handc') || skin, footc = some('footc'), bodyc = some('bodyc') || skin;
  // the head, one side and its mirror
  { const sh = get(H.shade), hj = get(H.j), hw = get(H.w), uv = get(H.uv), jid = H.joints.map(k => ix[k]); part.head = [o, o + 2 * n]; part.headI = [io, 0]; for (const L of [1, 0]) { const sd = L ? 1 : -1, at0 = o;
      for (let i = 0; i < n; i++, o++) { const q = i * 3, u = o * 3, w = o * 4; let k = 1; { const d = -.052 - hp[q + 1] * hs; if (d > 0) k = 1 - .5 * Math.min(1, d / .045); } P[u] = hp[q] * hs * sd * k; P[u + 1] = hp[q + 1] * hs + up; P[u + 2] = (hp[q + 2] * hs + hz + .030) * k - .030; N[u] = hn[q] * sd * 127; N[u + 1] = hn[q + 1] * 127; N[u + 2] = hn[q + 2] * 127; for (let a = 0; a < 3; a++) C[u + a] = cl(sh[q + a] / 196 * skin[a]);
        SI[w] = ix.head; SI[w + 1] = jid[hj[i * 2]]; SI[w + 2] = jid[hj[i * 2 + 1]]; SW[w] = 255; SW[w + 2] = hw[i * 2]; SW[w + 3] = hw[i * 2 + 1]; if (i < f) { UV[o * 2] = 1 + (uv[i * 2] / 65535 * 1.5 - .75) * sd; UV[o * 2 + 1] = uv[i * 2 + 1] / 65535 * 1.5 - .25; } }
      tris(Z.ht, at0, !L); } part.headI[1] = io; }
  // the body: in the colour of the skin, or with a pale front, or feet of another colour
  { const sh = get(b.shade), fy = at.shinL[1] * .72; part.body = [o, o + 2 * m]; part.bodyI = [io, 0]; for (const L of [1, 0]) { const sd = L ? 1 : -1, jid = b.joints.map(k => ix[nameL(k, L)]), at0 = o; for (let i = 0; i < m; i++, o++) { const q = i * 3, u = o * 3, w = o * 4, y = bp[q + 1]; P[u] = bp[q] * sd; P[u + 1] = y; P[u + 2] = bp[q + 2]; N[u] = bn[q] * sd * 127; N[u + 1] = bn[q + 1] * 127; N[u + 2] = bn[q + 2] * 127; const c = footc && y < fy ? footc : bodyc; UV[o * 2] = Z.bu[i * 2]; UV[o * 2 + 1] = Z.bu[i * 2 + 1]; for (let a = 0; a < 3; a++) C[u + a] = cl((.7 + .3 * sh[q + a] / 196) * c[a]);
        SI[w] = jid[bj[i * 2]]; SI[w + 1] = jid[bj[i * 2 + 1]]; SW[w] = 255; SW[w + 2] = bw[i]; } tris(Z.bt, at0, !L); } part.bodyI[1] = io; }
  // the hands, open and closed: only one of each pair is ever shown (the other's joint is shrunk to nothing)
  { const hk = R.hand || 1, a = at.handL, nail = pal[3], cw = R.claws || 0; part.hands = [o, 0]; part.handsI = [io, 0]; hands.forEach((h, g) => { const hp = get(h.pos), hn = get(h.nor), sh = get(h.shade), hw = get(h.w), tp = get(h.tip), l = hp.length / 3; for (const L of [1, 0]) { const s = L ? 'L' : 'R', sd = L ? 1 : -1, j = ix[(g ? 'grip' : 'open') + s], fo = ix['fore' + s], at0 = o; for (let i = 0; i < l; i++, o++) { const q = i * 3, u = o * 3, w = o * 4, t = cw && tp[i] ? (tp[i] / 255) ** 2 * cw : 0; P[u] = (a[0] + hp[q] * K.PS * hk) * sd; P[u + 1] = a[1] + (hp[q + 1] * K.PS - t * .022) * hk; P[u + 2] = a[2] + hp[q + 2] * K.PS * hk; N[u] = hn[q] * sd; N[u + 1] = hn[q + 1]; N[u + 2] = hn[q + 2]; const c2 = Math.min(1, t * 1.6); for (let e = 0; e < 3; e++) C[u + e] = cl(sh[q + e] / 196 * (handc[e] + (nail[e] - handc[e]) * c2)); SI[w] = j; SI[w + 1] = fo; SW[w] = 255; SW[w + 2] = hw[i]; } tris(get(h.tri), at0, !L); } }); part.hands[1] = o; part.handsI[1] = io; }
  // hair, horns and the rest
  part.pieces = []; for (const e of list) { const q = e.q, now = q.mode === 'body' ? BF : HF, bod = q.mode === 'body', o0 = o, i0 = io, jm = q.joints.map(j => ix[j] ?? ix.head), sz = R.fsize?.[e.grp] || 1, tu = (R.fturn?.[e.grp] || 0) * .40, skinB = q.mode === 'skin' && !bod ? new Float32Array(q.n * 3) : null, co = q.beard ? beard : null, dk = e.grp === null ? .05 : 0;
    for (let i = 0; i < q.n; i++, o++) { const a = i * 3, u = o * 3, w = o * 4; let x = q.P[a], y = q.P[a + 1], z = q.P[a + 2], nx = q.N[a], ny = q.N[a + 1], nz = q.N[a + 2];
      if (skinB) { let bx = 0, by = 0, bz = 0; for (let k = 0; k < 3; k++) { const v = q.I[a + k] * 3, t = q.W[a + k]; x += (now[v] - q.host[v]) * t; y += (now[v + 1] - q.host[v + 1]) * t; z += (now[v + 2] - q.host[v + 2]) * t; bx += now[v] * t; by += now[v + 1] * t; bz += now[v + 2] * t; } skinB[a] = bx * hs; skinB[a + 1] = by * hs + up; skinB[a + 2] = bz * hs + hz; }
      else { const r = q.roots[q.rid[i]], g = e.root[q.rid[i]]; x = (x - r.p[0]) * sz; y = (y - r.p[1]) * sz; z = (z - r.p[2]) * sz; if (tu && Math.abs(r.p[0]) > .03) { const t = tu * Math.sign(r.p[0]), c = Math.cos(t), s = Math.sin(t), x1 = x * c - y * s, n1 = nx * c - ny * s; y = x * s + y * c; x = x1; ny = nx * s + ny * c; nx = n1; } x += g[0]; y += g[1]; z += g[2]; }
      if (!bod) { x *= hs; y = y * hs + up; z = z * hs + hz; } P[u] = x; P[u + 1] = y; P[u + 2] = z; N[u] = nx * 127; N[u + 1] = ny * 127; N[u + 2] = nz * 127; const rl = q.role ? q.role[i] : q.rl, c = co || pal[rl]; for (let k = 0; k < 3; k++) C[u + k] = cl((q.one ? q.sh[i] : q.sh[a + k]) / 196 * c[k]); SI[w] = jm[q.j ? q.j[i] : 0]; SW[w] = 255; if (q.cloth) SW[w + 1] = q.cloth[i]; else if (q.tw) SW[w + 1] = q.joints[0] === 'tail' ? q.tw[i] * .55 : 0;  }
    tris(q.F, o0, false); part.pieces.push({ name: q.name, grp: e.grp, hair: e.grp === null, v: [o0, o], i: [i0, io], skinB, I: q.I, beard: q.beard, bod, rid: q.rid, roots: q.roots }); }
  const fit = names.map(k => k === 'jaw' ? 'head' : k), dom = SI.filter((_, i) => i % 4 === 0);
  return { P, N, C, SI, SW, UV, index: IX, J: dom, names, fit, joints, seat: at.pelvis[1] - .080, hs, marks: mk, R, headJoints: Uint8Array.from(names, k => /^(head|jaw|hair|beard|ear|ant)/.test(k) ? 1 : 0), fk: { sid: shapeId(R), BF, HF, BN: both(bn, m), hs, up, hz, at, hand: R.hand || 1, part, skin, m, f, n } }; }

// ---------- what is drawn on the face, as the shader wants it (toon.js, drawnFace) ----------
// Lengths are in head heights on the plain head, where the middle of an eye always lies at (.150, .425) and the mouth at .180: the shared corners
// carry the drawing to where this people has its eyes. D holds what a person's own choices change, each from -1 to 1 (0: as their people have it).
const V4 = ['uE1', 'uE2', 'uE3', 'uE4', 'uE5', 'uE6', 'uE7', 'uB1', 'uB2', 'uM1', 'uM2', 'uM3', 'uF1'], C3 = ['uEi', 'uEw', 'uEk', 'uEt', 'uBc', 'uMk', 'uMl', 'uFb'];
export function lookOf(R) { const kd = K.kin[R.kin], u = {}; for (const k of [...V4, ...C3]) u[k] = [...((R.fem && kd.f?.[k]) || kd.m[k])]; const D = R.draw || {}, C = R.col, g = (v, lo, hi) => v > 0 ? 1 + v * (hi - 1) : 1 + v * (1 - lo), d = k => D[k] || 0, dark = (c, k) => c.map(v => v * k);
  // eyes
  const E = u.uE1, sz = g(d('eye'), .74, 1.26); E[2] *= sz * g(d('eyew'), .80, 1.22); E[3] *= sz * g(d('eyeh'), .66, 1.30); E[0] += d('eyex') * .022; E[1] += d('eyey') * .030; u.uE2[0] += d('tilt') * .22; u.uE2[1] += d('corner') * .22; u.uE2[3] *= 1 - Math.max(0, d('hood')) * .42; if (d('hood') < 0) E[3] *= 1 - d('hood') * .10;
  const T = u.uE4, ir = g(d('iris'), .70, 1.28), pu = g(d('pupil'), .45, 1.45); T[0] *= sz * ir; T[1] *= sz * ir; if (T[2]) { T[2] = Math.min(.94, T[2] * pu); T[3] = Math.min(.94, T[3] * pu); if (D.shape) { const q = { round: [.56, .60], tall: [.46, .70], slit: [.20, .80], wide: [.74, .30], small: [.30, .34], none: [0, 0] }[D.shape]; if (q) { T[2] = q[0]; T[3] = q[1]; } } } u.uE5[2] *= g(d('glint'), .3, 1.4); u.uE3[2] *= g(d('lash'), .35, 1.9); u.uE3[3] = Math.max(0, u.uE3[3] + d('wing') * .34);
  if (C.iris != null) { const c = rgb(C.iris); if (kd.m.uE4[2]) u.uEi = c; else if (kd.m.uE6[2] && kd.m.uE4[0]) { if (kd.m.uE6[0] && kd.m.uEw[0] + kd.m.uEw[1] > .5) u.uEw = c; else u.uEt = c; } else u.uEw = c; } if (C.white != null && kd.m.uE4[2]) u.uEw = rgb(C.white); if (D.glow != null) u.uE6[3] = D.glow;
  // brows
  const B = u.uB1, Q = u.uB2; if (B[3] > 0) { B[1] += d('browy') * .034; B[2] *= g(d('browl'), .62, 1.30); B[3] *= g(d('browt'), .28, 2.3); B[0] += d('browx') * .026; Q[0] += d('arch') * .034; Q[1] += d('browa') * .20; Q[2] *= g(-d('taper'), .5, 1.9); u.uBc = rgb(C.brow ?? (R.hairy ? dark(rgb(C.hair), .62) : u.uBc)); if (D.brows === 0) B[3] = 0; }
  // the mouth, the cheeks
  { const s = rgb(C.skin), lum = s[0] * .3 + s[1] * .59 + s[2] * .11; if (R.set && !kd.m.uM3[0]) u.uMk = lum > .33 ? [s[0] * .40, s[1] * .26, s[2] * .30] : [.45 + s[0] * .5, .30 + s[1] * .4, .36 + s[2] * .4]; if (C.mouth != null) u.uMk = rgb(C.mouth); }
  const M = u.uM1, L = u.uM2; M[0] += d('mouthy') * .026; M[1] *= g(d('mouthw'), .58, 1.50); M[2] += d('smile') * .020; L[0] *= g(d('mouthl'), .5, 1.8); if (D.lips != null) L[1] = D.lips; if (D.teeth) L[2] = 1; if (C.lips != null) u.uMl = rgb(C.lips); if (D.blush != null) u.uF1[3] = D.blush; if (C.blush != null) { const c = rgb(C.blush), s = rgb(C.skin); u.uFb = c.map((v, i) => v / Math.max(.06, s[i])); }
  return u; }
export function paintOf(R) { const p = { stubble: 0, freckle: 0, age: 0, roots: 0, ...R.paint }, C = R.col, sk = rgb(C.skin), deep = (k, w) => sk.map((v, i) => v * k * w[i]), hair = rgb(C.beard ?? C.hair), under = k => R.under?.[k] ? [...rgb(R.under[k]), R.under[k + 'On'] ? 2 : 1] : [0, 0, 0, 0];
  return { b: PT.b, c: coatOf(R.kin), d: markOf(R.war?.i ?? null, R.scar?.i ?? null), t: [p.stubble, p.freckle, p.age, p.roots], sc: [R.scar ? R.scar.k ?? 1 : 0, R.coat ?? 1], w: [...rgb(R.war?.c ?? 0x7a2a26), R.war ? R.war.k ?? 1 : 0], sh: R.shadow ? [...rgb(R.shadow.c), R.shadow.k ?? .8] : [0, 0, 0, 0], be: C.belly == null ? [0, 0, 0, 0] : [...rgb(C.belly), 1], ua: under('legs'), ub: under('chest'),
    c3: { uCa: rgb(C.ca ?? C.skin), uCb: rgb(C.cb ?? C.skin), uCc: rgb(C.cc ?? C.skin), uRoot: rgb(C.hair).map(v => v * .80), uSt: sk.map((v, i) => v * .74 + hair[i] * .14), uFr: deep(.72, [1.02, .86, .76]), uAg: deep(.66, [1.02, .84, .80]), uSr: sk.map((v, i) => v * .62 + [.30, .16, .17][i]) }, look: lookOf(R) }; }

// new numbers for a face that is already there: what is only drawn can change without a new body
export function repaint(m, R) { const p = paintOf(R), u = m.mat.uniforms, put = (k, v) => { if (u[k]?.value?.fromArray) u[k].value.fromArray(v); }; u.uPb.value = p.b; u.uPc.value = p.c; u.uPd.value = p.d; put('uPt', p.t); put('uWa', p.w); put('uSh', p.sh); put('uSc', p.sc); for (const k in p.c3) put(k, p.c3[k]); for (const k in p.look) put(k, p.look[k]); m.folk.draw = p.look; }

// ---------- on the game's bones ----------
export function folkBody(R, B) { const T = makeFolk(R), bone = (p, v) => { const o = new THREE.Group(); o.position.copy(v); p.add(o); return o; };
  for (const n in T.joints) if (B[n]) { const j = T.joints[n], p = j.parent ? T.joints[j.parent].w : null; B[n].position.copy(p ? j.w.clone().sub(p) : j.w); }
  const extra = {}; for (const n of T.names) if (!B[n]) { const j = T.joints[n]; extra[n] = bone(B[j.parent] || extra[j.parent], j.w.clone().sub(T.joints[j.parent].w)); extra[n].userData.p0 = extra[n].position.clone(); }
  return { ...T, bones: T.J, bOf: n => B[n] || extra[n], extra, folk: { fk: T.fk, hs: T.hs, f: { jaw: 0, smile: 0, lid: 0, by: 0, ba: 0, glad: 0 }, t: { jaw: 0, smile: 0, lid: 0, by: 0, ba: 0, glad: 0 }, seat: T.seat, look: [0, 0], t0: Math.random() * 9, kin: R.kin, draw: lookOf(R) } }; }

// ---------- the face ----------
// jaw: how far open; smile: the corners of the mouth, up or down; lid: 1 is shut; by: brows up; ba: brows drawn together and down (angry) or up in the middle (hurt); glad: the lower lids pushed up
const MOOD = { open: [0, 0, 0, 0, 0, 0], shut: [0, 0, 1, 0, 0, 0], happy: [.10, 1, .06, .35, 0, .8], angry: [.08, -.6, .10, -.5, 1, .1], hurt: [.45, -.9, .55, .2, -1, .3], talk1: [.38, .1, 0, .1, 0, 0], talk2: [.85, .1, 0, .3, 0, 0], sleep: [.06, 0, 1, 0, 0, 0], sad: [0, -.8, .22, 0, -.9, 0] };
export function folkFace(m, name) { const F = m.folk; if (m.pose.frame === name) return; m.pose.frame = name; const a = MOOD[name] || MOOD.open; F.t = { jaw: a[0], smile: a[1], lid: a[2], by: a[3], ba: a[4], glad: a[5] }; }
const JAW = { quetzal: .40, kobold: .22, trollkin: .10 };
export function folkTick(m, dt, st = {}) { { const g = m.folk.grip, c = !!(st.fight || st.ride || st.hold && st.hold !== 'c'); if (g && c !== !!m.folk.shut) { m.folk.shut = c; folkHands(m, g[0] || c, g[1] || c); } }      // empty hands close to fight and round the reins
  const F = m.folk, E = m.extra, f = F.f, t = F.t, k = 1 - Math.exp(-16 * dt), kl = 1 - Math.exp(-34 * dt); for (const q in f) f[q] += (t[q] - f[q]) * (q === 'lid' ? kl : k); F.t0 += dt; const T = F.t0;
  E.jaw.rotation.x = f.jaw * (JAW[F.kin] || .07); const eye = F.look; let ax = 0, ay = 0; if (st.look && !st.act) ax = Math.max(-.32, Math.min(.32, st.look * .5)); else { F.gt = (F.gt ?? 1) - dt; if (F.gt < 0) { F.gt = .8 + Math.random() * 2.8; const r = Math.random() < .5; F.gx = r ? 0 : (Math.random() - .5) * .42; F.gy = r ? 0 : (Math.random() - .5) * .14; } if (!st.talk && !F.still) { ax = F.gx || 0; ay = F.gy || 0; } } const ke = 1 - Math.exp(-22 * dt); eye[0] += (ax - eye[0]) * ke; eye[1] += (ay - eye[1]) * ke;
  // the drawing: blinks, looks, moods, talk
  const u = m.mat?.uniforms; if (u?.uE1) { const D = F.draw, e = D.uE1, room = e[2] * .42; u.uE2.value.w = D.uE2[3] * (1 - Math.min(1, f.lid)); u.uE3.value.x = Math.min(.6, D.uE3[0] + .42 * f.glad); u.uE3.value.y = D.uE3[1] + f.ba * .34; u.uE5.value.x = Math.max(-room, Math.min(room, D.uE5[0] + eye[0] * .085)); u.uE5.value.y = D.uE5[1] - eye[1] * .10;
    if (D.uB1[3]) { u.uB1.value.y = D.uB1[1] + f.by * .030 - Math.max(0, f.ba) * .014 - f.lid * .006; u.uB1.value.x = D.uB1[0] - Math.max(0, f.ba) * .014; u.uB2.value.y = D.uB2[1] + f.ba * .15; }
    const M = D.uM1; u.uM1.value.set(M[0], M[1] * (1 - .28 * f.jaw + .10 * Math.max(0, f.smile)), M[2] + f.smile * .017, M[3] + f.jaw * .062); }
  for (const s of ['L', 'R']) { const sd = s === 'L' ? 1 : -1;
    if (E['ear' + s]) { const w = F.kin === 'axolotl' ? .10 * Math.sin(T * 1.7 + sd) : .05 * Math.sin(T * .9 + sd * .6) + (Math.sin(T * .53 + sd * 2) > .985 ? .16 * Math.sin(T * 40) : 0); E['ear' + s].rotation.set(0, 0, w * sd - f.ba * .10 * sd); } if (E['ant' + s]) E['ant' + s].rotation.set(.10 * Math.sin(T * 2.1 + sd * .7), 0, .08 * Math.sin(T * 1.6 + sd));
    const fly = st.air || (st.speed || 0) > 3.2; if (E['wing' + s]) { const bee = F.kin === 'bee', a = bee ? .10 + (fly ? .55 * Math.sin(T * 60) : .05 * Math.sin(T * 3)) : .12 * Math.sin(T * 1.4) + (fly ? .5 * Math.sin(T * 9) : 0); E['wing' + s].rotation.set(0, a * sd, 0); if (E['wingb' + s]) E['wingb' + s].rotation.set(0, a * .8 * sd, 0); } }
  if (E.tail) { const v = Math.min(1, (st.speed || 0) / 5); E.tail.rotation.set(-.25 * v + .05 * Math.sin(T * 1.3) + (st.sit ? -.9 : 0), .16 * Math.sin(T * 1.9) + .10 * v * Math.sin(T * 8), 0); } if (E.key) E.key.rotation.z = T * (1.2 + (st.speed || 0) * .8); }
// which hands are closed round something
export function folkHands(m, r, l) { const E = m.extra; for (const [s, c] of [['R', r], ['L', l]]) { E['grip' + s].scale.setScalar(c ? 1 : 1e-4); E['open' + s].scale.setScalar(c ? 1e-4 : 1); } }
X.folkTest = { get K() { return K; }, loadFolk, makeFolk, folkReady, pieceOf, UNDERHAT }; export { UNDERHAT };
