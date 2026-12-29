// After the last flight: the run goes on without a script. And when you go down for good, it goes on as somebody you saved.
import { G, S, X, Bus, onStep, clamp, hyp } from '../../engine/core.js';
import { Slider, City } from '../../engine/contracts.js';
import { P, teleport } from '../../engine/walk.js';
import { War, Crowd, W as ARMS } from '../../combat/index.js';
import { L, day, hourNow } from './state.js';
import { Game } from './game.js';
import { bagSnapshot } from './bag.js';
import { Stage } from './stage.js';
import { HUD } from './hud.js';
import { Snd } from './snd.js';
import { Crew, live, make } from './crew.js';
import { After, radio } from './after.js';
import { placeOf, snap } from './sites.js';
import { give, arm, ITEM, count } from './items.js';
import { tellerOf } from './people.js';
import { ROLES } from './story/house.js';
import { NEWS } from './story/after.js';
import { fx, snd, beat, say, cast, wait, use, go } from './story/dsl.js';
import { monday } from './manifest.js';
import weekend from './story/weekend.js';
const { min, max, random, floor } = Math, pick = l => l[floor(random() * l.length)];
// what somebody is good for when it is you
const PERK = { nurse: 'healer', mechanic: 'wrench', cook: 'feeder', carpenter: 'builder', soldier: 'shot', farmer: 'grower', teacher: 'steady', courier: 'runner', electrician: 'wrench', hunter: 'shot', musician: 'steady', priest: 'steady' };
// the people of the story, as people who live with you
function fromStory(id) {
  const saved = L.F.seats_?.people?.find(p => p.id === id);
  const kin = id === 'kin', d = kin ? { ...L.job.kin, body: typeof L.job.kin.body === 'string' ? L.job.kin.body : L.job.kin.body[L.kin.g] } : L.job.cast[id] || weekend.cast[id] || (saved && { n: saved.n, kid: saved.kid, body: 'm_tee' }); if (!d || d.animal || /^f?_?kid/.test(d.body || '') || d.kid) return null; const g = kin ? L.kin.g : (d.body || 'm')[0] === 'f' ? 'f' : 'm', n = (kin ? L.kin.first + ' ' + L.hero.last : saved?.n || L.stage?.name(id) || d.n || 'Somebody').split(',')[0].replace(/[{}]/g, ''); const role = ROLES[d.role] ? d.role : { courier: 'courier', scout: 'courier', airman: 'soldier', guard: 'soldier', medic: 'nurse', doc: 'nurse', driver: 'mechanic', trader: 'cook' }[d.role]; const r = make('st' + id + L.seed, { n: n.includes(' ') ? n : n + ' ' + pick(['Rios', 'Vela', 'Ayala', 'Cruz']), g, role, body: d.body, L: { ...(d.L || {}) }, age: (d.L?.age || 0) > .55 ? 66 : 34, hold: d.hand && ARMS[d.hand] ? d.hand : undefined, faith: kin ? 90 : 72, past: kin ? 'You know what I was. I was yours. I still am.' : 'We were there together, that Thursday. I don\'t have to tell you.' }); if (n.startsWith('M')) r.first = n.split(' ').slice(0, 2).join(' '); if (!/^M(r|rs|s)\./.test(n)) r.first = n.split(' ')[0]; r.kin = kin ? 1 : 0; r.src = id; r.told = 1; r.ds = (kin ? d.id : id) + L.job.id; r.L = { ...(d.L || {}) }; if (d.wheels) r.wheels = 1; if (d.wear) r.wear = d.wear; if (d.tall) r.tall = d.tall; return r; }
