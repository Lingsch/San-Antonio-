// One run of the game: who you are, where you go home to, the story from the first line to the last seat, and how to come back to it.
import { G, S, X, Bus, onStep, onFrame, setState, clamp, hyp, wrapA } from '../../engine/core.js';
import { Slider, Input, City, Cam, Act } from '../../engine/contracts.js';
import { P, teleport } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js'; import { Solid } from '../../engine/solid.js';
import { arrive, Time } from '../../engine/boot.js';
import { setWorld, Stream } from '../../engine/stream.js';
import { Traffic } from '../../engine/traffic.js';
import { War, Crowd, Combat, W as ARMS } from '../../combat/index.js';
import { L, words, day, hourNow, BASE } from './state.js';
import { Stage } from './stage.js';
import './works.js'; import './works2.js'; import './weekendstage.js'; import './crowds.js';
import { Teller } from './story/run.js';
import { job, allJobs } from './story/jobs/index.js';
import weekend from './story/weekend.js';
import { siteOf, homes, homeSite, placeOf } from './sites.js';
import { heroDress, kinDress } from './dress.js';
import { HUD } from './hud.js';
import { Snd } from './snd.js';
import { Saves } from './save.js';
import { link, bagSnapshot } from './bag.js';
import { give, take, count, ITEM, itemOf, load, roomOf } from './items.js';
import { FXS } from './effects.js';
import { Save } from '../../engine/contracts.js';
import { Fort, Raids } from './fort.js';
import { PLACES } from './places.js';
export const Game = {
  // ---------- a new run ----------
  // o: { job, g, first, last, look, store, home: a building record, base, lives: 'load' | 'one' }
  async begin(o) {
    await this.setup(o); const J = L.job, at = L.site.at(this.first()) || { x: L.site.x, z: L.site.z, yaw: 0 }; S.clock = J.hour * 60; S.lf = { v: 1, kind: 'story', run: Date.now().toString(36) + L.seed, seed: L.seed, job: J.id, hero: L.hero, kin: L.kin, base: L.base, store: o.store, home: this.homeRec, lives: o.lives || 'load', part: 'job', scene: null, checks: 0, F: L.F, stats: { killed: 0, time: 0 }, medals: [], ...(o.known ? { known: o.known } : {}), ...(o.stock ? { stock: o.stock } : {}) };
    Object.assign(P, { hp: 100, sta: 100, inv: {}, arms: [], hand: { id: 'fists' }, wear: {}, needs: { food: 82, water: 78, sleep: 92, joy: 74 }, wounds: [], torchOn: false }); if (o.defense || o.outing) {
      if(o.defense) S.lf.defenseRun=1;
      else S.lf.outingRun=1; P.sick = P.anti = 0;
      return Game.later.endless('stayed');
    }
    if (J.site.floor && !L.floors) { L.site.floor = null; PLACES[L.site.set]?.(L.site, null); } await this.world({ past: 1, stage: J.stage || 0, floor: L.floors ? J.site.floor || null : null }, at.x, at.z, at.yaw); L.site.got = {}; const a = L.site.at(this.first()); if (a) teleport(a.x, a.z, a.yaw, a.y); War.field.fill(P.x, P.z); L.site.open?.(null); L.site.anchor = { x: P.x, z: P.z }; this.tell('job'); this.on();
  },
  // straight to a scene of the workday: work('aboard', { dell: 1 })
  work(scene, F = {}) { L.stage.clear(); L.stage.strike(); Object.assign(L.F, F); L.site.open?.(scene); const st = this.tell('job', scene); st.site.got = {}; return st; },
  // straight to a scene of the weekend, for trying things out: jump('dome', { kinout: 1, sat: 'dome' })
  async jump(scene, F = {}) { const D = { leave: [1, 16, 1], home: [1, 18, 1], davila: [1, 21, 1], raid: [1, 21.5, 1], friday: [2, 6, 1], line: [2, 9, 1, 'heb'], store: [2, 10, 1, 'heb'], blackout: [2, 19, 1], parade: [2, 22, 2], saturday: [3, 7, 2], hold: [3, 9, 2], dome: [3, 11, 2], dark: [3, 20, 3, 'dome'], church: [3, 22, 3, 'dome'], sunday: [4, 7, 4, 'church'], pad: [4, 17, 4, 'pad'] }[scene] || [1, 16, 1, 'home']; const st = L.stage; st.clear(); st.strike(); Object.assign(L.F, { way: 'front', kit: 1, out: 1, jobend: 'front', kinout: D[3] ? 1 : 0, power: D[2] > 1 ? 0 : undefined }, F); for (const [k, n] of [['beans', 6], ['water', 8], ['wood', 14], ['bandage', 3], ['a9', 40]]) give(P, k, n); if (!P.arms.length) { const b = (await import('./items.js')).arm; P.hand = b(P, 'bat'); b(P, 'pistol'); } S.clock = (D[0] - 1) * 1440 + D[1] * 60; const pl = D[3] || 'home', q = placeOf(pl, L), a = pl === 'home' ? q.guess('front') : q; await this.world({ past: 0, stage: D[2] }, a.x, a.z, 0); L.place = pl; const n = this.tell('weekend', scene); n.site = q; q.got = {}; q.anchor = { x: P.x, z: P.z }; if (D[2] > 1) S.dark = 1; if (D[3]) { const e = n.cast({ id: 'kin', at: 'you' }); if (e) n.fol(e); } },
  first() { return { store: 'reg' }[L.job.site.set] || L.job.site.spots[0]; },
  async setup(o) { this.stop(); L.seed = o.seed || Math.floor(Math.random() * 1e6) + 1; L.job = await job(o.job); L.weekend = weekend; L.others = await allJobs(); const J = L.job, g = o.g || 'm', k = J.kin; L.hero = { g, first: o.first || J.hero[g], last: o.last || J.hero.last, look: o.look || {}, ...(o.rec ? { rec: o.rec, trade: o.trade } : {}) }; const kg = k.f === -1 ? (g === 'm' ? 'f' : 'm') : k.f ? 'f' : 'm'; L.kin = o.kin || (o.lover && k.names && (k.id === 'spouse' || k.id === 'partner') ? { g: o.lover.g, first: o.lover.first, face: o.lover.face } : { g: kg, first: k.names ? k.names[kg] : k.n.replace(/[{}]/g, '') }); L.F = o.F || {}; L.shop = L.dome = L.church = L.pad = null; L.site = siteOf(J, { store: o.store }); this.homeRec = o.home || J.homesite && City.building(L.site.id) || homes(L.site.x, L.site.z)[1] || homes(L.site.x, L.site.z, 3, 100, 2500)[0]; L.home = homeSite(this.homeRec); if (J.homesite) { const W = L.site; L.home.tick = dt => W.tick?.(dt); Object.defineProperty(L.home, 'leaves', { get: () => W.leaves }); } L.base = o.base || (hyp(L.site.x - 19338, L.site.z + 11020) > hyp(L.site.x + 9144, L.site.z - 4421) ? 'randolph' : 'lackland'); P.perk = o.perk || J.perk?.id; P.female = g === 'f'; War.body(P, o.rec ? Game.recLook(o.rec) : heroDress(J, g, L.hero.look)); P.hidden = true; },
  // the city as it is now: before, or so many days after
  // another floor of the same building: the maker in the worker hears of it through setWorld, the one in the page, from which things/ takes its rooms, here. what it keeps of the old floor is pushed out by empty squares at the edge of the map
  async storey(f) { const W = X.K?.World; if (!W || (W.floor || null) === f) return; W.floor = f; try { const T = await import('../../things/plans/index.js'); T.useMaker(X.K); for (let i = 0; i < 62; i++) T.raw({ id: -9000 - i, x: -29900 + (i % 31) * 48, z: -29900 + Math.floor(i / 31) * 48 }); T.floorsOf.forget(); (await import('../../things/index.js')).reset?.(); } catch (e) { console.error('storey', e); } },
  async world(w, x, z, yaw) { await this.storey(w.floor || null); const n = w.past !== L.world.past || w.stage !== L.world.stage || (w.floor || null) !== (L.world.floor || null); L.world = { ...w }; if (n) setWorld({ ...w, floor: w.floor || null }); Traffic.mode = w.past ? 'calm' : 'dead'; teleport(x, z, yaw || 0); await arrive(x, z, yaw || 0); War.field.fill(P.x, P.z); },
  on() { if (S.lf?.defenseRun || S.lf?.outingRun) Save.hold?.add('lf-defense'); Fort.stand(); L.on = true; L.title = false; G.menu = null; HUD.show(true); Cam.mode('third'); cam.want = Slider.get('camdist') ?? 4.1; HUD.fade(0); X.touchButtons?.(); },
  // ---------- telling it ----------
  tell(part, from) { const st = L.stage = new Stage(), T = L.teller = new Teller({ job: L.job, weekend, others: L.others, F: L.F, stage: st, seed: L.seed }), me = this; st.run(function* () { let p = part, f = from;
      if (p === 'weekend' && L.F.over) {
        // Loading an ending should not fly the same people out again.
        T.at = f;
        T.part = p;
        Game.onEnd?.(L.F.over);
        yield () => false;
        return;
      }
      if (p === 'job') { yield* T.tell('job', f); f = null; yield* me.after(); p = 'weekend'; } const e = yield* T.tell('weekend', f); yield* me.last(e); }(), { main: 1 }); return st; },
  // between the job and the way home: what you carry out of there
  *after() { const k = L.job.kit || {}, st = L.stage; if (!L.F.kit) { L.F.kit = 1; const f = k.food || ['beans']; for (let i = 0; i < (k.n || 4); i++) give(P, f[i % f.length], 1); give(P, 'water', k.water || 3); for (const m of k.med || []) give(P, m, 1); if (k.hand) st.arm({ id: k.hand }); for (const [a, n] of Object.entries(k.ammo || {})) give(P, a, n); } if (!L.kinOut) L.F.kinout = 0; st.calm(); st.bodies(); L.F.out = 1; },
  *last(e) { L.F.over = e; Bus.emit('ending', { id: e }); this.save('end'); Game.onEnd?.(e); yield () => false; },
  stop() { Save.hold?.delete('lf-defense'); Fort.stopDefense?.(); Raids.reset(); if (P.rest) { P.rest = null; P.pose = null; } L.on = false; Fort.clear(); if (Fort.on) Fort.mode(false); L.hot = false; L.place = null; L.traveling = 0; if (L.stage) { if (L.stage.aboard_) { P.unseen = 0; cam.scene = null; } L.stage.clear(); L.stage.strike(); L.stage = null; } L.teller = null; Snd.stopBeds?.(); HUD.route = null; for (const k of Object.keys(HUD.btns || {})) HUD.button(k); Time.scale = 1; S.dark = 0; P.frozen = 0; P.scenePose = null; },
  // ---------- saving ----------
  // what the story needs to go on from here lies in S.lf and changes only at quiet moments; so a save made at any time goes on from the last one
  mark() { const f = S.lf; if (!f) return; Combat.opt.mercy = 1; const c = v => JSON.parse(JSON.stringify(v ?? null)); Object.assign(f, { F: c(L.F), part: f.endless ? 'after' : L.teller?.part || f.part, scene: L.teller?.at || f.scene, checks: L.stage?.checks || 0, clock: S.clock, world: { ...L.world }, place: L.place || 'work', name: this.where(), me: { x: P.x, z: P.z, y: P.y, yaw: P.yaw, hp: Math.max(20, P.hp), inv: bagSnapshot(), arms: c(P.arms), hand: P.hand?.id, wear: c(P.wear), needs: c(P.needs), wounds: c(P.wounds), sick: P.sick || 0, anti: P.anti || 0, perk: P.perk }, met: L.met ? L.met.id : null, with: Crowd.L.filter(e => e.follow && e.alive && !e.dead && e.key && !e.folk).map(e => e.key), ...this.around() }); this.point = JSON.stringify(f); },
  // who else is here: the named ones where they stand, and how many of the rest
  around() { const st = L.stage, cast = [], n = v => +v.toFixed(2); if (!st?.who) return {}; for (const [id, e] of st.who) if (e && e.alive && !e.dead && !e.gone && !e.follow && !e.hidden && !e.deck && !e.folk && hyp(e.x - P.x, e.z - P.z) < 170) cast.push([id, n(e.x), n(e.z), n(e.face ?? e.yaw), n(e.y), e.act || '', e.fixed ? 1 : 0]); const q = st.folks_, k = q && q.place === (L.place || 'work') ? Crowd.L.filter(e => e.alive && !e.dead && !e.key && !e.follow && !e.folk).length : 0; return { cast, folks: k > 3 ? { ...q.s, n: k, n0: q.s.n } : null }; },
  // slot 'auto' by itself; without a slot a new one
  async save(why, slot = 'auto', name) { if (!S.lf || !L.on) return; if (why !== 'keep') this.mark(); if (G.test && !this.reallySave && slot === 'auto') return; if (slot === 'auto' && S.lf.outingRun) { slot = 'panther-' + S.lf.run; name = 'Wilderness Oak / ' + this.where(); } if (slot === 'auto' && S.lf.defenseRun) { slot = 'district-' + S.lf.run; name = 'Neighborhood defense / ' + this.where(); }
    return Saves.put(slot, name || S.lf.name || this.where(), L.job.n + ' ' + L.hero.first + ' ' + L.hero.last); },
  where() { const d = ['', 'Thursday', 'Friday', 'Saturday', 'Sunday'][day()] || 'Day ' + day(), p = { work: L.job.site.set === 'store' ? words('{store}') : L.site.name, home: 'home', heb: 'H-E-B', hebin: 'H-E-B', dome: 'the Alamodome', church: 'San Fernando', pad: BASE[L.base] }[L.place || 'work'] || City.where(P.x, P.z).area; return d + ', ' + p; },
  async load(row) { HUD.fade(1, row.name, ''); this.stop(); if (!await Saves.load(row.id)) { HUD.fade(0); return false; } if (S.lf?.run && Saves.bit('over.' + S.lf.run)) { HUD.fade(1, 'That life is over', 'One life, you said.'); await new Promise(r => setTimeout(r, 2600)); HUD.fade(0); return false; } await this.resume(); this.peace(); return true; },
  // S.lf is there: stand everything up again
  async resume() {
    const f = JSON.parse(JSON.stringify(S.lf)); this.stop(); await this.setup({ ...f, g: f.hero.g, first: f.hero.first, last: f.hero.last, look: f.hero.look, rec: f.hero.rec, trade: f.hero.trade, perk: f.me.perk, home: f.home, F: f.F, kin: f.kin });
    // Live gear, ammo and needs must not change a checkpoint after resuming.
    S.lf = { ...f, F: L.F, me: JSON.parse(JSON.stringify(f.me)) }; S.clock = f.clock ?? S.clock; Object.assign(P, { hp: f.me.hp, sta: 100, inv: f.me.inv || {}, arms: f.me.arms || [], wear: f.me.wear || {}, needs: f.me.needs, wounds: f.me.wounds || [] }); link(); P.hand = P.arms.find(a => a.id === f.me.hand) || { id: 'fists' }; L.world = { past: -1 }; L.place = f.place; await this.world(f.world || { past: 1, stage: 0 }, f.me.x, f.me.z, f.me.yaw); if (f.part === 'weekend') { placeOf(f.place, L); X.placeReady?.(f.place); } teleport(f.me.x, f.me.z, f.me.yaw, f.me.y); War.field.fill(P.x, P.z); P.sick = f.me.sick || 0; P.anti = f.me.anti || 0; L.place = f.place; if (f.part === 'after') { L.free = 1; await Game.later.stand({ x: f.me.x, z: f.me.z, yaw: f.me.yaw }); L.place = f.place; this.point = JSON.stringify(f); return; } if (f.part === 'job') L.site.open?.(f.scene); const st = this.tell(f.part, f.scene); if (f.part === 'weekend') st.site = placeOf(f.place, L); st.site.got = {}; st.site.anchor = { x: P.x, z: P.z }; if (L.F.power === 0) { S.dark = 1; st.powerOut?.(1); }
    // In older saves the actor had a different ID from the rescue flag.
    if (f.F?.lost === 'in' && f.F.mates?.includes('renata')) {
      f.with = [...new Set((f.with || []).map(id => id === 'lost' ? 'renata' : id))];
      if (f.cast?.some(row => row[0] === 'lost') && !f.with.includes('renata')) f.with.push('renata');
      f.cast = f.cast?.filter(row => row[0] !== 'lost');
    }
    if (f.checks > 0) { st.skipTo_ = f.checks; st.skip = 1; st.skipEnd = () => { st.skipEnd = null; teleport(f.me.x, f.me.z, f.me.yaw, f.me.y); st.gather?.(); this.air(); }; } if (f.met) { const j = L.others.find(q => q.id === f.met); if (j) L.stage.hero?.(j); } for (const k of f.with || []) if (k === 'kin' || k === 'hero' && L.met || L.job.cast[k] || weekend.cast[k]) { const e = st.cast({ id: k, at: 'you' }); if (e) st.fol(e); } for (const [id, x, z, yaw, y, act, fixed] of f.cast || []) if (!st.who.get(id) && st.def(id)) { const e = st.cast({ id, at: { x, z, yaw, y }, act: act || undefined }); if (e && fixed) e.fixed = 1; } if (f.scene === 'lift' && !L.F.over && L.F.seats_?.flights) {
      // Restore confirmed passengers even if the autosave came mid-animation.
      for (const p of L.F.seats_.people) {
        if (p.id === 'you' || p.away || st.body(p.id)) continue;
        const e = st.cast({ id: p.id, n: p.n, at: 'you', kid: p.kid });
        if (e) st.fol(e);
      }
    }
    if (f.folks) { const k = Slider.get('packed') ?? 1; st.crowdOf?.({ ...f.folks, n: f.folks.n / k / (G.low ? .6 : 1), keep: 1 }); st.had_ = f.folks; st.folks_ = { place: f.place, s: { ...f.folks, n: f.folks.n0 } }; } this.point = JSON.stringify(f); this.on(); st.gather?.(); this.air();
  },
  // you went down
  async down() { if (this.falling) return; this.falling = 1; const one = S.lf?.lives === 'one'; if (one && !(S.lf.endless && S.lf.folk?.some(r => r.st === 'home' || r.st === 'with' || r.st === 'wait'))) Saves.bit('over.' + S.lf.run, 1); Time.scale = .25; Snd.play('breath', { v: .8 }); await new Promise(r => setTimeout(r, 1500)); Time.scale = 1; this.onDown?.(one); },
  // nobody dead stands beside you when you come back, and who falls twice at the same place gets a gentler third try
  async back() { this.falling = 0; if (!this.point) return; this.falls = this.fellAt === this.point ? this.falls + 1 : 1; this.fellAt = this.point; S.lf = JSON.parse(this.point); HUD.fade(1, 'Back to ' + (S.lf.name || 'the last quiet moment'), ''); await this.resume(); this.fellAt = this.point; Combat.opt.mercy = this.falls > 1 ? Math.max(.35, .85 - this.falls * .15) : 1; this.peace(); HUD.fade(0); },
  // the camera stands where there is air behind you: a wall, a pillar or somebody's head at your back costs, turning costs a little
  air() { if (P.car || cam.scene || !L.on) return; const { sin, cos, PI, abs, min } = Math, ok = q => !(q.door && q.off) && q.id !== 'you', free = (h, dx, dz, m) => { const q = Solid.ray(P.x, P.y + h, P.z, dx, .12, dz, m, ok); return q ? q.t : m; }, near = Crowd.L.filter(e => e.alive && !e.hidden && hyp(e.x - P.x, e.z - P.z) < 4); let b = P.yaw, bs = -1e9; for (let i = 0; i < 16; i++) { const a = P.yaw + i * PI / 8, dx = -sin(a), dz = -cos(a); let v = min(free(1.56, dx, dz, 3.4), 3.1) * 2 + free(1.3, -dx, -dz, 5) * .3 - abs(wrapA(a - P.yaw)) * .35; for (const e of near) { const x = e.x - P.x, z = e.z - P.z, u = x * dx + z * dz; if (u > .4 && u < 3.6 && abs(x * dz - z * dx) < .6) v -= 1.6; } if (v > bs) { bs = v; b = a; } } P.yaw = P.pyaw = cam.yaw = wrapA(b); cam.pitch = .14; },
  peace() { X.peace?.(P, 14, 4, 70); for (const t of [500, 1300]) setTimeout(() => { if (L.on && P.hp > 0 && !this.falling) X.peace?.(P, 9, 2.5, 70); }, t); }
};
L.game = Game; L.save = (why) => { if (!L.stage?.skip) Game.save(why); };
Bus.on('scene', () => { if (L.on && !L.stage?.skip) setTimeout(() => L.save('scene'), 30); });
// what your hands and pockets have to do with each other
War.has = (who, k) => who === P || who === 'you' ? count(P, k) : 999; War.spend = (who, k, n) => who === P || who === 'you' ? take(P, k, n) : n; War.threw = (p, id) => { if (p !== P) return; if (!(take(P, id, 1) && count(P, id))) { P.arms = P.arms.filter(a => a.id !== id); P.hand = P.arms.find(a => ARMS[a.id].c !== 'throw') || { id: 'fists' }; } };
export function wield(i) { const A = P.arms || []; if (i === -1) { P.hand = { id: 'fists' }; } else { const a = A[i]; if (!a) return; P.hand = P.hand === a ? { id: 'fists' } : a; } HUD.hot.hand = 6; Snd.play('click', { v: .4 }); }
for (let i = 1; i <= 6; i++) Input.map('slot' + i, ['Digit' + i]); Input.map('swap', ['KeyQ', 'pad3', 'tSwap']);
onStep(dt => { const st = L.stage; if (!L.on || !st) return; if (P.hp <= 0) { if (!Game.falling) { P.scenePose = 'fallback'; Game.down(); } return; } st.step(dt); if (!P.frozen && !HUD.asking) { for (let i = 1; i <= 6; i++) if (Input.hit('slot' + i)) wield(i - 1); if (Input.hit('swap')) { const A = P.arms || []; if (A.length) wield((A.indexOf(P.hand) + 1) % A.length); } if (Input.hit('light')) { P.torchOn = !P.torchOn; Snd.play('click', { v: .5 }); } } if (S.lf) S.lf.stats.time += dt; }, 57);
Bus.on('died', d => { if (d.dead && S.lf && (d.by === 'you' || d.by === P)) S.lf.stats.killed++; }); Bus.on('noise', d => { if (d.by === 'you' || d.by === P) HUD.noise(d.radius || 6); });
onFrame(dt => { if (!L.on) return; HUD.tick(dt); HUD.vit('hp', P.hp / 100, dt, P.hp < 60); HUD.vit('sta', P.sta / 100, dt); const h = P.hand, w = h && ARMS[h.id]; if (w && h.id !== 'fists') HUD.hand(ITEM[h.id]?.ic || 'fist', w.c === 'gun' ? (count(P, w.am) || 0) : 0, w.c === 'gun' ? h.mag ?? 0 : w.c === 'throw' ? count(P, h.id) : undefined, w.n); else HUD.hand(''); }, 41);
