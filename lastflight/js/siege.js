// Neighborhood defense. All durable data lives on the run. Never serialize
// a Body, map marker, collision gate or scene graph into a player's save.
import { G, S, X, onStep, onFrame, hyp, esc } from '../../engine/core.js';
import { P, teleport } from '../../engine/walk.js';
import { City, Slider, Input } from '../../engine/contracts.js';
import { Solid } from '../../engine/solid.js';
import { Crowd, War, FX } from '../../combat/index.js';
import { Fort, Raids, PIECE } from './fort.js';
import { Game } from './game.js';
import { L, day } from './state.js';
import { give, count, take, arm, ITEM } from './items.js';
import { HUD, el } from './hud.js';
import { Snd } from './snd.js';
import { ico } from './icons.js';
import { defenseModel, animateDefense } from './siege-art.js';
import './siege-weapons.js';
import { prices, newDistrict, defending, active, prepare, held, end, enemy, waveSize } from './siege-rules.js';

const { min, max, abs, sin, cos, random, floor, ceil } = Math;
const dist = (a,b) => hyp(a.x-b.x, a.z-b.z);
const state = () => S.lf?.district;
const here = () => Fort.near('rally', Infinity);
const box = () => state() || (S.lf.district = newDistrict(!!S.lf.defenseRun));
const gates = post => [...Fort.live.values()].filter(p => p.d.gate && dist(post,p.o) >= 6 && dist(post,p.o) <= 30 && abs(post.y-p.o.y)<=7).map(p=>p.o);
const pieces = ['rally','gate','wall','metal','spikes','wire','snare','crusher','arc','turret','sentry','scatter'];
const pct = p => p ? max(0,ceil(p.o.hp / p.d.hp * 100)) : 0;
Input.map('district',['KeyU']);
const directions = s => Array.from({length:s.fronts},(_,i)=>s.lanes[(s.first+i)%s.lanes.length].name).join(' / ');
let panel, badge, changed, lastDraw=0, cooldown=0, wait=0, marks=[], party=[], target, last, pressure=0;

PIECE.rally = {
  n:'Command post', d:'Defend the block after Sunday. Build a gate 6 to 30 m away.', ic:'fort',
  cost:{wood:4, scrap:3, parts:2}, hp:600, s:[1.8,2.55,1.15], model:()=>defenseModel('rally'),
  where(x,y,z) {
    if (!S.lf?.endless) return 'Available after Sunday';
    if (here()) return 'One command post per neighborhood. Take down the old one to move.';
    if (City.inside(x,z) || abs(y-X.hgt(x,z))>1.25) return 'Choose open ground outside';
    if (!City.near(x,z,85,b=>['house','apartments','duplex'].includes(b.kind)).length && (!L.home || dist({x,z},L.home)>85)) return 'Choose a residential block';
    return '';
  },
  place(o) { const s=box(); s.street=City.where(o.x,o.z)?.street; s.phase='build'; s.lanes=[]; s.post=o.id; s.held=s.kills=s.breaches=0; },
  step(p,dt) { animateDefense(p.m,'rally',dt,false,p.o.hp>0); },
  verbs(p,add) { add('Open neighborhood defense',openPanel,0,'fort'); }
};
for (const k of ['rally','snare','crusher','arc','sentry','scatter']) PIECE[k].previewModel = true;
Fort.price = k => state()?.quick ? prices[k] : 0;
Fort.control = openPanel;
Slider.add({id:'blocksize',group:'The dead',name:'Neighborhood wave size',min:.5,max:2,step:.25,value:1});
const scale = () => Slider.get('blocksize') ?? 1;

