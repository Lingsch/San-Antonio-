import {heritage,varyHeritage} from './heritage.js'
import {complexion,varySkin} from './complexion.js'
import {features,varyFace} from './features.js'
import {occupation} from './trades.js'
import {wardrobe} from './wardrobe.js'
// Numeric choices are part of the save format. Append new options at the end.
export const options={
 ...wardrobe,...features,...complexion,...heritage,
 bearing:['Original','Relaxed','Alert','Heavy','Formal'],
 cut:['Original','Shaved','Side sweep','Twin buns','High knot','Twin plaits','Ridge cut','Bob','Long locks','Quiff','High tail','Temple braids'],
 dye:['Chestnut','Ink','Flax','Copper','Silver','Plum','Ocean','Moss'],
 horns:['None','Ibex','Ram','Antlers','Imp'],
 gills:['None','Fronds','Fans','Streamers'],
 antenna:['None','Club','Plumed','Lantern'],
 crest:['None','Quills','Fan','Sail'],
 wings:['None','Feathers','Lacewing','Drake','Petal'],
 tattoo:['None','Twin bars','Diamond','Tears','Sun','Claw','Constellation'],
 accent:['Turquoise','Honey','Coral','Indigo','Fern','Pearl','Rose','Charcoal'],
 ruin:['Unaffected','Dead Fleet','Combine','Overgrowth','Brood','Wizard']
}
export const disasters=['','lich','gold','green','titan','wizard']
export function details(o){
 return Object.fromEntries(Object.entries(options).map(([k,a])=>[k,Number.isInteger(o[k])&&o[k]>=0&&o[k]<a.length?o[k]:0]))
}
export function vary(roll,index){
 const pick=k=>1+roll(options[k].length-1)
 const o={cut:index===0?roll(options.cut.length):0,dye:roll(8),accent:roll(8),tattoo:roll(3)?pick('tattoo'):0}
 const native=['','gills','crest','horns','horns','crest','horns','wings','','gills','','crest','antenna','gills','antenna','crest'][index]
 if(native&&roll(3))o[native]=pick(native)
 else if(!roll(4)){const k=['horns','crest','antenna','gills'][roll(4)];o[k]=pick(k)}
 if(!roll([2,12,14].includes(index)?3:12))o.wings=pick('wings')
 return o
}
export function resident(land,id,disaster=''){
 let seed=2166136261
 for(const c of JSON.stringify([land.seed,land.gx,land.gy,id]))seed=Math.imul(seed^c.charCodeAt(0),16777619)
 const roll=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return Math.floor((seed>>>0)*n/4294967296)}
 const pool=({frost:[8,6,4],storm:[9,7,2],isles:[1,9,2],jungle:[2,12,5],under:[8,10,13],plains:[0,6,12],sands:[11,3,15],canyon:[3,4,11]})[land.zone]
 const index=pool&&roll(4)?pool[roll(pool.length)]:roll(16)
 const o={index,model:roll(10000),...vary(roll,index),iris:roll(9),tone:roll(7),mood:roll(4),pupil:roll(5)}
 for(const k of ['height','frame','head','jaw','depth','nose','angle','size','spacing','trait'])o[k]=roll(5)-2
 Object.assign(o,occupation(land,id,roll))
 o.cutEye=roll(4)
 Object.assign(o,varyFace(roll),varySkin(roll,index),varyHeritage(roll))
 o.ruin=Math.max(0,disasters.indexOf(disaster))
 return o
}
