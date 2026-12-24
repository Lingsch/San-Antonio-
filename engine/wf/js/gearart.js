// The HD food, weapons and shields, modelled in Blender (sources: wayfarer-art, art/studies/gear-hd-16 and armoury-18).
// Two packed files, fetched alongside the title. Everything in gearlist.js has a file of its own in art/gear/x, and every
// small object in goodslist.js one in art/gear/g, fetched the first time anyone asks for it. Until they land, or if they never do, callers keep their simple shapes.
// Each corner carries a zone: 0 metal or shield face, 1 grip or rim, 2 trim, 3 stone take the item's own colours; 255 is painted as modelled.
import * as THREE from './three.js';
import { GEARX } from './gearlist.js';
import { GOODS } from './goodslist.js';
import { unzip, openPacked } from './packed.js';

const head = {}, waiting = [], cache = new Map(); let settled = false;
const asked = new Set(), ARTV = 1;
const load = f => (typeof window === 'undefined' ? Promise.reject(Error('no window')) : fetch(new URL('../art/gear/' + f, import.meta.url)))
  .then(r => { if (!r.ok) throw Error('gear art ' + r.status); return r.arrayBuffer(); })
  .then(b => { const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    for (const k in h) head[k] = { d: h[k], buf: b, base: 4 + n }; flush(); return true; })
  .catch(() => false);
// Each waiting call names the model it wants, and runs when the file holding it lands.
function flush() { for (let i = waiting.length - 1; i >= 0; i--) if (head[waiting[i][0]]) { const [, f] = waiting.splice(i, 1)[0]; try { f(); } catch (e) { console.warn('gear art', e); } } }
// Weapons and everyday goods first, then the rest of the larder and the tools.
export const gearReady = Promise.resolve(false); settled = true; waiting.length = 0;      // these games bring their own things (art/, things/), so Wayfarer's gear stays at home
const own = id => GEARX.has(id) || GOODS.has(id);
export const hasGear = id => !!head[id];
// the model an item is drawn with: its own, or for a spell the book or scroll of its school and rank
const ALSO = { wicklamp: 'wicklamp0', x_broom: 'broom', x_tincrown: '' };
export const goodsOf = (id, it, sp) => GOODS.has(id) ? id : id in ALSO ? ALSO[id] : sp && (it.type === 'scroll' || it.type === 'book') ? `${it.type === 'scroll' ? 'scroll' : 'tome'}_${sp.sch}_${sp.tier}` : it?.key && !GEARX.has(id) ? 'z_key' : id;
export const whenGear = (id, f) => { if (head[id]) f(); else if (own(id)) { waiting.push([id, f]); ask(id); } else if (!settled) waiting.push([id, f]); };
// one design at a time; a file that will not come is let go, and asked for again another day
function ask(id) { if (asked.has(id)) return; asked.add(id); (GOODS.has(id) ? loadGood(id) : load('x/' + id + '.bin?v=' + ARTV)).then(ok => { if (ok) return; asked.delete(id); for (let i = waiting.length - 1; i >= 0; i--) if (waiting[i][0] === id) waiting.splice(i, 1); }); }
const loadGood = id => fetch(new URL('../art/gear/g/' + id + '.bin?v=' + ARTV, import.meta.url)).then(r => { if (!r.ok) throw Error('goods art ' + r.status); return r.arrayBuffer(); }).then(unzip).then(b => { head[id] = { s: openPacked(b) }; flush(); return true; }).catch(() => false);
// the pieces the spell effects are built from (spellart.js), all in one squeezed file
export const loadPieces = () => fetch(new URL('../art/fx/pieces.bin?v=1', import.meta.url)).then(r => { if (!r.ok) throw Error('spell art ' + r.status); return r.arrayBuffer(); }).then(unzip).then(b => { const buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); for (const k in h) head[k] = { d: h[k], buf, base: 4 + n }; return true; }).catch(e => { console.warn('spell art', e?.message); return false; });
const RUST = 0x8a6a52;

export function gearGeometry(id, tints = []) {
  const at = head[id]; if (!at) return null;
  const key = id + ':' + tints.join(), hit = cache.get(key); if (hit) return hit;
  let lo, sz, nv, q, ix, n8, c8, z; if (at.s) ({ lo, sz, nv, q, ix, n: n8, c: c8, z } = at.s); else { const { d, buf, base } = at, o = base + d[4], o2 = o + d[2] * 6 + d[3] * 2; [lo, sz, nv] = d; q = new Uint16Array(buf, o, nv * 3); ix = new Uint16Array(buf, o + nv * 6, d[3]); n8 = new Int8Array(buf, o2, nv * 3); c8 = new Uint8Array(buf, o2 + nv * 3, nv * 3); z = new Uint8Array(buf, o2 + nv * 6, nv); }
  const P = new Float32Array(nv * 3), C = new Float32Array(nv * 3), col = tints.map(h => new THREE.Color(h).toArray()), rusty = tints[0] === RUST;
  for (let i = 0; i < nv; i++) { const a = i * 3, t = z[i] < 255 ? col[z[i]] || [1, 1, 1] : null;
    for (let k = 0; k < 3; k++) P[a + k] = lo[k] + q[a + k] / 65535 * sz[k];
    let r = 1, g = 1, b = 1;
    if (rusty && z[i] === 0) { const s = Math.sin(P[a] * 91 + P[a + 1] * 47) + Math.sin(P[a + 1] * 83 - P[a + 2] * 120 + 1.7) + Math.sin(P[a] * 160 + 4); if (s > .5) { r = 1.18; g = .86; b = .62; } else if (s < -.9) { r = .92; g = 1.1; b = 1.28; } }      // rust in patches, bare iron between
    for (let k = 0; k < 3; k++) C[a + k] = t ? Math.min(1, t[k] * c8[a + k] / 127.5 * (k ? k === 1 ? g : b : r)) : c8[a + k] / 255; }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(n8, 3, true)); G.setAttribute('color', new THREE.BufferAttribute(C, 3));
  G.setIndex(new THREE.BufferAttribute(ix, 1)); G.computeBoundingSphere(); G.computeBoundingBox(); cache.set(key, G); return G;
}
// A mesh in the HD model, or in `plain()` until the art is here.
export function gearMesh(id, tints, mat, plain) {
  const g = gearGeometry(id, tints); if (g) return new THREE.Mesh(g, mat);
  const m = plain(); whenGear(id, () => { m.geometry.dispose(); m.geometry = gearGeometry(id, tints); }); return m;
}
