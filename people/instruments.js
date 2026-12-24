// What musicians hold: the instruments of things/ in the hands of somebody who plays them. The motion says which one (art/motion.js: trumpet, guitar, guitarron, violin, accordion).
//   const g = await instrument('trumpet')   a group that hangs on the 'spine' bone;  equip(folk, clip) does it for somebody of street.js, and takes it away again when the motion ends
import * as THREE from '../engine/three.js';
import { KIND } from '../things/kinds/index.js';
// [thing, where its middle is (x to his left, y up from the waist, z ahead), the way its long side points, the way its top looks, how big]
export const PLAYS = {
  trumpet: ['trumpet', [0, .395, .37], [0, .02, 1], [0, 1, 0], 1.0],
  guitar: ['guitar', [.080, .140, .160], [-.90, -.42, -.14], [-.14, .02, 1], .92],
  guitarron: ['bajo_sexto', [.085, .165, .170], [-.89, -.44, -.08], [-.10, .02, 1], 1.10],
  violin: ['violin', [.135, .402, .268], [.50, -.30, .80], [-.25, 1, .25], .92],
  accordion: ['accordion', [0, .02, .235], [0, 0, 1], [0, 1, 0], 1.0]
};
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
// at: where its middle is, z: where its long side points, y: where its top looks
export function hang(g, at, z, y = [0, 1, 0], s = 1) { Z.set(...z).normalize(); Y.set(...y); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); g.quaternion.setFromRotationMatrix(M); g.position.set(...at); g.scale.setScalar(s); return g; }
export function place(g, clip) { const [, at, z, y, s] = PLAYS[clip]; Z.set(...z).normalize(); Y.set(...y); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); g.quaternion.setFromRotationMatrix(M); g.position.set(...at); g.scale.setScalar(s); return g; }
let L = null; const load = async () => L ||= import('../things/use/live.js').then(m => m.Live).catch(() => null);
export async function instrument(clip) { const q = PLAYS[clip]; if (!q || !KIND[q[0]]) return null; const [{ want }, Live] = await Promise.all([import('../things/models/load.js'), load()]); if (!Live) return null; await want([KIND[q[0]].model]).catch(() => 0); const g = new THREE.Group(); place(g, clip); g.userData.live = new Live({ id: 'pl' + Math.random().toString(36).slice(2), k: q[0], x: 0, y: 0, z: 0, yaw: 0, st: {} }, { parent: g }); return g; }
// other names for the same thing: somebody who plays while he walks
export const LIKE = { strum: 'guitar', march_trumpet: 'trumpet' };
// f: a body of street.js (bodyOf); called as often as you like
const held = new Set(); let calls = 0; const lay = f => { f.tune?.userData.live?.drop?.(); f.tune?.removeFromParent(); f.tune = null; held.delete(f); };
export function equip(f, clip) { if (!f?.m?.B?.spine) return; const c = LIKE[clip] || clip, k = PLAYS[c] ? c : null; if ((f.plays || null) === k) return; f.plays = k; if (f.tune) lay(f); if (!k) return; if (++calls % 24 === 0) for (const q of held) if (!q.m?.root?.parent) lay(q); instrument(k).then(g => { if (!g) return; if (f.plays !== k || !f.m?.root?.parent) { g.userData.live?.drop?.(); f.plays = null; return; } f.tune = g; held.add(f); f.m.B.spine.add(g); }); }
