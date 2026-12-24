// Each profile is drawn from the nose to the temple. Width in socket radii,
// outer corner rise, upper and lower lid at quarter intervals, iris radius,
// and curve tension (0 is faceted, 1 is smooth). Heights in hundredths of width.
export const cuts=[
 // Human
 [['Almond',1.08,6,41,49,38,30,37,29,59,1],['Hooded',1.11,-4,27,30,23,32,42,29,54,1],['Doe',.99,-9,52,69,56,40,47,33,62,1],['Upswept',1.13,34,26,42,50,25,35,13,53,.9]],
 // Axolotl
 [['Pond',.96,-5,62,72,56,27,38,34,65,1],['Ripple',1.12,-10,46,50,29,17,26,30,52,1],['Button',.83,9,65,83,70,48,59,44,77,1],['Puddle',1.09,3,45,60,56,12,15,13,56,1]],
 // Quetzal
 [['Flight',1.12,39,39,60,61,33,43,8,61,.62],['Kite',1.05,29,32,67,50,23,45,27,60,.2],['Plume',1.17,47,30,47,54,23,29,1,49,1],['Sunbird',.94,22,57,78,70,46,55,24,72,.82]],
 // Grael
 [['Keystone',1.01,13,32,32,31,34,41,34,49,0],['Lintel',1.08,1,24,24,24,25,25,25,41,0],['Flint',.96,32,16,30,41,36,47,29,51,.12],['Vault',.92,-4,44,61,44,36,36,36,58,.08]],
 // Troll kin
 [['Heavy lid',.94,-6,18,25,21,45,56,51,56,.94],['Crag',.91,17,12,23,27,29,45,37,47,.38],['Drowsy',1,-16,13,12,1,29,38,37,45,1],['Boulder',.87,-12,48,50,27,50,63,52,61,.75]],
 // Treant
 [['Willow',1.08,-34,42,48,21,8,31,44,48,1],['Oak',.96,16,38,69,49,22,55,33,61,.32],['Reed',1.14,43,13,33,41,17,26,6,44,.76],['Seed',.78,12,56,92,66,56,73,38,74,.78]],
 // Varr
 [['Stag',1.12,18,47,51,38,15,28,21,63,1],['Lynx',1.08,42,21,41,51,33,46,15,59,.78],['Hind',1.02,-19,57,69,44,37,51,47,67,1],['Ram',1.06,0,29,33,31,24,23,26,59,.5]],
 // Sallow
 [['Veil',1.06,23,31,42,39,15,24,10,44,1],['Gloaming',1.03,-20,25,29,14,22,34,36,42,1],['Crescent',1.1,-3,39,54,38,4,1,6,45,1],['Comet',1.05,48,28,48,58,14,20,-5,43,.85]],
 // Deepforge
 [['Anvil',1.13,7,27,29,28,33,37,28,48,.37],['Ember',.98,16,47,53,50,42,44,34,56,.54],['Tired',1.07,-20,21,20,9,24,34,40,43,.56],['Wedge',1.11,28,13,21,34,22,33,9,44,.08]],
 // Shellhome
 [['Lagoon',1.09,11,52,62,40,27,37,34,62,1],['Tide',1.13,31,44,43,36,18,39,12,53,.94],['Shell',.96,-10,41,73,52,20,22,23,57,.83],['Pearl',.87,5,64,82,57,57,62,47,71,1]],
 // Goblin
 [['Sly',1.09,32,13,29,41,30,43,17,51,.63],['Imp',.95,48,30,58,72,36,49,12,65,.67],['Squint',1.12,19,11,17,24,15,26,9,39,.91],['Droop',.96,-35,29,30,2,38,56,55,58,.83]],
 // Kobold
 [['Scale',1.07,38,20,38,48,35,58,18,58,.19],['Fang',1.03,51,12,28,47,26,63,26,63,.26],['Skink',1.09,21,23,35,34,27,29,12,49,.7],['Hatchling',.94,20,48,75,69,39,56,31,69,.6]],
 // Bee
 [['Honeycomb',.94,21,56,64,60,49,57,44,77,0],['Drone',.88,-9,55,73,54,67,78,54,85,.26],['Worker',1.02,28,36,44,52,39,48,25,68,.22],['Pollen',.84,28,71,87,72,48,67,31,83,.68]],
 // Mushroom
 [['Morel',1.12,-13,48,71,49,11,15,19,59,1],['Inkcap',.97,-23,45,57,32,45,76,66,71,.82],['Button cap',1.05,1,57,78,58,21,21,22,65,.74],['Chanterelle',1.22,8,36,48,28,17,22,17,49,1]],
 // Moth
 [['Silk',.95,46,49,81,87,43,54,13,77,1],['Luna',1.04,55,31,61,73,29,37,-4,63,1],['Dusky',.93,-27,57,67,37,45,74,66,76,1],['Cocoon',.77,30,68,108,85,54,89,35,83,.87]],
 // Clockwork
 [['Shutter',1.17,0,39,39,39,39,39,39,55,0],['Prism',1.1,0,35,70,35,35,70,35,59,0],['Gauge',1.09,0,60,73,60,14,14,14,55,.49],['Visor',1.25,17,25,33,42,28,20,11,45,0]]
]
function curve(a,x,tension){
 const p=(x+1)*2,k=Math.min(3,Math.max(0,Math.floor(p))),t=p-k
 const b=a[k],c=a[k+1],m=(c-(a[k-1]??b))*.5,n=((a[k+2]??c)-b)*.5
 return (b+(c-b)*t+tension*t*(1-t)*((1-t)*(m-c+b)-t*(n-c+b)))*.01
}
const rgb=h=>[(h>>16)/255,((h>>8)&255)/255,(h&255)/255]
const shade=(c,g)=>c.map(v=>Math.min(1,v*g))
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
// Measure the face behind the old eye on the original rest mesh. The trimmed
// samples stop a brow or projecting muzzle pulling the lids away from the face.
function surface(T,e,w,cx){
 const z=Array(9).fill(-1),j=T.jn.indexOf('head'),P=T.P
 for(let i=0;i<T.J.length;i+=3){
  if(T.J[i]!==j)continue
  const k=3*i,y=P[k+1],v=P[k+4]-y,b=P[k+7]-y,h=e.y-y
  if(h<Math.min(0,v,b)||h>Math.max(0,v,b))continue
  const x=P[k],u=P[k+3]-x,a=P[k+6]-x,d=u*b-a*v
  if(Math.abs(d)<1e-10)continue
  for(let l=0;l<9;l++){
   const g=cx+w*(l-4)/4-x,r=(g*b-a*h)/d,s=(u*h-g*v)/d
   if(r>=0&&s>=0&&r+s<=1)z[l]=Math.max(z[l],P[k+2]*(1-r-s)+P[k+5]*r+P[k+8]*s)
  }
 }
 const mid=clamp(z[4],e.z-1.35*e.w,e.z-.25*e.w)
 for(let i=0;i<9;i++)z[i]=clamp(z[i]<0?mid:z[i],mid-.91*w,mid+.55*w)
 return x=>{
  const p=clamp((x+1)*4,0,8),k=Math.min(7,Math.floor(p))
  return z[k]+(z[k+1]-z[k])*(p-k)
 }
}
export function lens(T,e,form,o,lite,iris,shape,emit){
 const [name,width,rise,a,b,c,d,f,g,radius,tension]=form.cuts[o.cutEye]
 const race=parseInt(form.k),s=e.side,w=e.w*width*(1+.055*o.size)*(race===5?.85:race===12?.88:1)
 const cx=e.x+s*e.w*(.066*o.spacing+(race===5?.26:race===12?.08:0)),z=surface(T,e,w,cx)
 const top=[0,a,b,c,rise],bottom=[0,-d,-f,-g,rise]
 const slope=.066*o.angle+[0,.024,.123,-.08][o.mood],squash=[1,1.045,.83,.91][o.mood]
 // Different corner anatomy also changes the silhouette independently of size.
 function contour(x){
  const u=x*s
  switch(race){
   case 2:return u*(.68+.32*u*u)
   case 3:return u+.16*(1-u*u)
   case 4:return u*(.48+.52*u*u)
   case 5:return u*(.82+.18*u*u)-.095*(1-u*u)
   case 6:return u-.16*(1-u*u)
   case 7:return u+.11*(1-u*u)
   case 9:return u*(.58+.42*u*u)
   case 10:return u*(.85+.15*u*u)+.085*(1-u*u)
   case 11:return u-.12*(1-u*u)
   case 12:return u+.08*(1-u*u)
   case 13:return u*(.62+.38*u*u)
   case 14:return u*(.43+.57*u*u)
   case 15:return u-.21*(1-u*u)
   case 16:return o.cutEye===1?u:u**5
   default:return u
  }
 }
 const upper=x=>curve(top,contour(x),tension)*squash+s*x*slope
 const lower=x=>curve(bottom,contour(x),tension)*squash+s*x*slope
 const base=rgb(iris),dark=rgb(0x2b1d2b),black=rgb(0x171523)
 const white=rgb([0,0xfff1d8,0xc3e3f2,0xffdc96,0xd8c7af,0xe8dda1,0xc7ad71,0xe9d5a5,0xdef2f1,0xf4ddbb,0xcbe9e8,0xf3dda6,0xd7d892,0x354359,0xffefdb,0x463451,0x553628][race])
 const step=lite?12:24,centerX=-s*.055,centerY=(upper(centerX)+lower(centerX))*.5+.064,R=radius*.01
 e.design=name
 function point(x,y,offset,col){
  const slopeZ=(z(x+.04)-z(x-.04))/.08
  const nx=.24*x-slopeZ,ny=.26*y,l=Math.hypot(nx,ny,1)
  return [cx+x*w,e.y+w*y+e.h*(race===5?.19:race===12?.38:0),z(x)+w*(.188-.115*x*x-.13*y*y+offset+((race===13||race===15)?.07-.32*y:0)),nx/l,ny/l,1/l,...col]
 }
 // Each column is clipped between the lids, including the iris and pupil.
 function strip(left,right,n,limits,colors,offset=0){
  let prev
  for(let i=0;i<=n;i++){
   const t=i/n,x=left+(right-left)*t,[lo,hi]=limits(x,t)
   const [c0,c1]=colors(x,t)
   const pair=[point(x,lo,offset,c0),point(x,hi,offset,c1)]
   if(prev)emit(prev[0],pair[0],pair[1],prev[0],pair[1],prev[1])
   prev=pair
  }
 }
 const flat=c=>()=>[c,c]
 const lids=x=>[lower(x),upper(x)]
 strip(-1,1,step,lids,()=>[white,shade(white,.73)])
 function disk(x0,y0,rx,ry,offset,colors,diamond=false,n=step){
  strip(x0-rx,x0+rx,n,(x,t)=>{
   const u=Math.abs(t*2-1),h=ry*(diamond?1-u:Math.sqrt(Math.max(0,1-u*u)))
   return [clamp(y0-h,lower(x),upper(x)),clamp(y0+h,lower(x),upper(x))]
  },colors,offset)
 }
 disk(centerX,centerY,R,R,.014,flat(mix(black,base,.23)))
 disk(centerX,centerY,R*.878,R*.878,.028,(x,t)=>[shade(base,1.12+.08*Math.cos(t*27)),shade(base,.45)])
 const [rx,ry]=({slit:[.18,.77],diamond:[.43,.72],bar:[.72,.21],lens:[.48,.48],round:[.535,.57]})[shape]
 disk(centerX,centerY,R*rx,R*ry,.047,flat(black),shape==='diamond')
 const sx=centerX-R*.26,sy=clamp(centerY+.23*R,lower(sx)+.075,upper(sx)-.075)
 disk(sx,sy,.147*R,.143*R,.065,flat(rgb(0xfffcf1)),false,8)
 const thick=race===16?.12:race===3||race===15?.115:.096
 strip(-1,1,step,(x,t)=>[upper(x)-.014,upper(x)+thick*(.44+.56*Math.sin(Math.PI*t))*(1+s*x*.35)],flat(dark),.049)
 strip(-1,1,step,x=>[lower(x)-.041,lower(x)+.009],flat(mix(dark,white,.18)),.039)
 // Return both edges into the cheek so profiles do not show a floating card.
 for(const x of [-1,1]){
  const y=upper(x),lo=y-.041,hi=y+thick*.44*(1+s*x*.35)
  const a=point(x,lo,.039,dark),b=point(x,hi,.049,dark),c=point(x,hi,-.27,dark),d=point(x,lo,-.27,dark)
  if(x>0)emit(a,c,b,a,d,c)
  else emit(a,b,c,a,c,d)
 }
 for(const side of [-1,1]){
  let prev
  for(let i=0;i<=step;i++){
   const t=i/step,x=2*t-1,y=side===1?upper(x)+thick*(.44+.56*Math.sin(Math.PI*t))*(1+s*x*.35):lower(x)-.041
   const edge=[point(x,y,side===1?.049:.039,dark),point(x,y,-.27,dark)]
   if(prev){
    if(side>0)emit(prev[0],edge[0],edge[1],prev[0],edge[1],prev[1])
    else emit(prev[0],edge[1],edge[0],prev[0],prev[1],edge[1])
   }
   prev=edge
  }
 }
}
