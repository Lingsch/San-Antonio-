// Order is coat, mantle, belt, brooch, bearing. Profession does not change gameplay equipment.
const professions={
 innkeeper:[2,0,2,2,2],smith:[2,0,1,0,3],miller:[2,3,1,0,1],ferryman:[5,1,5,0,1],
 midwife:[1,3,3,2,2],gravedigger:[1,1,5,3,3],herbalist:[1,2,3,4,2],clerk:[7,0,4,0,4],
 'gate guard':[6,3,5,1,4],fisher:[5,0,1,0,1],shepherd:[8,4,1,4,1],priest:[4,2,0,2,4],
 baker:[2,0,0,2,2],tanner:[2,4,1,0,3],hunter:[6,4,1,4,2],weaver:[3,3,1,5,2],
 carter:[8,0,2,0,3],schoolteacher:[4,0,4,1,4],moneylender:[3,2,2,2,4],
 'rat-catcher':[1,1,2,0,2],'bell-ringer':[4,3,5,3,1],'candle-maker':[2,0,3,2,1],
 cooper:[2,3,1,0,3],beekeeper:[5,1,3,5,2],ruler:[3,2,0,1,4],envoy:[4,3,4,5,4]
}
export function occupation(land,id,roll){
 const trade=id===-1?'ruler':id==='envoy'?'envoy':land.folkNames?.[id>=100?5+(id-100)%5:id]?.trade
 const [coat,mantle,belt,badge,bearing]=Object.hasOwn(professions,trade)?professions[trade]:[1+roll(6),roll(5),roll(6),roll(6),1+roll(4)]
 return {coat,mantle,belt,badge,bearing,cloth:roll(10),border:roll(6)}
}
// Apply a visual posture to unoccupied upper body joints before action-specific poses.
export function posture(m,T,st,cycle,speed){
 const k=m.creation?.bearing
 if(!k||st.sit||st.work||st.talk||st.act||st.sneak||st.air||st.swim||st.ride||st.glide||st.block||st.dead||st.sleep||st.aim||st.hurt)return
 const sway=Math.sin(cycle)*Math.min(1,speed/4),breath=Math.sin(m.pose.t*(1.2+k*.23))
 T.spine[0]+=[0,.06,.105,.145,-.047][k]+breath*.012
 T.spine[2]+=sway*[0,.05,.016,.088,.009][k]
 T.head[0]+=[0,-.038,-.075,-.083,.022][k]
 T.head[1]+=Math.sin(m.pose.t*.69)*[0,.078,.16,.032,.042][k]
 if(m.gear.weapon||m.gear.shield||m.gear.offhand)return
 for(const side of ['L','R']){
  const arm=T['arm'+side],fore=T['fore'+side]
  arm[0]*=[1,1.08,1.24,.73,.62][k]
  arm[2]+=(side==='L'?1:-1)*[0,.018,.01,.128,.03][k]
  fore[0]-=[0,.03,.34,.13,.06][k]
 }
}