export const Later = {
  // the weekend is over. how: stayed, gave, some, all
  async endless(how) {
    const folk = monday(L.F, how).map(fromStory).filter(Boolean);
    S.lf.folk = []; S.lf.stock ||= {}; HUD.fade(1, 'Monday', how === 'stayed' ? 'Nobody is coming. So you start with breakfast.' : how === 'gave' ? 'The road back is empty. You drive it slowly.' : 'Somebody has to be the one who stayed.');
    const H = L.home; L.free = 1; L.hot = false; S.lf.endless = 1; S.lf.part = 'after'; S.lf.kind = 'after'; S.clock = 4 * 1440 + 7 * 60; Object.assign(S.lf.after ||= { calls: [], herds: [], built: {}, clear: {}, seenB: {}, kills: {}, next: 0, n: 1 }); if (how === 'all' || how === 'some') { const r = folk.shift() || make('stay' + L.seed, { hold: 'bat' }); this.shoes(r); P.inv = {}; P.arms = []; if (r.hold) P.hand = arm(P, r.hold); for (const [k, n] of [['beans', 3], ['water', 4], ['bandage', 2], ['wood', 6]]) give(P, k, n); }
    for (const r of folk) { r.st = 'home'; S.lf.folk.push(r); } for (const r of folk) { Crew.plan(r); if (r.now === 'scavenge') r.now = ['courier', 'hunter'].includes(r.role) ? 'guard' : ROLES[r.role].best === 'scavenge' ? 'rest' : ROLES[r.role].best; } P.hp = max(P.hp, 70); Game.stop(); await this.stand(H.guess('front')); if (S.lf.defenseRun) Game.startDefense(); else if (S.lf.outingRun) Game.startOuting(); else this.word(); Game.save('after'); return true;
  },
  // stands you in the world without a story
  async stand(at) { L.world = { past: -1 }; await Game.world({ past: 0, stage: 4 }, at.x, at.z, at.yaw || 0); const st = L.stage = new Stage(); st.site = L.home; L.home.got = {}; L.home.anchor = { x: P.x, z: P.z }; L.place = 'home'; L.teller = null; L.tell2 = null; L.free = 1; After.reset();
    // The title camera can freeze the player again while the street loads.
    // A fresh free-roam stage has no scene or pending action to release it.
    L.title = false; P.frozen = 0;
    Game.on(); return st; },
  word() { L.stage.run(function* () { yield 3; HUD.card('The days after', 'No more schedule. Eat, sleep, keep the wall up. P shows your people, B builds, M shows the map with whatever the radio said.', 'home'); yield 7; radio(pick(NEWS.first)); }()); },
  // you are somebody else now. old: what became of the one you were
  shoes(r, old) {
    if (old) {
      const records = S.lf.old ||= [], inv = bagSnapshot();
      // Equipment left the bag when it was worn. Return it to the old body.
      for (const id of Object.values(P.wear || {})) if (ITEM[id]?.slot) inv[id] = (inv[id] || 0) + 1;
      P.wear = {};
      records.push({ n: (L.hero.first + ' ' + L.hero.last).trim(), x: P.x, z: P.z, d: day(), at: S.clock + 60, look: L.hero, job: L.job.id, inv, arms: (P.arms || []).map(a => ({ ...a })) });
      if (records.length > 6) records.splice(0, records.length - 6);
    }
    S.lf.folk = (S.lf.folk || []).filter(q => q !== r); L.hero = S.lf.hero = { g: r.g, first: r.first, last: /^M(r|rs|s)\. /.test(r.n) ? '' : r.n.split(' ').slice(1).join(' '), look: {}, trade: ROLES[r.role].n, rec: { id: r.id, src: r.src, n: r.n, body: r.body, L: r.L, age: r.age, role: r.role, g: r.g, ds: r.ds, wear: r.wear, tall: r.tall, face: r.face } }; P.perk = PERK[r.role]; P.female = r.g === 'f'; for (const q of S.lf.folk) { q.faith = clamp(50 + (q.ties?.[r.id] || 0) * .5, 10, 95); delete q.ties?.[r.id]; }
    War.body(P, Crew.lookOf(L.hero.rec)); P.hidden = true;
  },
  // going on as one of yours
  async become(r) {
    HUD.fade(1, r.first, ROLES[r.role].n + '. ' + (r.told ? r.past : 'You heard the news from somebody who ran.')); const b = live.get(r.id), at = b && r.st === 'with' && hyp(b.x - P.x, b.z - P.z) > 14 ? { x: b.x, z: b.z } : null; this.shoes(r, true); if (b) { live.delete(r.id); b.folk = null; Crowd.drop(b); } const keep = r.hold; P.inv = {}; P.arms = []; P.hand = { id: 'fists' }; P.wounds = []; P.sick = r.sick || 0; P.anti = r.treated ? 100 : 0; P.hp = clamp(r.hp, 45, 100); P.needs = { food: r.food, water: r.water, sleep: r.sleep, joy: r.mood }; if (keep) { P.hand = arm(P, keep) || P.hand; const am = ARMS[keep]?.am; if (am) give(P, am, 24); } give(P, 'bandage', 1); give(P, 'water', 1);
    for (const q of S.lf.folk) { if (q.st === 'with') { q.st = 'home'; } Crew.mood(q, -7, S.lf.old?.at(-1)?.n.split(' ')[0] + ' is gone'); } (S.lf.grief ||= []).unshift({ n: S.lf.old.at(-1).n.split(' ')[0], d: day() }); S.lf.stats.lives = (S.lf.stats.lives || 1) + 1; S.clock += 180; Game.falling = 0; Game.stop(); await this.stand(at || L.home.guess('front')); HUD.fade(0); L.stage.run(function* () { yield 2; HUD.ban(r.n, ROLES[r.role].n + ', ' + r.age, 5); yield 6; HUD.card(S.lf.old.at(-1).n, 'Still out there, where it happened, with everything they carried.', 'person'); }()); Bus.emit('carriedOn', { r }); Game.save('become');
  }
};
// ---------- the one you were ----------
let ot = 0; onStep(dt => { if (!L.on || !S.lf?.old?.length || (ot -= dt) > 0) return; ot = 1; for (const o of S.lf.old) { if (o.done || S.clock < o.at) continue; const d = hyp(o.x - P.x, o.z - P.z); if (d < 58 && !o.e_) { const q = snap(o.x, o.z, P, { r: 6 }) || [o.x, o.z], look = o.look.rec ? Crew.lookOf(o.look.rec) : null, e = Crowd.one('person', q[0], q[1], 0, look ? { look, name: o.n } : { look: X.heroLook?.(o), name: o.n }); if (!e) continue; e.keep = 0; e.turnTo = 'walk'; Crowd.rise(e); e.state = 'idle'; e.old = o; e.roam = 1; if (o.down) { o.x = q[0]; o.z = q[1]; Crowd.die(e, { by: 'before', type: 'blunt', dx: 0, dz: 1, kb: 0 }); } Object.defineProperty(o, 'e_', { value: e, configurable: true, enumerable: false, writable: true }); if (!o.down) HUD.card(o.n, 'You know those shoes.', 'person'); } else if (o.e_ && (o.e_.gone || d > 120)) { if (!o.e_.gone) { o.x = o.e_.x; o.z = o.e_.z; Crowd.drop(o.e_); } delete o.e_; } if (o.e_ && !o.e_.alive && !o.said) { o.said = 1; o.down = 1; o.x = o.e_.x; o.z = o.e_.z; HUD.ban('Rest now', o.n, 4); Bus.emit('oldself', {}); } } }, 64);
// ---------- quiet moments are kept ----------
let qt = 60, st = 0; onStep(dt => { if (!L.on || !S.lf?.endless || L.stage?.skip) return; if ((qt -= dt) > 0) return; qt = 20; if (L.hot || P.hp < 25 || L.stage.locks || L.stage.doing || P.car || Crowd.deadNear?.some(z => z.state === 'hunt' && hyp(z.x - P.x, z.z - P.z) < 30)) return; Game.mark(); if ((st += 20) >= 160) { st = 0; Game.save('quiet'); } }, 64);
// ---------- once a month a helicopter ----------
const SEATS = 5, PAD_RADIUS = 10;
const onPad = (e, h, radius = PAD_RADIUS) => hyp(e.x - h.x, e.z - h.z) <= radius &&
  Math.abs((e.y ?? h.y ?? 0) - (h.y ?? e.y ?? 0)) <= 2.4;
