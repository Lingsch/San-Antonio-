// Local ray index of the final head, before cosmetics. Measurements in metres.
export function faceSurface(P,J,jn,end,eyeY){
 const bins=new Map(),cell=.024
 const bin=x=>Math.floor(x/cell)
 for(let i=0;i<end;i+=3){
  if(!['head','jaw','brows','browL','browR'].includes(jn[J[i]]))continue
  const k=i*3,x=P[k],y=P[k+1],z=P[k+2],u=P[k+3]-x,v=P[k+4]-y,a=P[k+6]-x,b=P[k+7]-y,d=u*b-a*v
  if(Math.abs(d)<1e-11||Math.max(z,P[k+5],P[k+8])<.05||y>eyeY+.32)continue
  const tri=[x,y,z,u,v,a,b,1/d,P[k+5]-z,P[k+8]-z,i]
  for(let ix=bin(x+Math.min(0,u,a));ix<=bin(x+Math.max(0,u,a));ix++)
   for(let iy=bin(y+Math.min(0,v,b));iy<=bin(y+Math.max(0,v,b));iy++){
    const id=ix*256+iy
    if(!bins.has(id))bins.set(id,[])
    bins.get(id).push(tri)
   }
 }
 return function front(x,y,hit){
  let best=0
  const list=bins.get(bin(x)*256+bin(y))
  if(!list)return best
  for(const t of list){
   const dx=x-t[0],dy=y-t[1],p=(dx*t[6]-dy*t[5])*t[7],q=(t[3]*dy-t[4]*dx)*t[7]
   if(p<-.000001||q<-.000001||p+q>1.000001)continue
   const z=t[2]+p*t[8]+q*t[9]
   if(z>best){best=z;if(hit)hit.i=t[10]}
  }
  return best
 }
}
// Use a shared lift per column so the iris and the lid cannot trade depth order.
export function fitLids(P,start,end,lite,front){
 const n=lite?12:24,left=P[3*start],right=P[3*(start+6*n-5)],width=right-left
 const lift=[],at=(col,edge)=>3*(start+(col===n?(n-1)*6+(edge?2:1):col*6+(edge?5:0)))
 for(let j=0;j<=n;j++){
  const a=at(j,0),b=at(j,1),x=P[a]
  let delta=0
  for(const h of [-.07,0,.25,.5,.75,1,1.12]){
   const y=P[a+1]+(P[b+1]-P[a+1])*h
   const z=P[a+2]+(P[b+2]-P[a+2])*h
   delta=Math.max(delta,front(x,y)-z+.0025)
  }
  lift.push(delta)
 }
 for(let i=1;i<=n;i++)lift[i]=Math.max(lift[i],lift[i-1]-width*.055)
 for(let i=n-1;i>=0;i--)lift[i]=Math.max(lift[i],lift[i+1]-width*.055)
 for(let i=start;i<end;i++){
  const k=i*3,u=Math.min(n,Math.max(0,(P[k]-left)*n/width)),j=Math.min(n-1,Math.floor(u))
  P[k+2]+=lift[j]+(u-j)*(lift[j+1]-lift[j])
 }
}
export function varrLip(P,i,eyeY){
 for(let k=i*3;k<i*3+9;k+=3){
  const dy=P[k+1]-eyeY
  if(Math.abs(P[k])>=.056||dy>=-.104||dy<=-.134||P[k+2]<=.298)return false
 }
 return true
}
