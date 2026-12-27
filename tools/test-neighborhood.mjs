// Run with node tools/test-neighborhood.mjs. No renderer, network or save storage.
import assert from 'node:assert/strict';
import { newDistrict, active, defending, approach, prepare, held, end, waveSize, enemy } from '../lastflight/js/siege-rules.js';
const post={id:1,x:0,z:0,y:0}, north={id:2,x:0,y:0,z:-12}, south={id:3,x:0,y:0,z:12};
const s=newDistrict(true);
assert.equal(s.credit,50);
assert.equal(approach(post,north).name,'North');
assert.equal(approach(post,south).name,'South');
assert.equal(prepare(s,post,[{...north,z:-5},{...south,z:31}],1),false);
assert.ok(prepare(s,post,[north,south],1));
assert.ok(defending(s)); assert.equal(s.left,12); assert.equal(s.fronts,1);
s.phase='fight'; s.left=6; s.kills=6;
const saved=JSON.parse(JSON.stringify(s));
assert.equal(held(saved),0); assert.equal(saved.credit,50);
saved.left=0; assert.equal(held(saved),8); assert.equal(saved.credit,58);
assert.equal(held(saved),0); assert.equal(saved.credit,58);
assert.ok(active(saved)); assert.ok(!defending(saved)); assert.equal(saved.eta,45);
saved.lanes[0].broken=1;
assert.ok(prepare(saved,post,[south],1));
assert.equal(saved.lanes[0].broken,1); assert.equal(saved.fronts,2); assert.equal(saved.left,16);
end(saved,false); assert.equal(active(saved),false); assert.equal(saved.held,1);
assert.ok(prepare(saved,post,[south,{...north,id:9,x:.5}],1));
assert.equal(saved.lanes.length,2); assert.equal(saved.lanes[0].id,9); assert.ok(!saved.lanes[0].broken);
end(saved,true); assert.equal(saved.losses,1); assert.equal(saved.best,1); assert.equal(saved.left,0);
assert.ok(prepare(saved,{...post,id:10},[north],1));
assert.equal(saved.wave,1); assert.equal(saved.held,0); assert.equal(saved.best,1);
const campaign=newDistrict(); assert.equal(campaign.credit,0);
assert.ok(prepare(campaign,post,[north],.5)); assert.equal(campaign.left,6);
campaign.phase='fight'; campaign.left=0; held(campaign); assert.equal(campaign.credit,0);
for(let n=1;n<=80;n++) {
  assert.ok(waveSize(n+1)>waveSize(n));
  assert.ok(waveSize(n,.5)<waveSize(n,2));
}
assert.equal(enemy(1,0),'walk'); assert.equal(enemy(5,0),'brute');
assert.equal(new Set(Array.from({length:60},(_,i)=>enemy(6,i))).size,7);
console.log('Neighborhood defense rules passed.');
