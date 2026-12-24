// Whoever goes on wheels goes on wheels everywhere: on the bus, down the street, at home, in the days after. The chair is electric, so it hums and keeps up.
import { G, S, X, Bus, onStep, onFrame, hyp } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { Crowd } from '../../combat/index.js';
import { L } from './state.js';
import { own } from './sets.js';
import { box, tube, bar } from './kit.js';
import { Snd } from './snd.js';
const H = Math.PI / 2, out = new Map();
const chair = () => { const c = 0x2c3134, m = 0x9aa2a8, l = [box(0x3a2f4a, .5, .09, .48, 0, .47, .02), box(0x3a2f4a, .48, .55, .08, 0, .78, -.24, -.12), box(c, .46, .22, .62, 0, .28, -.02), box(c, .1, .05, .34, .3, .7, .02), box(c, .1, .05, .34, -.3, .7, .02), box(0x6a2f3a, .05, .1, .05, .3, .77, .17), box(m, .4, .03, .2, 0, .12, .46, -.2)]; for (const s of [1, -1]) l.push(tube(0x1c1e20, .17, .17, .07, s * .29, .17, -.12, 0, 0, H, 16), tube(m, .08, .08, .075, s * .29, .17, -.12, 0, 0, H, 10), tube(0x1c1e20, .08, .08, .05, s * .22, .08, .33, 0, 0, H, 12), bar(m, [s * .3, .44, -.2], [s * .3, .7, -.12], .014), bar(m, [s * .22, .4, .25], [s * .19, .14, .42], .014)); return own(l, 0, 0, 0, { y: -40 }); };
// who: a cast entry with wheels: 1, or a member of the household who had it there
const wheeled = e => e.wheels ?? (e.wheels = (() => { const k = e.key || e.folk?.key, d = k && (L.job?.cast?.[k] || e.folk?.def); return d?.wheels || e.folk?.wheels ? 1 : 0; })());
let t = 0; onStep(dt => {
  if (!L.on) { if (out.size) { for (const w of out.values()) w.end(); out.clear(); } return; } if ((t -= dt) > 0) return; t = .25;
  for (const e of Crowd.L) { if (e.dead || !e.alive || e.gone || e === P || !wheeled(e)) continue; if (!out.has(e)) out.set(e, chair()); if (!e.deck) { e.gait = 'sit'; e.stand = 'sit'; if (!e.act || /^(idle|walk|lean|crossed|hips|text|phone)/.test(e.act)) e.act = 'sit'; } }
  for (const [e, w] of out) { if (e.gone || !e.alive || e.dead) { if (e.gone) w.end(); out.delete(e); if (!e.gone) (left ||= []).push(w); if (left?.length > 3) left.shift().end(); } else if (hyp(e.vx || 0, e.vz || 0) > .4 && (e.humT = (e.humT || 0) - .25) < 0) { e.humT = 1.1; Snd.play('servo', { x: e.x, z: e.z, r: 9, v: .16 }); } }
}, 46.2);
let left = null; Bus.on('strike', () => { for (const w of left || []) w.end(); left = null; });
onFrame(() => { for (const [e, w] of out) { const vis = !e.gone && !e.inCar && !e.hidden && hyp(e.x - cam.x, e.z - cam.z) < 90; w.m.visible = vis; if (!vis) continue; const q = e.pose0?.(); w.m.position.set(q ? q[0] : e.dx ?? e.x, q ? q[1] : e.y, q ? q[2] : e.dz ?? e.z); w.m.rotation.y = q ? q[3] : e.yaw; } }, 88.4);
export const Wheels = { out }; void G; void S; void X;
