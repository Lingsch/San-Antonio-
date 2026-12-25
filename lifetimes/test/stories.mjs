import assert from 'node:assert/strict';
import { BACKGROUND_LIST } from '../../people/data/backgrounds.js';
import { SKILLS } from '../../people/data/skills.js';
import { STORIES, initStories, tickStories, pickStory, storyEvent, storySummary } from '../stories.js';
import { roll } from '../kit.js';

const copy = x => JSON.parse(JSON.stringify(x));
const ids = new Set(STORIES.map(x=>x.id));
const titles = new Set(STORIES.map(x=>x.title));
const backgrounds = ['birth', ...BACKGROUND_LIST.map(x=>x.id)];
const traits = ['curious','kind','bold','steady','creative'];
const allSkills = Object.fromEntries(Object.keys(SKILLS).map(k=>[k,100]));
const text = (t,id) => assert(typeof t === 'string' && t.trim() && !/undefined|null|NaN|\[object Object\]|—|;/.test(t), id + ' ' + t);
const make = (seed,age=0,bg='birth') => {
  const g={age,startAge:age,year:2026,seed,bg,area:'Southtown',name:'Ana Cobb',first:'Ana',last:'Cobb',answers:[],trait:traits[seed%5],
    cash:0,health:50,joy:50,smarts:50,charm:50,skills:{},debt:0,stats:{spent:0,earned:0},log:[]};
  initStories(g);return g;
};
assert.equal(ids.size,STORIES.length,'duplicate story ID');
assert.equal(titles.size,STORIES.length,'duplicate story title');
const linked = new Set();
const checkLink = next => {
  if(!next)return;
  assert(ids.has(next[0]),'bad target '+next[0]);
  assert(Number.isInteger(next[1]) && next[1]>0,'bad delay '+next[0]);
  linked.add(next[0]);
};
let choices=0,attempts=0;
for(const s of STORIES) {
  assert(s.choices.length>=2,s.id);
  assert(['life','school','family','health','home','city','money','people','work'].includes(s.category));
  checkLink(s.next);
  const base=make(1,s.lo??35,s.bg);
  const d={id:s.id};
  const e=storyEvent(base,d);
  text(e.title,s.id);text(e.text,s.id);
  assert(e.choices.some(x=>!x.disabled),'blocked for cash-poor player '+s.id);
  for(const [i,a] of s.choices.entries()) {
    choices++;
    text(e.choices[i].label,s.id);
    if (a.skill) assert(SKILLS[a.skill] && traits.includes(a.trait),s.id);
    if(a.attempt) {
      assert(SKILLS[a.attempt.skill] && traits.includes(a.attempt.trait),s.id);
      attempts++;
    }
    for(const outcome of [a,a.attempt?.miss].filter(Boolean)) {
      checkLink(outcome.next);
      for(const k of Object.keys(outcome.delta)) assert(['skills','health','cash','joy','smarts','charm','debt'].includes(k),s.id+': '+k);
      for(const k of Object.keys(outcome.delta.skills||{}))assert(SKILLS[k],s.id+': '+k);
      if(outcome.income) assert(outcome.income.cash>0 && outcome.income.years>0,s.id);
    }
    const g=make(8,s.lo??38,s.bg);
    g.cash=50000;g.debt=4000;g.skills={...allSkills};
    // Prerequisite branches may require a previous choice index.
    for(const k of [0,1,2]){
      if(!storyEvent(g,d).choices[i].disabled)break;
      for(const id of [s.bg+'1',s.bg+'2',s.bg+'3',s.bg+'4','decade'])if(id!==s.id)g.tales.seen[id]=k;
    }
    const ch=storyEvent(g,d).choices[i];
    assert(!ch.disabled,s.id+' '+ch.label+' '+ch.disabled);
    const before=copy(g);
    const reloaded=copy(g);
    ch.apply();
    storyEvent(reloaded,d).choices[i].apply();
    assert.deepEqual(g,reloaded,s.id+' changed on reload');
    assert.equal(g.log.length,1,s.id);
    text(g.log[0].text,s.id);
    assert.equal(g.tales.seen[s.id],i,s.id);
    assert.equal(storyEvent(g,d),null,s.id);
    ch.apply();
    assert.equal(g.log.length,1,s.id+' allowed double resolution');
    assert.equal(g.stats.earned-g.stats.spent,g.cash-before.cash,s.id);
    if(a.attempt) {
      const outcomes=new Set();
      for(let seed=1;seed<=300&&outcomes.size<2;seed++) {
        const game=copy(before); game.skills={};game.seed=seed;
        const picked=storyEvent(game,d).choices[i];
        assert.match(picked.desc,/\d+%/);
        picked.apply();
        outcomes.add(game.log[0].text);
        const won=game.log[0].text.startsWith(a.line);
        const expected=(won?a:a.attempt.miss).next;
        assert.equal(game.tales.due[0]?.id,expected?.[0],s.id);
      }
      assert.equal(outcomes.size,2,s.id+' failed to reach both outcomes');
    }
  }
}
for(const s of STORIES.filter(x=>!x.first&&x.lo===undefined))assert(linked.has(s.id),'unreachable '+s.id);
for(let age=0;age<=106;age++){
  const g=make(age,age,age<18?'birth':'own');g.generation=2;
  const d=pickStory(g);assert(d,'no first story for inherited age '+age);
  const s=STORIES.find(x=>x.id===d.id);
  assert(!s.bg&&age>=s.lo&&age<=s.hi,s.id);
}
// Every conditional card is selectable in context, even when another
// subsystem has changed the current cash by the time it reaches the front.
for (const s of STORIES.filter(x=>x.when)) {
  const g = make(41,19,'own');
  g.age=48;
  Object.assign(g,{skills:{...allSkills},condition:'a sore knee',joy:12,health:20,debt:14000,
    car:{},house:{value:245000,loan:180000},shop:{name:'Bakery',level:4},moves:4,savings:27000});
  for(const x of STORIES)if(x.id!==s.id)g.tales.seen[x.id]=0;
  g.routine='books';
  if (!s.when(g)) g.routine='hustle';
  if (!s.when(g)) g.routine='active';
  if (!s.when(g))g.cash=90000;
  assert.equal(pickStory(g)?.id,s.id,s.id);
  g.cash=0;g.debt=0;
  assert(storyEvent(g,{id:s.id}).choices.some(c=>!c.disabled),s.id);
}
const capped=make(15);
capped.smarts=99;capped.skills.photography=100;
assert.equal(storyEvent(capped,{id:'birth1'}).choices[0].hint,'Smarts +1');
const payment=make(12,19);
storyEvent(payment,{id:'armadillo'}).choices[0].apply();
for(let i=1;i<=6;i++) {
  payment.age++;payment.year++;
  tickStories(payment);tickStories(payment);
  assert.equal(payment.cash,Math.min(i,4)*340);
}
assert(!payment.tales.income.length);

