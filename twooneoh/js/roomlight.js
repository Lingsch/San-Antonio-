// The room already knows the light from switched-on lamps. Give the people in
// that room their own two paint colors, leaving the outdoor light untouched.
import { G, X, onFrame } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { U } from '../../engine/wf/js/toon.js';
import { Street } from '../../people/index.js';

const lit = new Set();
const key = { value: U.uSunCol.value.clone() }, shade = { value: U.uCharShade.value.clone() };
function light(mat) {
  const u = mat?.uniforms;
  if (u?.uSunCol !== U.uSunCol || u.uCharShade !== U.uCharShade) return;
  lit.add(u);
  u.uSunCol = key;
  u.uCharShade = shade;
}
function dress(m) {
  light(m?.mat);
  light(m?.face?.material);
}

// Run just after the sky updates. No new lamps, shadow passes or per-pixel work.
onFrame(() => {
  if (lit.size) {
    for (const u of lit) { u.uSunCol = U.uSunCol; u.uCharShade = U.uCharShade; }
    lit.clear();
  }
  const a = G.indoors, room = a?.room, house = a?.house;
  if (!X.live || !room || !house || !G.env?.night || P.onRoof) return;
  const rgb = house.glow[a.floor]?.R[room.id]?.avg;
  if (!rgb) return;
  const peak = Math.max(rgb[0], rgb[1], rgb[2]);
  if (peak < .01) return;
  const weight = G.env.night * Math.min(1, peak * 1.8);
  key.value.setRGB(rgb[0] / peak, rgb[1] / peak, rgb[2] / peak);
  shade.value.copy(key.value).multiplyScalar(.67).lerp(U.uCharShade.value, 1 - weight);
  key.value.lerp(U.uSunCol.value, 1 - weight);
  dress(P.model);
  for (const actor of Street.Actors.values()) {
    if (!actor.body?.m || actor.hide || actor.lens) continue;
    const p = actor.g.position;
    if (p.y < a.y - .3 || p.y >= a.lid) continue;
    const [x, z] = house.to(p.x, p.z);
    if (x >= room.x0 && x < room.x1 && z >= room.z0 && z < room.z1) dress(actor.body.m);
  }
}, 61);
