// A store's horde stays finite. Only nearby members have bodies. The save
// contains the remaining population and a trail of turns in world coordinates.
import { G,S,X,Bus,onStep,hashOf } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { City,Slider } from '../../engine/contracts.js';
import { War,Crowd } from '../../combat/index.js';
import { L,day } from './state.js';
import { HUD } from './hud.js';
import { Snd } from './snd.js';
import { Siege } from './siege.js';
import { Fort,Raids } from './fort.js';
import { Crew } from './crew.js';
import { ITEM,give } from './items.js';
import { stockFor,start,settle,withdraw,recall } from './errands.js';
import { distance as dist,trigger,threat,startTrail,stepTrail,facingGate } from './trail-rules.js';
import { enemy } from './siege-rules.js';

const {min,max,round,random}=Math;
export const MARKET={x:-1337.6,z:-26248.28,w:102,d:95,name:'Wilderness Oak H-E-B',kind:'grocery',id:'wilderness'};
export const CREEK={x:-3190,z:-25157.25,name:'Panther Creek'};
const available=()=> !!(L.on && S.lf && !S.lf.defenseRun && L.stage && !L.stage.skip && !L.traveling &&
  (S.lf.endless || ((L.teller?.part||S.lf.part)==='weekend' && L.free && !L.world?.past)));
const book=()=>S.lf.outings??={sites:[],jobs:[],log:[],seq:0};
const current=()=>S.lf?.outings?.horde;
const origin=()=>book().sites.find(s=>s.id===current()?.id);
const risk=s=>threat(s,current()?.id===s.id?current():s.strays);
const save=why=>{ if(S.lf.endless) L.save?.(why); };
const free=()=>available() && !L.hot && !Raids.now && !L.stage.locks && !HUD.asking &&
  (!L.stage.eventOn || L.stage.eventOn==='trail');
