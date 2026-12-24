import {silver} from './complexion.js'
import {Vector3 as V,CatmullRomCurve3} from './three.js'
export const dyes=[0x63351e,0x241e31,0xeac379,0xb04823,0xd2dae3,0x713759,0x275574,0x43593e]
const accents=[0x31bbc1,0xe8a439,0xe55b44,0x504b96,0x74ab45,0xffefd1,0xd56395,0x282339]
export const glow=[0,0x79faff,0xffcb31,0xc8ff41,0xff5314,0xd0a3ff]
export const stain=[0,0x878c82,0xac6d19,0x365933,0xb21e0d,0x553377]
const rgb=h=>[h>>16,(h>>8)&255,h&255].map(v=>v/255)
export function adorn(T,o,eyes,lite,emit){
 const head=T.jn.indexOf('head'),back=T.jn.indexOf('spine'),y=eyes[1].y
 const r=Math.max(.19,Math.min(.36,eyes[1].z*.98)),a=accents[o.accent],hair=silver(dyes[o.dye],o.years)
 // Sweep tapered strands along rest-space splines with parallel transported rings.
 let inherited=true
 function strand(col,width,path,j=head){
  if(o.ruin&&inherited){
   // A spatial field keeps adjoining barbs and branches attached as they bend.
   path=path.map(([x,v,z])=>{
    const extent=Math.max(0,Math.abs(x)-.76,v-.82,-z-.72)
    const side=Math.sign(x)
    switch(o.ruin){
     case 1:return [x-side*.06*extent,v-.38*extent,z-.11*extent]
     case 2:return [x+side*.12*extent,v+.16*extent,z]
     case 3:return [x+side*.19*extent,v+.17*extent,z+.19*Math.sin(x*3)*extent]
     case 4:return [x+side*.22*extent,v+.34*extent,z-.18*extent]
     default:return [x+.14*Math.sin(v*2)*extent,v+.2*extent,z+.19*Math.sin(x*2)*extent]
    }
   })
   width=width.map(w=>w*[1,.7,1.16,1.09,1.25,.85][o.ruin])
  }
  const curve=new CatmullRomCurve3(path.map(([u,v,w])=>new V(u*r,y+v*r,w*r)))
  const m=(path.length-1)*(lite?1:2),n=lite?5:8,c=rgb(col)
  if(o.ruin&&inherited){
   const tint=rgb(stain[o.ruin])
   for(let i=0;i<3;i++)c[i]=.28*c[i]+.72*tint[i]
  }
  let last,axis=new V(0,0,1)
  for(let i=0;i<=m;i++){
   const t=i/m,p=curve.getPoint(t),d=curve.getTangent(t)
   if(Math.abs(axis.dot(d))>.99)axis=new V(1,0,0)
   if(Math.abs(axis.dot(d))>.99)axis=new V(0,1,0)
   const b=new V().crossVectors(d,axis).normalize()
   axis=new V().crossVectors(b,d)
   const ring=[],k=t*(width.length-1),h=Math.min(width.length-2,Math.floor(k))
   const rad=r*(width[h]+(k-h)*(width[h+1]-width[h]))
   for(let l=0;l<n;l++){
    const ang=l*Math.PI*2/n,normal=axis.clone().multiplyScalar(Math.cos(ang)).addScaledVector(b,Math.sin(ang))
    const point=p.clone().addScaledVector(normal,rad)
    ring.push([j,...point.toArray(),...normal.toArray(),...c.map(v=>Math.min(1,v*(.74+.32*t+.05*Math.cos(ang*3)))),-1])
   }
   if(!last&&rad>0){
    const center=[j,...p.toArray(),...d.clone().negate().toArray(),...c,-1]
    for(let l=0;l<n;l++)for(const v of [center,ring[(l+1)%n],ring[l]])emit(...v)
   }
   if(last)for(let l=0;l<n;l++){
    const q=(l+1)%n
    for(const v of [last[l],last[q],ring[l],ring[l],last[q],ring[q]])emit(...v)
   }
   last=ring
  }
 }
 const lock=(path,w=.16)=>strand(hair,[w*.65,w,.008],path)
 const bead=(c,x,v,z,w)=>strand(c,[0,w*.73,w,w*.73,.001],[[x,v-w,z],[x,v-.7*w,z],[x,v,z],[x,v+.7*w,z],[x,v+w,z]])
 const cut=o.cut
 if(cut>1){
  // Follow the upper skull from the fringe to the nape. Leave the sides bare on the ridge.
  if(cut!==6)for(let i=-5;i<=5;i++){
   const t=i*.27,x=Math.sin(t),h=Math.cos(t)
   lock([[x*.91,.36*h+.08,.86*h],[x*1.02,.72*h,.69*h],[x*1.04,1.05*h,.18*h],[x*1.03,.86*h,-.55*h],[x*.87,-.27,-.87*h]],.214)
  }
  if(cut===2||cut===9)for(let i=0;i<6;i++)lock([[-.58+i*.16,.59,.23],[-.35+i*.16,1.14+(cut===9?.43:0),.52],[.42+i*.086,.73,.86],[.8,.22+i*.08,.59]],.19)
  if(cut===4)bead(hair,0,1.37,-.22,.49)
  if(cut===6)for(let i=-3;i<=3;i++)lock([[0,.51,i*.2],[0,1.22,i*.23],[0,1.65,i*.23-.3]],.2)
  if(cut===10)lock([[0,.7,-.4],[0,1.47,-1],[0,.26,-1.68],[-.58,-1.3,-1.15]],.29)
 }
 for(const s of [-1,1]){
  const path=ps=>ps.map(([x,v,z])=>[s*x,v,z])
  const branch=(ps,w=.12,c=a,j=head)=>strand(c,[w,w*.82,.002],path(ps),j)
  if(cut===3)bead(hair,s*.97,1.02,-.15,.52)
  if(cut===5||cut===11)for(let i=0;i<2;i++){
   const length=cut===5?1.83:1
   lock(path(Array.from({length:11},(_,k)=>[1.025+.084*Math.sin(k*2+i*Math.PI),.56-length*k/10,.32+.1*Math.cos(k*2+i*Math.PI)])),.113)
   bead(a,s*1.025,.64-length,.32,.106)
  }
  if(cut===7||cut===8)for(let i=0;i<7;i++){
   const t=i*.39,x=Math.cos(t),z=-Math.sin(t)
   lock(path([[x*.48,.72,z*.48],[x,.3,z],[x*1.12,-.42,z],[x*1.05,(cut===7?-.75:-1.8)+.08*Math.cos(i),z*.91]]),.235)
  }
  if(o.horns===1)branch([[.52,.56,0],[.84,1.16,-.14],[.75,1.65,-.72],[.6,1.81,-1]],.22)
  if(o.horns===2)branch([[.58,.58,0],[1.03,.89,-.35],[1.33,.32,-.52],[1.28,-.16,.1],[1.14,.32,.43]],.24)
  if(o.horns===3){
   branch([[.5,.5,0],[.89,1.03,.04],[1.38,1.38,-.25],[1.56,1.98,-.3]],.15)
   for(let i=0;i<2;i++)branch([[.86+i*.4,1+i*.31,0-i*.19],[.84+i*.42,1.42+i*.27,.12],[.67+i*.44,1.68+i*.34,.06]],.083)
  }
  if(o.horns===4)branch([[.52,.55,.25],[.76,.94,.2],[.75,1.32,.34]],.21)
  if(o.gills)for(let i=-1;i<=1;i++){
   branch([[.67,.02,0],[1.15,.05+i*.42,0],[1.68,.06+i*.78,-.19],[1.91,i*.94-(o.gills===3?.88:0),-.4]],o.gills===2?.23:.091)
   if(o.gills===1)for(let k=0;k<4;k++)branch([[1.1+k*.14,i*(.39+k*.1),-.05],[1.24+k*.14,i*(.39+k*.1)+.21,.07]],.05)
  }
  if(o.antenna){
   branch([[.3,.67,.35],[.54,1.48,.36],[1.08,1.77,.57]],.067)
   if(o.antenna===2)for(let k=0;k<5;k++)branch([[.43+k*.11,1.26+k*.112,.38],[.25+k*.12,1.65+k*.104,.36]],.05)
   else bead(a,s*1.08,1.77,.57,o.antenna===3?.18:.098)
  }
  if(o.wings){
   const u=o.wings,span=[0,2.9,2.25,3.1,1.83][u],count=[0,9,6,5,7][u]
   const root=[.22,(T.joints.spine.w.y-y)/r+.38,-.4]
   for(let i=0;i<count;i++){
    const t=i/(count-1),x=span*(1-.47*t),v=1.08-3.34*t
    const tip=[x,v,-1.41+.27*t],mid=[x*.68,v*.62+(u===3?.76:.08),-1.09]
    branch([root,mid,tip],u===2?.096:.254,i%3?a:0xffe5ae,back)
    if(u===3&&i)branch([mid,[x+.21,v+.46,-1.39],tip],.112,a,back)
   }
  }
  if(o.ruin){
   inherited=false
   const c=glow[o.ruin],b=stain[o.ruin]
   if(o.ruin===1)for(let i=0;i<3;i++)branch([[.38,-.68-i*.32,.3],[.77,-.48-i*.29,.19],[1.19,-.18-i*.32,-.28]],.105,0xe2eee0,back)
   if(o.ruin===2)for(let i=0;i<4;i++)branch([[.45,-.94,.04],[.92+i*.11,-.41-i*.18,.07],[1.03+i*.24,.49-i*.37,.1]],.205,i%2?c:0xc68015,back)
   if(o.ruin===3){
    branch([[.67,0,.24],[1.03,.78,.12],[.81,1.4,-.11],[1.27,1.78,0]],.14,b)
    for(let i=0;i<5;i++)branch([[.85,1.35,0],[.89+.44*Math.cos(i*1.26),1.35+.44*Math.sin(i*1.26),.22]],.155,0xff896f)
    bead(c,s*.85,1.35,.24,.13)
   }
   if(o.ruin===4)for(let i=0;i<3;i++)branch([[.37+i*.21,.36,0],[.57+i*.25,.9-i*.12,-.19],[.79+i*.36,1.85-i*.36,-.66]],.23,i===1?c:b)
   if(o.ruin===5)for(let i=0;i<5;i++){
    const t=i*.62
    strand(i%2?c:0x8262ff,[0,.131,0],path([[1.32*Math.sin(t),1.17,.94*Math.cos(t)],[1.32*Math.sin(t),1.47,.94*Math.cos(t)],[1.32*Math.sin(t),1.79,.94*Math.cos(t)]]))
   }
  }
  inherited=true
 }
 if(o.crest)for(let i=-3;i<=3;i++){
  const x=o.crest===2?i*.39:0,z=o.crest===2?0:i*.23
  strand(a,[.13,o.crest===3?.26:.154,0],[[x*.34,.51,z],[x*.81,1.08,z],[x,1.79-.09*i*i,z-.24]])
 }
 inherited=false
 if(o.tattoo||o.ruin)marks(T,head,eyes,o,strand,r,o.ruin?glow[o.ruin]:a)
}
// Project the ink onto the visible cheek, including nonhuman muzzles.
function marks(T,head,eyes,o,strand,r,a){
 const P=T.P,tri=[]
 for(let i=0;i<T.J.length;i+=3){
  if(T.J[i]!==head)continue
  const k=i*3,x=P[k],y=P[k+1],z=P[k+2],u=P[k+3]-x,v=P[k+4]-y,h=P[k+6]-x,j=P[k+7]-y,d=u*j-v*h
  if(Math.abs(d)>1e-10&&Math.max(z,P[k+5],P[k+8])>0)tri.push([x,y,z,u,v,h,j,d,P[k+5]-z,P[k+8]-z])
 }
 function front(x,y){
  let best=0
  for(const [X,Y,Z,u,v,h,j,d,p,q] of tri){
   const m=((x-X)*j-(y-Y)*h)/d,n=((y-Y)*u-(x-X)*v)/d
   if(m>=0&&n>=0&&m+n<=1)best=Math.max(best,Z+p*m+q*n)
  }
  return best
 }
 for(const eye of eyes){
  function line(points,c=a,w=.024){
   const path=[]
   for(const [x,y] of points){
    const u=eye.x+eye.side*x*r,v=eye.y-eye.h-y*r,z=front(u,v)
    if(!z)return
    path.push([u/r,(v-eyes[1].y)/r,z/r+.009])
   }
   strand(c,[w,w,.003],path)
  }
  const bar=i=>line([[-.12,.085+i*.09],[.04,.11+i*.09],[.23,.06+i*.09]])
  if(o.tattoo===1){bar(0);bar(1)}
  if(o.tattoo===2)line([[0,.05],[.14,.18],[0,.32],[-.14,.18],[0,.05]])
  if(o.tattoo===3)line([[0,.04],[0,.19],[0,.33]],a,.055)
  if(o.tattoo===4)for(let i=0;i<7;i++)line([[0,.19],[.16*Math.cos(i*.898),.19+.16*Math.sin(i*.898)]])
  if(o.tattoo===5)for(let i=-1;i<=1;i++)line([[i*.1+.05,.07],[i*.1,.15],[i*.1-.08,.32]])
  if(o.tattoo===6)line([[-.14,.14],[-.02,.23],[.09,.09],[.23,.16]],a,.035)
  if(o.ruin)line([[-.17,.03],[-.12,.17],[-.21,.23],[-.14,.39]],glow[o.ruin],.032)
 }
}

