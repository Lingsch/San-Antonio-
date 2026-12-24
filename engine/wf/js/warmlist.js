// Remembers every shader material that is made, so that engine/warm.js can build the shaders before they are needed.
import { Material } from '../../vendor/three.module.min.js';
export const MADE = new Set(); const set = Material.prototype.setValues; Material.prototype.setValues = function (v) { if (this.isShaderMaterial) MADE.add(this); return set.call(this, v); };