const atPad = h => !P.car && P.hp > 0 && onPad(P, h);
const flightOpen = (sp, w) => L.on && S.lf?.endless && sp && L.stage === sp && !sp.skip &&
  w === S.lf.after && w?.ship === day() && w.shipDone !== day() && hourNow() >= 7 && hourNow() < 20;
function removeFlare(sp) {
  if (sp?.doing?.o.id === 'ship') sp.cancelDoing(sp.doing);
  sp?.offer('ship');
}

// A time skip, an interrupted hold or loading another stage must not leave a usable flare behind.
Later.checkFlight = function () {
  const sp = L.stage, w = S.lf?.after;
  if (!flightOpen(sp, w)) {
    if (sp?.offers.has('ship') || sp?.doing?.o.id === 'ship') removeFlare(sp);
    if (w?.ship || X.map?.marks?.has('ship')) X.map?.unmark?.('ship');
    if (w?.ship && (w.ship !== day() || w.shipDone === day() || hourNow() >= 20)) delete w.ship;
    return;
  }
  L.pad ||= placeOf('pad', L);
  const h = L.pad.at?.('h') || L.pad, label = 'Light a flare at the H before 8 pm';
  const mark = X.map?.marks?.get('ship');
  if (mark?.label !== label || mark.x !== h.x || mark.z !== h.z)
    X.map?.mark?.('ship', { x: h.x, z: h.z, label, color: '#7fe08a' });
  if (sp.eventOn || !atPad(h)) { removeFlare(sp); return; }
  const existing = sp.offers.get('ship'), today = w.ship;
  if (existing?.flightDay === today && existing.after === w) return;
  if (existing) removeFlare(sp);
  const ready = () => sp.offers.get('ship') === offer && flightOpen(sp, w) && w.ship === today && !sp.eventOn &&
    !sp.locks && !HUD.asking && atPad(h) && onPad(P, h, 7);
  const offer = sp.offer('ship', {
    flightDay: today, after: w, label: 'Light a flare on the H', at: () => h, r: 7, time: 1.2, top: 6, ok: ready,
    act() {
      if (!ready()) return;
      removeFlare(sp);
      X.map?.unmark?.('ship');
      w.shipDone = w.ship;
      delete w.ship;
      sp.eventOn = 'ship';
      sp.run(ship(sp, w, h));
    }
  });
};
let pt = 0;
onStep(dt => { if ((pt -= dt) <= 0) { pt = .5; Later.checkFlight(); } }, 64);

