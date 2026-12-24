import {anchors} from './features.js'
export const complexion={
 years:['Original','Young adult','Mature','Weathered','Elder'],
 scar:['None','Left cheek','Right cheek','Nose bridge','Crossed','Split brow'],
 specks:['Original','Light','Across nose','Dense','Constellation'],
 finish:['Original','Fine grain','Mottled','Scales','Sun spots'],
 whiskers:['Original','Clean shave','Stubble','Moustache','Goatee','Forked beard','Full beard','Sideburns']
}
export function varySkin(roll,index){
 const years=1+roll(4),scar=roll(3)?0:1+roll(5),specks=roll(5),finish=roll(5)
 return {years,scar,specks,finish,whiskers:index===0?1+roll(7):0}
}
const rgb=h=>[h>>16,h>>8&255,h&255].map(c=>c/255)
const tint=(c,f)=>c.map(v=>Math.min(1,v*f))
export function silver(h,years){
 if(h==null||years<3)return h
 const t=years===4?.68:.26
 return [16,8,0].reduce((v,s)=>v|(Math.round(((h>>s)&255)*(1-t)+207*t)<<s),0)
}
// Normalized cheek coordinates use each species' skull width and mouth drop.
export function paint(o,{front,direct,C,faceY,skull,lite,skin,hair}){
 const id=parseInt(o.form)-1
 const w=[249,337,265,290,296,298,267,241,252,248,200,184,204,191,204,197][id]*.001*skull
 const h=anchors[id][3]*.001*skull
 const mouthWidth=anchors[id][4]*.001*skull*(o.mouthShape===1?1.28:1.1)
 const base=(x,y)=>{
  const hit={}
  if(!front(x,y,hit))return [0,0,0]
  return id===0&&skin!=null&&!o.ruin?rgb(skin):C.slice(hit.i*3,hit.i*3+3)
 }
 // Reject gaps at the silhouette and steps between disconnected surfaces.
 function fan(x,y,r,b,col,z=.003,n=lite?4:6){
  const d=front(x,y)
  if(!d)return
  const rim=[]
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,u=x+Math.cos(a)*r,v=y+Math.sin(a)*b,q=front(u,v)
   if(!q||Math.abs(q-d)>.026)return
   rim.push([u,v,q+z])
  }
  for(let i=0;i<n;i++){
   direct(x,y,d+z,col);direct(...rim[i],col);direct(...rim[(i+1)%n],col)
  }
 }
 function line(a,b,c,d,size,color,arch=0,z=.004){
  const n=lite?6:12,dx=(c-a)*w,dy=(b-d)*h,len=Math.hypot(dx,dy)
  let last
  for(let i=0;i<=n;i++){
   const t=i/n,x=a*w+t*dx,y=faceY-b*h+t*dy+arch*h*Math.sin(Math.PI*t)
   const s=size*w*(.16+.84*Math.sin(Math.PI*t))/len
   const pair=[-s,s].map(r=>[x-dy*r,y+dx*r])
   for(const p of pair)p.push(front(...p)+z)
   if(pair.some(p=>p[2]<=z)){last=null;continue}
   if(last&&Math.max(...pair.concat(last).map(p=>p[2]))-Math.min(...pair.concat(last).map(p=>p[2]))<.04)
    for(const p of [last[0],pair[0],pair[1],last[0],pair[1],last[1]])direct(...p,color)
   last=pair
  }
 }
 for(const s of [-1,1]){
  let seed=5431+id*79+s*19
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(let i=0;i<[0,38,14,15,9][o.finish];i++){
   const x=s*w*(.28+.47*rand()),y=faceY-h*(.61+.61*rand())
   if(Math.abs(x)<mouthWidth+.01&&y<faceY-.73*h)continue
   const r=w*[0,.009,.032,.047,.022][o.finish]*(.65+rand()*.55)
   const col=base(x,y)
   if(o.finish===3)line(x/w-.05,(faceY-y)/h,x/w+.05,(faceY-y)/h,.009,tint(col,1.38),-.055)
   else fan(x,y,r,.79*r,tint(col,i%3===0?1.19:o.finish===4?.65:.82),.002)
  }
  seed=791+s*89+id*19
  for(let i=0;i<[0,7,18,32,5][o.specks];i++){
   const x=w*s*(o.specks===2?.62*rand():.29+.4*rand()),y=faceY-h*(.55+.36*rand())
   const r=w*(.008+.01*rand())
   if(Math.abs(x)<mouthWidth&&y<faceY-.74*h)continue
   fan(x,y,r,r,tint(base(x,y),o.specks===4?1.7:.48),.004)
  }
  const cheek=base(.56*s*w,faceY-.77*h)
  for(let i=0;i<o.years-1;i++)
   line(.64*s,.34+i*.09,.81*s,.33+i*.17,.009,tint(cheek,.59),-.035)
  if(o.years>=3)line(.25*s,.78,.35*s,1.16,.011,tint(cheek,.69),.063)
  if(o.years===4)line(.24*s,.44,.57*s,.48,.012,tint(cheek,.62),-.09)
 }
 function healed(x,y,u,v){
  const c=base(w*(x+u)/2,faceY-h*(y+v)/2)
  line(x,y,u,v,.023,tint(c,.51),.034,.006)
  line(x+.009,y-.014,u+.009,v-.014,.012,c.map(k=>k*.69+.29),.034,.008)
 }
 if([1,2,4].includes(o.scar)){
  const s=o.scar===2?-1:1
  healed(.65*s,.47,.34*s,1.14)
  if(o.scar===4)healed(.34,.66,.66,1)
 }
 if(o.scar===3)healed(-.23,.61,.24,.42)
 if(o.scar===5)healed(-.51,-.93,-.38,-.33)
 if(id||o.whiskers<2)return
 const beard=rgb(hair),style=o.whiskers
 // Overlapping locks with a raised central ridge and a tapered free end.
 function lock(x,y,u,v,r,col){
  const a=x*w,b=faceY-y*h,d=u*w,e=faceY-v*h
  const z=front(a,b)
  if(!z)return
  const left=[a-r,b,front(a-r,b)||z],right=[a+r,b,front(a+r,b)||z]
  const top=[a,b+.009,z+.003],mid=[(a+d)/2,(b+e)/2,Math.max(z,front((a+d)/2,(b+e)/2))+.024]
  const tip=[d,e,Math.max(front(d,e)+.007,z-.018)]
  left[2]+=.005;right[2]+=.005
  const ring=[left,tip,right,top]
  for(let i=0;i<4;i++)for(const p of [ring[i],ring[(i+1)%4],mid])direct(...p,tint(col,[.77,1,.95,.84][i]))
 }
 for(const s of [-1,1]){
  if(style===2)for(let i=0;i<64;i++){
   const x=s*w*(i%10+.5)*.055,y=faceY-h*(1.15+.077*Math.floor(i/10)-.29*Math.abs(x/w))
   fan(x,y,.002,.003,beard,.003,4)
  }
  if([3,5,6].includes(style))for(let i=0;i<6;i++)
   lock(s*(.036+i*.042),.84+i*.009,s*(.15+i*.041),.97+i*.035,.011,tint(beard,1-i*.038))
  if([4,5,6].includes(style)){
   const n=style===6?14:5
   for(let i=n-1;i>=0;i--){
    const x=(i+.5)*.045
    lock(s*x,1.17-.52*x*x,s*(style===5?.19+.42*x:.76*x),1.99-1.64*x*x+.044*Math.cos(3*i),.016,tint(beard,.82+.09*(i%3)))
   }
  }
  if(style>=6)for(let i=0;i<5;i++)lock(s*(.62+i*.032),.63,s*(.54+i*.043),1.26-i*.053,.015,beard)
 }
}
