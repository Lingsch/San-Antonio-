// Wayfarer: every texture in the game is painted here, in code, at load. Nothing is downloaded.
// 1) the surface set: a stack of tiling 256px paintings (kept pale, so the vertex colour tints them)
// 2) faces: eyes, brows and mouths painted per character, eight expressions each
// 3) the effect sheet (puffs, sparks, slashes, notes), clouds and the soft ground shadow
import * as THREE from './three.js';
import { mulberry32, TAU } from './core.js';

const SZ = 256;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const g8 = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };
// draw something at all nine wrap offsets so the tile repeats without a seam
function wrap(g, x, y, r, fn) { for (const ox of [-SZ, 0, SZ]) for (const oy of [-SZ, 0, SZ]) { if (x + ox + r < 0 || x + ox - r > SZ || y + oy + r < 0 || y + oy - r > SZ) continue; g.save(); g.translate(x + ox, y + oy); fn(); g.restore(); } }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// What walls, roofs, floors and furniture are covered with. Each is a square modelled in Blender and photographed straight on (art branch,
// art/studies/armoury-18, g_wall.py): what colour every part is, and which way it leans. ground.js fetches them; until they come, plain colour.
export const SURF = ['grass', 'dirt', 'rock', 'cobble', 'plaster', 'stone', 'planks', 'shingle', 'thatch', 'window', 'door', 'bark', 'leaf', 'cloth', 'metal', 'flag', 'crypt', 'crops', 'floorwood', 'books', 'crate', 'rug', 'cave', 'ash', 'timber', 'hewn', 'forged', 'weave'];
export const TILE = {};
SURF.forEach((n, i) => { TILE[n] = i; });
export function buildSurfaceSet(small) {
  const S = small ? 256 : 512, n = SURF.length, mk = (v, rg) => { const d = new Uint8Array(S * S * (rg ? 2 : 4) * n).fill(v), t = new THREE.DataArrayTexture(d, S, S, n); t.format = rg ? THREE.RGFormat : THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = small ? 2 : 4; t.needsUpdate = true; return t; };
  return [mk(112), mk(128, true)];
}

