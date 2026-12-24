// art/folk.js (Chat 2): everybody the engine makes (Folk.make) wears clothes of today. Nothing to change for whoever asks for a person:
// Motions: f.play(name), f.stop() (art/motion.js has them all).
//   const f = Folk.make(id, { folk: a face from people/look.js, height }, { top, legs, shoes });      f.wear = an outfit by slots (people/look.js, art/outfits.js), at any time
// Far away a person gets lighter by itself. X.noWear = 1 leaves Wayfarer's clothes on.
import * as THREE from '../engine/three.js';
import { G, X } from '../engine/core.js';
import { Folk } from '../engine/folk.js';
import { buildHuman, makeLook, animate, disposeModel, flash } from '../engine/wf/js/chars.js';
import { loadFolk, folkData } from '../engine/wf/js/folk.js';
import { dress, level, tend, fists, THIN } from './people.js';
import { Mover, MOTION } from './motion.js';
import { work } from '../engine/work.js';
// how far somebody is from the eye (they hang in the engine's root, which stands at -G.org)
const away = o => { const e = o.matrixWorld.elements, c = G.eye, q = G.org; return c && q ? Math.hypot(e[12] + q.x - c.x, e[13] + 1 - c.y, e[14] + q.z - c.z) : 0; };
// one heavy thing a frame, whoever is closest first
const line = []; let on = 0; const next = globalThis.requestAnimationFrame || (f => setTimeout(f, 8)), run = async () => { on = 0; if (!line.length) return; let b = 0; line.forEach((j, i) => { j.d = away(j.f.root); if (j.d < line[b].d) b = i; }); const [j] = line.splice(b, 1); try { await j.go(); } catch (e) { console.warn('art: dressing', e?.message || e); } kick(); }, kick = () => { if (!on && line.length) { on = 1; next(run); } };
const soon = (f, go) => { line.push({ f, go, d: 0 }); kick(); };
const TOPS = [0x2f5d7c, 0xa83a32, 0x3f6b46, 0xd9a441, 0x5a4a7a, 0xe9e2d0, 0x39424c, 0x8a4f2a, 0x7fa8b8, 0xc26a4a], LEGS = [0x2b3a55, 0x3a3632, 0x5a5348, 0x23262b, 0x6b5a45, 0x324a6e], SHOES = [0x2a2422, 0xe8e4da, 0x5c3b23];
const plain = (sd, w) => { const at = (l, k) => l[Math.abs((sd >> k) % l.length)]; return { top: { k: at(['tee', 'polo', 'buttonup_short', 'longsleeve'], 2), c: w.top ?? at(TOPS, 3) }, bottom: { k: at(['jeans', 'jeans', 'slacks', 'shorts'], 5), c: w.legs ?? at(LEGS, 7) }, shoes: { k: 'sneakers', c: w.shoes ?? at(SHOES, 11), c2: 0xe8e4da } }; };
const NEAR = [6.5, 17, 42];
export function takeOver() { if (Folk.before) return; THIN.low = !!G.low; const make0 = Folk.before = Folk.make;
  // a hairstyle takes long the first time somebody has it (up to 60 ms): all of them beforehand, one by one, when there is nothing else to do
  loadFolk().then(() => work(function* () { for (const s of folkData()?.styles || []) { X.folkTest?.pieceOf?.(s.k); yield; } }, { order: 9 }));
  Folk.make = function (seed, look = {}, wear = {}) { if (!this.ready || X.noWear) return make0.call(this, seed, look, wear);
    const h = typeof seed === 'string' ? seed : 'sa' + seed, L = makeLook(h, { outfit: 'shirt', ...look, wear: ' ' }), m = buildHuman(L, {}), g = new THREE.Group(), k = look.height ? look.height / (1.72 * L.h) : 1; m.root.scale.multiplyScalar(k); m.root.rotation.y = 0; g.add(m.root); m.root.visible = false; let out = null, due = 0, n = 0, mv = null, asked;
    const f = { root: g, m, k, look: L, flash: v => flash(m, v), dispose() { m.root.userData.gone = 1; const u = m.root.userData; if (u.full) { u.full[0].dispose(); } disposeModel(m); },
      tick(dt, st) { if (n++ % 12 === 0 && !f.close) { const d = away(g) / ((X.folkFar ?? 1) * (G.low ? .55 : 1)), was = m.root.userData.level || 0; let q = NEAR.findIndex(v => d < v); if (q < 0) q = 3; if (q !== was && (q > was || d < NEAR[q] - 1)) level(m, q); } animate(m, dt, st); if (st?.clip !== asked) { asked = st?.clip; asked ? this.play(asked) : this.stop(); } if (mv) mv.tick(dt); if (n % 6 === 0) tend(m); },
      // any motion of art/motion.js on this body: f.play('cook.stir'), f.play('handshake', { done }), f.stop(). Or tick(dt, { clip: 'sweep' }). o: speed, fade, then (what comes next), done
      play(name, o = {}) { if (!MOTION[name]) return false; mv ||= new Mover(m); const c = !!MOTION[name].fist; if (!f.held) fists(m, c, c); return mv.play(name, { seed: L.sd % 97 / 97, ...o }); }, stop(fade) { if (mv) { mv.stop(fade); if (!f.held) fists(m, false, false); } }, get playing() { return mv?.on ? mv.name : null; } };
    Object.defineProperty(f, 'wear', { configurable: true, enumerable: true, get: () => out, set(w) { out = w || plain(L.sd, wear); if (due) return; due = 1; soon(f, async () => { due = 0; if (m.root.userData.gone) return; await dress(m, out, { work, order: 2 }); if (!m.root.userData.gone) m.root.visible = true; }); } });
    f.wear = wear.top?.k || Array.isArray(wear) ? wear : plain(L.sd, wear); return f; }; }