// Use the real street nearest home. Validate the approaches and place only
// panels that fit. On crowded streets the field kit allows manual placement.
function streetKit(anchor=P) {
  const raw=X.K?.Map_?.raw, r=City.road(anchor.x,anchor.z,33,e=>e.k>0 && e.hw<10) || City.road(anchor.x,anchor.z,30);
  const s=box();
  if (!r || !raw) return false;
  const {a,b}=r.e, yaw=Math.atan2(raw.nx[b]-raw.nx[a],raw.nz[b]-raw.nz[a]);
  if (![yaw,r.px,r.pz].every(Number.isFinite)) return false;
  const pos=(u,v)=>{const x=r.px+u*cos(yaw)+v*sin(yaw),z=r.pz-u*sin(yaw)+v*cos(yaw);return {x,z,y:X.hgt(x,z),a:yaw};};
  const fits=(q,rad=.95)=>{
    if (City.inside(q.x,q.z) || !War.field.inside(q.x,q.z,1) || X.depth?.(q.x,q.z)>.2) return false;
    const p={...q}; Solid.push(p,rad,1.8,.28); return dist(p,q)<.06;
  };
  for (const offset of [0,-5,5,-9,9]) {
    const center=pos(0,offset);
    if (!fits(center,1.1)) continue;
    const dirs=[-1,1].map(t=>[14,11,17,9].map(n=>offset+t*n).find(v=>fits(pos(0,v)) && fits(pos(0,v+t*7),.48)));
    const player=[pos(2.6,offset),pos(-2.6,offset),pos(0,offset+3)].find(q=>fits(q,.52));
    if (!player || dirs.some(v=>v===undefined)) continue;
    Fort.install('rally',center,s.quick?1:0);
    for (const v of dirs) {
      Fort.install('gate',pos(0,v),s.quick?1:0);
      for (const u of [-6,-4,-2,2,4,6]) { const q=pos(u,v); if (fits(q,.84)) Fort.install('wall',q,s.quick?1:0); }
    }
    teleport(player.x,player.z,yaw,player.y);
    s.street=r.e.name || 'Home block'; War.field.fill(P.x,P.z); return true;
  }
  return false;
}
Game.startDefense = () => {
  const s=box(); P.hand=arm(P,'pistol'); arm(P,'bat');
  for (const [k,n] of Object.entries({a9:60,a12:8,a556:20,bandage:3,water:3,beans:3,battery:2,wood:4,scrap:3})) give(P,k,n);
  if (!streetKit()) { s.credit+=32; s.manual=true; }
  // Show the briefing after the title menu releases its own lock.
  s.intro=1;
};
function clearMarks() {
  for (const id of marks) { HUD.mark(id,null); X.map?.unmark?.(id); }
  marks=[];
}
function mark(id,o,ic,label,color) {
  HUD.mark(id,{at:o,ic,up:2.75,opt:1}); X.map?.mark?.(id,{x:o.x,z:o.z,label,color}); marks.push(id);
}
function refreshMarks(s,post) {
  clearMarks();
  if (!post) return;
  mark('districtPost',post,'fort','Command post','#ffd267');
  if (!defending(s)) return;
  for (let i=0;i<s.fronts;i++) {
    const lane=s.lanes[(s.first+i)%s.lanes.length];
    mark('front'+i,lane,'gate',lane.name + (lane.broken?' breach':' gate'),'#fe7443');
  }
}
function release() {
  for (const a of party) {
    const e=a.e; e.horde=0; e.siege=false;
    if (e.tgt===a.gateGoal || e.tgt===target) { e.tgt=null; e.think=0; e.wx=undefined; }
  }
  for (const p of Fort.live.values()) p.lockdown=false;
  party=[]; target=null; pressure=wait=cooldown=0;
}
// Reserve the stage for the watch so random household scenes cannot freeze
// the player while the horde is moving. Keep it reserved through repairs.
const occupied = () => !!((L.stage?.eventOn && L.stage.eventOn !== 'district') || L.stage?.doing || L.stage?.locks || HUD.asking);
function reserve() { if (L.stage && !L.stage.eventOn) L.stage.eventOn='district'; }
function unreserve() { if (L.stage?.eventOn==='district') L.stage.eventOn=0; }
function reset() {
  Siege.campaign?.reset(); unreserve();
  closePanel(); release(); clearMarks(); badge?.remove(); badge=null; last=null; changed='';
}
Fort.stopDefense=reset;
function engage(s,post) {
  target={id:'watch'+post.id,x:post.x,y:post.y,z:post.z,hp:1,car:true,carR:1.1,lv:0};
  for (const l of s.lanes) { const p=Fort.live.get(l.id); if (p) p.lockdown=true; }
  refreshMarks(s,post);
}
function begin() {
  if (!S.lf?.defenseRun) return false;
  const p=here();
  if (!p || !S.lf.endless || dist(p.o,P)>35 || Raids.now || L.hot || occupied() || P.car) return false;
  const s=box();
  if (defending(s) || !prepare(s,p.o,gates(p.o),scale())) return false;
  closePanel(); reserve(); s.blocked=0; engage(s,p.o);
  HUD.ban('Wave '+s.wave+'  /  '+s.left+' incoming',directions(s)+' / Gates locked',3.5);
  Snd.play('crowdfar',{r:80,v:.85}); L.save('defense'); return true;
}
function finish(lost) {
  const s=state(); if (!active(s)) return;
  const hunt=s.hunt, survivors=hunt?party.map(a=>a.e).filter(e=>e.alive&&!e.gone):[];
  release(); unreserve(); clearMarks();
  if(hunt) Siege.campaign?.settleStand(s,false,survivors);
  end(s,lost);
  if (lost) {
    const p=here(); if (p) p.fall();
    if (s.quick) s.credit=max(22,s.credit);
    Snd.play('breakw',{v:.8});
    HUD.ban('The block is overrun',hunt?'The horde is still here. Escape or fight on foot.':s.held+' waves held. Get out or make a stand on another street.',6);
  } else { HUD.ban('Watch ended','Gates open. Your defenses stay in place.',3); }
  L.save('defense');
}
function victory(s,p) {
  release(); const reward=held(s);
  if(!s.quick) {
    unreserve(); clearMarks();
    if(s.hunt) Siege.campaign?.settleStand(s,true,[]);
    else HUD.ban('The block held','Gates open. Your defenses stay in place.',4);
    end(s,false); Snd.play('chime',{v:.7}); L.save('held'); return;
  }
  give(P,'a9',10);
  refreshMarks(s,p.o); Snd.play('chime',{v:.7});
  HUD.ban('Wave '+s.held+' held',('+'+reward+' supply points')+' / 45 seconds to rebuild',4);
  L.save('held');
}

