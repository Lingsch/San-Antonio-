// Aisle five. The food and the blood are two different clues, with separate cleanup actions.
import * as THREE from '../../engine/three.js';
import { G, clamp, hyp, onFrame, rng, wrapA } from '../../engine/core.js';
import { Slider } from '../../engine/contracts.js';
import { cam } from '../../engine/cam.js';
import { In } from '../../engine/input.js';
import { P } from '../../engine/walk.js';
import { floorRoute } from '../../engine/trail.js';
import { work, Work } from '../../engine/work.js';
import { War } from '../../combat/index.js';
import { box, mesh, paint, tube } from './kit.js';

const { sin, cos, PI } = Math;
const spot = (color, x, z, w, d, y, a = 0) => paint(
  new THREE.CircleGeometry(1, 10).rotateX(-PI / 2).scale(w, 1, d).rotateY(a).translate(x, y, z), color);

function salsa() {
  const r = rng(51), parts = [spot(0xba2c0e, 0, 0, .53, .37, .006)];
  for (let i = 0; i < 26; i++) {
    const a = r() * 2 * PI, d = r.range(.35, .79), size = i % 3 ? r.range(.025, .078) : .16;
    parts.push(spot(i % 2 ? 0xe43e0b : 0xd62e05, d * cos(a), .72 * d * sin(a), size, size * .75, .008 + i * .0003, a));
  }
  // Shredded greens, diced tomatoes and onion give the food a distinct silhouette on a phone.
  for (let i = 0; i < 42; i++) {
    const a = r() * 2 * PI, d = r.range(.08, .68), leaf = i % 3 === 0;
    parts.push(box(leaf ? r.pick([0x78b122, 0x4a821b, 0xabcb45]) : r.pick([0xff4c08, 0xe42e04, 0xffdf98]),
      leaf ? .15 : .052, .026, leaf ? .075 : .047, cos(a) * d, .033, sin(a) * .73 * d, .12, a + r(), .23));
  }
  return parts;
}

function drops(q, path) {
  const r = rng(118), parts = [spot(0x710611, 0, 0, .23, .16, .019)];
  let next = .48;
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1], dx = path[i][0] - x, dz = path[i][1] - z, d = hyp(dx, dz);
    for (; next < d; next += r.range(.54, 1.03)) {
      const u = next / d, px = x + dx * u - q.x + r.range(-.12, .12), pz = z + dz * u - q.z + r.range(-.12, .12);
      const a = Math.atan2(dx, dz), w = r.range(.055, .096);
      parts.push(spot(0x810514, px, pz, w, w * 1.42, .021, a), spot(0x9c0811, px + .1, pz - .09, .033, .04, .022));
    }
    next -= d;
  }
  return parts;
}

function bucket() {
  const parts = [
    tube(0xffb405, .18, .235, .39, 0, .25, 0), tube(0xffd11e, .25, .25, .043, 0, .45, 0),
    tube(0x54767a, .219, .219, .012, 0, .472, 0), box(0xf68108, .19, .19, .37, .14, .51, 0),
    box(0x353d48, .13, .163, .29, .14, .535, 0)
  ];
  for (const x of [-.13, .13]) for (const z of [-.12, .12]) parts.push(tube(0x263038, .051, .051, .058, x, .051, z, 0, 0, PI / 2));
  return parts;
}
function mopHead() {
  const parts = [box(0x1260a4, .35, .059, .104, 0, .077, 0), tube(0x133554, .042, .026, .094, 0, .115, 0)];
  for (let i = -5; i <= 5; i++) {
    const a = i * .056;
    parts.push(box(i % 2 ? 0xe4eff0 : 0x97c4d4, .042, .046, .29 + .044 * cos(i * 3), i * .036, .036, .022 * sin(i), 0, a, 0));
  }
  return parts;
}