// Crew.with() includes people left waiting in other neighborhoods.
function passengersAt(h) {
  return Crew.with().filter(r => {
    const e = live.get(r.id);
    return e?.folk === r && Crowd.L.includes(e) && e.alive && !e.dead && !e.gone &&
      !e.hidden && !e.car && !e.animal && !e.downT && e.hp > 0 && !r.errand && onPad(e, h);
  });
}
function endEffect(sp, f) {
  const i = sp.effects.indexOf(f);
  if (i < 0) return;
  sp.effects.splice(i, 1);
  f.end?.();
}

// Count unpaused play time from touchdown. All choices share one deadline.
// Let Stage.ask finish normally so it releases the camera, controls and time scale.
function* boarding(sp, h, repeat) {
  const previousAsk = sp.askId;
  let left = 240, shown = 0;
  const tick = dt => {
    left = max(0, left - dt);
    if (Math.ceil(left) !== shown) {
      shown = Math.ceil(left);
      HUD.obj('Takeoff in ' + floor(shown / 60) + ':' + String(shown % 60).padStart(2, '0'), () => h, 'heli');
    }
    if ((!left || !atPad(h)) && sp.askId === '_ship' && HUD.asking) HUD.pick(HUD.asking.n - 1);
  };
  const ask = function* (t, opts) {
    const a = yield* sp.ask({ id: '_ship', w: 'pilot', t, opts });
    return left && atPad(h) ? a.v : 'back';
  };
  const back = { t: 'Back', v: 'back' };
  sp.effects.push(tick);
  tick(0);
  try {
    while (left > 0) {
      if (!atPad(h)) { yield () => !left || atPad(h); continue; }
      const here = passengersAt(h), names = a => a.map(r => r.first).join(', ');
      const options = [
        { t: 'We need supplies', v: 'crate' },
        { t: 'I’m coming with you', v: 'go' },
        { t: 'Nothing. Just say hello to them for us', v: 'no' }
      ];
      if (here.length) options.unshift({ t: here.length > SEATS ? 'Choose who flies out' : 'Take my people. ' + names(here), v: 'send' });
      let action = yield* ask((repeat ? 'You again. ' : '') + 'Five seats. Four minutes. What do you need?', options);
      if (action === 'go') action = yield* ask('Once we’re up, we’re up.', [
        { t: 'I’m sure', v: 'go' }, { t: 'No. Go without me', v: 'no' }
      ]);
      if (action === 'back') continue;
      if (action !== 'send') return { action, crew: [] };
      let crew = here;
      if (here.length > SEATS) {
        crew = [];
        for (const r of here) {
          const choice = yield* ask('Take ' + r.n + '? ' + crew.length + ' of five seats filled.', [
            { t: 'Yes', v: 'yes' }, { t: 'No', v: 'no' }, back
          ]);
          if (choice === 'back') { crew = []; break; }
          if (choice === 'yes') crew.push(r);
          if (crew.length === SEATS) break;
        }
        if (!crew.length || (yield* ask('Send ' + names(crew) + '?', [{ t: 'Send them', v: 'send' }, back])) !== 'send') continue;
      }
      const stillHere = passengersAt(h);
      if (crew.every(r => stillHere.includes(r))) return { action, crew };
      HUD.tally('Someone left the pad. Check the names again.', 'person');
    }
    return { action: 'timeout', crew: [] };
  } finally {
    endEffect(sp, tick);
    if (sp.askId === '_ship') sp.askId = previousAsk;
    HUD.obj('');
  }
}

