// The one place where things/ takes three.js from. In the games it is the engine's own copy (two copies of three.js don't work together);
// lib/ holds the same version for the pages that run without the engine. Colors are used as written, like in Wayfarer.
import { ColorManagement } from './lib/three.module.min.js';
ColorManagement.enabled = false;
export * from './lib/three.module.min.js';
