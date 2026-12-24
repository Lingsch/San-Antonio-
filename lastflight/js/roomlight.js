// People in a lit room at night take the light of the room, not that of the street (after Chat 5's three lines in holdup.js). Where the power is out they stay dark, like the room.
import * as THREE from '../../engine/three.js';
import { G, onFrame, clamp } from '../../engine/core.js';
import { U } from '../../engine/wf/js/toon.js';
import { feeds } from '../../things/use/grid.js';
import { L } from './state.js';
const ROOM = new THREE.Color(.64, .6, .56); let id = null, lit = 0, t = 0;
onFrame(dt => { if (!L.on || !G.indoors) return; const n = G.env?.night || 0; if (n < .04) return; if (G.indoors.id !== id || (t -= dt) < 0) { id = G.indoors.id; t = 1.5; try { lit = feeds(id) ? 1 : 0; } catch (e) { lit = 0; } } if (lit) U.uCharShade.value.lerp(ROOM, clamp(n * 1.1, 0, 1) * .85); }, 98);
