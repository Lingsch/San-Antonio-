import {fitHeadwear} from './headwear.js'
import {decorate} from './heritage.js'
import {paint,silver} from './complexion.js'
import {faceSurface,fitLids,varrLip} from './faceSurface.js'
import {fitFeatures} from './features.js'
import {cuts,lens} from './eyelids.js'
import {dress} from './wardrobe.js'
import {adorn,glow,stain,dyes} from './adorn.js'
import {details,resident} from './lineage.js'
export function farLook(land,id,disaster){
 const o=resident(land,id,disaster),f=forms[o.index]
 return {hat:null,creation:clean({...o,v:1,form:f.k,variant:f.models[o.model%f.models.length].f})}
}
// Character creation 02. The visual lineage is separate from the four gameplay records.
import {CHARS} from './charlist.js'
const traits=[
 ['Cheekbones','cheek','round',0x238582],
 ['Gill fans','gill','round',0x2294bc],
 ['Crown feathers','crest','round',0xffae30],
 ['Brow ridge','ridge','diamond',0xff8230],
 ['Lower jaw','jaw','round',0xf2ac39],
 ['Canopy','canopy','diamond',0x3dcdb3],
 ['Horn spread','horns','bar',0xcade53],
 ['Veil flare','veil','round',0x69d9eb],
 ['Braid volume','braids','round',0x3cae95],
 ['Fin span','ear','diamond',0xffb33f],
 ['Ear span','ear','round',0xff9050],
 ['Crest height','crest','slit',0xbadb48],
 ['Feelers','antenna','round',0x62e2e2],
 ['Cap width','cap','round',0x48a9b4],
 ['Feelers','antenna','diamond',0xeab661],
 ['Crown width','cap','lens',0xffb747]
]
export const forms=CHARS.map((c,i)=>({...c,cuts:cuts[i],label:traits[i][0],part:traits[i][1],pupil:traits[i][2],iris:traits[i][3]}))
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
const step=v=>Number.isInteger(v)?clamp(v,-2,2):0
export const fields=['height','frame','head','jaw','depth','nose','spacing','size','angle','trait']
export function clean(input){
 if(input?.v!==1)return null
 const form=forms.find(f=>f.k===input.form)
 if(!form)return null
 const o={v:1,form:form.k,variant:form.models.some(m=>m.f===input.variant)?input.variant:form.models[0].f}
 for(const f of fields)o[f]=step(input[f])
 for(const [f,max] of [['cutEye',3],['iris',8],['pupil',4],['mood',3],['tone',6]])o[f]=Number.isInteger(input[f])?clamp(input[f],0,max):0
 return Object.assign(o,details(input))
}
export const pigmentNames=['Original','Copper','Dawn','Sea glass','Dusk','Frost','Sienna']
const pigments=[null,[1,.64,.37],[1,.72,.71],[.39,.85,.73],[.65,.57,.94],[.67,.87,1],[.71,.395,.245]]
const irisColors=[0,0x218e79,0x529fc7,0x525bb5,0x966542,0xf4a832,0xa6ce6e,0xb879ca,0xb7d4dc]
export const irisNames=['Original','Jade','Lagoon','Indigo','Hazel','Amber','Leaf','Orchid','Ice']
export const moods=['Resting','Bright','Resolute','Gentle']
const shapes=['Native','Round','Slit','Diamond','Bar']
export const shapeNames=shapes
export const isEye=n=>/^(eyes|eyeL|eyeR)$/.test(n)
export function sockets(T){
 const sockets=[-1,1].map(side=>({side,lo:[99,99,99],hi:[-99,-99,-99]}))
 for(let i=0;i<T.J.length;i++){
  const joint=T.jn[T.J[i]]
  if(!isEye(joint))continue
  const e=sockets[+(T.P[3*i]>0)]
  e.joint=joint
  for(let a=0;a<3;a++){
   const v=T.P[3*i+a]
   e.lo[a]=Math.min(e.lo[a],v);e.hi[a]=Math.max(e.hi[a],v)
  }
 }
 return sockets.map(({side,joint,lo,hi})=>{
  if(!joint)throw Error('Missing eye on '+T.file)
  return {side,joint,x:(lo[0]+hi[0])/2,y:(lo[1]+hi[1])/2,z:hi[2],w:(hi[0]-lo[0])/2,h:(hi[1]-lo[1])/2,d:hi[2]-lo[2]}
 })
}
export function sculpt(T,o,lite,skin,originalHair,headwear,chest){
 const form=forms.find(f=>f.k===o.form),eyes=sockets(T),eyeY=(eyes[0].y+eyes[1].y)*.5
 const unit=eyes[1].h,features=new Set(),head=new Set(['head'])
 for(const n in T.joints){
  for(let j=n;j;j=T.joints[j]?.parent)if(j==='head'){head.add(n);break}
  if(n.startsWith(form.part))features.add(n)
 }
 const frame=1+o.frame*.043,skull=1+.037*o.head,depth=1+.045*o.depth
 const offset=T.joints.head.w,chin=1+.069*o.jaw
 // A branch tip inherits its parent's bent attachment point. Multi-joint
 // gills, tails and treant sprays would otherwise pull apart at the seam.
 const appendage=/^(ear|gill|horn|crest|antenna|wing|hind|fin|plume|frond|canopy|spray|bough|veil|cap|bud|tail)/i;
 const flexible=/^(wing|hind|gill|fin|ear|veil|antenna|spray)/i;
 const roots=new Map();
 function bend(n,dx,dy,dz){
  const span=Math.hypot(dx,dy,dz),soft=flexible.test(n)?1.35:1;
  const flare=[0,-.09,.13,.18,.24,.08][o.ruin];
  return [dx*flare*soft,span*soft*[0,-.25,.14,.11,.26,.17][o.ruin],
   dz*flare+(o.ruin===5?.12*Math.sin(dx*14)*span:0)];
 }
 function shift(n){
  if(roots.has(n))return roots.get(n);
  const parent=T.joints[n].parent,at=T.joints[n].w;
  let delta=[0,0,0];
  if(parent && appendage.test(parent)){
   const base=T.joints[parent].w,offset=shift(parent);
   delta=bend(parent,at.x-base.x,at.y-base.y,at.z-base.z).map((v,i)=>v+offset[i]);
  }
  roots.set(n,delta);return delta;
 }
 function warp(n,x,y,z){
  const anchor=T.joints[n]?.w||offset;
  if(o.ruin&&appendage.test(n)){
   const delta=bend(n,x-anchor.x,y-anchor.y,z-anchor.z),root=shift(n);
   x+=root[0]+delta[0];y+=root[1]+delta[1];z+=root[2]+delta[2];
  }
  if(!head.has(n))return [x*frame*(features.has(n)?1+.094*o.trait:1),y,z*(1+.028*o.frame)]
  const cheek=Math.exp(-(((y-eyeY)/unit+.78)**2)*1.34)
  const lower=clamp((eyeY-y)/unit*.53,0,1)
  if(features.has(n)){
   const f=.112*o.trait
   if(form.part==='crest')y+=(y-anchor.y)*f
   else if(form.part==='jaw'){z+=(z-anchor.z)*f;y+=(y-anchor.y)*f*.5}
   else if(form.part==='antenna'){x+=(x-anchor.x)*f;y+=(y-anchor.y)*f}
   else x+=(x-anchor.x)*f
  }
  if(n==='head'||n==='jaw'){
   const u=x/unit,v=(y-eyeY)/unit
   const front=clamp((z-eyes[1].z*.47)/(unit*1.2),0,1)
   z+=o.nose*unit*.17*front*Math.exp(-u*u*1.59-(v+.61)**2*2.5)
   const lip=front*Math.exp(-((v+1.37)**2)*3.25-u*u*.7)
   y+=lip*unit*(u*u-.25)*[0,.28,-.185,.127][o.mood]
  }
  if(form.part==='cheek')x*=1+.042*o.trait*cheek
  if(form.part==='ridge')z+=unit*.119*o.trait*Math.exp(-(((y-eyeY)/unit-1.09)**2)*2)*clamp(z/.21,0,1)
  return [x*skull*(1+(chin-1+[0,.035,-.012,.021,.052][o.years])*lower),offset.y+(y-offset.y)*skull,z*skull*depth]
 }
 const joints={}
 for(const [n,j] of Object.entries(T.joints))joints[n]={...j,w:j.w.clone().set(...warp(n,j.w.x,j.w.y,j.w.z))}
 const shapeFace=fitFeatures(o,eyes[1])
 const pigment=pigments[o.tone]
 let seatBase=Infinity
 const mouth=[]
 const P=[],N=[],C=[],J=[],cw=[],source=[]
 const add=(ji,x,y,z,nx,ny,nz,r,g,b,i)=>{
  const n=T.jn[ji],face=head.has(n)
  const sx=face?skull:frame,sy=face?skull:1,sz=face?skull*depth:1+.028*o.frame
  const len=Math.hypot(nx/sx,ny/sy,nz/sz)||1
  if(i>=0&&(n==='head'||n==='jaw')&&z>eyes[1].z*.52){
   const u=x/unit,v=(y-eyeY)/unit
   const weight=Math.exp(-((v+1.68)**2)*3.1-u*u*.68)
   if(weight>.02)mouth.push([J.length,weight,u])
  }
  if(pigment&&i>=0&&(n==='head'||features.has(n)||/^(ear|gill|jaw|hand|tail|horn|crest|bough|cap|bud|antenna|wing)/.test(n))){
   const l=.3*r+.59*g+.11*b
   if(l>.12&&l<.945){
    const k=Math.min(1.42,l/(.3*pigment[0]+.59*pigment[1]+.11*pigment[2]))
    ;[r,g,b]=[r,g,b].map((v,j)=>.38*v+.62*Math.min(1,pigment[j]*k))
   }
  }
  if(o.ruin&&i>=0){
   const c=stain[o.ruin],mix=.49
   const flesh=appendage.test(n)||/^(head|jaw|hand|nose|cheek)/i.test(n)
   if(flesh&&(o.ruin===1||o.ruin===4)){
    const l=.30*r+.59*g+.11*b
    const vein=Math.sin(33*x+5*Math.sin(14*y))+Math.sin(28*z-19*y)
    if(o.ruin===1){
     const pallor=.17+.59*l+.025*vein
     ;[r,g,b]=[pallor*.97,pallor,pallor*.945]
    }else{
     const heat=Math.max(0,1-Math.abs(vein)*2.8)
     ;[r,g,b]=[.34+.50*l+.15*heat,.022+.065*l+.30*heat,.016+.035*l]
    }
   }else if(flesh){
    const l=.3*r+.59*g+.11*b
    const mineral=o.ruin===2?[1,.66,.16]:o.ruin===3?[.38,.74,.27]:[.66,.41,.89]
    ;[r,g,b]=[r,g,b].map((v,j)=>.23*v+.77*mineral[j]*(.31+.69*l))
   }else{
    ;[r,g,b]=[r,g,b].map((v,j)=>v*(1-mix)+mix*((c>>(16-j*8))&255)/255*(.35+.65*v))
   }
  }
  if(shapeFace){
   if(isEye(n)){
    // Preserve the lid outline and lift it clear of fuller cheeks.
    z+=unit*([0,.115,.125,.02,.035,.086][o.cheekShape]+(o.browShape?.025:0)+(form.part==='jaw'?.245:0))
   }else [x,y,z]=shapeFace(n,x,y,z)
  }
  if(n==='pelvis')seatBase=Math.min(seatBase,y)
  P.push(...warp(n,x,y,z));N.push(nx/sx/len,ny/sy/len,nz/sz/len)
  C.push(r,g,b);J.push(ji);cw.push(T.cw[i]||0);source.push(i)
 }
 let lipColor
 const coveredHair=headwear && !['crown','scarf'].includes(headwear.type) ? T.jn.indexOf('hair') : -1
 for(let i=0;i<T.J.length;i++){
  if(i%3===0 && T.J[i]===coveredHair && T.J[i+1]===coveredHair && T.J[i+2]===coveredHair){i+=2;continue}
  if(o.form==='07-varr'&&i%3===0&&T.jn[T.J[i]]==='head'&&varrLip(T.P,i,eyeY)){
   lipColor??=Array.from(T.C.slice(3*i,3*i+3))
   i+=2
   continue
  }
  if(isEye(T.jn[T.J[i]]))continue
  const k=i*3
  // The human brows are straight bars with vertices only at the ends.
  // Subdivide them before applying the arch so the bend has a midpoint.
  if(o.browShape&&T.jn[T.J[i]]==='brows'){
   const v=[i,i+1,i+2].map(j=>[...T.P.subarray(j*3,j*3+3),...T.N.subarray(j*3,j*3+3),...T.C.subarray(j*3,j*3+3)])
   const [a,b,c]=v
   const [ab,bc,ca]=v.map((p,j)=>p.map((x,l)=>(x+v[(j+1)%3][l])*.5))
   for(const p of [a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca])add(T.J[i],...p,i)
   i+=2
   continue
  }
  add(T.J[i],T.P[k],T.P[k+1],T.P[k+2],T.N[k],T.N[k+1],T.N[k+2],T.C[k],T.C[k+1],T.C[k+2],i)
 }
 const ornament=J.length
 const faceY=warp('head',0,eyeY,0)[1],front=faceSurface(P,J,T.jn,ornament,faceY)
 // Surfaces added here already use the actor's sculpted coordinates.
 function direct(x,y,z,col,moving=false){
  const i=J.length
  if(moving){
   const u=x/unit,v=(y-faceY)/unit
   mouth.push([i,Math.exp(-((v+1.68)**2)*3.1-u*u*.68),u])
  }
  P.push(x,y,z);N.push(0,0,1);C.push(...col);J.push(T.jn.indexOf('head'));cw.push(0);source.push(-1)
 }
 if(lipColor){
  const length=.049*[1,1.21,.82,1.08,1.03,1.06][o.mouthShape]
  let prior
  for(let j=-16;j<=16;j++){
   const t=j/16
   const curve=[.007,.01,.003,.019,0,.007][o.mouthShape]+[0,.009,-.008,.004][o.mood]
   const [x,y]=warp('head',t*length,eyeY-.122+curve*t*t+(o.mouthShape===5?.012*t:0),.31)
   const pair=[-.004,.004].map(d=>[x,y+d,front(x,y+d)+.004])
   if(prior)for(const p of [prior[0],pair[0],pair[1],prior[0],pair[1],prior[1]])direct(...p,lipColor,true)
   prior=pair
  }
 }
 const hair=silver(dyes[o.dye],o.years)
 if(o.growth||o.mantlePattern||o.mark){
  const start=P.length
  decorate(o,{front,direct,C,faceY,skull,lite,skin,stain:stain[o.ruin]})
  for(let k=start;k<P.length;k+=9){
   const ax=P[k+3]-P[k],ay=P[k+4]-P[k+1],az=P[k+5]-P[k+2]
   const bx=P[k+6]-P[k],by=P[k+7]-P[k+1],bz=P[k+8]-P[k+2]
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
   const length=Math.hypot(nx,ny,nz)
   if(length)for(let i=k;i<k+9;i+=3){N[i]=nx/length;N[i+1]=ny/length;N[i+2]=nz/length}
  }
 }
 paint(o,{front,direct,C,faceY,skull,lite,skin,hair})
 // Lip paint and jaw tufts follow the same speech deformation as the skin.
 const movingAlready=new Set(mouth.map(entry=>entry[0]))
 for(let i=ornament;i<J.length;i++){
  if(movingAlready.has(i))continue
  const u=P[3*i]/unit,v=(P[3*i+1]-faceY)/unit
  const weight=Math.exp(-((v+1.68)**2)*3.1-u*u*.68)
  if(weight>.02)mouth.push([i,weight,u])
 }
 const paintedFront=J.length===ornament?front:faceSurface(P,J,T.jn,J.length,faceY)
 dress(T,o,lite,add,chest)
 adorn(T,o,eyes,lite,add)
 if(headwear){
  fitHeadwear(headwear,P,J,T.jn,ornament,faceY,unit,(a,b,c,col)=>{
   const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i])
   const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
   const length=Math.hypot(...n)
   if(!length)return
   for(const point of [a,b,c]){
    P.push(...point);N.push(...n.map(x=>x/length));C.push(...col)
    J.push(T.jn.indexOf('head'));cw.push(0);source.push(-1)
   }
  })
 }
 const first=J.length
 for(const e of eyes){
  const begin=J.length
  lens(T,e,form,o,lite,glow[o.ruin]||irisColors[o.iris]||form.iris,o.pupil?shapes[o.pupil].toLowerCase():form.pupil,(...points)=>{
  for(const p of points)add(T.jn.indexOf(e.joint),...p,-1)
  })
  fitLids(P,begin,J.length,lite,paintedFront)
 }
 const scale=form.scale*(1+o.height*.037)
 return {...T,P:Float32Array.from(P),N:Float32Array.from(N),C:Float32Array.from(C),J:Uint8Array.from(J),cw:Float32Array.from(cw),joints,
   pid:Uint16Array.from(source,i=>T.pid[i]??0),vrole:Int8Array.from(source,i=>T.vrole[i]??-1),
   creation:{seatBase:Number.isFinite(seatBase)?seatBase:joints.pelvis.w.y-.1,bearing:o.bearing,hair:o.cut>1?hair:silver(originalHair,o.years),ornament,ruin:o.ruin,first,scale,mouth,headY:joints.head.w.y,eyeY:warp('head',0,eyeY,0)[1],unit,form:form.k,eyes,mood:o.mood}}
}

