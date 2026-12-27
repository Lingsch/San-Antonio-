// One finite population per shopping center. The head of a moving group
// follows recorded turns even after the source street unloads.
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function threat(site,h) {
  if (!site.size) return 'low';
  if (site.left<=0) return 'cleared';
  if (!h || h.id!==site.id) return 'quiet';
  return distance(site,h)>site.r+65 ? 'drawn' : 'danger';
}
export function trigger(site,at,type,radius,hearing=1) {
  if (!site.left || hearing<=0) return false;
  const d=distance(site,at)-site.r;
  if (['shot','blast','horn','crash','alarm','beep','radio','scream','explosion','shout'].includes(type))
    return d<=Math.max(20,Math.min(115,radius||45))*hearing;
  return radius>=38 && d<=Math.min(90,radius)*hearing;
}
export function startTrail(site,player,why) {
  const d=distance(site,player)||1, front=Math.min(d*.75,Math.max(0,site.r-18));
  return {id:site.id,left:site.left,size:site.size,phase:'chase',why,age:0,
    x:site.x+(player.x-site.x)*front/d,z:site.z+(player.z-site.z)*front/d,
    path:[{x:player.x,z:player.z}],memory:25,road:[],drawn:false};
}
export function stepTrail(h,p,dt,loud=false) {
  if (h.phase==='stand') return;
  const d=distance(h,p);
  // Stay in sight on foot. Engines and deliberate calls carry farther.
  if (d<42 || p.car && d<94 && Math.abs(p.car.v||0)>1 || loud && d<220) {
    h.phase='chase'; h.memory=loud?40:24;
  } else h.memory=Math.max(0,h.memory-dt);
  if (h.phase==='chase' && (h.memory<=0 || d>270)) h.phase='lost';
  const q=h.path.at(-1);
  if(h.phase==='chase' && (!q || distance(q,p)>7)) h.path.push({x:p.x,z:p.z});
  // No jumps to a distant player or their base. A broken trail ends at the last sound.
  const speed=d<24?1.65:d<48?3.35:Math.min(8.8,3.5+(d-48)*.055);
  let move=dt*speed;
  while(h.path.length && move>0) {
    const t=h.path[0], gap=distance(h,t);
    if(gap<=move){h.x=t.x;h.z=t.z;move-=gap;h.path.shift();continue;}
    h.x+=(t.x-h.x)*move/gap;h.z+=(t.z-h.z)*move/gap;move=0;
  }
  h.age+=dt;
}
export function facingGate(h,post,gates) {
  const d=distance(h,post)||1;
  return gates.map(g=>{
    const gap=distance(g,post);
    const dot=((g.x-post.x)*(h.x-post.x)+(g.z-post.z)*(h.z-post.z))/(Math.max(.01,gap)*d);
    return {g,dot,score:dot*25-distance(h,g)};
  }).filter(q=>q.dot>.15).sort((a,b)=>b.score-a.score)[0]?.g;
}
