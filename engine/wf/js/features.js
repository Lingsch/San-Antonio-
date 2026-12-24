// Measurements are millimetres relative to the original eye line, before scaling.
// Brow height, nose depth below eye, nose half width, mouth drop, mouth half width.
export const anchors=[
 [91,64,25,133,50],[113,47,56,113,107],[78,52,96,103,78],[92,44,60,153,87],
 [78,54,126,164,155],[94,42,29,116,69],[88,69,52,119,51],[77,60,20,127,46],
 [62,44,54,95,63],[78,63,19,125,52],[67,46,32,107,85],[67,36,87,117,114],
 [79,41,27,89,47],[64,28,21,61,38],[79,41,27,89,47],[68,26,36,64,37]
]
export const features={
 browShape:['Original','Soft arch','Straight','Raised tails','Gentle slope','Strong arch'],
 noseShape:['Original','Broad','Narrow','Upturned','Long','Short'],
 mouthShape:['Original','Wide','Small','Upturned','Level','Crooked'],
 cheekShape:['Original','Full','High','Lean','Low','Wide']
}
export function labels(form){
 const id=parseInt(form)
 return ['Brows',({2:'Nostrils',3:'Upper beak',5:'Snout',7:'Muzzle',12:'Snout',13:'Bridge',14:'Bridge',15:'Bridge',16:'Faceplate'})[id]||'Nose',
 ({3:'Lower beak',12:'Lower muzzle',16:'Voice grille'})[id]||'Mouth',id===16?'Side panels':'Cheeks']
}
export function varyFace(roll){
 return Object.fromEntries(Object.entries(features).map(([k,list])=>[k,roll(list.length)]))
}
const sat=x=>Math.min(1,Math.max(0,x))
function bell(t){const q=sat(1-t*t);return q*q}
export function fitFeatures(o,e){
 const id=parseInt(o.form),[b,n,w,m,l]=anchors[id-1].map(v=>v*.001)
 const {browShape:B,noseShape:N,mouthShape:M,cheekShape:C}=o
 if(!(B||N||M||C))return null
 const r=e.h,ex=e.x,eye=e.y,wide=[3,5,12].includes(id)
 const slope=[0,0,.28,.10,.21,0,0,0,.14,.14,.08,-.15,.34,.12,.08,.12,.08][id]
 return (joint,x,y,z)=>{
  const brow=joint.startsWith('brow')
  if(!brow&&joint!=='head'&&joint!=='jaw')return [x,y,z]
  const restZ=z
  const ax=Math.abs(x),dy=y-eye,s=Math.sign(x),front=sat((z/e.z-.35)*3)
  if(!front&&!brow)return [x,y,z]
  if(B&&(brow||dy>0)){
   const q=Math.max(-1,Math.min(1,(ax-ex)/(ex*.72)))
   const gate=brow?1:front*bell((dy-b)/(b*.91))*sat(ax/(ex*.52))*sat((2.25-ax/ex)*2)
   const line=b+slope*r*q
   const delta=[0,.29*(1-q*q)-.055,-slope*q+.045,.29*q+.12,-.33*q+.035,.43*(1-Math.abs(q-.15))][B]
   y+=gate*(delta*r+(dy-line)*[0,-.11,.13,-.04,-.06,.19][B])
   z+=gate*r*[0,.072,.085,.08,.071,.12][B]
  }
  if(brow||dy>r*.32)return [x,y,z]
  if(C){
   const band=bell((dy+r*[0,1.09,.83,1.13,1.52,1.17][C])/(r*1.27))
   const side=sat((ax/ex-.45)*1.55),amount=(id===11?.5:1)*side*band*sat(z/e.z*2+.24)
   x+=s*r*amount*[0,.29,.2,-.24,.18,.42][C]
   y+=r*amount*[0,.035,.14,.04,-.135,0][C]
   z+=r*amount*front*[0,.115,.092,-.085,.085,.04][C]
  }
  if(N){
   const h=wide?r*1.24:Math.max(.63*r,(m-n)*1.03)
   const influence=front*bell((dy+n)/h)*sat((1.65-ax/w)*1.6)
   const gain=id===5?.19*sat(-dy/r*1.6):wide?.49:1
   x+=x*influence*gain*[0,.38,-.26,.09,-.08,-.18][N]
   y+=r*influence*gain*[0,0,0,.20,-.185,.115][N]
   z+=r*influence*gain*[0,.11,.13,.17,.22,-.028][N]
  }
  if(M){
   const u=Math.min(1.18,ax/l),band=bell((dy+m-.19*r*u*u)/(r*(wide?.99:.76)))
   const influence=front*band*sat((1.64-ax/l)*1.65)
   const dx=x*influence*[0,.24,-.20,.095,.035,.07][M]*(wide?.52:1)
   x+=dx
   y+=influence*r*[0,.045*u,-.045*u,.225*u*u,-.2*u*u,.19*s*u][M]*(wide?.64:1)
   z+=influence*r*[0,.049,.085,.058,.061,.055][M] - Math.abs(dx)*.12
  }
  // Fine lip strips run over the rounded muzzle on these rigs. Keep the
  // strip in front when its corners lift toward the fuller cheek surface.
  if((M||N||C)&&ax<1.12*l&&Math.abs(dy+m)<.37*r){
   if(id===7&&restZ>.303&&restZ<.319)z+=.009
   if(id===10&&restZ>.172&&restZ<.196)z+=.009
   if(id===14&&restZ>.173&&restZ<.193)z+=.005
  }
  if(id===2&&N&&ax>.038&&ax<.056&&dy<-.038&&dy>-.059&&restZ>.245)z+=.006
  return [x,y,z]
 }
}
export const looks=[
 ['Original',0,0,0,0],['Soft',1,1,3,1],['Angular',3,4,4,3],['Asymmetric',4,3,5,2]
]
export function applyLook(o,index){
 const [,browShape,noseShape,mouthShape,cheekShape]=looks[index]
 Object.assign(o,{browShape,noseShape,mouthShape,cheekShape})
}
