// node tools/test-career-followups.mjs
// Take the original job choices and run the actual weekend travel callbacks.
// The stand-in stage skips graphics, timing and unrelated optional tasks.
import assert from 'node:assert/strict';
import { Teller } from '../lastflight/js/story/run.js';
import { allJobs } from '../lastflight/js/story/jobs/index.js';
import weekend from '../lastflight/js/story/weekend.js';

const jobs = await allJobs();
const finish = generator => { for (const _ of generator) {} };
for (const [id, event, speaker, yes, no] of [
  ['bank', 'paul', 'paul', { run: 2 }, { run: 1 }],
  ['alamo', 'walkers', 'visitor', { way: 'back' }, { way: 'hold' }],
  ['mall', 'arrowfolk', 'shopper', { way: 'roof', sign: 1 }, { way: 'roof', sign: 2 }]
]) {
  const job = jobs.find(j => j.id === id);
  const [scene, stop, interaction] = id === 'mall' ? ['saturday', 'bridge', 'push'] : ['leave', 'block', 'block'];
  for (const choices of [yes, no]) {
    const lines = [], placements = [], actions = [];
    let here, visit = false;
    const stage = new Proxy({
      ask(s) {
        if (here) actions.push(s.id);
        return s.opts.find(o => o.v === choices[s.id]) ?? s.opts[0];
      },
      either(s, t) {
        const ways = s.ways.filter(w => !w[3] || t.ok(w[3]));
        return (ways.find(w => w[0] === choices[s.id]) ?? ways[0])[0];
      },
      opt(s) { if (here) actions.push(s.id); },
      *travel(s, t, stops, runStop) {
        if (!visit) return;
        for (const [name] of stops) {
          here = name;
          yield* runStop(name);
          here = null;
        }
      },
      cast(s) { if (s.id === speaker) placements.push([here, s.at]); },
      say(s) { if (s.w === speaker && s.t) lines.push(here); }
    }, { get: (target, key) => target[key] ?? (() => {}) });
    const make = F => new Teller({ job, others: jobs, weekend, stage, F });
    const t = make({});
    finish(t.tell('job'));
    t.part = 'weekend';
    finish(t.run(weekend.scenes[scene]));
    assert(!t.done[event] && !lines.length, id + ' skipped stop');
    visit = true;
    finish(t.run(weekend.scenes[scene]));
    assert(actions.includes(interaction), id + ' regular stop interaction');
    assert.equal(!!t.done[event], choices === yes, id + ' branch');
    const restored = make(structuredClone(t.F));
    restored.part = 'weekend';
    finish(restored.run(weekend.scenes[scene]));
    assert.deepEqual(placements, choices === yes ? [[stop, 'stopside']] : [], id + ' speaker');
    assert.deepEqual(lines, choices === yes ? [stop] : [], id + ' line once across replay');
  }
}
console.log('Paul, Alamo visitors and mall shoppers passed branch, stop, interaction and replay checks.');
