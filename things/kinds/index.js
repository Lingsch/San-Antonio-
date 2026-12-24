// All kinds of object in both games. import { KIND } from '.../things/kinds/index.js'
import { KIND, MAT, hands, litres, toughness, blow } from './core.js';
import './kitchen.js'; import './food.js'; import './home.js'; import './care.js'; import './work.js'; import './tools.js'; import './town.js'; import './yard.js'; import './play.js'; import './gear.js'; import './pan.js'; import './garden.js'; import './pool.js'; import './street.js'; import './shows.js';
export { KIND, MAT, hands, litres, toughness, blow };
// what holds water can be filled and poured out; what is said here comes after what the kind itself says it is for
const also = (ids, ...uses) => { for (const id of ids.split(' ')) for (const u of uses) if (KIND[id] && !KIND[id].uses.includes(u)) KIND[id].uses.push(u); };
also('kettle saucepan stockpot dutch_oven mixing_bowl pitcher glass mug plastic_cup empty_bottle empty_jug empty_glass_bottle empty_jar empty_can thermos teapot bowl coffee_maker jug5 vase pet_bowl measuring_cup wok bucket watering_can canteen barrel kiddie_pool rice_cooker coffee_mug steamer roasting_pan casserole', 'fill', 'pour');
also('glass mug plastic_cup empty_bottle empty_jug empty_glass_bottle empty_jar canteen thermos teapot pitcher jug5 bucket coffee_mug bowl', 'drink'); also('bathtub', 'runbath'); also('bleach water_filter', 'purify'); also('water_heater rain_barrel water_trough', 'drink'); also('gas_can', 'fill', 'pour'); also('lawn_mower chainsaw leaf_blower weed_trimmer generator', 'fill');
export const KINDS = Object.values(KIND);
const TAG = new Map();
for (const d of KINDS) for (const t of d.tags) { let a = TAG.get(t); if (!a) TAG.set(t, a = []); if (!a.includes(d.id)) a.push(d.id); }
export const tagged = t => TAG.get(t) || [];
export const is = (k, t) => !!KIND[k] && KIND[k].tags.includes(t);
export const TAGS = [...TAG.keys()].sort();
