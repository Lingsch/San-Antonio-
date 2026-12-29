// Acts out what the scripts say, in the real city: people walk to their places, doors shut, the camera turns, you talk, choose and run.
// One method for every word of the scripts (story/dsl.js). A generator: yield waits a tick, yield 2 two seconds, yield () => x until x.
import { decks } from './decks.js';
import { G, S, X, Bus, onStep, onFrame, clamp, lerp, wrapA, turnTo, hyp } from '../../engine/core.js';
import { City, Input, Slider, Cam, Act, Cars } from '../../engine/contracts.js';
import { P, floorAt, teleport } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { Solid } from '../../engine/solid.js';
import { Doors } from '../../engine/doors.js';
import { Time, arrive } from '../../engine/boot.js';
import { setWorld, Squares, settled } from '../../engine/stream.js';
import { Traffic } from '../../engine/traffic.js';
import { War, Crowd, Combat, W as ARMS } from '../../combat/index.js';
import { dress, heroDress, kinDress } from './dress.js';
import { Site, snap, placeOf, outside } from './sites.js';
import { L, words, day, hourNow } from './state.js';
import { HUD } from './hud.js';
import { itemOf, give as giveTo, take as takeFrom, arm as armUp, count, ITEM } from './items.js';
import { Snd } from './snd.js';
import { FXS } from './effects.js';
const { sin, cos, abs, min, max, PI, atan2 } = Math, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], list = x => x === undefined ? [] : Array.isArray(x) ? x : [x];

export class Stage {
  constructor() { this.tasks = []; this.who = new Map(); this.offers = new Map(); this.opts = new Map(); this.effects = []; this.busy = 0; this.checks = 0; this.skip = 0; this.loops = {}; this.groups = []; this.lead_ = new Set(); Crowd.mercy = 0; }
  get site() { return this.site_ || L.site; } set site(s) { this.site_ = s; }
  get hot() { return L.hot; } set hot(v) { if (v && !L.hot) P.inv0 = max(P.inv0 || 0, 5); /* the first seconds of it are for looking and for what somebody shouts at you */ L.hot = v; }

  // ---------- time ----------
  run(gen, o = {}) { const t = { g: typeof gen === 'function' ? gen() : gen, n: 0, w: null, done: false, ...o }; this.tasks.push(t); return t; }
  bg(gen) { if (this.skip) return this.quick(gen); return this.run(gen, { bg: 1 }); }
  quick(gen) { const g = typeof gen === 'function' ? gen() : gen; for (let i = 0; i < 400; i++) { if (g.next().done) break; } }
  step(dt) {
    this.dt = dt; for (const t of this.tasks.slice()) { if (t.done) continue; this.cur = t; if (t.n > 0) { t.n -= dt; if (t.n > 0) continue; t.n = 0; } for (let i = 0; i < 40; i++) { if (t.w) { let ok; try { ok = t.w(); } catch (e) { console.error(e); ok = true; } if (!ok) break; t.w = null; } let r; try { r = t.g.next(dt); } catch (e) { console.error('story', L.F.scene, e); G.errors = (G.errors || 0) + 1; t.done = true; break; } if (r.done) { t.done = true; t.value = r.value; t.then?.(r.value); break; } if (typeof r.value === 'number') { t.n = r.value; break; } if (typeof r.value === 'function') { t.w = r.value; continue; } break; } } this.cur = null; this.tasks = this.tasks.filter(t => !t.done);
    if (this.talkT > 0 && (this.talkT -= dt) <= 0) this.release(); this.doing_(dt); this.ask_(); this.outOfBed(); for (const f of this.effects.slice()) if (f(dt) === false) this.effects.splice(this.effects.indexOf(f), 1); this.watch(dt); this.site?.tick?.(dt);
  }
  // everything that belongs to one scene is put away
  clear() {
    this.closeSeats?.();
    if (this.tillE) {
      clearTimeout(this.tillT); this.tillE.remove(); this.tillE = null; this.atReg = 0;
      document.body.classList.remove('ringing');
    }
    this.walkGoal = null; this.tasks = []; this.offers.clear(); this.opts.clear(); for (const id of [...HUD.marks.keys()]) HUD.mark(id, null); HUD.obj(''); HUD.hush(); HUD.asking = null; HUD.$.hAsk.className = 'hide'; this.doing = null; HUD.hold(null); Time.scale = 1; this.free_(); }
  strike() { for (const f of this.effects) f.end?.(); this.effects = []; Crowd.clear(); Crowd.living = []; this.who.clear(); this.groups = []; if (Crowd.pan) Crowd.pan.off = 1; Crowd.pan = null; this.hot = false; FXS.clear(); Bus.emit('strike', {}); for (const d of decks) d.end(); }

