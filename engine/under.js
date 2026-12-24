// Under water: green light, and you see a few meters. The level comes from the map, so it works in rivers, lakes and flooded streets
import { G, X, onFrame, clamp } from './core.js';
import { U } from './wf/js/toon.js';
let on = 0, was = null; const near = [.05, .24, .27];
export const Under = { get on() { return on; } };
onFrame(() => {
  const e = G.eye; if (!G.ready || !X.waterAt) return; const w = e.y < X.hill(e.x, e.z) + 6 ? X.waterLevel(e.x, e.z) : null, d = w === null ? -1 : w - e.y; if (d > .02) { if (!was) was = [U.uFogNear.value, U.uFogFar.value, U.uFogMax.value]; on = clamp(d * 3, .3, 1); const k = (1 - .8 * G.env.night) * clamp(1.15 - d * .12, .35, 1); U.uFogCol.value.setRGB(near[0] * k, near[1] * k, near[2] * k); U.uFogNear.value = -3; U.uFogFar.value = 13; U.uFogMax.value = .985; if (!veil) make(); veil.style.opacity = on * .55; } else if (was) { [U.uFogNear.value, U.uFogFar.value, U.uFogMax.value] = was; was = null; on = 0; if (veil) veil.style.opacity = 0; }
}, 61);
let veil = null; function make() { veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 35%,rgba(40,120,125,.55),rgba(6,38,48,.95))'; (document.querySelector('canvas')?.after ? document.querySelector('canvas').after(veil) : document.body.prepend(veil)); }
// floods may lift the water above the map's level (engine/weather.js fills in X.flood)
X.waterLevel = (x, z) => { const w = X.waterAt ? X.waterAt(x, z) : null, f = X.flood ? X.flood(x, z) : null; return f !== null && f !== undefined && (w === null || f > w) ? f : w; };
