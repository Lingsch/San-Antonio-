// How much the machine is asked to do. Four starting points, and a slider for every number. The PC never gives anything up for the phone.
import { G, S, X, Bus, onFrame, clamp } from './core.js';
import { Slider } from './contracts.js';
import { Stream } from './stream.js';
import { Shadow } from './light.js';
import { U } from './wf/js/toon.js';
export const PRESETS = {
  phone: { near: 3, fine: 28, props: 130, far: 700, scale: 80, shadow: 1, people: 20, cars: 22, farcars: 300, dead: 40, loose: 40, grass: 0 }, balanced: { near: 5, fine: 60, props: 220, far: 1600, scale: 100, shadow: 2, people: 45, cars: 80, farcars: 1100, dead: 60, loose: 120, grass: 40 }, high: { near: 7, fine: 85, props: 320, far: 3000, scale: 100, shadow: 3, people: 80, cars: 130, farcars: 1800, dead: 100, loose: 250, grass: 60 }, max: { near: 9, fine: 120, props: 440, far: 6000, scale: 100, shadow: 4, people: 150, cars: 200, farcars: 3000, dead: 160, loose: 500, grass: 90 }
};
const SH = { 0: null, 1: { near: [22, 1024], far: [90, 1024], move: [11, 512], roof: [40, 192, 384] }, 2: { near: [30, 2048], far: [140, 2048], move: [15, 1024], roof: [52, 256, 512] }, 3: { near: [34, 3072], far: [190, 2048], move: [18, 1536], roof: [56, 256, 512] }, 4: { near: [36, 4096], far: [240, 4096], move: [20, 2048], roof: [64, 384, 768] } };
const D = PRESETS[/iPhone|iPad|Android/i.test(navigator.userAgent) ? 'phone' : 'balanced'], add = (id, name, min, max, step, on, phone) => Slider.add({ id, group: 'Power', name, min, max, step, value: D[id], phone, on });
add('near', 'City in full detail', 2, 10, 1, v => { Stream.near = v; }); add('fine', 'Buildings with every detail', 20, 140, 5, v => { Stream.fine = v; Stream.mid = v * 2.6 + 15; Stream.clear = v * .65; }); add('props', 'Trees and furniture', 60, 480, 20, v => { Stream.propFar = v; }); add('far', 'How far you can see', 300, 8000, 100, v => { G.farView = v; U.uFogNear.value = 70; U.uFogFar.value = Math.max(600, v * 1.02); U.uFogMax.value = .94; Bus.emit('far', v); }); add('scale', 'Sharpness', 50, 100, 5, v => { G.scaleBy = v / 100; X.resize?.(); }); add('shadow', 'Sun shadows', 0, 4, 1, v => { Shadow.on = v > 0; if (v) Object.assign(Shadow, SH[v]); }); add('people', 'People about', 0, 200, 5); add('cars', 'Moving cars', 0, 160, 2); add('dead', 'The dead in full detail', 20, 240, 10); add('loose', 'Loose things with weight', 0, 600, 10); add('grass', 'Grass', 0, 120, 10);
export function usePreset(n) { const p = PRESETS[n]; for (const k in p) Slider.set(k, p[k]); (S.opts ||= {}).preset = n; } X.usePreset = usePreset;
X.presetNow = () => { const n = S.opts?.preset || (G.low ? 'phone' : 'balanced'); for (const k in PRESETS[n]) { const v = S.opts?.[k] ?? PRESETS[n][k]; const s = Slider.all().find(q => q.id === k); if (s) { s.value = v; s.on?.(v); } } };
// if the picture stutters for a while, lower one thing at a time: sharpness first, then shadows, trees, and last the city itself
Slider.add({ id: 'auto', group: 'Power', name: 'Lower by itself when it stutters', min: 0, max: 1, step: 1, value: 1 });
let bad = 0, good = 0, f0 = 0, cuts = []; const ORDER = [['scale', 60, 10], ['shadow', 1, 1], ['props', 100, 40], ['far', 500, 500], ['near', 3, 1]], once = new Set();
function lower(f) {
  if (!cuts.length) f0 = f;
  // three things less and not a bit faster, always close to 30: then it isn't the city. A phone that saves power draws 30 pictures and no more. Everything comes back
  if (cuts.length >= 3 && f < f0 * 1.12 && f > 26 && f < 33) { while (cuts.length) { const c = cuts.pop(); Slider.set(c.k, c.v); } G.only30 = 1; return; }
  for (const [k, min, by] of ORDER) { const v = Slider.get(k); if (v > min) { cuts.push({ k, v }); Slider.set(k, Math.max(min, v - by)); Bus.emit('lowered', { id: k }); return; } }
}
X.autoTick = dt => {
  if (!G.ready || G.menu || document.hidden || G.test || !Slider.get('auto') || G.time < 14) return; const f = G.stat.fps, goal = G.capFps || (G.only30 ? 30 : 50); if (f < goal * .72) bad += dt; else bad = Math.max(0, bad - dt * .5); if (bad > 4) { bad = 0; good = 0; lower(f); return; }
  // it runs well again (what stuttered was only the loading): one thing comes back, each of them once
  good = cuts.length && f > goal * 1.1 ? good + dt : 0; if (good > 25) { good = 0; const c = cuts.pop(), key = c.k + c.v; if (!once.has(key)) { once.add(key); Slider.set(c.k, c.v); } }
};
onFrame(dt => X.autoTick(dt), 95);
