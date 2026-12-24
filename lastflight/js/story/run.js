// Tells a story: walks through the steps of a script, keeps the flags, and asks a stage to act them out. It knows nothing of the engine.
// The stage has one method for every deed (say, ask, go, ...), each may be a generator: yield waits a tick, yield 2 waits two seconds, yield () => x waits until x.
// The real stage is stage.js; check.mjs brings one that only throws dice, and so walks every branch in a second.
import { test } from './dsl.js';
const isGen = x => x && typeof x.next === 'function';
export class Teller {
  constructor({ job, weekend, others = [], F = {}, stage, seed = 1 }) { Object.assign(this, { job, weekend, others, F, stage, seed }); this.part = 'job'; this.at = null; this.met = F.met ||= {}; this.done = F.done ||= {}; this.log = []; }
  get book() { return this.part === 'job' ? this.job : this.weekend; }
  // the state of the world as flags: what the player did, and what the stage knows right now
  see(k) { const v = this.stage.flag?.(k); return v !== undefined ? v : this.F[k]; }
  ok(c) { return test(c, new Proxy({}, { get: (_, k) => this.see(k) })); }
  *act(verb, s, ...x) { const f = this.stage[verb]; if (!f) throw Error('the stage cannot ' + verb); const r = f.call(this.stage, s, this, ...x); return isGen(r) ? yield* r : r; }
  // runs steps until one of them leads elsewhere: { scene } or { end }
  // a new day that begins somewhere else: the city is fetched once, for the place where it goes on
  *run(l, sub) { l = l || []; for (let i = 0; i < l.length; i++) { let s = l[i]; if (s && s.do === 'day' && l[i + 1]?.do === 'place') s = { ...s, at: l[i + 1].id }; const r = yield* this.step(s); if (r && (r.scene || r.end)) return r; } }
  *step(s) {
    const F = this.F; if (s.if && !this.ok(s.if)) return; this.log.push(s.do); if (this.log.length > 60) this.log.shift();
    switch (s.do) {
      case 'when': return yield* this.run(this.ok(s.c) ? s.s : s.else);
      case 'set': Object.assign(F, s.f); return;
      case 'scene': return { scene: s.id };
      case 'sub': return yield* this.run(this.book.scenes[s.id]);
      case 'end': return { end: s.id };
      case 'bg': { const T = this; this.stage.bg(function* () { yield* T.run(s.s); }); return; }
      case 'ask': { const L = s.opts.filter(o => !o.if || this.ok(o.if)); const o = yield* this.act('ask', { ...s, opts: L }); F[s.id] = o.v ?? true; this.stage.chosen?.(s, o); return yield* this.run(o.s); }
      case 'either': F[s.id] = yield* this.act('either', s); return;        // the stage asks ok() again and again: a way may open while you run
      case 'opt': { const T = this; this.stage.opt(s, function* () { F[s.id] = F[s.id] || 1; yield* T.run(s.s); }, function* () { yield* T.run(s.else); }); return; }
      case 'mate': { for (const id of [].concat(s.id)) if (id) { (F.mates ||= []).includes(id) || F.mates.push(id); F[id] = F[id] || 1; F.mate = 1; } yield* this.act('mate', s); return; }
      case 'chapter': F.chapter = s.id; this.stage.chapter?.(s.id, this); return;
      case 'kin': return yield* this.kin(s);
      case 'hook': return yield* this.hook(s.id);
      case 'meet': return yield* this.meet(s.where);
      case 'travel': { const T = this; const stops = (s.stops || []).filter(q => this.weekend.scenes[q[0]]); return yield* this.act('travel', s, stops, function* (name) { yield* T.run(T.weekend.scenes[name]); }); }
      case 'seats': { const r = yield* this.act('seats', s); if (r) Object.assign(F, r); return; }
      case 'work': { const r = yield* this.act('work', s); if (r) Object.assign(F, r); return; }
      case 'use': { const r = yield* this.act('use', s); if (r) Object.assign(F, r); return; }
      default: { const r = yield* this.act(s.do, s); return r && (r.scene || r.end) ? r : undefined; }
    }
  }
  // the one you go home to. their lines sit in the job's file: a sentence, or lines back and forth
  *kin(s) { const K = this.job.kin; let k = s.k, q = K[k];
    // somebody of the day speaks here who may have stayed behind: then you say your own piece, or the lines go on without them
    if (Array.isArray(q)) { const M = this.F.mates || [], away = w => w !== 'you' && w !== 'kin' && w !== K.id && !M.includes(w); if (q.some(l => away(l[0]))) q = k === 'leave' ? K[k = 'alone'] : K[k + 'x'] || q.filter(l => !away(l[0])); }
    if (!q) return; if (typeof q === 'string') { yield* this.step({ do: 'say', w: k === 'alone' ? 'you' : 'kin', t: q }); return; } yield* this.step({ do: 'lines', q, phone: s.phone }); }
  *hook(id) { for (const b of this.job.back || []) { if (b.at !== id || this.done[b.id] || !this.ok(b.if)) continue; this.done[b.id] = 1; const r = yield* this.run(b.s); if (r) return r; } }
  // the other thirteen: whoever can be met here, one or two of them, never yourself
  *meet(where) { const L = this.others.filter(j => j.id !== this.job.id && j.meet && j.meet.at === where && !this.met[j.id]); if (!L.length) return; const k = (this.seed * 7 + where.length * 13) % L.length, j = L[k]; this.met[j.id] = 1; this.stage.hero?.(j); const r = yield* this.run(j.meet.s); this.stage.heroEnd?.(j); return r; }
  // from a scene to the end of the part. on(end) is told how it ended
  *tell(part, from) { this.part = part; let id = from || this.book.start; for (let n = 0; id; n++) { if (n > 60) throw Error('a story that never ends: ' + id); const sc = this.book.scenes[id]; if (!sc) throw Error('no scene ' + id); this.at = id; this.F.scene = id; this.F.part = part; this.stage.enter?.(id, part); const r = yield* this.run(sc); yield* this.act('closeAll', {}); if (r && r.end) { this.F[part === 'job' ? 'jobend' : 'ending'] = r.end; return r.end; } id = r && r.scene; } return null; }
}