  // ---------- who ----------
  def(id) { if (id === 'kin') { const K = L.job.kin; return { n: L.kin.first, look: kinDress(L.job, L.hero.g), hand: K.hand, role: K.role, keep: 1 }; } if (id === 'hero') { const j = L.met?.job; return j ? { n: L.met.first, look: heroDress(j, L.met.g), role: 'hero' } : { n: 'Somebody', body: 'm_tee' }; } return L.job?.cast?.[id] || L.weekend?.cast?.[id] || L.extra?.[id] || {}; }
  name(id, e) { if (id === 'you' || !id) return ''; const d = this.def(id); return (e?.name || d.n || '').split(',')[0]; }
  body(id) { if (id === 'you') return P; if (id === 'any') return this.any(); const e = this.who.get(id); return e && !e.gone ? e : null; }
  any() { if (this.guest && !this.guest.gone) return this.guest; const l = Crowd.L.filter(e => !e.dead && e.alive && !e.key && (e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 260); l.sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z)); const e = l[Math.floor(rnd(min(3, l.length)))] || null; if (e) this.last = e; return e; }
  at(q) { if (!q) return null; if (typeof q === 'object') return q; if (q === 'you') return P; const e = this.who.get(q); if (e && !e.gone && !this.site.has(q)) return e; return this.site.at(q); }
  followers() { return Crowd.L.filter(e => e.follow && e.alive && !e.dead); }

  // ---------- talking ----------
  *say(s, T) {
    const id = s.w, e = this.body(id); if (this.skip) return; if (e === null && id !== 'you' && !s.phone && !(id in { any: 1 }) && !this.def(id).n) return; const text = words(s.t), name = id === 'you' ? '' : words(this.name(id, e)), run = this.hot || s.soft || this.cur?.bg; if (e && e !== P) { e.talkT = 1.4 + text.length * .05; if (!e.fixed && !e.dead) { const a = atan2(P.x - e.x, P.z - e.z); if (hyp(P.x - e.x, P.z - e.z) < 9) e.face = a; if (e.state !== 'follow' && e.state !== 'go') e.yaw = turnTo(e.yaw, a, .6); } }
    if (run) { while (this.sub && !this.sub.read && HUD.line === this.sub) yield; const l = this.sub = HUD.say(name || (id === 'you' ? L.hero.first : ''), text, { sub: 1 }); yield () => l.read || HUD.line !== l; return; }
    this.lock(); if (e && e !== P) this.shotOf(e); const l = HUD.say(name || (id === 'you' ? L.hero.first : ''), text, { kind: id === 'you' ? 'you' : '' }); yield () => l.read || HUD.line !== l || L.hot && !s.still; HUD.hush(); this.unlock(); if (e && e !== P) e.talkT = 0;
  }
  *box(s) { if (this.skip) return; const text = words(s.t), run = this.hot || s.soft || this.cur?.bg; Bus.emit('voicebox', { kind: s.kind }); if (run) { while (this.sub && !this.sub.read && HUD.line === this.sub) yield; const l = this.sub = HUD.say(words(s.name), text, { kind: s.kind, sub: 1 }); yield () => l.read || HUD.line !== l; return; } this.lock(); const l = HUD.say(words(s.name), text, { kind: s.kind }); yield () => l.read || HUD.line !== l; HUD.hush(); this.unlock(); }
  *lines(s) { for (const [w, t] of s.q) yield* this.say({ w, t, phone: s.phone }); }
  bub(s) { if (this.skip) return; const e = this.body(s.w) || (s.w === 'any' ? null : null), n = s.w === 'any' ? '' : words(this.name(s.w, e)); if (!e && s.w !== 'any') return; if (e) e.talkT = s.sec; HUD.bub(e, e === P ? '' : n, words(s.t), s.sec); }
  *ask(s, T) {
    const old = L.F[s.id]; this.askId = s.id; if (this.skip) return s.opts.find(o => (o.v ?? true) === old) || s.opts[0]; const e = this.body(s.w), nm = s.w === 'you' || s.w === 'any' ? '' : words(this.name(s.w, e)); this.lock(); if (e && e !== P) { this.shotOf(e); e.talkT = 2; } if (this.hot || s.quick) Time.scale = .14; Input.clear?.(); const A = HUD.ask(words(s.t), s.opts.map(o => ({ t: words(o.t) })), { name: nm, quick: s.quick ? s.quick * 1.6 : 0 }); yield () => A.got !== null; Time.scale = 1; this.unlock(); return s.opts[A.got] || s.opts[0];
  }
  // while somebody talks to you: you stand, the camera leans in
  lock() { this.locks = (this.locks || 0) + 1; P.frozen = 1; this.talkT = 0; } unlock() { this.locks = max(0, (this.locks || 0) - 1); if (!this.locks) this.talkT = .22; } free_() { this.locks = 0; this.talkT = 0; this.release(); }
  release() { P.frozen = 0; if (cam.scene && this.shot) { cam.yaw = this.shot; cam.pitch = .12; } if (cam.scene) Cam.mode(this.first ? 'first' : 'third'); this.shot = null; }
  shotOf(e) { const dx = e.x - P.x, dz = e.z - P.z, d = hyp(dx, dz) || 1; if (d > 7.5 || P.car) return; const ux = dx / d, uz = dz / d, sd = (this.side_ = this.side_ || 1), h = 1.52 * (e.look?.tall || 1) + (e.sit || 0) + (/sit|kneel|cower|lie/.test(e.clip || '') ? -.55 : 0); let ax = P.x - ux * .55 + uz * sd * .58, az = P.z - uz * .55 - ux * sd * .58; const hit = Solid.ray(P.x, P.y + 1.55, P.z, (ax - P.x) / .8, 0, (az - P.z) / .8, .8); if (hit) { ax = lerp(P.x, ax, .3); az = lerp(P.z, az, .3); } P.yaw = P.pyaw = atan2(dx, dz); if (!cam.scene) this.first = cam.first; this.shot = P.yaw; Cam.mode('talk', { at: { x: ax, y: P.y + 1.62, z: az }, to: { x: e.x, y: (e.y || 0) + h, z: e.z }, time: .45 }); }
  look(s) { if (this.skip) return; const q = this.at(s.at); if (!q) return; const dx = q.x - P.x, dz = q.z - P.z, d = hyp(dx, dz) || 1, k = clamp(d * .34, 0, 6) / (s.k || 1), ux = dx / d, uz = dz / d; let L1 = k; const hit = Solid.ray(P.x, P.y + 1.8, P.z, ux, 0, uz, k + .4); if (hit) L1 = max(0, hit.t - .4); if (!cam.scene) this.first = cam.first; this.shot = atan2(dx, dz); P.frozen = 1; this.locks = 0; Cam.mode('scene', { at: { x: P.x + ux * L1 + uz * .6, y: P.y + 1.95, z: P.z + uz * L1 - ux * .6 }, to: { x: q.x, y: (q.y || P.y) + 1.05, z: q.z }, time: .8 }); this.talkT = s.sec || (this.hot ? 1.2 : 3.2); }
  cut() { this.talkT = .01; }

  // ---------- deeds ----------
  // a prompt at a place or a person. o: { label, at | w, r, time, act, ic, top, snd, pose }
  offer(id, o) { if (!o) { this.offers.delete(id); return; } this.offers.set(id, { r: 1.9, ...o, id }); return this.offers.get(id); }
  offerAt(o) { return typeof o.at === 'function' ? o.at() : o.w ? this.body(o.w) : this.at(o.at); }
  ask_() {
    const l = [];
    if (!this.doing && !(P.frozen > 0) && !HUD.asking && P.hp > 0) for (const o of this.offers.values()) {
      const q = this.offerAt(o);
      if (!q || o.ok && !o.ok()) continue;
      const d = hyp(q.x - P.x, q.z - P.z);
      if (d > o.r || abs((q.y ?? P.y) - P.y) > 2.4) continue;
      // Auto uses exactly the same in-range prompt as a manual click.
      l.push({ offer: o, label: words(o.label), icon: o.ic || 'use', d, top: o.top || 2, act: () => this.start(o, q) });
    }
    X.prompts.set('story', l);
  }
  start(o, q) { if (this.doing) return; if (o.need && !count(P, o.need)) { HUD.tally('You need: ' + (itemOf(o.need)?.n || o.need), 'lock'); return; } if (q && q !== P && hyp(q.x - P.x, q.z - P.z) > .3) P.yaw = P.pyaw = atan2(q.x - P.x, q.z - P.z); if (!o.time) { if (o.snd) this.snd({ n: o.snd, at: q }); o.act(); return; } this.doing = { o, q, t: 0, T: o.time * (o.fast || 1), hp: P.hp }; P.frozen = 1; P.scenePose = this.clipOf(o.pose) || (q && q.y !== undefined && q.look ? 'kneelwork' : 'work'); }
  cancelDoing(action) {
    if (!action || this.doing !== action) return;
    this.doing = null;
    HUD.hold(null);
    if (!this.locks) P.frozen = 0;
    P.scenePose = null;
  }
  doing_(dt) { const D = this.doing; if (!D) return; D.t += dt; HUD.hold(min(1, D.t / D.T), D.o.ic || 'hand'); if (D.o.tick) D.o.tick(D.t / D.T, dt); if (P.hp < D.hp - .5 || Combat.fight(P).hold.length || P.hp <= 0) { this.cancelDoing(D); return; } if (D.t >= D.T) { this.doing = null; HUD.hold(null); P.frozen = 0; P.scenePose = null; if (D.o.snd) this.snd({ n: D.o.snd, at: D.q }); D.o.act(); } }
  goal(t, at, ic) { this.walkGoal = null; this.task_ = t; const q = at && (typeof at === 'function' ? at : () => this.at(at)); HUD.obj(words(t), q, ic); HUD.mark('goal', q ? { at: q, ic: ic || 'pin' } : null); }
  task(s) { if (!this.skip) this.goal(s.t, null); }
  *go(s) { const r = max(s.r || 1.8, 1.3); if (this.skip) { this.skipTo(s.at); return; } this.goal(s.t, s.at, 'pin');
    if (!this.cur?.bg) this.walkGoal = { at: s.at, r, marker: HUD.goal };
    /* the way to your car: any car that you get into will do */ let took = null; yield () => { if (s.at === 'car' && P.car && !P.car.ride) { took = P.car; return true; } const q = this.at(s.at); return !q || hyp(q.x - P.x, q.z - P.z) < r; }; if (took) { Cars.leave('you', true); Object.assign(took, { vx: 0, vz: 0, w: 0 }); } this.goal(''); }
  *use(s) { if (this.skip) { this.skipTo(s.at); return; } if (s.ring) this.bg(function* () { }); let ok = false; this.goal(s.t, s.at, 'hand'); this.offer('use', { assist: !s.late && !this.cur?.bg && 'single', label: s.label || s.t, at: s.at, time: s.time || 0, snd: s.snd, need: s.need, r: 2.1, top: 5, pose: s.act, act: () => { ok = true; } }); if (s.bub) this.bub({ w: s.bub[0], t: s.bub[1], sec: 3 }); let late = s.late || 0; yield () => { if (late > 0 && (late -= this.dt) <= 0) return true; return ok; }; if (/candle/i.test(s.t)) this.lamps?.('candles'); this.offer('use'); this.goal(''); if (!ok && s.lateflag) return { [s.lateflag]: 1 }; }
  opt(s, yes, no) { if (this.skip) { if (L.F[s.id]) this.quick(yes); return; } const rec = { s, yes, no, on: 1 }; this.opts.set(s.id, rec); this.run(function* () { if (s.after) yield s.after; if (!rec.on) return; this.offer('opt.' + s.id, { label: s.label, at: s.w ? undefined : s.at, w: s.w, r: s.r || 2, time: s.time || 0, ic: s.w ? 'person' : 'hand', top: 4, act: () => { rec.on = 0; this.shutOpt(s.id); this.run(yes, { bg: 1 }); } }); HUD.mark('opt.' + s.id, { at: () => s.w ? this.body(s.w) : this.at(s.at), ic: s.w ? 'person' : 'hand', opt: 1 }); if (s.hint) HUD.card(words(s.label), words(s.hint), s.w ? 'person' : 'hand'); }.call(this)); }
  shutOpt(id) { { const r = this.opts.get(id); if (r?.s?.hint) HUD.uncard(words(r.s.label)); } this.offer('opt.' + id); HUD.mark('opt.' + id, null); this.opts.delete(id); }
  close(s) { const r = this.opts.get(s.id); if (!r) return; this.shutOpt(s.id); if (r.on) { r.on = 0; if (this.skip) this.quick(r.no); else this.run(r.no, { bg: 1 }); } }
  closeAll() { for (const id of [...this.opts.keys()]) this.close({ id }); this.offers.clear(); }
  *either(s, T) { if (this.skip) return L.F[s.id]; const W = s.ways, D = this.site; /* the arrows on the floor lead to the nearer way; the other one has to be a good deal nearer to change that */ let mine = null; const nearer = () => { let b = null, bd = 1e9; for (const [v, at, , c] of W) { if (!T.ok(c)) continue; const q = this.at(at); if (!q) continue; const d = hyp(q.x - P.x, q.z - P.z) * (mine === v ? .6 : 1); if (d < bd) { bd = d; b = [v, q]; } } mine = b ? b[0] : null; return b ? b[1] : null; }; HUD.obj(words(s.t), s.boat || s.drive ? null : nearer, 'run'); W.forEach(([v, at, hint], i) => HUD.mark('way' + i, { at: () => T.ok(W[i][3]) ? this.at(at) : null, ic: 'run' })); let got; for (; ;) { for (const [v, at, , c] of W) { if (!T.ok(c)) continue; const q = this.at(at); if (q && hyp(q.x - P.x, q.z - P.z) < (at === 'lot' || at === 'far' || at === 'street' ? 7 : 2.4)) got = v; } if (got === undefined && !s.boat && !s.drive && hyp(P.x - D.x, P.z - D.z) > hyp(D.W, D.D) / 2 + 14) { let b = 1e9; for (const [v, at, , c] of W) { const q = this.at(at); if (q && T.ok(c)) { const d = hyp(q.x - P.x, q.z - P.z); if (d < b) { b = d; got = v; } } } } if (got !== undefined) break; yield; } W.forEach((_, i) => HUD.mark('way' + i, null)); HUD.obj(''); return got; }
  // hold something shut (or down) with your own weight
  *hold(s) { if (this.skip) return; this.heldK = 0; const q = () => this.at(s.at); this.goal(s.t, s.at, 'hand'); let on = false, k = 0, h = 0; const O = this.offer('hold', { label: s.label, at: s.at, r: 2.7, top: 6, act: () => { on = true; } }); for (; k < s.sec;) { { const p = q(); if (Crowd.pan && p && hyp(p.x - P.x, p.z - P.z) < 4) Crowd.pan.next = max(Crowd.pan.next, 2); } if (on) { const p = q(), near = p && hyp(p.x - P.x, p.z - P.z) < 2.9; this.offers.delete('hold'); if (!near || P.hp <= 0) { on = false; P.scenePose = null; HUD.hold(null); this.offers.set('hold', O); } else { k += this.dt; this.heldK = min(1, k / s.sec); if (this.site.leaves?.[s.at]) this.site.leaves[s.at].set(s.wide ? 0 : this.heldK); P.scenePose = 'brace'; P.yaw = p.yaw !== undefined && !p.look ? turnTo(P.yaw, p.yaw + PI, .3) : P.yaw; HUD.hold(k / s.sec, 'hand'); if (!s.quiet && (h -= this.dt) <= 0) { h = rnd(.3, .8); this.snd({ n: 'bang', at: p, v: .7 }); cam.shake = min(.4, cam.shake + .12); } } } yield; } P.scenePose = null; HUD.hold(null); this.offer('hold'); this.goal(''); if (s.id) return { [s.id]: 1 }; }

  // ---------- people ----------
  // whoever lies in a room of the ward lies in its bed: the feet a meter and a half beside the place where you stand, the head at the wall
  toBed(e, at) { const D = this.site; if (D?.set !== 'hospital' || !D.floor || !/^r7/.test(at || '')) return; const [u, v] = D.l(e.x, e.z), n = v < -7.9, [x, z] = D.w(u + 1.5, -7.9 + (n ? -8.02 : 8.02)), y = X.hgt(D.x, D.z); e.x = e.px = x; e.z = e.pz = z; e.y = e.py = (e.y > y - 1 ? e.y : y) + .62; e.yaw = e.pyaw = e.face = D.a + (n ? 0 : PI); e.fixed = 1; const [bx, bz] = D.w(u + 1.2, v); e.bed = { x: bx, z: bz, yaw: e.yaw }; }
  // and whoever gets up stands on the floor before it
  outOfBed() { for (const e of this.who.values()) if (e.bed && !e.gone && (e.act !== 'lie' || e.follow || e.path)) { const b = e.bed, p = snap(b.x, b.z, P, { r: 1.5 }) || [b.x, b.z]; e.bed = null; e.x = e.px = p[0]; e.z = e.pz = p[1]; e.y = e.py = floorAt(p[0], p[1], P.y + .5); e.fixed = 0; } }
  cast(s) {
    const id = s.id, d = { ...this.def(id), ...s }; if (d.animal) return this.animal(id, d); let e = this.who.get(id); const q = this.at(s.at) || { x: P.x + 2, z: P.z + 2, yaw: 0 }; if (e && !e.gone && !(e.dead && !d.dead)) { e.hidden = 0; if (s.turned && !e.dead) { this.put(e, q); this.turned(e, s.turned); return e; } if (s.at && hyp(e.x - q.x, e.z - q.z) > 1) { if (hyp(e.x - P.x, e.z - P.z) > 30 || this.skip) this.put(e, q); else this.walk(e, q, {}); } if (s.act !== undefined) e.act = this.clipOf(s.act); return e; }
    if (e && !e.gone) e.deck?.leave(e); const look = d.look || dress(d, id + (L.job?.id || '')); e = Crowd.one('person', q.x, q.z, 0, { look, id: 's.' + id, name: d.n || '', yaw: q.yaw ?? 0, act: this.clipOf(d.act), held: d.hand && ARMS[d.hand] ? d.hand : null }); if (q.y !== undefined) e.y = e.py = q.y; e.script = 1; e.key = id; e.kid = look.kid || d.kid ? 1 : 0; e.safe = e.kid; e.keep = 1; e.face = q.yaw ?? 0; e.role = d.role; e.brave = 1; if (d.blood) e.blood = d.blood; if (q.deck) q.deck.board(e, q.u, q.v, q.a, { act: q.sit ? /^sit/.test(d.act || '') ? d.act : 'sit' : e.act, up: q.up, now: 1 }); else if (d.sit || /^sit/.test(d.act || '')) this.sitAt(e, q); else if (d.act === 'lie') this.toBed(e, s.at); this.who.set(id, e); (Crowd.living ||= []).push(e); if (d.dead) { e.keep = 0; Crowd.die(e, {}); e.u = 1; e.state = 'corpse'; e.keep = 1; } if (d.turned) this.turned(e, d.turned); return e;
  }
  clipOf(a) { if (!a) return null; return { hold: 'hold', check: 'type', work: 'work', beg: 'handsup', hatoff: 'pray', sitsad: 'sitsad', sitlow: 'sitground', wands: 'guide', traffic: 'direct', shaking: 'shiver', swing: 'argue', kneel: 'kneelwork' }[a] || a; }
  sitAt(e, q) { e.fixed = 1; if (!e.act || !/sit|lie|sleep/.test(e.act)) e.act = 'sit'; e.x = q.x; e.z = q.z; e.yaw = q.yaw ?? e.yaw; }
  put(e, q) { if (e.deck && e.deck !== q.deck) e.deck.leave(e); if (q.deck) { q.deck.board(e, q.u, q.v, q.a, { act: q.sit ? 'sit' : 'idle', up: q.up, now: 1 }); return; } e.x = e.px = q.x; e.z = e.pz = q.z; e.y = e.py = q.y ?? floorAt(q.x, q.z, X.hgt(q.x, q.z) + .4); if (q.yaw !== undefined) { e.yaw = e.pyaw = q.yaw; e.face = q.yaw; } e.path = null; }
  walk(e, q, o) { if (q.deck) { if (e.deck === q.deck) q.deck.go(e, q.u, q.v, q.a, o.then); else q.deck.board(e, q.u, q.v, q.a, { act: q.sit ? 'sit' : 'idle', up: q.up }); return; } e.deck?.leave(e); e.fixed = 0; e.sit = 0; e.cower = 0; e.act = null; Crowd.send(e, q.x, q.z, { speed: o.speed || 1.35, yaw: q.yaw, act: this.clipOf(o.act) ?? null, then: q.hide ? u => { u.hidden = 1; u.fixed = 1; o.then?.(u); } : o.then }); e.hidden = 0; if (o.speed > 2) e.gait = 'run'; else e.gait = null; }
  send(s) { const e = this.body(s.w), q = this.at(s.at); if (!e || !q || e === P) return; if (e.dead || !e.alive) return; if (s.from) { const f = this.at(s.from); if (f && hyp(e.x - f.x, e.z - f.z) > 40) this.put(e, f); } if (this.skip) { this.put(e, q); return; } const m = this.lineOf(s.at); this.walk(e, m || q, s); }
  lineOf() { return null; }
  act(s) { for (const w of s.w === 'all' ? [...this.who.keys()] : [s.w]) { if (w === 'you') { if (!this.skip) { P.scenePose = this.clipOf(s.clip); this.run(function* () { yield 2.2; P.scenePose = null; }()); } continue; } const e = this.body(w); if (e && e.alive && !e.dead) { e.act = this.clipOf(s.clip); if (/^sit/.test(s.clip)) e.fixed = 1; else if (e.fixed) e.fixed = 0; } } }
  face(s) { const e = this.body(s.w), q = this.at(s.at); if (e && q && e !== P) { e.face = atan2(q.x - e.x, q.z - e.z); if (this.skip) e.yaw = e.face; } }
  follow(s) { for (const w of s.w) { if (w === 'group') { for (const e of Crowd.L.filter(e => !e.dead && e.alive && !e.key && !e.trap && !e.folk && hyp(e.x - P.x, e.z - P.z) < 9).slice(0, 7)) this.fol(e); continue; } const e = this.body(w); if (e && e !== P && e.alive && !e.dead) this.fol(e); } }
  fol(e) { e.deck?.leave(e); e.follow = 1; e.state = 'follow'; e.fixed = 0; e.cower = 0; e.act = null; e.gait = null; e.face = null; e.sit = 0; e.path = null; e.slot = this.followers().filter(q => q !== e).length; }
  stay(s) { for (const w of s.w) { const e = this.body(w); if (e) { e.follow = 0; e.state = 'stand'; e.path = null; } } }
  gone(s) { for (const w of s.w) { const e = this.body(w); if (!e || e === P) continue; e.follow = 0; if (this.skip || hyp(e.x - P.x, e.z - P.z) > 30) { Crowd.drop(e); continue; } const a = atan2(e.x - P.x, e.z - P.z), q = snap(e.x + sin(a) * 34, e.z + cos(a) * 34, e, { r: 12 }) || [e.x + sin(a) * 20, e.z + cos(a) * 20]; this.walk(e, { x: q[0], z: q[1] }, { speed: 2.4, then: () => Crowd.drop(e) }); } }
  flee(s) { for (const w of s.w) { const e = this.body(w); if (e && e !== P && e.alive && !e.dead) { e.script = 0; e.keep = 0; e.fixed = 0; e.brave = 0; Crowd.scare(e, P.x, P.z, { force: 1, again: 1 }); } } }
  drop(s) { const e = this.body(s.w) || this.any(); if (!e) return; e.fixed = 0; e.keep = 0; e.follow = 0; if (this.skip) { Crowd.drops(e, .1); return; } Crowd.drops(e, s.rise ? s.rise : 1e6); this.snd({ n: 'thud', at: e }); }
  turned(e, kind) { e.keep = 0; e.turnTo = kind === 'run' ? 'run' : 'walk'; e.hp = 0; Crowd.rise(e); e.state = 'idle'; e.u = 1; e.t = 9; return e; }
  *turn(s) { let e = this.body(s.w); if (!e) { if (this.skip) return; this.cast({ id: s.w, at: 'you' }); e = this.body(s.w); } if (e.dead) return; e.turnTo = s.kind === 'run' ? 'run' : 'walk'; e.script = 0; e.follow = 0; e.keep = 0; if (this.skip) { this.turned(e, s.kind); return; } if (e.state === 'turning') e.turnAt = e.t + .05; else { Crowd.drops(e, 1.3); } yield () => e.dead || e.gone; this.snd({ n: 'snarl0', at: e, v: 1 }); e.busyT = .8; yield .5; this.hotFrom(e); }
  hotFrom(e) { if (e.dead) { e.horde = 1; e.seenT = 1; } this.hot = true; }
  *bite(s) { const e = this.body(s.w), z = this.body(s.by); if (!e || e === P) return; e.keep = 0; e.script = 0; if (this.skip) { Crowd.drops(e, .1); return; } if (z) { if (hyp(z.x - e.x, z.z - e.z) > 1.4) { z.x = e.x - sin(atan2(e.x - z.x, e.z - z.z)) * 1; z.z = e.z - cos(atan2(e.x - z.x, e.z - z.z)) * 1; } z.yaw = atan2(e.x - z.x, e.z - z.z); z.stun = .1; if (z.dead) { z.busyT = 1.4; Crowd.to(z, 'attack'); z.a = .55; z.tgt = null; Crowd.setClip(z, 'z.grab', 1, { u: 0, again: 1 }); } } this.snd({ n: 'flesh', at: e }); War.emit('hurt', { to: e, by: z, damage: 40, part: 'head', type: 'bite', dx: 0, dz: 1 }); yield .35; Crowd.drops(e, 6.5); this.snd({ n: 'scream', at: e, v: .8 }); if (z) z.horde = 1; this.hot = true; }
  // a crowd at a place
  folks(s) { if (this.skip && !s.keep) return; const h = this.had_; this.had_ = null; this.folks_ = { place: L.place || 'work', s: { n: s.n, at: s.at, mix: s.mix, sit: s.sit, cots: s.cots, q: s.q } }; if (h && h.at === s.at && h.n0 === s.n) return; if (this.crowdOf) this.crowdOf(s); }
  animal() { }
  // the dead come. out: from outside; kinds; late: after so many seconds
  wave(s) { const go = () => { const q = this.at(s.at) || P, L1 = []; for (let i = 0; i < s.n; i++) { let k = s.kinds ? s.kinds[i % s.kinds.length] : s.kind || (rnd() < .14 ? 'run' : 'walk'), p = null; for (let t = 0; t < 8 && !p; t++) { const a = rnd(6.28), r = (s.r || (s.out ? 5 : 3)) * Math.sqrt(rnd()) + (t > 3 ? t : 0), c = snap(q.x + sin(a) * r, q.z + cos(a) * r, P, { r: 5 }); if (c && hyp(c[0] - P.x, c[1] - P.z) > (t < 5 ? 5.5 : 3.5)) p = c; } if (!p) p = [q.x + rnd(-2, 2), q.z + rnd(-2, 2)]; const e = Crowd.one(k, p[0], p[1], .4, { place: this.site.set === 'store' ? 'shop' : undefined }); if (e) { e.horde = 1; e.hp *= .8; e.story = 1; L1.push(e); } } this.hot = true; return L1; }; if (this.skip) return; if (s.late) this.run(function* () { yield s.late; go(); }()); else return go(); }
  dead(r = 1e9, q = P) { return Crowd.L.filter(e => e.dead && e.alive && hyp(e.x - q.x, e.z - q.z) < r); }
  // a fight that has to be won
  *beat(s) {
    if (this.skip) return; this.hot = true; HUD.obj(words(s.t), null, 'fist'); if (s.w) { const e = this.body(s.w); if (e) { if (!e.dead) yield* this.turn({ w: s.w }); HUD.mark('goal', { at: () => e.alive ? e : null, ic: 'fist' }); if (s.cuffs) { this.offer('cuffs', { label: 'Put the cuffs on him', w: s.w, time: 2.2, r: 1.7, top: 6, act: () => { e.cuffed = 1; } }); yield () => !e.alive || e.cuffed || e.gone; this.offer('cuffs'); if (e.cuffed) { Crowd.die(e, {}); } } else yield () => !e.alive || e.gone; HUD.mark('goal', null); } HUD.obj(''); this.cool(); return { [s.w + 'down']: 1 }; }
    let n = s.n + (s.more && L.F[s.grow] ? s.more : 0), left = n, W = s.waves || 1, inn = 0; const near = () => s.near === 'home' ? L.home : this.at(s.near) || P; const mine = []; for (let w = 0; w < W; w++) { let k = Math.ceil(n / W); while (k > 0) { const c = near(), m = min(k, 1 + Math.floor(rnd(3))); for (let i = 0; i < m; i++) { const e = this.incoming(c, s); if (e) mine.push(e); } k -= m; yield rnd(1.2, 3.4); } yield () => mine.filter(e => e.alive && !e.gone && hyp(e.x - P.x, e.z - P.z) < 42).length <= (w < W - 1 ? 2 : 0) || this.stale(mine, near, s); if (w < W - 1) yield rnd(3, 6); } if (s.in) L.F.letin = s.in; HUD.obj(''); this.cool();
  }
  stale(l, near, s) {
    // whoever stands behind a wall comes in from another side. after the second time he is let go
    for (const e of l.slice()) { if (!e.alive || e.gone) continue; const d = hyp(e.x - P.x, e.z - P.z); e.lostT = d < 4 || (e.state === 'attack' || e.state === 'hold') && !e.tgt?.key || d < 30 && War.field.sees(P.x, P.z, e.x, e.z) ? 0 : (e.lostT || 0) + this.dt; if (e.lostT < 15) continue; Crowd.drop(e); if (near && (e.moved || 0) < 2) { const q = this.incoming(near(), s); if (q) { q.moved = (e.moved || 0) + 1; l.push(q); } } }
    const a = l.filter(e => e.alive && !e.gone); if (a.length > 2 && a.some(e => hyp(e.x - P.x, e.z - P.z) < 13)) { this.stT = 0; return false; } this.stT = (this.stT || 0) + this.dt; if (this.stT > (a.length > 2 ? 34 : 22)) { for (const e of a) if (hyp(e.x - P.x, e.z - P.z) > 14) Crowd.drop(e); this.stT = 12; } HUD.heard = this.stT > 8 ? a : null; return false;
  }
  // you go round among people who are safe for the moment: nobody of them is bitten meanwhile, whoever lies there stays down, and those who got up out of sight are gone
  mercy(on) { Crowd.mercy = on ? 1 : 0; if (!on) return; for (const e of Crowd.L.slice()) { if (e.key || e.story) continue; if (e.state === 'turning') { if (War.field.sees(P.x, P.z, e.x, e.z)) Crowd.die(e, {}); else Crowd.drop(e); } else if (e.dead && e.alive && e.name0 !== undefined) { if (hyp(e.x - P.x, e.z - P.z) > 9 || !War.field.sees(P.x, P.z, e.x, e.z)) Crowd.drop(e); else e.hp = min(e.hp, 12); } } }
  // one of them from out of sight, some way off, on ground that leads here
  incoming(c, s = {}) { for (let t = 0; t < 14; t++) { const a = rnd(6.28), r = rnd(16, 27) + (t > 8 ? -5 : 0), p = snap(c.x + sin(a) * r, c.z + cos(a) * r, P, { r: 5 }); if (!p) continue; if (t < 9 && hyp(p[0] - P.x, p[1] - P.z) < 9) continue; if (t < 6 && War.field.sees(P.x, P.z, p[0], p[1])) continue; const e = Crowd.one(s.kinds ? pick(s.kinds) : 'dead', p[0], p[1], .5, { day: day() }); if (e) { e.horde = 1; e.story = 1; return e; } } return null; }
  *panic(s) { const q = this.at(s.from) || P, mouth = n => { const m = this.site.mouth?.[n]; if (!m) return this.at(n); const [x, z] = this.site.w(m[0], m[1]); return { x, z }; }, ex = (s.exits || ['door']).map(n => ({ n, p: mouth(n) })).filter(e => e.p).map(({ n, p }) => { const out = this.site.out?.[n]; return { x: p.x, z: p.z, far: 14, w: /dock|stock|back/.test(n) ? 2.2 : 1, out: out ? out.map(o => this.site.w(o[0], o[1])) : null }; }); this.hot = true; if (Traffic) { Traffic.mode = 'panic'; } if (this.skip) { for (const e of Crowd.L.slice()) if (!e.key) Crowd.drop(e); return; } Crowd.panic({ exits: ex, x: q.x, z: q.z, r: 90, cap: s.cap || 20, grow: .2, stay: .12, spawn: (this.site.depts || []).slice(0, 4).map(d => this.site.w(d[0], d[1])), place: 'shop' }); this.snd({ n: 'screams', v: .8 }); }
  calm() { if (Crowd.pan) Crowd.pan.off = 1; this.cool(1); }
  // it goes quiet: the far ones are gone, the near ones lose you
  cool(all) { for (const e of Crowd.L.slice()) if (e.dead && e.alive && !e.key) { const d = hyp(e.x - P.x, e.z - P.z); if (d > 14 || all && !War.field.sees(P.x, P.z, e.x, e.z)) Crowd.drop(e); else if (all) { e.horde = 0; e.seenT = 0; } } this.hot = this.dead(16).some(e => e.state === 'hunt' || e.state === 'attack'); HUD.heard = null; }
  // somebody with a name who waits for you out of sight is left alone: nobody is gnawed at for minutes behind a door
  veil() { for (const e of this.who.values()) if (e.alive && !e.dead && !e.gone && e.keep && !e.kid && !e.animal) e.safe = e.follow || e.mate || hyp(e.x - P.x, e.z - P.z) < 16 && War.field?.sees(P.x, P.z, e.x, e.z) ? 0 : 1; }
  watch(dt) { if ((this.veilT = (this.veilT || 0) - dt) < 0) { this.veilT = .4; this.veil(); } if (this.hot && !this.tasks.some(t => t.g && !t.bg) && !this.dead(30).length) this.hot = false; }

  // ---------- doors, light, noise ----------
  doorsNear(at, r = 3.4) { const q = this.at(at), l = []; if (!q) return l; for (const s of Squares.values()) if (abs(s.x + 24 - q.x) < 40 && abs(s.z + 24 - q.z) < 40) for (const d of s.doors) { if (d.gone) continue; const x = d.x + cos(d.a) * d.w / 2, z = d.z - sin(d.a) * d.w / 2; if (hyp(x - q.x, z - q.z) < r) l.push(d); } return l; }
  shut(s) { for (const at of s.at) for (const d of this.doorsNear(at)) { d.manual = 1; if (d.open) Doors.open(d, false, 'key'); d.locked = true; this.snd({ n: 'doorC', at: d }); } }
  open(s) { for (const at of s.at) for (const d of this.doorsNear(at, 2.6)) { d.locked = false; if (!d.open) Doors.open(d, true, 'key'); } }
  snd(s) { if (this.skip) return; const q = s.at ? this.at(s.at) : null; Snd.play(s.n, { v: s.v ?? .7, ...(q ? { x: q.x, z: q.z, r: 60 } : {}) }); }
  amb(s) { for (const k in s) if (k !== 'do') { if (k === 'music') Snd.music(s[k]); else Snd.bed(k, s[k]); } }
  lights(s) { const m = s.m; if (m === 'out' && this.site?.set === 'dome') L.F.domeout = 1; if (m === 'out' || m === 'citydark') { S.dark = 1; L.F.power = 0; this.powerOut?.(1); this.lamps?.('off'); if (!this.skip) Snd.play('powerdown', { v: .6 }); } else if (m === 'on') S.dark = 0; else if (!this.skip) { this.run(function* () { for (const t of m === 'dip' ? [.12] : [.1, .3, .08, .5]) { S.dark = 1; yield t; S.dark = 0; yield .12; } if (m === 'banks' || m === 'low') { S.dark = m === 'banks' ? 1 : 0; } }()); } }
  fx(s) { FXS.run(this, s); }
  fn(s) { const r = s.f(this); return r && typeof r.next === 'function' ? r : undefined; }

  // ---------- the clock and the black between scenes ----------
  hour(s) { const d = Math.floor(S.clock / 1440), t = d * 1440 + s.h * 60; S.clock = t < S.clock - 600 ? t + 1440 : t; }
  *title(s) { const c0 = S.clock; if (s.hours) S.clock += s.hours * 60; if (s.hour !== undefined) this.hour({ h: s.hour < hourNow() ? s.hour + 24 : s.hour }); if (this.skip) return; this.lock(); HUD.uncard(); HUD.fade(1, words(s.a), words(s.b)); yield .8; this.bodies(); yield 1.5 + String(s.b || '').length * .045; HUD.fade(0); yield .5; this.unlock(); }
  // while it is black: whoever follows stands close, whoever hunts is gone
  bodies() { for (const e of this.dead()) if (!e.key) Crowd.drop(e); this.hot = false; for (const e of this.followers()) { const p = snap(P.x + rnd(-2, 2), P.z + rnd(-2, 2), P, { r: 4 }); if (p) this.put(e, { x: p[0], z: p[1] }); e.state = 'follow'; } }
  banner(s) { if (!this.skip) HUD.ban(words(s.a), words(s.b)); }
  card(s) { if (!this.skip) HUD.card(words(s.t), words(s.b), s.ic || 'chat'); }
  *wait(s) { if (!this.skip) yield s.n; }
  // a point to come back to if you go down
  check() { this.checks++; if (this.skip) { if (this.checks >= this.skipTo_) { this.skip = 0; this.skipEnd?.(); } return; } L.save?.('check', this.checks); }
  skipTo(at) { const q = this.at(at); if (q) teleport(q.x, q.z, q.yaw ?? P.yaw, q.y); }

  // ---------- things ----------
  give(s) { if (this.skip) return; const it = itemOf(s.id); if (!it) return; giveTo(P, s.id, s.n); HUD.tally(it.n + (s.n > 1 ? ' × ' + s.n : ''), it.ic); Snd.play('pick', { v: .5 }); }
  take(s) { if (this.skip) return; const it = itemOf(s.id), n = takeFrom(P, s.id, s.n); if (n) HUD.tally('− ' + it.n + (n > 1 ? ' × ' + n : ''), it.ic); }
  arm(s) { if (this.skip) return; if (!s.id) { const b = (P.arms || []).find(a => ARMS[a.id].c === 'melee'); P.hand = b || { id: 'fists' }; return; } const h = armUp(P, s.id); if (h) { P.hand = h; HUD.tally(ARMS[s.id].n, ITEM[s.id]?.ic); HUD.hot.hand = 8; Snd.play('metal', { v: .5 }); } }
  mate(s) { for (const id of [].concat(s.id)) { const e = this.body(id); if (e && e.alive && !e.dead) { if (id === 'renata') e.name = this.def(id).n; this.fol(e); } if (!this.skip) { const d = this.def(id); HUD.card((this.name(id) || 'Somebody') + ' is with you', d.role ? 'They know how to help. They follow you until you tell them to wait.' : 'They follow you until you tell them to wait.', 'person', 5); } } }
  medal(s) { if (!this.skip) Bus.emit('medal', { id: s.id }); }
  flag(k) { if (k === 'stays') return L.job?.homesite ? 1 : 0; if (k === 'bitten') return P.wounds?.some(w => w.bite) ? 1 : 0; if (k === 'mate') return (L.F.mates || []).length ? 1 : 0; if (k === 'who') return this.followers().length > 1 ? 1 : 0; if (k === 'truck' || k === 'car') return L.F[k] || (P.car ? 1 : 0); return undefined; }
  chosen(s, o) { Bus.emit('chose', { id: s.id, v: o.v }); } enter(id, part) { this.checks = 0; Bus.emit('scene', { id, part }); } chapter(id) { Bus.emit('chapter', { id }); }
  hero(j) { const g = (L.seed || 1) % 2 ? 'f' : 'm'; L.met = { job: j, g, first: j.hero[g] }; } heroEnd() { }
  *level() { } stage(s) { L.world.next = s.n; }
}
