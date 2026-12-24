// Presses for whoever works picture by picture. The engine forgets a press after every world step, so each one is caught in the step (where it is seen exactly once)
// and kept until the next picture has used it.
import { G, S, X, onStep, onFrame } from '../../engine/core.js';
import { Input } from '../../engine/contracts.js';
import { In } from '../../engine/input.js';
import { P } from '../../engine/walk.js';
const NAMES = ['use', 'take', 'more', 'put', 'mine', 'hit', 'tab', 'back', 'jump', 'menu', 'also1', 'also2']; let got = new Set(), cur = new Set(), tap = null, zoom = 0, e1 = 0, seen = -9; void S;
// tap: where a finger touched, zoom: the wheel, this picture only
export const Hit = { tap: null, zoom: 0 }; export const hit = n => cur.has(n);
// while something of mine uses the wheel (turning what you hold, a list), the camera doesn't get it
export const wheel = { mine: () => false };
onStep(() => { for (const n of NAMES) if (Input.hit(n)) got.add(n); if (In.tap) tap = In.tap; if (In.zoom) { zoom += In.zoom; if (wheel.mine()) In.zoom = 0; } if (Input.hit('use')) e1 = 1; }, 1);
onFrame(() => { cur = got; got = new Set(); Hit.tap = tap; tap = null; Hit.zoom = zoom; zoom = 0; }, 2);
// the button shown first is pressed with E. The engine's own reader misses the press when a step came before the picture; then it is done here
onFrame(() => { if (Input.hit('use')) seen = G.time; if (!e1) return; e1 = 0; if (G.menu || X.busy || P.frozen > 0 || G.time - seen < .15) return; X.pressE?.(); }, 92.6);
