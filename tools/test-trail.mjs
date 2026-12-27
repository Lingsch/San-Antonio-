// Run with node tools/test-trail.mjs
import assert from 'node:assert/strict';
import { distance,trigger,threat,startTrail,stepTrail,facingGate } from '../lastflight/js/trail-rules.js';
const lot={id:'wilderness',x:-1337.6,z:-26248.28,r:140,size:52,left:52};
const post={x:-3190,z:-25157.25},g1={x:post.x+14,z:post.z},g2={x:post.x-14,z:post.z};
assert.equal(trigger(lot,lot,'step',4),false);
assert.ok(trigger(lot,lot,'horn',60));assert.ok(trigger(lot,lot,'shot',50));
assert.equal(trigger(lot,post,'shot',95),false);
assert.equal(trigger(lot,lot,'shot',95,0),false);
assert.equal(threat(lot,null),'quiet');
assert.equal(threat({...lot,left:0},null),'cleared');
assert.equal(facingGate({x:post.x+25,z:post.z},post,[g2,g1]),g1);
assert.equal(facingGate({x:post.x-25,z:post.z},post,[g2,g1]),g2);

// Synthetic streets with the production endpoints. Check turns, streaming and a mid-trip save.
for(const speed of [3,7,21]){
  const p={x:lot.x,z:lot.z,car:speed>3?{v:speed}:null};
  let h=startTrail(lot,p,'horn'),step=0,turned=false;
  assert.equal(threat(lot,h),'danger');
  for(const goal of [{x:p.x,z:post.z},post]){
    while(distance(goal,p)>.01 && h.phase==='chase'){
      const gap=distance(goal,p),ds=Math.min(speed*.1,gap);
      p.x+=(goal.x-p.x)*ds/gap;p.z+=(goal.z-p.z)*ds/gap;
      stepTrail(h,p,.1,!!p.car&&step%50===0);
      if(++step===1000)h=JSON.parse(JSON.stringify(h));
      if(h.x<lot.x-1){assert.ok(Math.abs(h.z-post.z)<8);turned=true;}
      assert.ok(step<16000);
    }
  }
  if(speed===21){assert.equal(h.phase,'lost');assert.ok(distance(post,h)>1000);continue;}
  assert.equal(h.phase,'chase');assert.ok(turned);assert.equal(threat(lot,h),'drawn');
  p.car=null;
  for(let i=0;i<210 && distance(h,post)>28;i++)stepTrail(h,p,.1);
  assert.ok(distance(h,post)<29);assert.equal(facingGate(h,post,[g1,g2]),g1);
  assert.equal(h.left,52);
}
console.log('Horde trails passed. Noise, turning, loss, approach, reload and store danger.');
