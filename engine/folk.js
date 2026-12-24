// Bodies. Wayfarer's people (faces, hair, hands, clothes that move) until Chat 2's modern wardrobe takes over. Folk.make gives { root, tick, dispose }.
import * as THREE from './three.js';
import { G, S, X, fail } from './core.js';
import { boxPerson } from './contracts.js';
import { buildHuman, makeLook, animate, disposeModel, flash } from './wf/js/chars.js';
import { loadFolk, folkReady } from './wf/js/folk.js';
import { fetchWear } from './wf/js/folkwear.js';
let on = null; const TOPS = [0x2f5d7c, 0xa83a32, 0x3f6b46, 0xd9a441, 0x5a4a7a, 0xe9e2d0, 0x39424c, 0x8a4f2a, 0x7fa8b8, 0xc26a4a], LEGS = [0x2b3a55, 0x3a3632, 0x5a5348, 0x23262b, 0x6b5a45, 0x324a6e];
export const Folk = { ready: false,
  load() { return on ||= loadFolk().then(() => Promise.all(['c_shirt', 'c_trousers', 'c_shoes', 'c_boots_town'].map(f => fetchWear(f).catch(() => null)))).then(() => { this.ready = folkReady(); return this.ready; }).catch(e => { fail('people', e); return false; }); },
  // look: { female, old, skin, hair, hairStyle, beard, folk (a face from the face maker) }; wear: { top, legs, shoes } colors
  make(seed, look = {}, wear = {}) {
    if (!this.ready) { const g = boxPerson(seed); return { root: g, box: true, tick: (dt, st) => g.userData.tick(dt, st.speed || 0), dispose() {} }; }
    const h = typeof seed === 'string' ? seed : 'sa' + seed, L = makeLook(h, { outfit: 'shirt', ...look }), pick = (l, k) => l[Math.abs((L.sd >> k) % l.length)], m = buildHuman(L, { chest: { art: 'c_shirt', col: wear.top ?? pick(TOPS, 3) }, legs: { art: 'c_trousers', col: wear.legs ?? pick(LEGS, 7) }, feet: { art: 'c_shoes', col: wear.shoes ?? pick([0x2a2422, 0xe8e4da, 0x5c3b23], 11) } });
    const g = new THREE.Group(), k = look.height ? look.height / (1.72 * L.h) : 1; m.root.scale.multiplyScalar(k); g.add(m.root); m.root.rotation.y = 0; return { root: g, m, k, look: L, tick(dt, st) { animate(m, dt, st); }, flash: v => flash(m, v), dispose() { disposeModel(m); } };
  }
};