// Limit the animation update to the new eye geometry. Work in the rest frame so
// shrinking a joint cannot send a small face's eyes toward a shared pivot.
export function express(m,name){
 if(m.pose.frame===name)return
 m.pose.frame=name
 const face=m.root.userData.dress?.body||m.root.userData.skin.geometry,c=m.creation,attr=face.attributes.position
 const rest=c.rest,closed=name==='shut'||name==='sleep'
 // Hide glints and iris during sleep and blinks. Only touch the eye colors on crossing the lid state.
 if(!!c.closed!==closed){
  const paint=face.attributes.color
  if(closed){
   c.eyePaint=paint.array.slice(c.first*3)
   for(let k=c.first*3;k<paint.array.length;k+=3)paint.array.set([.15,.102,.145],k)
  }else{
   paint.array.set(c.eyePaint,c.first*3)
   delete c.eyePaint
  }
  c.closed=closed
  paint.needsUpdate=true
 }
 const [open,tilt,curve]=({happy:[.67,.02,.29],angry:[.74,.23,0],hurt:[.44,-.19,-.07],
  talk1:[.91,0,.028],talk2:[1.045,-.055,0],sleep:[.085,0,-.19],shut:[.085,0,.09]})[name]||[1,0,0]
 for(let i=c.first,k=0;i<attr.count;i++,k+=3){
  const e=c.eyes[+(rest[k]>0)],u=(Math.abs(rest[k])-Math.abs(e.cx))/e.rx
  attr.array[3*i+1]=e.cy+(rest[k+1]-e.cy)*open+(tilt*u+curve*(1-u*u))*e.ry
  attr.array[3*i+2]=rest[k+2]+(closed ? .003 : 0)
 }
 const talk=name==='talk1' ? .12 : name==='talk2' ? .26 : 0
 const arc=name==='happy' ? .32:name==='angry'||name==='hurt'?-.23:0
 for(const [i,weight,u,y,z] of c.mouth){
  attr.array[3*i+1]=y+c.unit*weight*(arc*(u*u-.23)-talk)
  attr.array[3*i+2]=z+talk*c.unit*weight*.36
 }
 attr.needsUpdate=true
}
export function bindFace(T){
 const c=T.creation
 for(const e of c.eyes){
  const lo=[99,99],hi=[-99,-99]
  for(let i=c.first;i<T.J.length;i++){
   if(T.P[i*3]*e.side<=0)continue
   for(let j=0;j<2;j++){
    lo[j]=Math.min(lo[j],T.P[3*i+j]);hi[j]=Math.max(hi[j],T.P[3*i+j])
   }
  }
  Object.assign(e,{cx:(lo[0]+hi[0])/2,cy:(lo[1]+hi[1])/2,rx:(hi[0]-lo[0])/2,ry:(hi[1]-lo[1])/2})
 }
 for(const m of c.mouth)m.push(T.P[3*m[0]+1],T.P[3*m[0]+2])
 c.rest=T.P.slice(c.first*3)
 return T
}

