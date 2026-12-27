// Supply runs, tracking and street defenses share the same panel in free roam.
import { G,S,X,esc } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { City } from '../../engine/contracts.js';
import { War } from '../../combat/index.js';
import { L } from './state.js';
import { Game } from './game.js';
import { HUD } from './hud.js';
import { Crew,make } from './crew.js';
import { give,arm,ITEM } from './items.js';
import { homes,stores } from './sites.js';
import { Siege } from './siege.js';
import { Trail,MARKET,CREEK } from './trail.js';
import { options,groups,preview } from './errands.js';
import { distance } from './trail-rules.js';

const range=t=>Trail.distanceText(distance(P,t));
const labels={quiet:'Horde in the lot',drawn:'Horde drawn away',danger:'Horde nearby',low:'Light activity',cleared:'Horde cleared'};
const canGo=r=>r.st==='home' && r.hp>40 && !r.errand;
const left=s=>Object.values(s.stock).reduce((a,n)=>a+n,0);
const time=n=>{const m=Math.max(0,Math.ceil(n));return (m>=60?Math.floor(m/60)+'h ':'')+m%60+'m';};
const active=s=>s?.left>0&&!s.strays;
const fmt=job=>job.ids.map(id=>Crew.get(id)?.first||'Runner').join(' and ');
const route=(k,label)=>'<button data-route="'+k+'">'+esc(label)+'</button>';
let selected=[],owner,priority='food';