// ---------- faces ----------
// f: { kind:'human'|'varr'|'grael'|'sallow'|'skull'|'risen'|'sack'|'wraith', iris, lid (0 round..1 heavy), eye (size mul), brow (angle, - stern + worried), browCol,
//      browW, mouth (smile -1..1), blush, freckles, old, scar, gap (eye spacing mul), lash }
const FW = 128;
function eye(g, x, y, f, st, side) {
  const s = f.eye || 1, rx = 14.5 * s, ry = (f.kind === 'human' || f.kind === 'sallow' ? 14.6 : 18) * s * (1 - (f.lid || 0) * .25);
  if (st === 'shut' || st === 'happy') { g.strokeStyle = '#1b1210'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); if (st === 'happy') g.arc(x, y + 4, rx * .9, Math.PI * 1.12, Math.PI * 1.88); else g.arc(x, y - 6, rx * .9, Math.PI * .15, Math.PI * .85); g.stroke(); return; }
  if (st === 'hurt') { g.strokeStyle = '#1b1210'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - rx * .8 * side, y - 6); g.lineTo(x + rx * .6 * side, y); g.lineTo(x - rx * .8 * side, y + 6); g.stroke(); return; }
  const sq = st === 'angry' ? .78 : 1;
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, rx, ry * sq, 0, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.ellipse(x, y, rx, ry * sq, 0, 0, TAU); g.clip();
  // the iris is not painted: the white is marked (alpha three-quarters) and the face shader draws the iris inside the mark, wherever the eyes are looking
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, rx, ry * sq, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  // heavy lid
  const lid = (f.lid || 0) * ry * .7 + (st === 'angry' ? ry * .25 : 0); if (lid > 0) { g.fillStyle = f.skinDark || '#c98f6a'; g.fillRect(x - rx - 2, y - ry * sq - 2, rx * 2 + 4, lid + 2); }
  g.restore();
  g.strokeStyle = '#1b1210'; g.lineCap = 'round'; g.lineWidth = 4.4; g.beginPath(); g.ellipse(x, y + ((f.lid || 0) * ry * .5), rx + .5, ry * sq + .5 - (f.lid || 0) * ry * .4, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  if (f.lash) { g.lineWidth = 3; g.beginPath(); g.moveTo(x - (rx + 1) * side, y - ry * .35); g.lineTo(x - (rx + 7) * side, y - ry * .7); g.stroke(); }
  g.lineWidth = 1.6; g.strokeStyle = 'rgba(27,18,16,.45)'; g.beginPath(); g.ellipse(x, y, rx, ry * sq, 0, Math.PI * .2, Math.PI * .8); g.stroke();
}
function mouth(g, y, f, st) {
  const sm = f.mouth ?? .3, w = 13; g.lineCap = 'round';
  if (st === 'talk1' || st === 'talk2' || st === 'angry' || st === 'hurt') { const h = st === 'talk1' ? 5 : st === 'talk2' ? 9 : st === 'angry' ? 8 : 10, ww = st === 'angry' ? 14 : 9;
    g.fillStyle = '#5a1a1c'; g.beginPath(); g.ellipse(64, y + 2, ww, h, 0, 0, TAU); g.fill();
    if (st === 'angry') { g.fillStyle = '#fff'; g.fillRect(64 - ww * .7, y - h * .7 + 2, ww * 1.4, 3.5); } else { g.fillStyle = '#d9727a'; g.beginPath(); g.ellipse(64, y + 2 + h * .5, ww * .6, h * .4, 0, 0, TAU); g.fill(); }
    g.strokeStyle = '#1b1210'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(64, y + 2, ww, h, 0, 0, TAU); g.stroke(); return; }
  if (st === 'happy') { g.fillStyle = '#5a1a1c'; g.beginPath(); g.moveTo(64 - 15, y - 2); g.quadraticCurveTo(64, y + 20, 64 + 15, y - 2); g.closePath(); g.fill(); g.strokeStyle = '#1b1210'; g.lineWidth = 2.4; g.stroke(); return; }
  g.strokeStyle = '#3a1c16'; g.lineWidth = 3; g.beginPath(); g.moveTo(64 - w, y - sm * 3); g.quadraticCurveTo(64, y + sm * 9, 64 + w, y - sm * 3); g.stroke();
}
function brow(g, x, y, f, st, side) {
  let a = (f.brow || 0) + (st === 'angry' ? -.45 : st === 'hurt' ? .4 : st === 'happy' ? .12 : 0); const w = 15 * (f.eye || 1), th = (f.browW || 5.5);
  g.strokeStyle = f.browCol || '#4a2f1c'; g.lineWidth = th; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w * side, y + a * 11); g.quadraticCurveTo(x, y - 5, x + w * side, y - a * 9); g.stroke();
}
const STATES = ['open', 'shut', 'talk1', 'talk2', 'angry', 'hurt', 'happy', 'shut'];
const faceCache = new Map();
export function faceTex(f) {
  const key = JSON.stringify(f); if (faceCache.has(key)) return faceCache.get(key);
  const c = cv(FW * 4, FW * 2), g = c.getContext('2d');
  STATES.forEach((st, i) => {
    g.save(); g.translate((i % 4) * FW, Math.floor(i / 4) * FW); g.beginPath(); g.rect(0, 0, FW, FW); g.clip();
    g.fillStyle = f.skin || '#e8b48c'; g.fillRect(0, 0, FW, FW);
    const gap = 27.5 * (f.gap || 1), ey = 57, k = f.kind || 'human';
    if (k === 'skull') { g.fillStyle = '#0c0a10'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * 24, 54, 14, 16, 0, 0, TAU); g.fill(); g.fillStyle = f.iris || '#9cf2ff'; g.beginPath(); g.arc(64 + s * 24, 56, st === 'shut' ? 1.5 : 4.5, 0, TAU); g.fill(); g.fillStyle = '#0c0a10'; }
      g.beginPath(); g.moveTo(64, 74); g.lineTo(58, 88); g.lineTo(70, 88); g.fill(); g.fillRect(40, 100, 48, st.startsWith('talk') || st === 'angry' ? 15 : 9); g.fillStyle = '#efe8d4'; for (let t = 0; t < 6; t++) g.fillRect(42 + t * 8, 100, 5.5, 9); }
    else if (k === 'wraith') { g.fillStyle = f.iris || '#b8f4ff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * 20, 58, 9, st === 'shut' ? 2 : st === 'angry' ? 5 : 7, s * -.25, 0, TAU); g.fill(); } }
    else if (k === 'sack') { g.strokeStyle = '#2a1c12'; g.lineWidth = 5; g.lineCap = 'round'; for (const s of [-1, 1]) { g.fillStyle = '#1c1410'; g.beginPath(); g.arc(64 + s * 24, 56, 10, 0, TAU); g.fill(); g.strokeStyle = '#d8c9a0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(64 + s * 24 - 5, 51); g.lineTo(64 + s * 24 + 5, 61); g.moveTo(64 + s * 24 + 5, 51); g.lineTo(64 + s * 24 - 5, 61); g.stroke(); }
      g.strokeStyle = '#2a1c12'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(36, 98); for (let t = 1; t <= 8; t++) g.lineTo(36 + t * 7, 98 + (t % 2 ? 9 : 0) * (st === 'angry' ? 1.6 : 1)); g.stroke(); }
    else if (k === 'grael') { for (const s of [-1, 1]) { g.fillStyle = '#3a1808'; rrect(g, 64 + s * 24 - 13, 46, 26, 18, 6); g.fill(); g.fillStyle = f.iris || '#ffb040'; const h = st === 'shut' ? 3 : st === 'angry' ? 8 : 12; rrect(g, 64 + s * 24 - 10, 55 - h / 2, 20, h, 4); g.fill(); g.fillStyle = '#fff6c8'; rrect(g, 64 + s * 24 - 5, 55 - h / 4, 10, h / 2, 2); g.fill(); }
      g.strokeStyle = '#2c2622'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, 100); g.lineTo(58, 97 + (st.startsWith('talk') ? 6 : 0)); g.lineTo(70, 101); g.lineTo(82, 98); g.stroke(); }
    else {
      if (k === 'sallow' || k === 'risen') { g.fillStyle = k === 'risen' ? 'rgba(40,50,30,.5)' : 'rgba(70,60,100,.38)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * gap, ey + 2, 22, 25, 0, 0, TAU); g.fill(); } }
      if (f.blush) { g.fillStyle = 'rgba(240,110,110,.32)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * (gap + 9), 84, 11, 7, 0, 0, TAU); g.fill(); } }
      if (f.old) { g.strokeStyle = 'rgba(60,30,20,.35)'; g.lineWidth = 1.8; for (const s of [-1, 1]) { g.beginPath(); g.arc(64 + s * (gap + 2), ey + 14, 12, Math.PI * .25, Math.PI * .75); g.stroke(); g.beginPath(); g.moveTo(64 + s * 15, 80); g.quadraticCurveTo(64 + s * 22, 92, 64 + s * 18, 104); g.stroke(); } }
      if (f.freckles) { g.fillStyle = 'rgba(150,80,40,.55)'; for (const [dx, dy] of [[-30, 80], [-24, 84], [-35, 86], [30, 80], [24, 84], [35, 86], [-28, 89], [28, 89]]) { g.beginPath(); g.arc(64 + dx, dy, 1.6, 0, TAU); g.fill(); } }
      const es = st === 'open' || st === 'talk1' || st === 'talk2' ? 'open' : st;
      eye(g, 64 - gap, ey, f, es, 1); eye(g, 64 + gap, ey, f, es, -1);
      brow(g, 64 - gap, ey - 24 * (f.eye || 1), f, st, 1); brow(g, 64 + gap, ey - 24 * (f.eye || 1), f, st, -1);
      if (k !== 'varr') { if (k === 'sallow') { g.strokeStyle = '#3a3448'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(50, 100); g.lineTo(78, 100); g.stroke(); if (st.startsWith('talk') || st === 'angry' || st === 'hurt') mouth(g, 100, f, st); else for (let t = 0; t < 4; t++) { g.beginPath(); g.moveTo(54 + t * 7, 96); g.lineTo(54 + t * 7, 104); g.stroke(); } } else mouth(g, 99, f, st); }
      if (f.scar) { g.strokeStyle = 'rgba(150,60,60,.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(88, 34); g.lineTo(98, 78); g.stroke(); }
      if (f.stubble) { g.fillStyle = 'rgba(40,30,25,.3)'; for (let t = 0; t < 46; t++) { const a = Math.PI * (.08 + .84 * ((t * 37) % 46) / 46), rr = 30 + (t * 13 % 9); g.fillRect(64 + Math.cos(a) * rr * 1.2, 92 + Math.sin(a) * rr * .42, 1.6, 1.6); } }
    }
    g.restore();
  });
  const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  { const k = f.kind || 'human'; if (!['skull', 'wraith', 'sack', 'grael'].includes(k)) { const s = f.eye || 1, rx = 14.5 * s, ry = (f.kind === 'human' || f.kind === 'sallow' ? 14.6 : 18) * s * (1 - (f.lid || 0) * .25); tex.eyes = { p: [27.5 * (f.gap || 1) / FW, 1 - 58.5 / FW, rx * .68 / FW, ry * .74 / FW], iris: f.iris || '#3d7a3a', pup: k === 'varr' ? [.29, .81] : k === 'human' ? [.78,.8] : [.56, .62], go: (rx - rx * .68) / FW }; } }
  faceCache.set(key, tex); return tex;
}
export const FACE_FRAME = { open: 0, shut: 1, talk1: 2, talk2: 3, angry: 4, hurt: 5, happy: 6, sleep: 7 };

// ---------- effects sheet (4x4, 64px) ----------
export const FX = { puff: 0, swirl: 1, star: 2, dot: 3, ring: 4, leaf: 5, flame: 6, note: 7, slash: 8, drop: 9, dust: 10, zed: 11, bang: 12, glow: 13, bone: 14, rune: 15 };
export function fxSheet() {
  const c = cv(256, 256), g = c.getContext('2d'); const at = (i, fn) => { g.save(); g.translate((i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 32); fn(); g.restore(); };
  at(0, () => { g.fillStyle = '#fff'; for (const [x, y, r] of [[0, 2, 19], [-12, -6, 13], [12, -4, 14], [-6, 12, 12], [10, 12, 11]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.fillStyle = 'rgba(190,200,230,.9)'; for (const [x, y, r] of [[4, 8, 12], [-8, 14, 8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
  at(1, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,110,160,.95)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 9.5; a += .2) { const r = 2 + a * 2.3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); });
  at(2, () => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 28; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
  at(3, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); });
  at(4, () => { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke(); });
  at(5, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(0, -18, 22, 0); g.quadraticCurveTo(0, 18, -22, 0); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.stroke(); });
  at(6, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -28); g.quadraticCurveTo(22, -2, 13, 16); g.quadraticCurveTo(0, 30, -13, 16); g.quadraticCurveTo(-22, -2, 0, -28); g.fill(); g.fillStyle = 'rgba(255,255,255,.0)'; });
  at(7, () => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-8, 16, 10, 7, -.3, 0, TAU); g.fill(); g.fillRect(-1, -22, 5, 38); g.beginPath(); g.moveTo(4, -22); g.quadraticCurveTo(24, -16, 18, 2); g.quadraticCurveTo(16, -10, 4, -10); g.fill(); });
  at(8, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 18, 40, Math.PI * 1.15, Math.PI * 1.85); g.arc(0, 30, 44, Math.PI * 1.78, Math.PI * 1.22, true); g.fill(); });
  at(9, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(18, 6, 0, 20); g.quadraticCurveTo(-18, 6, 0, -24); g.fill(); });
  at(10, () => { g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, r] of [[0, 4, 16], [-12, 0, 10], [12, 2, 11]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
  at(11, () => { g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-16, -18); g.lineTo(16, -18); g.lineTo(-16, 18); g.lineTo(16, 18); g.stroke(); });
  at(12, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-7, -28); g.lineTo(7, -28); g.lineTo(4, 8); g.lineTo(-4, 8); g.fill(); g.beginPath(); g.arc(0, 21, 7, 0, TAU); g.fill(); });
  at(13, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-32, -32, 64, 64); });
  at(14, () => { g.fillStyle = '#fff'; g.save(); g.rotate(.7); g.fillRect(-20, -4, 40, 8); for (const [x, y] of [[-21, -6], [-21, 6], [21, -6], [21, 6]]) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } g.restore(); });
  at(15, () => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 24); g.moveTo(0, -24); g.lineTo(16, -6); g.lineTo(0, 6); g.moveTo(-14, 10); g.lineTo(0, 22); g.stroke(); });
  const tex = new THREE.CanvasTexture(c); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; return tex;
}
// a cloud: heaps of round heads, each lit from above and to the left and blue underneath, on a flat soft base. Every sixth is a high thin one, drawn out by the wind
export function cloudTex(seed) {
  const W = 512, H = 256, c = cv(W, H), g = c.getContext('2d'), r = mulberry32(seed * 7919), hx = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`, done = () => { const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; return tex; };
  if (seed % 6 === 5) { g.lineCap = 'round'; for (let k = 0; k < 46; k++) { const y = 70 + r() * 110, x = 50 + r() * 200, L = 90 + r() * 190, a = .05 + r() * .13, w = 1.5 + r() * 9; g.strokeStyle = `rgba(255,255,255,${a})`; for (const [q, o] of [[w, 1], [w * .5, 1]]) { g.lineWidth = q; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L * .5, y - 16 * r() - 6, Math.min(470, x + L), y - 6 + r() * 14); g.stroke(); } } return done(); }
  const base = 190, half = 148 + r() * 42, tall = 96 + r() * 44, lean = (r() - .5) * .5, L = [], hump = u => Math.pow(Math.max(0, 1 - u * u), .62) * (.62 + .38 * Math.sin(u * 5 + seed) * Math.cos(u * 3.1 + seed * 2)); for (let k = 0; k < 4; k++) { const n = 12 + (r() * 4 | 0); for (let i = 0; i < n; i++) { const u = (i + r() * .8) / n * 2 - 1, h = hump(u - lean * (1 - k / 4)) * tall * (1 - k * .26) * (.72 + r() * .28), q = (17 + r() * 24) * (1.05 - Math.abs(u) * .55) * (1 - k * .06); L.push([256 + u * (half - q * .5) * (1 - (3 - k) * .05), Math.max(q + 10, base - h - q * .2), q, k]); } }
  for (const [x, y, q] of L) { const t = Math.min(1, Math.max(0, (y - (base - tall)) / tall)), a = hx([255, 255, 255], [238, 243, 251], t), b = hx([246, 249, 254], [216, 226, 242], t), d = hx([214, 225, 243], [178, 196, 226], t), G1 = g.createRadialGradient(x - q * .30, y - q * .42, q * .08, x, y, q); G1.addColorStop(0, a); G1.addColorStop(.58, b); G1.addColorStop(1, d); g.fillStyle = G1; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-atop'; let G2 = g.createLinearGradient(0, base - 54, 0, base + 16); G2.addColorStop(0, 'rgba(168,188,224,0)'); G2.addColorStop(1, 'rgba(150,172,214,.80)'); g.fillStyle = G2; g.fillRect(0, 0, W, H); G2 = g.createLinearGradient(120, 40, 380, 200); G2.addColorStop(0, 'rgba(255,252,240,.34)'); G2.addColorStop(.6, 'rgba(255,252,240,0)'); g.fillStyle = G2; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out'; G2 = g.createLinearGradient(0, base - 2, 0, base + 24); G2.addColorStop(0, 'rgba(0,0,0,0)'); G2.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = G2; g.fillRect(0, base - 2, W, H); g.globalCompositeOperation = 'source-over'; return done();
}
export function blobTex() {
  const c = cv(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(.7, 'rgba(0,0,0,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
