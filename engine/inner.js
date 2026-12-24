// The rooms (things/view/rooms.js) draw the inside of the outside walls and the ceilings themselves, with lamps and wallpaper.
// The city's own shell has an inside too, bare and dark, a finger's breadth in front of it. In the house you are in, that one steps aside.
import { G, onFrame } from './core.js';
import { CU } from './citymat.js';
let was = null; const A = CU.uInA.value, B = CU.uInB.value;
onFrame(() => { const i = G.indoors, h = i && i.house; if (!h || !h.own || h.gone || !(h.near?.size || h.parts?.length)) { if (was) { was = null; B.set(0, 0, 0, 0); } return; }
  const F = h.floors[i.floor || 0], b = F && F.box, t = h.at; if (!b || !t) return; was = h; const c = Math.cos(t.a), s = Math.sin(t.a), u = (b.x0 + b.x1) / 2, v = (b.z0 + b.z1) / 2, ring = !!F.rooms?.[0]?.ring;
  A.set(t.x + u * c + v * s - G.org.x, t.z - u * s + v * c - G.org.z, c, s); /* a crooked outline keeps its walls: from one wing you look at the other */ B.set((b.x1 - b.x0) / 2 + .13, (b.z1 - b.z0) / 2 + .13, ring ? 1e6 : i.y - .1, i.lid + .4); }, 62);
