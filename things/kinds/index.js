// All kinds of object in both games. import { KIND } from '.../things/kinds/index.js'
import { KIND, MAT, hands, litres, toughness, blow } from './core.js';
import './kitchen.js'; import './food.js'; import './home.js'; import './care.js'; import './work.js'; import './tools.js'; import './town.js'; import './yard.js'; import './play.js'; import './gear.js';
export { KIND, MAT, hands, litres, toughness, blow };
export const KINDS = Object.values(KIND);
const TAG = new Map();
for (const d of KINDS) for (const t of d.tags) { let a = TAG.get(t); if (!a) TAG.set(t, a = []); if (!a.includes(d.id)) a.push(d.id); }
export const tagged = t => TAG.get(t) || [];
export const is = (k, t) => !!KIND[k] && KIND[k].tags.includes(t);
export const TAGS = [...TAG.keys()].sort();