// Aim a group at the outside of a closed gate, then let the combat engine
// handle pressure, damage, openings, walls, melee and alternate paths.
function assign(e,lane,gate,s,index) {
    const visit=gate?.g?.shut && !(s.wave>=3 && index%5===4);
    const sign=gate && gate.s*lane.ux+gate.c*lane.uz<0 ? -1 : 1;
    const nx=gate ? gate.s*sign : lane.ux, nz=gate ? gate.c*sign : lane.uz;
    const goal=visit ? {...target,id:'front'+lane.id,x:lane.x+nx*1.05,z:lane.z+nz*1.05,y:lane.y} : null;
    e.horde=goal || target; e.siege=true; e.think=0;
    if (!s.hunt) e.hp *= 1+max(0,s.wave-5)*.07;
    else e.market=s.hunt;
    party.push({e,lane,nx,nz,gateGoal:goal,time:0,hit:0,progress:0,since:0});
}
// Transfer living pursuers into the encounter. Streamed-out members stay
// in the count until they reach the gate or are killed.
function receive(h,arrivals,post,gate) {
  if (!post || !gate || S.lf.defenseRun || !S.lf.endless || active(state()) || Raids.now || occupied()) return false;
  const s=box();
  if (last!==s) { release(); clearMarks(); last=s; changed=''; }
  s.lanes=[];
  if (!prepare(s,post.o,[gate],1)) return false;
  s.phase='fight'; s.hunt=h.id; s.left=s.size=h.left; s.eta=0;
  s.wave=min(6,1+floor(h.size/14)); s.first=0; s.fronts=1; s.blocked=0;
  reserve(); engage(s,post.o);
  for (const e of arrivals) if(e.alive && !e.gone && party.length<s.left) {
    e.wx=undefined; assign(e,s.lanes[0],Fort.live.get(gate.id),s,party.length);
  }
  return true;
}
function spawn(s) {
  const index=s.size-s.left+party.length;
  const lane=s.lanes[(s.first+index%s.fronts)%s.lanes.length];
  const f=War.field, gate=Fort.live.get(lane.id);
  for (let k=0;k<15;k++) {
    const r=7+random()*9, u=(random()-.5)*(k<6?5:14);
    const x=lane.x+lane.ux*r+lane.uz*u,z=lane.z+lane.uz*r-lane.ux*u;
    if (!f.inside(x,z,1) || (f.flag(x,z)&11) || f.gateAt(x,z,0) || City.inside(x,z) || hyp(x-P.x,z-P.z)<5 || X.depth?.(x,z)>.2) continue;
    const e=Crowd.one(enemy(s.wave,index),x,z,.15,{day:day()});
    if (!e) continue;
    assign(e,lane,gate,s,index);
    return true;
  }
  return false;
}
function advance(s,p,dt) {
  for (let i=party.length-1;i>=0;i--) {
    const a=party[i], e=a.e, l=a.lane;
    if (!e.alive || e.gone || !Crowd.L.includes(e)) {
      party.splice(i,1);
      if ((!e.alive && !e.gone) || e.state==='dying' || e.state==='corpse') { s.left--; s.kills++; }
      continue;
    }
    const gate=Fort.live.get(l.id)?.g, d=dist(e,p.o);
    if (a.gateGoal) {
      if (!gate?.shut || (e.x-l.x)*a.nx+(e.z-l.z)*a.nz < -.5) {
        a.gateGoal=null; e.horde=target; e.wx=undefined; e.think=0;
      } else if (e.tgt===a.gateGoal && e.state==='hunt' && dist(e,l)<3.5) {
        // An outer barrier takes the first blow. Never attack through a wall.
        const d0=dist(e,l)||1;
        const seg=Solid.ray(e.x,e.y+.6,e.z,(l.x-e.x)/d0,(l.y-e.y)/d0,(l.z-e.z)/d0,d0+.05,c=>!c.mover && (!c.gate || c.gate.shut));
        if (!seg || seg.c.gate?.shut) {
          Crowd.to(e,'press'); e.gate=seg?.c.gate || gate; e.wx=undefined;
        } else { a.gateGoal=null; e.horde=target; e.wx=undefined; e.think=0; }
      }
    }
    a.time+=dt; a.hit-=dt;
    if (d<2.55 && abs(e.y-p.o.y)<1.8 && a.hit<=0 && !(e.stun>0) &&
        !['fall','rise','climb','scale'].includes(e.state) &&
        Solid.sees(e.x,e.y+.86,e.z,p.o.x,p.o.y+.96,p.o.z,c=>c!==p.solid && !c.mover && !(c.gate && !c.gate.shut))) {
      a.hit=1.25; const hit=(e.kind==='brute'?48:e.kind==='soldier'?22:13)*(1+s.wave*.045);
      p.hurt(hit); FX.debris(p.o.x,p.o.y+1,p.o.z,4,[.84,.61,.22],2,.05);
      if (pressure<=0) { Snd.play('hammer',{v:.75}); HUD.tally('Post under attack','fort'); pressure=2.2; }
      if (p.o.hp<=0) return;
    }
    // Re-queue an unreachable attacker. A closed fort can take minutes to
    // break, so never recycle someone actively battering it.
    if (!a.progress || d<a.progress-.8 || e.state==='press' || e.state==='beat' || d<3) { a.since=0; a.progress=d; }
    else if ((a.since+=dt)>25) { Crowd.drop(e); party.splice(i,1); }
  }
}
function tick(dt) {
  const s=state();
  if (!L.on || !s || !S.lf.endless || !L.stage || G.menu || P.hp<=0) return;
  if (last!==s) { release(); clearMarks(); last=s; changed=''; }
  if (s.intro) { delete s.intro; openPanel(); return; }
  if (!active(s)) return;
  reserve();
  const post=Fort.live.get(s.post);
  if (!post || post.o.hp<=0) return finish(true);
  if (dist(post.o,P)>(s.hunt?64:46)) {
    if (s.phase==='rest') return finish(false);
    if (!s.away) HUD.ban('Fall back or return','The block falls in 12 seconds if you leave.',4);
    if ((s.away+=dt)>=12) return finish(true);
  } else s.away=0;
  if (s.phase==='rest') {
    if ((s.eta-=dt)<=0 && !begin()) finish(false);
    return;
  }
  if (!target) engage(s,post.o);
  for (const q of s.lanes) if (!q.broken && !Fort.live.has(q.id)) {
    q.broken=1; s.breaches++; HUD.ban(q.name+' gate breached','Fall back to the command post',3); refreshMarks(s,post.o);
  }
  if (s.phase==='warning') {
    if ((s.eta-=dt)>0) return;
    s.phase='fight'; HUD.ban('Wave '+s.wave, directions(s),2);
  }
  pressure-=dt;
  advance(s,post,dt);
  if(s.hunt) Siege.campaign?.sync(s);
  if (post.o.hp<=0) return finish(true);
  if (s.left<=0) return victory(s,post);
  const cap=min(G.low?22:46,max(8,floor((Slider.get('zmax')||110)*.6)));
  if (party.length<min(s.left,cap) && (cooldown-=dt)<=0) {
    if (spawn(s)) { s.blocked=0; wait=0; cooldown=max(.22,1.35-.115*s.wave); }
    else {
      cooldown=.4; wait+=.4;
      // No valid streets in the streamed area. Keep the remaining count,
      // switch approach, and give the player a chance to reposition.
      if (wait>4) {
        s.first=(s.first+1)%s.lanes.length; refreshMarks(s,post.o); wait=0;
        if (!party.length) HUD.tally('Return to your post to draw the horde','fort');
        s.blocked=(s.blocked||0)+1;
        if (s.blocked>max(3,s.lanes.length) && !party.length) {
          const msg=s.hunt?'The crowd is still nearby. Lead it to a gate on open ground.':'Move a gate to open ground and restart the wave.';
          finish(false); HUD.ban('No clear approach',msg,5);
        }
      }
    }
  }
}
onStep(tick,61);
function upkeep(p) {
  const d=p.d, o=p.o, ammo=d.ammoKey || (d.turret?'a9':null);
  const cap=d.capacity || 45, lack=ammo ? max(0,cap-(o.ammo||0)) : 0;
  const charge=state()?.quick;
  const price=ceil((d.hp-o.hp)/d.hp*4) + (lack?ceil(4*lack/cap):0);
  return {ammo,cap,lack,price,charge};
}
function service(p) {
  if (!p || defending(state()) || dist(P,p.o)>36) return;
  const {ammo,cap,lack,price,charge}=upkeep(p);
  if (charge) {
    if (state().credit<price) return;
    state().credit-=price; if (ammo && lack) p.o.ammo=cap;
    p.o.hp=p.d.hp;
  } else {
    if (lack) p.o.ammo=(p.o.ammo||0)+take(P,ammo,lack);
    if (p.o.hp<p.d.hp && take(P,Object.keys(p.d.cost)[0],1)) p.o.hp=min(p.d.hp,p.o.hp+p.d.hp*.5);
  }
  if (p.g) p.g.hp=p.o.hp;
  Snd.play('hammer',{v:.7}); openPanel(true);
}
function closePanel() {
  panel?.remove(); panel=null;
  if (G.menu==='district') G.menu=null;
}
Game.closeDefense=closePanel;
function openPanel(redraw=false) {
  if (!L.on || P.hp<=0 || (G.menu && G.menu!=='district')) return;
  if (Fort.on) Fort.mode(false);
  const free=S.lf.endless, p=here(), s=state(), quick=s?.quick;
  const campaign=!quick && Siege.campaign?.available() && Siege.campaign;
  if(campaign)campaign.scan();
  const risk=defending(s), rest=s?.phase==='rest', cost=Slider.get('lfcheap')??1;
  const near=p && dist(p.o,P)<=35;
  const installed=p ? gates(p.o).length : 0;
  const eligible=near && (installed || s?.lanes.length) && !L.hot && !Raids.now && !occupied() && !P.car;
  const where=p ? (s?.street || City.where(p.o.x,p.o.z)?.street || 'Home block') : campaign?'Supply runs & defenses':'Neighborhood defense';
  const next=(s?.held||0)+1;
  const tip=!free ? 'After Sunday, place a command post outside near homes. You can build traps and turrets now.' :
    !p ? (s?.phase==='lost'?'The block fell. Escape, then rebuild on another street. ':'')+'Build a command post outdoors near homes. Add one to six gates, 6 to 30 meters from the post.' :
    !near ? 'Get within 35 m of the command post to begin.' :
    risk ? 'Keep them away from the post. Leave the 46 m perimeter for 12 seconds and the block falls.' :
    !installed && !s?.lanes.length ? 'Build at least one gate 6 to 30 meters from your post. Extend walls on both sides.' :
    !eligible ? 'Finish the current encounter and get out of your vehicle first.' :
    'Gates lock during attacks. Place traps outside and give turrets a clear view. You get 45 seconds between waves. Stand down to stop the countdown.';
  const priceText=d=>Object.entries(d.cost).map(([k,n])=>ceil(n*cost)+' '+ITEM[k].n.toLowerCase()).join(', ');
  const nav=pieces.map(k=>{
    const d=PIECE[k], price=quick && prices[k], disabled= k==='rally' && (!free || !!p);
    return '<button data-item="'+k+'" '+(disabled?'disabled':'')+'>'+ico(d.ic)+'<span><b>'+esc(d.n)+'</b><small>'+esc(d.d)+'</small><em>'+esc(price ? price+' points'+(d.ammoKey||d.turret?' / loaded':'') : priceText(d))+'</em></span></button>';
  }).join('');
  const rows=[...Fort.live.values()].filter(q=>pieces.includes(q.o.k) && dist(P,q.o)<=36).sort((a,b)=>pct(a)-pct(b)).map(q=>{
    const {ammo,cap,lack,price}=upkeep(q); if (!price && !ammo && !q.d.gate && q!==p) return '';
    const k=Object.keys(q.d.cost)[0];
    const fee=quick ? price+' pts' : [lack && count(P,ammo)?min(lack,count(P,ammo))+' '+ITEM[ammo].n:'',pct(q)<100 && count(P,k)?'1 '+ITEM[k].n:''].filter(Boolean).join(' + ');
    return '<div><span>'+esc(q.d.n)+' / '+pct(q)+'%'+(ammo?' / '+(q.o.ammo||0)+' loaded':'')+'</span>'+
      (price && !risk && fee?'<button data-fix="'+q.o.id+'" '+(quick && s.credit<price?'disabled':'')+'>Service / '+esc(fee)+'</button>':'')+'</div>';
  }).join('');
  if (!panel) {
    G.menu='district'; G.menuRuns=0; document.exitPointerLock?.();
    panel=el('<div id="district" role="dialog" aria-label="Neighborhood defense" class="live"></div>',document.body);
  }
  const old=redraw ? panel.querySelector('section')?.scrollTop || 0 : 0;
  panel.innerHTML='<section><header><div><small>'+ (quick ? 'STREET WATCH   /   '+s.credit+' SUPPLY POINTS' : 'NEIGHBORHOOD DEFENSE')+'</small><h2>'+esc(where)+'</h2></div><button data-close aria-label="Close">×</button></header>'+
    (campaign?campaign.panel(p,installed):'<p>'+esc(tip)+(G.touch?' Tap the wave counter to return.':' Press U to reopen this panel.')+'</p>'+(free?'<div class="score"><b>'+ (p?'Post '+pct(p)+'%':'No post')+'</b><b>Gates '+installed+'</b><b>Held '+(s?.held||0)+'</b><b>Best '+(s?.best||0)+'</b><b>Kills '+(s?.kills||0)+'</b></div>':'')+
    '<div class="actions">'+(quick && !risk?'<button data-begin '+(eligible?'':'disabled')+'>Start wave '+next+' / '+waveSize(next,scale())+' dead</button>':'')+
    (rest?'<button data-stop>Stand down</button>':'')+(risk?'<button data-retreat>Abandon block</button>':'')+'<button data-close>Back to street</button></div>')+
    '<h3 id="fortChoices">Build defenses</h3><div class="choices">'+nav+'</div>'+
    (rows?'<h3>Nearby defenses</h3><p>'+(risk?'Service is locked during the attack.':quick?'Spend supply points to repair and reload.':'Repairs use materials and reloads use ammo from your pack.')+'</p><div class="repairs">'+rows+'</div>':'')+'</section>';
  panel.querySelector('section').scrollTop=old;
  panel.querySelectorAll('[data-close]').forEach(b=>b.onclick=closePanel);
  for (const b of panel.querySelectorAll('[data-item]')) b.onclick=()=>{closePanel();Fort.k=b.dataset.item;Fort.mode(true);};
  for (const b of panel.querySelectorAll('[data-fix]')) b.onclick=()=>service(Fort.live.get(+b.dataset.fix));
  if(campaign)campaign.bind(panel,()=>openPanel(true),closePanel);
  const start=panel.querySelector('[data-begin]'),stop=panel.querySelector('[data-stop]'),exit=panel.querySelector('[data-retreat]');
  if (start) start.onclick=begin;
  if (stop) stop.onclick=()=>{closePanel();finish(false);};
  if (exit) exit.onclick=()=>{exit.textContent='Confirm loss of post';exit.onclick=()=>{closePanel();finish(true);};};
}
function display(dt) {
  const campaign=Siege.campaign?.available() && Siege.campaign;
  if (L.on && L.world.past!==1 && !G.menu && (!P.car||campaign) && !HUD.asking && Input.hit('district')) openPanel();
  const s=state();
  if ((!campaign && (!s || !S.lf?.endless)) || !L.on || G.menu || Fort.on || L.stage?.locks || HUD.asking || P.hp<=0) { if (badge) badge.hidden=true; return; }
  if (!badge) { badge=el('<button id="watchStatus" class="live"></button>',document.getElementById('lf')); badge.onclick=()=>openPanel(); }
  badge.hidden=false;
  if ((lastDraw-=dt)>0) return;
  lastDraw=.2;
  const post=here(), hp=pct(post), incoming=defending(s);
  const info=campaign?.badge?.(post);
  const a=info?info[0]:s?.phase==='warning' ? 'Wave '+s.wave+' in '+ceil(s.eta)+'s' : s.phase==='fight'?'Wave '+s.wave+' / '+s.left+' left':s.phase==='rest'?'Rebuild / '+ceil(s.eta)+'s':s.phase==='lost'?'Overrun / '+s.held+' held':'Defend block';
  const b=s?.away>0?'Return in '+ceil(12-s.away)+'s':info?info[1]:incoming ? directions(s)+' / '+s.breaches+' breached' : (s.quick?s.credit+' points':'View defenses')+' / Best '+s.best;
  const label=a+b+hp;
  if (label!==changed) {
    changed=label; badge.innerHTML='<b>'+(G.touch?'':'[U] ')+esc(a)+'</b><span>'+esc(b)+'</span>'+(post?'<meter aria-label="Command post health" min="0" max="100" value="'+hp+'"></meter>':'');
    badge.classList.toggle('danger',!!s?.away || !!info?.[2] || incoming && hp<35);
  }
}
onFrame(display,76);
export const Siege={open:openPanel,begin,tick,finish,reset,receive,streetKit,here,gates};