Trail.badge=post=>{
  const h=Trail.current(),v=Trail.book(),n=Trail.near();
  if(h){
    const on=h.phase==='stand',away=h.phase==='lost';
    const line=on?'Protect the post':away?'Trail lost':h.left+' following';
    return [line,on?h.left+' left / '+(S.lf.district?.breaches||0)+' breached':range(h)+' away'+(h.auto?' / Horn on':''),!away];
  }
  const t=v.jobs[0];
  if(t)return ['Supply run / '+time(t.eta-S.clock),fmt(t)+' / '+(t.recalled?'Returning':t.haul?'On the way back':'Outbound'),false];
  return [n?labels[Trail.risk(n)]:'Supply runs & defenses', n?range(n):post?'Command post':'Scout a store',false];
};
function selectedSite(){
  const v=Trail.book();
  return v.sites.find(s=>s.id===v.selected)||Trail.near()||v.sites[0];
}
function header(post,gates,h){
  const v=Trail.book(),s=S.lf.district,near=Trail.near(),src=Trail.origin();
  const base=post?(v.creek?'Panther Creek':'Command post'):'Panther Creek';
  const go=route(post?'post':'creek','Route to '+base);
  const stand=h?.phase==='stand',lost=h?.phase==='lost';
  const hold=post?Math.ceil(post.o.hp*100/post.d.hp)+'% post health / '+gates+' gates':'';
  const action=stand?'Fall back through your defenses. Hold the post until the last one falls.':
    h?(lost?'Close the distance and call out to pick up the trail again.':'Keep them close. Park outside a gate and get behind it on foot. The horde has to reach the gate too.'):
    active(near)?('Search quietly or draw the crowd out with a shout, a shot or your horn.'+(G.touch?'':' Press H to honk while driving.')):
    !S.lf.endless?'Scout stores or search on foot. You can send a crew and defend a post after Sunday.':
    !post?'Build a command post near homes and place gates 6 to 30 meters away. Gunfire, horns and noisy searches can draw crowds from stores.':
    'Build traps and load turrets. Scout a store, then use a shot or horn to draw the crowd away. Park outside the gate and run through on foot. You can also slip away.';
  return '<div class="outing"><div class="brief'+(h?' hot':'')+'"><strong>'+
    (h?esc(src?.name||'Horde')+' / '+h.left+' left / '+(stand?'at the gate':range(h)+' away'):post?esc(base)+' / '+hold:'Scout the neighborhood')+'</strong>'+
    (stand?'<p>'+hold+' / '+(s.breaches||0)+' breaches</p>':'')+'<p>'+action+'</p><div class="actions">'+
    '<button data-jump="fortChoices">Build defenses</button>'+(!stand?go:'')+
    (h&&!stand?route('horde','Track horde'):'')+
    (h&&!stand||!h&&active(near)?'<button data-call class="gold">'+(P.car?'Sound horn':'Call out')+'</button>':'')+
    (h&&!stand&&P.car?'<button data-auto aria-pressed="'+!!h.auto+'">'+(h.auto?'Stop honking':'Keep honking')+'</button>':'')+
    (stand?'<button data-retreat>Abandon post</button>':'')+'</div></div>';
}
function jobs(v){
  return v.jobs.map(j=>'<div class="job"><div><strong>'+esc(fmt(j))+' / '+esc(v.sites.find(q=>q.id===j.siteId)?.name||'Store')+'</strong><br>'+
    (j.recalled?'Recalled':j.haul?'Returning with supplies':'Heading out')+' / '+time(j.eta-S.clock)+' until home</div>'+
    (!j.haul&&!j.recalled&&S.clock<j.pickup?'<button data-recall="'+esc(String(j.id))+'">Recall</button>':'')+'</div>').join('');
}
Trail.panel=(post,gates)=>{
  if(owner!==S.lf){selected=[];priority='food';owner=S.lf;}
  Trail.jobs();
  const v=Trail.book(),h=Trail.current(),s=selectedSite(),status=Trail.risk(s);
  const team=S.lf.endless?Crew.all().filter(canGo):[];
  selected=selected.filter(r=>team.includes(r));
  const busy=v.jobs.some(j=>j.siteId===s.id),empty=!left(s),close=distance(P,s)<=s.r*.68&&!P.car;
  const stock=k=>groups[k].reduce((total,id)=>total+(s.stock[id]||0),0);
  if(!stock(priority))priority=Object.keys(options).find(stock)||'food';
  const plan=selected.length && L.home && preview(s,selected,priority,distance(s,L.home),status);
  const stops=v.sites.slice().sort((a,b)=>distance(a,P)-distance(b,P)).map(q=>
    '<option value="'+q.id+'" '+(q===s?'selected':'')+'>'+esc(q.name)+' / '+range(q)+(left(q)?'':' / Empty')+'</option>').join('');
  const choices=Object.keys(options).map(k=>'<button data-need="'+k+'" aria-pressed="'+(priority===k)+'" '+(!stock(k)?'disabled':'')+'>'+options[k]+' <span>'+stock(k)+'</span></button>').join('');
  const crew=team.map((r,i)=>'<button data-runner="'+i+'" aria-pressed="'+selected.includes(r)+'" '+(selected.length===2&&!selected.includes(r)?'disabled':'')+'>'+esc(r.first)+' / '+esc(Crew.ROLES[r.role].n)+' <span>'+Math.ceil(r.hp)+' HP</span></button>').join('');
  return header(post,gates,h)+'<h3>Supply runs</h3>'+jobs(v)+
    '<select data-site aria-label="Supply stop">'+stops+'</select>'+
    '<div class="job"><strong class="'+(status==='quiet'||status==='danger'?'dangerText':'')+'">'+labels[status]+(s.left?' / '+s.left+' left':'')+'</strong>'+
    '<div class="actions">'+route('site','Route to store')+(s.strays?route('strays','Find stragglers'):'')+
    (close&&!empty?'<button class="gold" data-search>Search on foot</button>':'')+'</div></div>'+
    (empty?'<p>The cache is empty. Scout another store.</p>':
     '<p>Choose what to take first. '+(close?'Repeated searches can wake the horde.':'Approach the store on foot to search it yourself.')+'</p>'+
     '<div class="actions priorities">'+choices+'</div>'+
     (!S.lf.endless?'':busy?'<p>A crew is already on this run.</p>':!crew?'<p>Send one or two people who are home with more than 40 HP.</p>':
       '<p>Choose one or two survivors. They bring supplies back to your home chest.</p><div class="actions">'+crew+'</div>'+
       '<div class="job"><div>'+(plan?'<strong>'+time(plan.minutes)+' round trip / '+plan.risk+'% injury risk</strong><br>Risk changes with the horde at pickup.':'Pair up for a safer trip and a larger haul.')+'</div>'+
       '<button data-send class="gold" '+(!plan?'disabled':'')+'>Send crew</button></div>'))+
    (v.log.length?'<details><summary>Recent returns</summary>'+v.log.map(msg=>'<p>'+esc(msg)+'</p>').join('')+'</details>':'')+
    '<p>'+(G.touch?'Tap the street status':'Press U')+' to return here. Distances are straight lines. Routes follow roads.</p></div>';
};
Trail.bind=(panel,redraw,close)=>{
  const v=Trail.book(),s=selectedSite(),h=Trail.current(),post=Siege.here();
  const listen=(key,fn)=>panel.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>fn(b.dataset[key]));
  const site=panel.querySelector('[data-site]');
  site.onchange=()=>{v.selected=site.value;redraw();};
  listen('jump',k=>{const el=panel.querySelector('#'+k);if(el)el.scrollIntoView({block:'start'});});
  listen('route',key=>{const dest={site:s,post:post?.o,creek:CREEK,horde:h,strays:s.strays}[key];if(dest){close();Trail.track(dest);}});
  listen('need',k=>{priority=k;redraw();});
  listen('runner',i=>{
    const r=Crew.all().filter(canGo)[Number(i)];
    if(selected.includes(r))selected=selected.filter(q=>q!==r);
    else if(r&&selected.length<2)selected.push(r);
    redraw();
  });
  listen('send',()=>{if(Trail.dispatch(s,selected,priority))selected=[];redraw();});
  listen('recall',id=>{Trail.recall(v.jobs.find(j=>String(j.id)===id));redraw();});
  listen('call',()=>{close();if(!Trail.signal())HUD.tally('No answer. Get closer or finish this encounter.','ear');});
  listen('auto',()=>{h.auto=!h.auto;redraw();});
  listen('search',()=>{close();if(!Trail.search(s,priority))HUD.tally('Get closer on foot and finish the current action.','bag');});
};
X.openSupply=r=>{
  if(!Trail.available())return;
  owner=S.lf;selected=r&&canGo(r)?[r]:[];Siege.open();
};
// A separate Monday start for playing the example without replaying the weekend.
Game.outingOptions=()=>{
  const houses=City.near(CREEK.x,CREEK.z,230,'house').filter(b=>b.w>7&&b.d>7&&b.w<22&&b.d<22);
  const home=houses.sort((a,b)=>distance(a,CREEK)-distance(b,CREEK))[0]||homes(CREEK.x,CREEK.z,1,15,750)[0];
  return {job:'store',g:'m',outing:true,home,store:stores().find(b=>distance(b,MARKET)<50)?.name,stock:{water:9,beans:8,bandage:3,wood:18,scrap:14,parts:8,a556:60,a9:45,a12:12}};
};
Game.startOuting=()=>{
  P.hand=arm(P,'pistol');arm(P,'bat');P.wear.back='pack3';
  for(const [id,n] of Object.entries({wood:6,scrap:18,parts:12,nails:8,a556:60,a9:60,a12:12,battery:3,water:2,beans:2,bandage:3}))if(ITEM[id])give(P,id,n);
  if(Crew.room()){
    const r=make('oak'+S.lf.seed,{role:'courier',hold:'bat'});
    r.chore=r.now='guard';S.lf.folk.push(r);
  }
  const v=Trail.book();
  War.field.fill(CREEK.x,CREEK.z);
  const built=[CREEK,{x:-3209.5,z:-25151.75},{x:-3163.25,z:-25169}].some(a=>Siege.streetKit(a));
  if(built){S.lf.district.street='Panther Creek';v.creek=true;}
  else {War.field.fill(P.x,P.z);if(Siege.streetKit(P))S.lf.district.street='Panther Creek';}
  v.selected=MARKET.id;v.brief=true;
};