const count=Number(process.argv[2]||18);
let years=0,arcs=0;
const visited=new Set();
for(const bg of backgrounds)for(let i=0;i<count;i++) {
  const b=BACKGROUND_LIST.find(x=>x.id===bg);
  const age=b?(i%2===0?b.start.age[0]:b.start.age[1]):0;
  const g=make(i*7219+17,age,bg);
  if (b) g.answers=b.sections.map(s=>s.answers[i % s.answers.length].id);
  g.cash=i%3===0?50000:0;
  if(i%4===1)g.skills={...allSkills};
  const encountered=new Set();
  while(g.age<=106) {
    tickStories(g);
    const d=pickStory(g);
    assert(d,'ran out at '+g.age+' for '+bg+' seed '+g.seed);
    assert(!encountered.has(d.id),'duplicate '+d.id);
    encountered.add(d.id);visited.add(d.id);
    if(g.age===age)assert.equal(d.id,bg+'1');
    const event=storyEvent(g,d);
    if (i===0) {
      const before=copy(g);
      const again=storyEvent(g,copy(d));
      assert.deepEqual(pickStory(g),d);
      assert.deepEqual(copy(event),copy(again));
      assert.deepEqual(before,g);
    }
    text(event.title,d.id);text(event.text,d.id);
    const available=event.choices.filter(x=>!x.disabled);
    assert(available.length,'no options at '+d.id);
    const choice=i===0?available[0]:roll(g,'stories-test').pick(available);
    choice.apply();
    assert.equal(g.log.at(-1).age,g.age);
    text(g.log.at(-1).text,d.id);
    assert(g.cash>=0 && g.debt>=0);
    assert.equal(g.cash,g.stats.earned-g.stats.spent+(i%3===0?50000:0));
    for(const v of [g.health,g.joy,g.smarts,g.charm])assert(v>=0&&v<=100,d.id);
    years++;g.age++;g.year++;
  }
  const abandoned=bg==='own'&&g.tales.seen.own1===2;
  if(!abandoned) {
    assert(g.tales.ending,'incomplete arc for '+bg);
    assert(storySummary(g).includes(g.tales.ending));
    arcs++;
  }
  for(const m of storySummary(g))text(m,bg);
}
console.log('PASS',STORIES.length,'unique cards,',choices,'choices,',attempts,'chance checks,',years,'annual decisions,',arcs,'complete origin arcs,',visited.size,'cards reached naturally. Every inherited age has an appropriate opening.');