const cluster=s=>s.size && s.left>0;
const distanceText=n=>n<160?Math.round(n*3.281)+' ft':(n/1609.34).toFixed(1)+' mi';
let run, members=[], nextScan=0,nextSpawn=0,nextMap=0,nextJobs=0,nearby, lastSignal=0, lastPlace=null;
const unmark=()=>{for(const k of ['trailStore','trailHorde','trailPost','trailCreek','trailMarket','trailSupply']) X.map?.unmark?.(k);};
function clearLock(){ if(L.stage?.eventOn==='trail') L.stage.eventOn=0; }
function dropAll(){
  for(const e of members) if(e.alive && !e.gone && Crowd.L.includes(e)) Crowd.drop(e);
  members=[];
}
function reset(){
  dropAll(); clearLock(); unmark();
  run=nearby=lastPlace=null; nextScan=nextMap=nextSpawn=nextJobs=lastSignal=0;
}
function register(b,kind,large,known=false){
  const v=book();
  if(!Number.isFinite(b.x)||!Number.isFinite(b.z)) return;
  const oak=dist(b,MARKET)<50;
  if(oak){ b=MARKET; kind='grocery'; large=true; }
  const id=oak?'wilderness':'s'+Math.round(b.x)+'_'+Math.round(b.z);
  const same=v.sites.find(s=>s.id===id || dist(s,b)<(s.size?min(s.r,85):35));
  if(same) return same;
  const seed=hashOf(S.lf.seed||1,id)>>>0;
  const r=oak?140:max(34,min(148,round(Math.hypot(b.w||20,b.d||18)*.54)+24));
  const size=large?Math.max(0,round((oak?52:(kind==='mall'?54:30)+seed%18)*(Slider.get('blocksize')??1))):0;
  const name=oak?MARKET.name:String(b.title||b.name||kind[0].toUpperCase()+kind.slice(1));
  const st=City.where(b.x,b.z)?.street;
  const stock=stockFor(kind,seed), mult=(Slider.get('loot')??1)*max(.3,1-max(0,day()-5)*.012*(Slider.get('lfbare')??1));
  for(const k in stock) {
    stock[k]=round(stock[k]*mult*(['bandage','medkit','antibio','pills'].includes(k)?(Slider.get('meds')??1):1));
    if(!stock[k] || !ITEM[k]) delete stock[k];
  }
  const site={id,name:oak||!st||name.includes(st)?name:name+' / '+st,stock,kind,r,x:b.x,z:b.z,
    size,left:size,opened:0,known,alarm:0};
  v.sites.push(site);return site;
}
function discover(){
  const v=book();
  if(!v.indexed){register(MARKET,'grocery',true,true);v.indexed=true;}
  for(const b of X.K?.Stores?.real?.()||[]) if(dist(b,P)<245)
    register(b,'grocery',true);
  const shops=City.near(P.x,P.z,165,b=>/^(market|grocery|mall|bigbox|pharmacy|hardware|gas|store|warehouse|supermarket|costco|heb|stripmall)$/.test(b.kind));
  for(const b of shops.slice(0,12)) {
    const kind=/market|grocery|bigbox|heb|costco/.test(b.kind)?'grocery':/mall/.test(b.kind)?'mall':
      /hardware|warehouse/.test(b.kind)?'hardware':b.kind;
    register(b,kind,kind==='mall'||kind==='grocery'||b.w*b.d>=1650);
  }
}
function scan(){
  if(!available())return;
  if(run!==S.lf){reset();run=S.lf;}
  if(!lastPlace||dist(lastPlace,P)>27) {discover();lastPlace={x:P.x,z:P.z};}
  const v=book();
  for(const s of v.sites) if(s.strays && s.strays.until<=S.clock) delete s.strays;
  const rank=s=>dist(s,P)-(cluster(s)&&!s.strays?s.r*.8:0);
  nearby=v.sites.filter(s=>dist(s,P)<s.r+62).sort((a,b)=>rank(a)-rank(b))[0];
  if(nearby&&!nearby.seen) {
    nearby.seen=true;
    if(!current()) {
      v.selected=nearby.id;
      if(cluster(nearby)) HUD.card(nearby.name,'A crowd is packed into the lot. Gunfire, a horn or a rushed search can draw them out.', 'ear');
      else HUD.tally('Supply stop found / '+nearby.name,'bag');
    }
  }
  return nearby;
}
function pin(key,at,label,color){if(at)X.map?.mark?.(key,{x:at.x,z:at.z,label,color});else X.map?.unmark?.(key);}
function map(){
  const h=current(),src=origin(),p=Siege.here();
  if(!p||dist(p.o,CREEK)>150)book().creek=false;
  pin('trailHorde',h,'Moving horde','#ec6252');
  if(h && X.map?.goal?.id==='trailHorde' && dist(X.map.goal,h)>36)X.map.follow('trailHorde');
  pin('trailStore',src,src?.name,'#f4b61f');
  pin('trailPost',p?.o,book().creek&&p&&dist(p.o,CREEK)<150?'Panther Creek post':'Command post','#60d6ac');
  if(!p||!book().creek) pin('trailCreek',CREEK,'Panther Creek / Calico Landing','#60d6ac');
  if(src?.id!=='wilderness')pin('trailMarket',MARKET,MARKET.name,'#ffdf88');
  else X.map?.unmark?.('trailMarket');
}
function track(site){
  const h=site===current(), p=Siege.here();
  const key=h?'trailHorde':site===p?.o?'trailPost':site===CREEK?'trailCreek':'trailSupply';
  pin(key,site,h?'Horde':site.name||'Command post',h?'#ec6252':'#ffd267');
  X.map?.follow?.(key);
}
function quiet(x,z){
  if(!available()||!S.lf.outings)return false;
  return book().sites.some(s=>s.size>0 && (s.left===0||current()?.id===s.id||s.strays) &&
    ['cleared','drawn'].includes(risk(s)) && Math.abs(x-s.x)<s.r && Math.hypot(x-s.x,z-s.z)<s.r);
}
X.marketQuiet=quiet;
X.marketChase=()=>available() && current()?.phase==='chase';
function wake(site=scan(),why='shout'){
  if(!free() || !site || !cluster(site) || current() || site.strays || dist(site,P)>site.r+110)return false;
  const v=book(), h=v.horde=startTrail(site,P,why);
  v.selected=site.id;site.opened=1;
  // Nearby roaming zombies join the pursuit in place of fresh ones.
  for(const e of Crowd.L){
    if(members.length>=min(h.left,10))break;
    if(e.dead && e.alive && !e.gone && !e.story && !e.herd && !e.proj && !e.horde && !e.safe && !e.kid && dist(e,site)<=site.r && dist(e,P)<46) enlist(e,h);
  }
  if(!L.stage.eventOn)L.stage.eventOn='trail';
  HUD.ban(site.name,'The horde heard '+why+'. Lead it away or break contact.',5);
  Snd.play('crowdfar',{r:85,v:.8});map();save('pursuit');return true;
}
function signal(){
  if(!free() || Slider.get('zhear')===0)return false;
  const h=current();
  if(h?.phase==='stand')return false;
  if(h && dist(h,P)>220)return false;
  if(!h&&!wake(scan(),P.car?'your horn':'your call'))return false;
  if(P.car) Snd.play('horn',{v:.8}); else Snd.play('help',{v:.7});
  Bus.emit('noise',{x:P.x,z:P.z,by:'you',type:P.car?'horn':'shout',radius:85});
  const a=current(); if(a){a.memory=40;a.phase='chase';a.lastCall=G.time;}
  return true;
}
const sounds={horn:'your horn',shot:'a shot',blast:'a blast',scream:'a scream',crash:'a crash',alarm:'an alarm',radio:'the radio',beep:'a decoy',explosion:'a blast',shout:'your call'};
Bus.on('noise',d=>{
  if(!free() || d.by==='fort' || !Number.isFinite(d.x) || !Number.isFinite(d.z) || dist(d,P)>96) return;
  const type=d.type||'noise', vol=d.radius??0;
  if(d.by!==P && d.by!=='you' && !['radio','beep','scream','alarm','crash'].includes(type))return;
  if(!(type in sounds) && vol<38) return;
  const heard=Slider.get('zhear')??1;
  if(!heard)return;
  const h=current();
  if(h) {
    if(h.phase!=='stand' && dist(d,h)<=max(65,Math.min(220,vol*3))*heard) {h.memory=35;h.phase='chase';}
    return;
  }
  scan();
  const src=book().sites.filter(s=>!s.strays && trigger(s,d,type,vol,heard)).sort((a,b)=>dist(a,d)-dist(b,d))[0];
  if(src)wake(src,sounds[type]||'a loud noise');
});
function rustle(s,amount){
  if(!cluster(s)||current()||s.strays||!free())return;
  if(S.clock-(s.lastSearch??S.clock)>45)s.alarm=0;
  s.lastSearch=S.clock;s.alarm=(s.alarm||0)+amount;
  if(s.alarm>=3) wake(s,'shelves rattling');
  else HUD.tally('The crowd is stirring. Keep quiet.','ear');
}
Bus.on('looted',d=>{if(!free()||String(d.key).startsWith('b'))return;const s=scan();if(s&&dist(s,P)<=s.r)rustle(s,1);});
function enlist(e,h){
  e.market=h.id;e.horde=1;e.think=0;e.still=0;
  members.push(e);
}
function putOne(h){
  const f=War.field;
  for(let i=0;i<18;i++) {
    const a=random()*6.283,r=5+random()*(i<8?12:25);
    const x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;
    if(!f.inside(x,z,1)||f.flag(x,z)&11||f.gateAt(x,z,0)||City.inside(x,z)||X.depth?.(x,z)>.22||Math.hypot(x-P.x,z-P.z)<10)continue;
    const e=Crowd.one(enemy(min(6,2+Math.floor(h.size/23)),h.size-h.left+members.length),x,z,.1,{day:day()});
    if(!e)continue;enlist(e,h);return true;
  }return false;
}
function sync(s) {
  const h=current();if(!h || s.hunt!==h.id)return;
  origin().left=h.left=s.left;
}
function clearSite(h,held){
  const s=origin();s.left=0;s.cleared=S.clock;book().selected=s.id;
  book().horde=null;book().signal=false;members=[];clearLock();
  if(S.lf.stats)S.lf.stats.markets=(S.lf.stats.markets||0)+1;
  HUD.ban(held?'The barricade held':'Horde eliminated',s.name+' is clear of this horde. Search it or send a crew.',5);
  map();
}
function settleStand(s,won,survivors){
  sync(s);delete s.hunt;const h=current();if(!h)return;
  if(won){clearSite(h,true);return;}
  members=[];
  for(const e of survivors) if(e.alive&&!e.gone)enlist(e,h);
  h.phase='lost';h.until=S.clock+180;h.path=[];h.memory=0;h.cool=20;h.auto=false;
  book().signal=false; map();
}
function account(h) {
  for(let i=members.length-1;i>=0;i--){
    const e=members[i];
    if(e.alive&&!e.gone&&Crowd.L.includes(e))continue;
    if((!e.alive&&!e.gone)||e.state==='dying'||e.state==='corpse')h.left=max(0,h.left-1);
    members.splice(i,1);
  }
  origin().left=h.left;
}
function chase(h,dt) {
  if(h.phase==='stand')return;
  account(h);
  if(!h.left){clearSite(h,false);save('clear');return;}
  if(h.cool>0)h.cool-=dt;
  if(h.auto && (!P.car||dist(h,P)>220)) h.auto=false;
  if(h.auto && (lastSignal-=dt)<=0) {lastSignal=5;signal();}
  const before=h.phase;
  stepTrail(h,P,dt);
  if(h.phase==='lost'){
    if(!h.until || before!=='lost'){
      h.until=S.clock+180;h.auto=false;
      HUD.ban('They lost the trail','They will linger here. Approach or make noise to pull them again.',4);
    }
    clearLock();
    if(dist(P,h)>100 && (!h.path.length || dist(P,h)>450)){
      const s=origin();s.strays=h;book().horde=null;dropAll();map();return;
    }
  } else if(!L.stage.eventOn && dist(P,h)<100)L.stage.eventOn='trail';
  else if(dist(P,h)>=100)clearLock();
  const src=origin(), drawn=risk(src)==='drawn';
  if(h.drawn!==drawn) {
    h.drawn=drawn;
    HUD.ban(drawn?'The lot is quieter':'They are back at the store',drawn?'Your crew can make a safer supply run now.':src.name,4);
  }
  const post=Siege.here();
  if(h.phase==='chase' && S.lf.endless && post && !(h.cool>0) && dist(P,post.o)<39 && dist(h,post.o)<44 && free()){
    const gate=facingGate(h,post.o,Siege.gates(post.o));
    // Cross the plane of the entry before sealing the gate.
    if(gate && dist(h,gate)<29 && (P.x-gate.x)*(post.o.x-gate.x)+(P.z-gate.z)*(post.o.z-gate.z)>0){
      clearLock();
      if(Siege.receive(h,members,post,gate)){
        h.phase='stand'; h.x=gate.x;h.z=gate.z;h.auto=false;members=[];
        HUD.ban('Horde at the gate',src.name+' / '+h.left+' still moving. Protect the post.',5);
        map();save('barricade');return;
      }
    }
  }
  if(dist(P,h)>83)dropAll();
  const cap=min(h.left,G.low?13:26,Math.max(5,Math.floor((Slider.get('zmax')??110)*.42)));
  if(dist(P,h)<56 && members.length<cap && (nextSpawn-=dt)<=0) {
    nextSpawn=putOne(h) ? .57 : .28;
  }
}
function jobs(){
  const v=book(); if(!v.jobs.length)return;
  const result=settle(v,Crew.all(),S.clock,risk,(k,n)=>Crew.put(k,n));
  if(result.length){ HUD.card('Supply run',result.join(' '),'bag');save('supply'); }
}
function dispatch(site,list,priority){
  if(!S.lf.endless || !L.home)return false;
  jobs();
  const job=start(book(),site,list,priority,dist(site,L.home),risk(site),S.clock);
  if(!job)return false;
  for(const r of list){ const e=Crew.live?.get(r.id);if(e)Crew.walkOff(r,e); }
  save('dispatch');return true;
}
function search(site,priority){
  if(!site || P.car || dist(P,site)>site.r*.68 || !free() || L.stage.doing)return false;
  const action=()=>{
    if(!available() || dist(P,site)>site.r*.68)return;
    jobs();const haul=withdraw(site,priority,4);
    if(!Object.keys(haul).length){HUD.tally('Nothing left in the cache','bag');return;}
    for(const [k,n] of Object.entries(haul)){give(P,k,n);HUD.tally(n+' x '+ITEM[k].n,ITEM[k].ic);}
    rustle(site,2);save('search');
  };
  L.stage.start({label:'Collect supplies',ic:'bag',time:3.5,act:action},{x:P.x,y:P.y,z:P.z});return true;
}
function tick(dt) {
  if(!available()) {
    if(run){dropAll();clearLock();unmark();run=null;}return;
  }
  if(G.menu || P.hp<=0)return;
  if(run!==S.lf || (nextScan-=dt)<=0){
    scan();nextScan=.8;
    if(!current()) {
      const old=book().sites.find(s=>s.strays && dist(s.strays,P)<75);
      if(old){book().horde=old.strays;delete old.strays;}
    }
  }
  if(book().brief && !L.stage.locks && !HUD.asking){
    delete book().brief;book().selected=MARKET.id;Siege.open();return;
  }
  if((nextJobs-=dt)<=0){nextJobs=.75;jobs();}
  const h=current();
  if(h && !L.stage.skip)chase(h,dt);
  if((nextMap-=dt)<=0){nextMap=2;map();}
}
onStep(tick,60);
export const Trail={available,book,current,origin,scan,risk,signal,wake,track,sync,settleStand,reset,tick,
  dispatch,search,jobs,distanceText,near:()=>nearby,recall:job=>{if(recall(job,S.clock))save('recall');}};
Siege.campaign=Trail;
