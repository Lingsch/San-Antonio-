// Stable save indices. Each row follows charlist.js, ordered from 01 to 16.
// Half-width (mm), mouth drop (mm), natural pigment, growths and surface motifs.
export const peoples=[
 [249,133,0x784331,'Temple locks|Chin braid|Braided chops','Dust|Strokes|Rosettes|Bars'],
 [337,113,0xec507f,'Gill buds|Trailing barbels|Gill fronds','Pearls|Ripples|Rosettes|Scales'],
 [265,103,0xffbd30,'Ear plumes|Throat plume|Fan feathers','Plumes|Bars|Eyespots|Chevron'],
 [290,153,0xd9a954,'Flint spurs|Crystal beard|Geode fans','Facets|Faults|Geodes|Bars'],
 [296,164,0x963d2e,'Short chops|Chin tufts|Split chops','Dust|Bars|Rosettes|Strokes'],
 [298,116,0x689c49,'Leaf buds|Root beard|Leaf clusters','Bark|Rings|Leaves|Branch'],
 [267,119,0xffedd8,'Short whiskers|Swept whiskers|Whisker fan','Fur stripes|Rosettes|Fur flecks|Chevrons'],
 [241,127,0x8adcca,'Veil tips|Silken locks|Veil fan','Moons|Ripples|Strokes|Stars'],
 [252,95,0x9a492c,'Beard knots|Bound beard|Twin braids','Dust|Bars|Facets|Chevron'],
 [248,125,0x47d6dc,'Fin tips|Long barbels|Fin fans','Scales|Ripples|Pearls|Diamond scales'],
 [200,107,0x674734,'Jaw tufts|Pointed beard|Forked chops','Flecks|Strokes|Bars|Rosettes'],
 [184,117,0x65e5eb,'Jaw spines|Chin horns|Spine fans','Scales|Diamond scales|Bars|Scutes'],
 [204,89,0x613322,'Fuzzy cheeks|Pollen tassels|Fluff fans','Honeycomb|Bars|Dust|Strokes'],
 [191,61,0xd56767,'Spore buds|Mycelium|Spore clusters','Spores|Rings|Moons|Branch'],
 [204,89,0xffca91,'Silk tufts|Fur collar|Silk fans','Eyespots|Plumes|Fur flecks|Moons'],
 [197,64,0xf4ba59,'Brass studs|Cable beard|Copper fins','Rivets|Circuits|Facets|Grille']
]
const pigments=[0,0xffefd3,0x302234,0xcf603c,0xffba30,0x42cfb1,0x54aff2,0x9658d4,0xe86498]
export const heritage={
 growth:['Original','Short','Long','Fan'],
 mantlePattern:['Original','I','II','III','IV'],
 mark:['None','Twin crescents','Sunburst','Three diamonds','River lines','Left spiral','Right spiral'],
 markPigment:['Natural','Ivory','Ink','Rust','Amber','Jade','Azure','Violet','Rose'],
 markStrength:['Standard','Soft','Bold']
}
export function varyHeritage(roll){
 return {growth:roll(3)?roll(4):0,mantlePattern:roll(5),mark:roll(3)?0:1+roll(6),
  markPigment:roll(3)?0:1+roll(8),markStrength:roll(3)}
}
const rgb=h=>[h>>16,(h>>8)&255,h&255].map(a=>a/255)
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const shade=(c,t)=>c.map(v=>Math.min(1,v*t))
const tau=2*Math.PI
export function decorate(o,{front,direct,C,faceY,skull,lite,skin,stain}){
 const id=parseInt(o.form)-1,[width,drop,native,,names]=peoples[id]
 const w=width*.001*skull,h=drop*.001*skull
 const motif=names.split('|')[o.mantlePattern-1]
 let ink=rgb(pigments[o.markPigment]||native)
 if(stain)ink=blend(ink,rgb(stain),.42)
 const strength=[.76,.43,1][o.markStrength]
 const dark=shade(ink,.43),light=blend(ink,[1,1,1],.62)
 // Coordinates measure distance from the midline and below the eyes.
 function surface(u,v,lift){
  // Keep pigment on the strip of skin between the tusk and the ear.
  if(id===4&&lift>0)u=Math.sign(u)*(.8+.51*(Math.abs(u)-.56))
  const x=u*w,y=faceY-v*h,z=front(x,y)
  return z?[x,y,z+lift]:null
 }
 function colour(p,c){
  const hit={}
  front(p[0],p[1],hit)
  const under=!id&&skin!=null&&!stain?rgb(skin):C.slice(hit.i*3,hit.i*3+3)
  return blend(under,c,strength)
 }
 function tri(a,b,c,col){
  if(!a||!b||!c||Math.max(a[2],b[2],c[2])-Math.min(a[2],b[2],c[2])>.039)return
  if((b[0]-a[0])*(c[1]-a[1])<(c[0]-a[0])*(b[1]-a[1]))[c,b]=[b,c]
  for(const p of [a,b,c])direct(...p,col)
 }
 function stud(x,y,r,b,c,n=6,z=.004,bevel=0){
  const mid=surface(x,y,z+bevel)
  if(!mid)return
  const rim=Array.from({length:n},(_,i)=>surface(x+r*Math.sin(i*tau/n),y+b*Math.cos(i*tau/n),z))
  const col=colour(mid,c)
  for(let i=0;i<n;i++)tri(mid,rim[i],rim[(i+1)%n],bevel?shade(col,.93-.28*Math.cos(i*tau/n)):col)
 }
 function stroke(path,r,c,z=.005,n=lite?7:13){
  let prev
  for(let i=0;i<=n;i++){
   const t=i/n,[x,y]=path(t),[a,b]=path(t+.001),dx=(a-x)*w,dy=(b-y)*h
   const k=r*(.12+.88*Math.sin(Math.PI*t))/Math.max(1e-9,Math.hypot(dx,dy))
   const pair=[-k,k].map(q=>surface(x+dy*q,y-dx*q*w/h,z))
   if(prev&&pair[0]&&pair[1]){
    const col=colour(pair[0],c)
    tri(prev[0],prev[1],pair[0],col);tri(pair[0],prev[1],pair[1],col)
   }
   prev=pair
  }
 }
 // Sweep rings along a tapered, curved shaft. The root sits inside the cheek.
 function shaft(x,y,u,v,r,bend,c,kind){
  const root=surface(x,y,-.003)
  if(!root)return
  const n=lite?4:7,m=kind==='braid'?(lite?8:15):lite?5:9,dx=(u-x)*w,dy=(y-v)*h,len=Math.hypot(dx,dy)
  const ruin=o.ruin||0
  const flare=[1,.83,1.12,1.24,1.18,1.08][ruin]
  const droop=[0,-.25,.13,.17,.26,.12][ruin]
  const tip=surface(u,v,0)
  const reach=Math.max(.055*w,(tip?.[2]||0)+.012-root[2])
  let prev
  for(let j=0;j<=m;j++){
   const t=j/m,q=Math.sin(Math.PI*t)
   const radius=w*r*(kind==='leaf'?.24+.96*q:kind==='braid'?.78+.22*Math.cos(t*6*Math.PI):1-.98*t)
   const a=root[0]+dx*t*(1+(flare-1)*t),b=root[1]+dy*t+w*bend*q+droop*len*t*t
   let d=Math.max(root[2]+reach*t+w*.085*q,front(a,b)+w*.03*t)
   const ring=[]
   for(let k=0;k<n;k++){
    const angle=tau*k/n
    const weave=kind==='braid'?1+.25*Math.cos(angle*3+t*tau*4):1
    const side=radius*Math.cos(angle)*weave
    ring.push([a-side*dy/len,b+side*dx/len,d+radius*weave*Math.sin(angle)*(kind==='leaf'?.38:1)])
   }
   // Raise the section as one piece so the rear rim clears a sloping muzzle.
   let clearance=0
   for(const [rx,ry,rz] of ring)clearance=Math.max(clearance,front(rx,ry)+.001-rz)
   const lift=clearance*Math.min(1,t*m)
   for(const p of ring)p[2]+=lift
   d+=lift
   if(prev)for(let k=0;k<n;k++){
    const l=(k+1)%n,col=kind==='braid'&&j===m-1?rgb(0xf1b94c):shade(c,(.87+.24*Math.cos(tau*k/n))*(kind==='braid'?.87+.22*Math.sin(j*1.9+k*2):1+.13*t))
    for(const p of [prev[k],prev[l],ring[l],prev[k],ring[l],ring[k]])direct(...p,col)
    if(j===m)for(const p of [ring[k],ring[l],[a,b,d]])direct(...p,col)
   }
   prev=ring
  }
 }
 for(const s of [-1,1]){
  const x=s*.56,y=id===13||id===15?.91:id===4?.61:.76
  if(motif){
   // The cheek of the Varr is mostly whisker pad. Carry each coat up the brow.
   if(id===6){
    if(motif==='Rosettes'){
     for(let j=0;j<3;j++){
      const a=s*(.145+.168*j),b=-1.02+.087*j
      stud(a,b,.075,.137,ink,8,.005)
      stud(a,b,.043,.079,dark,8,.008)
     }
    }else if(motif==='Fur flecks'){
     for(let j=0;j<7;j++)
      stroke(t=>[s*(.07+j*.073+.043*t),-1.21+.095*(j%3)+.224*t],.021,j%2?ink:light)
    }else for(let j=0;j<3;j++){
     if(motif==='Fur stripes')stroke(t=>[s*(.095+.146*j+.071*Math.sin(t*3)),-1.37+.66*t+j*.059],.047,ink)
     else stroke(t=>[s*(.02+.36*t),-1.13+.185*j-.215*t],.029,ink)
    }
   }
   if(motif==='Circuits'||motif==='Branch'){
    for(let j=0;j<3;j++){
     const a=x+s*(j-1)*.117,b=y-.16+.053*j
     stroke(t=>[a+s*.09*Math.max(0,t-.45),b+.34*t],.014,ink)
     stud(a,b,.032,.065,light,6,.006)
    }
   }else
   if(['Scales','Diamond scales','Scutes','Honeycomb','Facets','Leaves','Plumes'].includes(motif)){
    const n=motif==='Diamond scales'||motif==='Facets'?4:motif==='Scutes'?5:6
    if(id===11)for(let row=0;row<3;row++)for(let j=0;j<=row;j++){
     const a=s*(.145+.135*j),b=-.63-.165*row
     stud(a,b,.075,.117,dark,n,.004)
     stud(a,b-.014,.063,.098,j===row?light:ink,n,.007,.005)
    }
    for(let row=0;row<3;row++)for(let j=0;j<3-row;j++){
     const u=x+s*(j-1+row*.5)*.123,v=y-.16+row*.179
     stud(u,v,.069,.127,dark,n,.003)
     stud(u,v-.012,.058,.106,(row+j)%3?ink:light,n,.006,.004)
    }
   }else if(['Rosettes','Eyespots','Geodes','Rings','Moons'].includes(motif)){
    for(const [u,v,r] of [[0,0,1],[.147,-.14,.55],[-.13,.145,.45]]){
     stud(x+s*u,y+v,.108*r,.17*r,dark,10)
     stud(x+s*u,y+v,.081*r,.132*r,ink,10,.006)
     stud(x+s*(u+(motif==='Moons'?.032:0)),y+v,.051*r,.092*r,motif==='Eyespots'?light:dark,8,.008)
    }
   }else if(['Dust','Pearls','Fur flecks','Flecks','Stars','Spores','Rivets'].includes(motif)){
    for(let j=0;j<9;j++){
     const u=x+s*((j%3)-1)*.119,v=y+.129*(Math.floor(j/3)-1)+.046*Math.sin(j*7)
     const r=motif==='Fur flecks'?.019:.027+.012*Math.cos(j*3)
     stud(u,v,r,motif==='Fur flecks'?.095:r*w/h,j%3===1?light:ink,6,.005,.002)
    }
   }else{
    for(let j=0;j<3;j++){
     const bars=['Bars','Fur stripes','Grille'].includes(motif),bark=['Bark','Strokes'].includes(motif)
     stroke(t=>[s*(bark?.4+j*.115+t*.09:.79-.37*t),y-.16+(bark?.41*t:.15*j)+(bars?.14*t:motif==='Ripples'?.062*Math.sin(t*tau):.105*Math.abs(2*t-1))],bars?.035:.019,j===1?light:ink)
    }
   }
  }
  const m=o.mark
  if(m===1)stroke(t=>[x+s*(t-.5)*.35,y+.19*Math.sin(Math.PI*t)],.031,light,.013)
  if(m===2){
   stud(x,y,.062,.1,light,10,.013)
   for(let j=0;j<8;j++)stroke(t=>[x+Math.cos(j*tau/8)*(.074+.071*t),y+Math.sin(j*tau/8)*(.124+.101*t)],.013,ink,.013,5)
  }
  if(m===3)for(let j=-1;j<2;j++)stud(x+s*.113*j,y+.078*Math.abs(j),j?.04:.065,j?.071:.124,light,4,.013,.002)
  if(m===4)for(let j=0;j<2;j++)stroke(t=>[s*(.36+.39*t),y+.12*j+.081*Math.sin(t*tau)],.019,j?ink:light,.012)
  if(m===(s===1?5:6))stroke(t=>[x+s*t*.165*Math.cos(t*10),y+t*.222*Math.sin(t*10)],.016,light,.012,32)
  const g=o.growth
  if(!g)continue
  if(id===6){
   for(let j=0;j<(g===3?5:3);j++)
    shaft(s*(.27+.023*j),.93+.065*j,s*(g===1?.76:1.19),.7+j*(g===3?.17:.25),.011,g===2?-.106:.055,ink,'hair')
   continue
  }
  if(id===15&&g===1){
   for(let j=0;j<3;j++)stud(s*(.55+j*.091),1.11-.13*j,.052,.133,ink,8,.01,.012)
   continue
  }
  if(id===13&&g!==2){
   for(let j=0;j<(g===1?2:5);j++)stud(s*(.63+.073*(j%3)),.94+.19*Math.floor(j/3),.052,.15,ink,7,.013,.019)
   continue
  }
  const braid=[0,8,15].includes(id),leaf=[1,2,5,7,9,13,14].includes(id),spike=[3,11].includes(id)
  const chin=g===2&&![1,7,9].includes(id)||id===8&&g===3
  const count=braid?1:g===3?4:g===1||chin&&spike?2:3
  for(let j=0;j<count;j++){
   const u=chin?.091+j*.094:(id===4?.81:.65)+j*.035,v=chin?1.17+.024*j:y+.048*j
   const end=chin?u*(id===8&&g===3?2.55:spike?1.57:.84):id===4?1.12-j*.026:g===2?.79:g===3?1.14-j*.07:.93-j*.06
   const down=chin?(g===3?.44:.57)-j*.055:g===2?.59:g===3?-.047+.173*j:.14+j*.135
   shaft(s*u,v,s*end,v+down*w/h,braid?.104:spike?.089:leaf?.064:.072,chin?.012:.067,shade(ink,1-.104*j),braid?'braid':leaf?'leaf':'point')
  }
 }
}

