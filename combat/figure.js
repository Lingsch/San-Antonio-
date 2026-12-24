// People with a name wear the engine's own body (a face, hair, hands) and move with this folder's motions: both have the same fifteen bones, so a pose is a pose.
import * as THREE from './three.js';
import { G } from '../engine/core.js';
import { Folk } from '../engine/folk.js';
import { BONES, PARENT, newPose, newMats, pose, mixPose, fk, CLIPS } from './rig.js';
import { armMesh, armInfo, mount } from './arms.js';
const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), sc = new THREE.Vector3(), A = newPose(), ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
// finished matrices of ours on a body of theirs: every bone turns the way it turns here, the hips stand as high as these legs are long
export function driveM(f, M, up = 0) {
  const m = f.m, B = m.B, body = B.pelvis.parent; for (let i = 0; i < 15; i++) { const b = B[BONES[i]]; if (!b) continue; const o = i * 12, p = PARENT[i] * 12; let a, c, d, e, g, h, j, k, l; if (p < 0) { a = M[o]; c = M[o + 1]; d = M[o + 2]; e = M[o + 4]; g = M[o + 5]; h = M[o + 6]; j = M[o + 8]; k = M[o + 9]; l = M[o + 10]; } else { const q = (r, s) => M[p + r] * M[o + s] + M[p + 4 + r] * M[o + 4 + s] + M[p + 8 + r] * M[o + 8 + s]; a = q(0, 0); c = q(0, 1); d = q(0, 2); e = q(1, 0); g = q(1, 1); h = q(1, 2); j = q(2, 0); k = q(2, 1); l = q(2, 2); } m4.set(a, c, d, 0, e, g, h, 0, j, k, l, 0, 0, 0, 0, 1); b.quaternion.setFromRotationMatrix(m4); }
  if (B.wR) B.wR.quaternion.identity(); body.quaternion.identity(); f.hip ??= B.pelvis.position.y; const s = f.hip / .95; body.position.set(M[3] * s, M[7] * s - f.hip + up, M[11] * s);
}
// a look from the stories or from a crowd (skin, hair, top ...) as the engine's people maker wants it
export const lookOf = w => ({ look: { female: !!w.f, old: (w.L.age || 0) > .55, skin: w.L.skin, hair: w.L.hair, beard: w.L.beard && !w.f ? ['', 'stubble', 'mustache', 'full', 'goatee', 'short'][w.L.beard] || 'full' : undefined, height: (w.tall || 1) * 1.75, ...(w.face || {}) }, wear: w.outfit && Folk.before ? w.outfit : { top: w.L.top, legs: w.L.pants, shoes: w.L.shoes } });
export class Figure {
  constructor(w, seed, made) { this.w = w; const q = lookOf(w); this.f = made || Folk.make(seed, q.look, q.wear); this.root = this.f.root; this.ok = !!(this.f.m && this.f.m.B); if (this.ok) this.f.m.root.scale.setScalar((w.tall || 1) * 1.75 / 1.76); this.on = false; this.M = newMats(); this.now = newPose(); this.from = newPose(); this.fade = 0; this.clip = null; this.armId = null; }
  place(on) { if (on === this.on) return; this.on = on; if (on) (G.moving || G.root).add(this.root); else this.root.removeFromParent(); }
  hold(id) { if (id === this.armId) return; this.armId = id; if (this.arm) this.arm.removeFromParent(); this.arm = id && id !== 'fists' ? armMesh(id) : null; if (!this.arm || !this.ok) return; const h = this.f.m.B.handR; h.add(this.arm); this.root.updateMatrixWorld(true); h.getWorldScale(sc); this.arm.matrixAutoUpdate = false; mount(ID, this.arm.matrix, 1 / sc.x); this.arm.matrix.elements[12] *= 1; this.arm.matrixWorldNeedsUpdate = true; }
  // a point of the weapon in the world of the map
  point(p, out) { if (!this.arm) return false; this.root.updateMatrixWorld(true); v3.set(p[0], p[1], p[2]).applyMatrix4(this.arm.matrixWorld); out[0] = v3.x + G.org.x; out[1] = v3.y; out[2] = v3.z + G.org.z; return true; }
  // from finished matrices (a fighter), or from what a member of the crowd is doing
  set(M, x, y, z, yaw, dt, st) { this.place(true); this.f.tick(dt || 0, { speed: 0, still: 1, ...(st || {}) }); if (this.ok) driveM(this.f, M); this.root.position.set(x, y, z); this.root.rotation.y = yaw; }
  show(e, x, y, z, yaw, dt, d2) {
    if (!this.ok || d2 > 60 * 60 || e.row >= 0 && e.dead) { this.place(false); return false; } if (e.clip !== this.clip) { for (let i = 0; i < 45; i++) this.from.r[i] = this.now.r[i]; for (let k = 0; k < 3; k++) { this.from.p[k] = this.now.p[k]; this.from.q[k] = this.now.q[k]; } this.from.g = this.now.g; this.fade = this.clip ? 1 : 0; this.clip = e.clip; }
    const c = CLIPS[e.clip] || CLIPS.idle; pose(e.clip, c.loop ? e.u % 1 : e.u, A); if (this.fade > 0) { this.fade = Math.max(0, this.fade - dt / .2); mixPose(A, this.from, this.fade * this.fade * (3 - 2 * this.fade), A); } for (let i = 0; i < 45; i++) this.now.r[i] = A.r[i]; for (let k = 0; k < 3; k++) { this.now.p[k] = A.p[k]; this.now.q[k] = A.q[k]; } this.now.g = A.g; fk(A, this.M); this.hold(e.held || null); this.set(this.M, x, y, z, yaw, dt, { talk: e.talkT > 0 }); return true;
  }
  free() { this.place(false); this.f.dispose?.(); }
}
