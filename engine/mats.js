// Ready-made paint for other chats' models: Wayfarer's shading, lit by the same sun, shade and lamps as the city.
import * as THREE from './three.js';
import { X } from './core.js';
import { charMat, toonMat } from './wf/js/toon.js';
const kept = new Map();
// a plain color, or vertex colors when color is left out. Shared: don't change one after getting it, ask for your own with { own: true }
X.plainMat = (color, o = {}) => { const c = new THREE.Color(color ?? 0xffffff), k = c.getHexString() + (color === undefined ? 'v' : '') + (o.lit || ''); if (!o.own && kept.has(k)) return kept.get(k); const m = toonMat({ band: .1, soft: .04, tint: c, vc: color === undefined, lit: o.lit || 0, side: o.side ?? THREE.DoubleSide, transparent: o.transparent, alpha: o.alpha }); if (!o.own) kept.set(k, m); return m; };
X.charMat = (o = {}) => charMat(o);
