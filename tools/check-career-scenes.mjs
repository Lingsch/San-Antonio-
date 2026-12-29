// Read-only coverage check for Last Flight Out 3D. Run with:
//   node tools/check-career-scenes.mjs 300
// Run the unmodified story checker once, observing which job.back script
// arrays the real storyteller actually enters. No extra choices, modified
// seeds, browser play, or changes to the checked-out source.
import {allJobs} from '../lastflight/js/story/jobs/index.js';
import {Teller} from '../lastflight/js/story/run.js';
import weekend from '../lastflight/js/story/weekend.js';
const jobs = await allJobs();
const perJob = Number(process.argv[2] || 300);
if (!Number.isInteger(perJob) || perJob < 1) throw new Error('Expected positive seed count.');
const hooks = new Set();
JSON.stringify(weekend, (key, obj) => {
  if (obj?.do === 'hook') hooks.add(obj.id);
  return obj;
});
const scripts = jobs.flatMap(j => j.back.map(b => ({job:j.id, ...b})));
const bySteps = new Map(scripts.map(b => [b.s, b]));
if (scripts.length !== bySteps.size) throw new Error('Recheck script identity. Several scenes share their step array.');
const seen = new Set();
const originalRun = Teller.prototype.run;
const originalTell = Teller.prototype.tell;
let weekends = 0;
Teller.prototype.tell = function* (part, ...args) {
  if (part === 'weekend') weekends++;
  return yield* originalTell.call(this, part, ...args);
};
Teller.prototype.run = function* (steps, ...args) {
  const b = bySteps.get(steps);
  if (b && this.part === 'weekend' && this.job.id === b.job) seen.add(b);
  return yield* originalRun.call(this, steps, ...args);
};
// check.mjs calls process.exit(), so emit the summary in its exit handler.
process.once('exit', (code) => {
  if (code || weekends !== jobs.length * perJob) {
    console.error('Coverage unavailable. Check the story test output.', {code, weekends});
    process.exitCode = 1;
    return;
  }
  console.log('\nWeekend follow-up scenes entered, same runs as the checker:', weekends);
  for (const j of jobs) {
    const all = scripts.filter(b => b.job === j.id);
    const missing = all.filter(b => !seen.has(b));
    console.log(j.id.padEnd(9), (all.length - missing.length) + '/' + all.length, ...missing.map(b =>
      'Unseen: ' + b.id + ' at ' + b.at + (hooks.has(b.at) ? ' (hook present)' : ' (no matching weekend hook)')));
  }
  console.log('Total:', seen.size + '/' + scripts.length);
});
await import('../lastflight/js/story/check.mjs');
