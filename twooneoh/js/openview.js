// Waking up in a room: the camera goes to the side with the most air. Sixteen ways round; a wall, a sofa or somebody's head behind you costs, a wall right in front of you costs a little.
import { G, hyp, wrapA } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { Solid } from '../../engine/solid.js';
import { Street } from '../../people/index.js';
const ok = q => !(q.door && q.off) && q.id !== 'you', free = (h, dx, up, dz, L) => { const q = Solid.ray(P.x, P.y + h, P.z, dx, up, dz, L, ok); return q ? q.t : L; };
export function openView() { if (!G.indoors || P.car || cam.scene) return null; let best = P.yaw, bs = -1e9; const L = [...Street.Actors.values()].filter(a => hyp(a.e.x - P.x, a.e.z - P.z) < 5 && Math.abs((a.e.y ?? P.y) - P.y) < 1.5); for (let i = 0; i < 16; i++) { const y = P.yaw + i * Math.PI / 8, dx = -Math.sin(y), dz = -Math.cos(y); let s = Math.min(free(1.56, dx, .16, dz, 3.1), 2.9) * 2 + free(.55, dx, 0, dz, 2.2) + free(1.4, -dx, 0, -dz, 5) * .35 - Math.abs(wrapA(y - P.yaw)) * .15; for (const a of L) { const x = a.e.x - P.x, z = a.e.z - P.z, u = x * dx + z * dz, off = Math.abs(x * dz - z * dx); if (u > .3 && u < 3.7 && off < .75) s -= 2.6; } if (s > bs) { bs = s; best = y; } } P.yaw = P.pyaw = cam.yaw = wrapA(best); cam.pitch = .14; return best; }
