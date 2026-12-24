// Clothing follows the original spine and arm sockets. Coordinates run from hip to shoulder.
import {Vector3 as V} from './three.js'
export const wardrobe={
 coat:['Original','Wayfarer','Smith’s apron','Court doublet','Temple vestment','Harbour jacket','Scale vest','Registrar’s frock coat','Hollin work smock'],
 cloth:['Pine','Oxblood','Sapphire','Saffron','Plum','Linen','Slate','Lagoon','Clay','Charcoal'],
 border:['Brass','Pewter','Ivory','Leather','Black iron','Copper'],
 mantle:['None','Cowl','Capelet','Sash','Fur collar'],
 belt:['None','Utility pouch','Twin purses','Herb bottles','Ledger','Key ring'],
 badge:['None','Star','Sun wheel','Crescent','Oak leaf','Four stones']
}
const fabric=[0x216054,0x922e39,0x325197,0xd58726,0x693e79,0xead8b5,0x475467,0x197e92,0xb76040,0x332e39]
const trim=[0xe8ae4d,0x9cabb5,0xffebc6,0x63331f,0x302e37,0xc26a45]
const color=c=>[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]
export function dress(T,o,lite,add,chest){
 const heavy=chest?.cls==='heavy', light=chest?.cls==='light'
 const c=heavy?6:light?5:o.coat
 if(!(c||o.mantle||o.belt||o.badge))return
 const J=T.joints,sp=T.jn.indexOf('spine'),hip=J.pelvis.w.y,h=J.armL.w.y-hip,w=Math.abs(J.armL.w.x)
 let depth=w*.68
 for(let i=0;i<T.J.length;i++)if(T.J[i]===sp&&T.P[3*i+1]<hip+h*1.02)depth=Math.max(depth,T.P[3*i+2])
 const d=depth*1.035,cloth=(heavy||light)?chest.col:fabric[o.cloth],edge=trim[o.border],leather=0x593323
 const point=(x,y,z)=>new V(x*w,hip+y*h,z*d)
 function tri(a,b,c,col,shade=1,joint=sp){
  const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
  for(const v of [a,b,c])add(joint,...v.toArray(),...n.toArray(),...color(col).map(v=>Math.min(1,v*shade)),-1)
 }
 function quad(a,b,c,e,col,k){tri(a,b,c,col,k);tri(a,c,e,col,k)}
 // Elliptical panels, with independent hems, piping and an optional slant.
 function band(bottom,top,r0,r1,col,slant=0,pleat=0){
  const n=lite?16:32
  function ring(i,y,r){
   const t=i*2*Math.PI/n,f=r+pleat*Math.cos(8*t)
   return point(Math.sin(t)*f,y+Math.sin(t)*slant,Math.cos(t)*f)
  }
  for(let i=0;i<n;i++)quad(ring(i,bottom,r0),ring(i+1,bottom,r0),ring(i+1,top,r1),ring(i,top,r1),col,pleat&&i%2?.87:1)
 }
 function box(x,y,z,rx,ry,rz,col){
  const p=Array.from({length:8},(_,i)=>point(x+(i&1?rx:-rx),y+(i&2?ry:-ry),z+(i&4?rz:-rz)))
  for(const [a,b,c,e] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[2,6,7,3],[0,1,5,4]])quad(p[a],p[b],p[c],p[e],col)
 }
 function gem(x,y,z,r,col,n=8,star=false){
  const ring=i=>{const t=2*Math.PI*i/n,k=r*(star&&i%2?.48:1);return point(x+Math.sin(t)*k,y+Math.cos(t)*k*w/h,z)}
  for(let i=0;i<n;i++)tri(ring(i+1),ring(i),point(x,y,z+r*.43),col,i%2?.83:1)
 }
 if(c){
  const hem=[0,-.08,.04,.03,-.16,.08,.03,-.13,-.07][c]
  band(hem,.32,1.09,1.015,cloth)
  band(.32,.91,1.015,1.07,cloth)
  band(.91,1.1,1.07,.57,cloth)
  band(hem,hem+.045,1.11,1.1,edge)
  if(c===1||c===5){
   for(const s of [-1,1]){
    box(s*.069,.61,1.06,.024,.31,.02,edge)
    if(c===5)for(let j=0;j<4;j++)gem(s*.36,.42+j*.15,1.04,.065,edge)
   }
  }
  if(c===2){
   box(0,.36,1.06,.59,.55,.04,leather)
   box(0,.28,1.12,.38,.14,.045,0x94502e)
   for(const s of [-1,1]){box(.41*s,.9,.99,.078,.155,.058,leather);gem(s*.42,.81,1.11,.068,edge)}
  }
  if(c===3)for(let i=0;i<5;i++){
   box(0,.38+i*.126,1.06,.46-i*.037,.018,.02,edge)
   gem(0,.38+i*.126,1.095,.061,0xffe2a0)
  }
  if(c===4){
   box(0,.37,1.078,.28,.64,.027,edge)
   box(0,.37,1.11,.2,.64,.021,cloth)
   gem(0,.04,1.14,.17,edge,4)
  }
  if(c===7||c===8){
   // Cuffs follow each forearm in its own rest frame through seated and work poses.
   for(const side of ['L','R']){
    const joint=T.jn.indexOf('fore'+side),base=J['fore'+side].w;
    const axis=J['hand'+side].w.clone().sub(base),length=axis.length();
    axis.normalize();
    const across=new V(0,0,1).cross(axis).normalize(),around=axis.clone().cross(across);
    let radius=length*.16;
    for(let i=0;i<T.J.length;i++)if(T.J[i]===joint){
     const v=new V(T.P[3*i],T.P[3*i+1],T.P[3*i+2]).sub(base);
     const height=v.dot(axis)/length;
     if(height>.39&&height<.93)radius=Math.max(radius,v.addScaledVector(axis,-height*length).length());
    }
    const start=c===7?.53:.34,end=c===7?.88:.59,segments=lite?10:16;
    function cuff(t,y,r){
     return base.clone().addScaledVector(axis,y*length)
      .addScaledVector(across,r*Math.cos(t)).addScaledVector(around,r*Math.sin(t));
    }
    for(let i=0;i<segments;i++){
     const a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments;
     for(const [bottom,top,tint] of [[start,end-.05,cloth],[end-.05,end,edge]]){
      const r=radius*1.055+.002,A=cuff(a,bottom,r),B=cuff(b,bottom,r),C=cuff(b,top,r),D=cuff(a,top,r);
      tri(A,B,C,tint,1,joint);tri(A,C,D,tint,1,joint);
     }
    }
   }
  }
  if(c===7){
   // Double-breasted clerk's coat with a narrow standing collar.
   band(.96,1.08,.84,.63,cloth)
   for(const side of [-1,1])for(let i=0;i<3;i++)
    gem(side*.26,.49+i*.16,1.065,.045,edge)
   box(-.44,.69,1.015,.15,.052,.032,leather)
   box(-.44,.76,1.025,.09,.041,.018,0xf1dec0)
  }
  if(c===8){
   band(.78,.89,1.085,1.09,edge)
   for(const side of [-1,1]){
    box(side*.49,.47,.97,.18,.12,.045,cloth)
    box(side*.49,.59,1.025,.185,.025,.027,edge)
   }
  }
  if(c===6)for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
   const x=(i+(j%2)*.5)*.216
   gem(x,.4+j*.14,Math.sqrt(1.24-x*x),.154,j%2?edge:0x8998a5,6)
  }
 }
 if(o.belt||c){
  band(.205,.34,1.11,1.1,leather)
  box(0,.27,1.15,.17,.062,.025,edge)
  box(0,.27,1.18,.095,.031,.02,leather)
 }
 if(o.mantle===1){
  band(.88,1.07,1.16,1.04,cloth,.046)
  band(1.07,1.15,1.04,.64,cloth,.046)
  band(.88,.93,1.18,1.16,edge,.046)
 }
 if(o.mantle===2){
  band(.68,1.13,1.39,.62,cloth,0,.055)
  band(.68,.727,1.41,1.33,edge,0,.055)
 }
 if(o.mantle===3){
  band(.48,.68,1.145,1.15,edge,.365)
  band(.51,.65,1.155,1.16,cloth,.365)
 }
 if(o.mantle===4)for(let i=0;i<22;i++){
  const t=i*Math.PI/11
  gem(1.05*Math.sin(t),.965+.04*Math.cos(t*3),1.11*Math.cos(t),.25,i%2?0xe8d4b8:0xc8a882,7)
 }
 if(o.belt===1||o.belt===2)for(const s of o.belt===1?[1]:[-1,1]){
  box(s*.72,.19,.92,.26,.135,.123,leather)
  box(s*.72,.24,1.07,.264,.074,.043,0x9c5736)
  gem(s*.72,.196,1.12,.068,edge)
 }
 if(o.belt===3)for(let i=0;i<3;i++){
  const x=.37+.215*i
  box(x,.17,1.03,.09,.102,.085,[0x36ac97,0xad4056,0x589ddb][i])
  box(x,.29,1.03,.053,.036,.05,edge)
 }
 if(o.belt===4){
  box(-.63,.15,.97,.27,.185,.092,leather)
  box(-.63,.15,1.07,.245,.16,.024,0xffdf9d)
  box(-.63,.15,1.11,.26,.15,.018,cloth)
  box(-.8,.15,1.14,.034,.16,.019,edge)
 }
 if(o.belt===5)for(let i=0;i<3;i++){
  const x=.43+i*.174
  gem(x,.244,1.06,.096,edge);box(x,.125,1.07,.025,.115,.03,edge);box(x+.04,.028,1.07,.058,.022,.031,edge)
 }
 if(o.badge){
  const x=-.37,y=.77,z=o.mantle===2?1.32:1.18
  gem(x,y,z,.216,leather,12)
  gem(x,y,z+.085,.18,edge,o.badge===1?10:12,o.badge===1)
  if(o.badge===2)gem(x,y,z+.154,.098,cloth)
  if(o.badge===3)gem(x+.061,y+.022,z+.154,.139,leather)
  if(o.badge===4)for(const s of [-1,1])for(let j=0;j<3;j++)gem(x+s*.055,y+(j-1)*.046,z+.15,.069,0x397348,5)
  if(o.badge===5)for(const s of [-1,1])for(const t of [-1,1])gem(x+s*.075,y+t*.036,z+.15,.065,cloth,4)
 }
}
