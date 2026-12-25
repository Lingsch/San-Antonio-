// A visit begins only at the agreed spot. Merely opening the phone, arriving
// early, or closing the first choice never consumes the plan.
import { X, G, hyp } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { City } from '../../engine/contracts.js';
import { Street } from '../../people/index.js';
import { mine, now, tell, placeXZ, due } from './state.js';
import { T } from '../../people/host.js';
import { skip } from './time.js';
import { nextStart } from './work.js';
import { insideHome } from './homes.js';
import { Screen, choose, esc } from './ui.js';
import { text, onMsg } from './phone.js';
import { playOuting } from './gatherings.js';
import { allowed, muted, firstName, social } from './socialdata.js';
import { visits, valid, complete, hostAvailable, cancel, noShow, repeat } from './socialplans.js';
import { recordApology } from './circles.js';

const who = 'you', brought = new Map();
let active = null;
function release(id) {
  const group = brought.get(id);
  if (!group) return;
  brought.delete(id);
  for (const a of group) {
    if (Street.Actors.get(a.id) !== a || a.story || X.company?.(who)?.includes(a.id)) continue;
    a.keep = 0;
    if (!G.indoors) X.walkOff?.(a.id);
    else Street.drop(a.id);
  }
}
export function resetVisits() {
  for (const id of brought.keys()) release(id);
  active = null;
  X.prompts?.delete('outing');
}
X.cancelVisit = (w, q) => {
  if (!cancel(w, q)) return;
  release(q.id);
  if (q.pal === q.social.newcomer) return text(w, '#210', 'Your place at the neighborhood picnic has been released.');
  text(w, q.pal, q.when - now() > 180 ? 'Thanks for letting me know. We’ll find another day.' : 'I was just about ready. Call me next time you’re free.');
};
X.missedVisit = (w, id) => {
  const q = noShow(w, id);
  if (!q) return;
  release(id);
  if (q.pal === q.social.newcomer) return text(w, '#210', 'The neighborhood picnic has wrapped up.');
  text(w, q.pal, 'I waited for you at ' + q.at.n + '. I’m heading out now.', {
    k: 'missedVisit', visit: id, opts: [{ t: 'I’m sorry I left you waiting.', v: 1 }, { t: 'I need some time.', v: 0 }]
  });
};
onMsg.missedVisit = (w, m, v) => {
  if (!v) return 'All right. Take care of yourself.';
  if (recordApology(w, { id: m.visit, pal: m.from })) return 'Thanks for calling it what it was. Let’s try again.';
  return null;
};
due.outThanks = (w, p) => {
  if (!allowed(w, p.pal) || muted(w, p.pal)) return;
  const ask = p.repeat && social(w).pace !== 'off' && !social(w).weekly;
  text(w, p.pal, p.line, ask ? { k: 'weekly', repeat: p.repeat, opts: [
    { t: 'Ask me every week.', v: 1 }, { t: 'Let’s play it by ear.', v: 0 }
  ] } : {});
};
onMsg.weekly = (w, m, v) => {
  if (!v) return 'Sure. I’ll see how my week goes.';
  if (social(w).weekly) return 'You’ve got a weekly plan. We can work around it.';
  return repeat(w, m.repeat) ? 'I’ll check with you before we make plans each week.' : 'Let’s see how it goes next time.';
};
export function nearVisit(q) {
  if (P.car || P.frozen) return false;
  if (G.indoors) return insideHome(q.at, G.indoors);
  const goal = q.at.bld != null && City.door(q.at.bld) || placeXZ(q.at);
  return !!goal && hyp(goal.x - P.x, goal.z - P.z) < (q.at.bld != null ? 15 : 24);
}
function arrive(q) {
  if (brought.has(q.id)) return;
  const group = [];
  brought.set(q.id, group);
  for (const [i, id] of [q.pal, ...q.social.others].entries()) {
    if (!allowed(who, id) || Street.Actors.has(id)) continue;
    const yaw = P.yaw + [0, -.67, .67][i], x = P.x + Math.sin(yaw) * 2.2, z = P.z + Math.cos(yaw) * 2.2;
    const a = Street.spawn(id, x, z, { keep: 1, y: P.y, yaw: yaw + Math.PI, until: q.when + 56 })?.actor;
    if (a) group.push(a);
  }
}
export function canWait(q) {
  const m = mine(who);
  if (!valid(who, q) || q.busy || m.shift || q.when - now() > 180 || q.when - now() <= 30 || !nearVisit(q)) return false;
  if (m.jobs.some(j => j.shift && (nextStart(j, now()) ?? Infinity) < q.when)) return false;
  if (Object.values(m.meets || {}).some(p => !p.over && p !== q && p.when - 30 < q.when && p.when + 55 > now())) return false;
  return !m.plans.some(p => p.id !== q.id && p.title && p.t > now() && p.t < q.when);
}
export async function waitForVisit(q) {
  if (!canWait(q)) return;
  const yes = await choose('Wait for ' + firstName(q.pal) + '?',
    'Meet at ' + T.clock(q.when) + '. Waiting here takes ' + Math.ceil(q.when - now()) + ' minutes.',
    [{ t: 'Wait here', v: 1, cls: 'pri' }, { t: 'Stay busy', v: 0 }], { icon: 'clock' });
  if (!yes || !canWait(q)) return;
  skip(who, q.when - now(), { sitting: 1, alone: 1 }, () => !valid(who, q) || !!G.menu || Screen.on);
  if (valid(who, q) && !Screen.on && !G.menu) await joinVisit(q);
}
export async function joinVisit(q) {
  if (active || !valid(who, q) || q.busy || !nearVisit(q) || !hostAvailable(who, q) ||
      now() < q.when - 30 || now() >= q.when + 55 || mine(who).shift) return;
  active = q;
  q.busy = 1;
  X.prompts?.delete('outing');
  try {
    q.social.others = q.social.others.filter(id => allowed(who, id) && !muted(who, id));
    if (q.social.event === 'meet' && !q.social.others.includes(q.social.newcomer)) {
      delete q.social.event;
      delete q.social.newcomer;
      q.title = 'Picnic with ' + firstName(q.pal);
    }
    arrive(q);
    const result = await playOuting(who, q);
    if (active !== q || !result || !valid(who, q)) return;
    const record = complete(who, q, result);
    if (!record) return;
    const extra = record.unlocked ? 'You can make this a weekly invitation in Invites.' : record.help;
    tell(esc([q.title, record.traded ? firstName(q.social.newcomer) + ' added to People' : record.level, record.visits === 1 ? 'First visit' : record.visits + ' visits'].join(' · ')));
    if (extra) await choose(firstName(q.pal), esc(extra), [{ t: 'Go on', v: 1 }], { icon: 'hang' });
  } finally {
    delete q.busy;
    if (active === q) {
      active = null;
      if (q.over) release(q.id);
      else if (now() >= q.when + 55) X.missedVisit(who, q.id);
    }
  }
}
export function atMeetings() {
  if (active || !X.prompts || !X.live || G.menu || X.away || Screen.on) return X.prompts?.delete('outing');
  const here = [], names = new Set();
  for (const q of visits(who)) {
    if (!hostAvailable(who, q)) {
      cancel(who, q, true);
      tell('Plans changed. ' + esc(q.title) + ' is off the calendar.');
      continue;
    }
    if (now() >= q.when + 55) { X.missedVisit(who, q.id); continue; }
    if (q.busy || mine(who).shift || !nearVisit(q)) continue;
    if (now() >= q.when - 30) {
      arrive(q);
      names.add(q.id);
      here.push({ label: q.title, icon: 'hang', top: 9, act: () => joinVisit(q) });
    } else if (canWait(q)) {
      here.push({ label: 'Wait for ' + firstName(q.pal) + ' · ' + T.clock(q.when), icon: 'clock', top: 5, act: () => waitForVisit(q) });
    }
  }
  for (const id of brought.keys()) if (!names.has(id)) release(id);
  if (here.length) X.prompts.set('outing', here);
  else X.prompts.delete('outing');
}