const up = new THREE.Vector3(0, 1, 0);
export function cleanup(st, q, { phase }) {
  if (phase) return st.cleanup?.change(phase);
  const group = new THREE.Group(), station = st.at('mop'), counter = st.at('pharmacy');
  group.name = 'Store cleanup';
  (G.moving || G.root).add(group);
  function put(name, parts, p) {
    const m = mesh(parts);
    m.name = name;
    m.castShadow = false;
    m.position.set(p.x, p.y + .03, p.z);
    group.add(m);
    return m;
  }
  const food = put('Spilled salsa and greens', salsa(), q), pail = put('Mop bucket', bucket(), station);
  const head = put('Mop head', mopHead(), station), shaft = put('Mop handle', [
    tube(0xffbb13, .023, .023, 1.53, 0, .765, 0), tube(0x0a4c86, .028, .028, .26, 0, 1.51, 0),
    tube(0x2074c0, .029, .029, .13, 0, .082, 0)
  ], station);
  let stain, ended = false, held = false, blood = false, off, action, guide;
  const grip = new THREE.Vector3();
  function park() {
    held = false;
    off?.();
    off = null;
    head.position.copy(pail.position);
    head.position.y += .455;
    head.rotation.y = 0;
    shaft.position.copy(head.position);
    shaft.position.y += .105;
    shaft.scale.y = 1;
    shaft.rotation.set(0, 0, .17);
  }
  park();
  // Route once, in the background, using the same walkable aisles as the player. All drops share one draw.
  const routeKey = 'cashier-trail';
  work(() => floorRoute(q, counter), { key: routeKey, order: 2 }).then(path => {
    if (ended) return;
    if (!path) path = [[q.x, q.z], [q.x - 1.3 * sin(st.site.a), q.z - 1.3 * cos(st.site.a)]];
    stain = put('Blood trail', drops(q, path), q);
    stain.visible = Slider.get('blood') !== 0;
  });
  // Run after the actor's pose. The flat head stays on the floor while the shaft pivots through the actual grip.
  function drawMop() {
    const a = P.at || P, yaw = a.yaw ?? P.yaw, s = sin(yaw), c = cos(yaw);
    const bone = War.fighters.get('you')?.fig?.f.m.B.handR;
    if (bone) {
      bone.getWorldPosition(grip);
      grip.x += G.org.x;
      grip.z += G.org.z;
    } else grip.set(a.x - c * .24 + s * .4, a.y + 1.04, a.z + s * .24 + c * .4);
    if (action) {
      const push = clamp(hyp(q.x - a.x, q.z - a.z), .31, 1.7) + .09 * cos(action.t * 10);
      const sweep = .38 * sin(action.t * 7.7);
      head.position.set(a.x + s * push - c * sweep, q.y + .044, a.z + c * push + s * sweep);
      head.rotation.y = yaw + sweep * .8;
    } else {
      head.position.set(grip.x + s * .28 - c * .12, a.y + .145, grip.z + c * .28 + s * .12);
      head.rotation.y = yaw;
    }
    shaft.position.copy(head.position);
    shaft.position.y += .105;
    grip.sub(shaft.position);
    // Keep the grip on the telescoping handle at the outer edge of the prompt.
    shaft.scale.y = Math.max(1, (grip.length() + .06) / 1.64);
    shaft.quaternion.setFromUnitVectors(up, grip.normalize());
  }
  function tick(dt) {
    if (ended) return false;
    if (stain) stain.visible = Slider.get('blood') !== 0;
    if (!held) return;
    const current = st.doing?.o.at === 'spill' ? st.doing : null;
    // A completed prompt clears one tick before the script advances. Don't flash the full spill back.
    if (!current && action && action.t >= action.T) return;
    if (action !== current) { action = current; guide = true; }
    // Gently show the floor when starting a stroke. Release the view on any look input.
    if (action && guide && action.t < .5 && !cam.scene) {
      if (In.lx || In.ly) guide = false;
      else {
        const first = cam.first || cam.tight, k = 1 - Math.exp(-7 * dt);
        cam.yaw += wrapA(P.yaw + (first ? 0 : .72) - cam.yaw) * k;
        const pitch = first ? clamp(Math.atan2(1.57, hyp(q.x - P.x, q.z - P.z) - .08), .72, 1.33) : .82;
        cam.pitch += (pitch - cam.pitch) * k;
      }
    }
    const progress = action ? clamp(action.t / action.T, 0, 1) : 0;
    if (blood) {
      // Remove the trail from its far end toward the last spot. Restore it if interrupted.
      if (stain) stain.geometry.setDrawRange(0, 3 * Math.ceil(stain.geometry.index.count / 3 * (1 - progress)));
    } else food.scale.setScalar(1 - progress * .92);
  }
  tick.change = phase => {
    switch (phase) {
      case 'carry': held = true; off = onFrame(drawMop, 41); break;
      case 'blood': action = null; food.visible = false; blood = true; break;
      case 'follow': park(); break;
      case 'clean': tick.end(); break;
    }
  };
  tick.end = () => {
    if (ended) return;
    ended = true;
    off?.();
    Work.drop(routeKey);
    group.removeFromParent();
    for (const m of group.children) m.geometry.dispose();
    st.cleanup = null;
  };
  st.cleanup = tick;
  st.effects.push(tick);
}