function* ship(sp, w, h) {
  const was = sp.site, boarded = [], entry = r => ({ id: r.id, n: r.n });
  let flare, helicopter, action, departing = false;
  sp.site = L.pad;
  try {
    const index = sp.effects.length;
    sp.fx(fx('flare', 'h'));
    flare = sp.effects[index];
    yield* tellerOf().run([snd('flare'), wait(4), snd('rotorfar'),
      beat('Hold the pad until they land', { n: 16 + min(24, floor(After.age() * .3)), waves: 3, near: 'h', kinds: ['walk', 'walk', 'run', 'soldier', 'brute'] }),
      fx('heli', 'h')]);
    helicopter = sp.effects.find(f => f.heli || f.h);
    yield* sp.landed({});
    sp.cast(cast('pilot', { at: 'ramp' }));
    w.flights = (w.flights || 0) + 1;
    const choice = yield* boarding(sp, h, w.flights > 1);
    action = choice.action;
    const crew = choice.crew;
    const passengers = action === 'go' ? [{ id: 'you', n: (L.hero.first + ' ' + L.hero.last).trim() }] : crew.map(entry);
    w.lastFlight = { day: w.shipDone, action, passengers, stayed: Crew.home().filter(r => !crew.includes(r)).map(entry) };
    if (action === 'send') {
      for (const r of crew) {
        const e = live.get(r.id);
        r.st = 'gone'; r.flown = w.shipDone;
        live.delete(r.id);
        e.folk = null; e.follow = 1; boarded.push(e);
      }
      S.lf.stats.flown = (S.lf.stats.flown || 0) + crew.length;
      Bus.emit('flown', { n: crew.length });
      sp.bub({ w: 'pilot', t: 'They’ll eat tonight. I promise you that.', sec: 3 });
    } else if (action === 'crate') {
      for (const [k, n] of [['ration', 8], ['antibio', 3], ['medkit', 2], ['a556', 60], ['battery', 6], ['fuel', 4]]) {
        give(P, k, n); HUD.tally(ITEM[k].n + ' × ' + n, ITEM[k].ic);
      }
      sp.bub({ w: 'pilot', t: 'Sign here. I’m kidding. Nobody signs anything.', sec: 3 });
    } else if (action === 'timeout') HUD.tally('The helicopter had to leave.', 'heli');
    // Sunday’s passenger list must survive a later visit, even if nobody boards this time.
    departing = true;
    yield* sp.fly(passengers.map(r => String(r.id)));
    departing = false;
  } finally {
    const pilot = sp.body('pilot');
    if (pilot) Crowd.drop(pilot);
    sp.who.delete('pilot');
    for (const e of boarded) if (!e.gone) Crowd.drop(e);
    endEffect(sp, helicopter);
    endEffect(sp, flare);
    if (departing) { P.unseen = 0; HUD.show(true); sp.aboard_ = null; }
    if (departing || (!sp.locks && sp.talkT > 0)) sp.free_();
    sp.site = was;
    sp.eventOn = 0;
    HUD.obj('');
  }
  if (action === 'go') Game.onEnd?.('flew');
  else Game.save('flight');
}
Game.later = Later; Game.recLook = Crew.lookOf;
