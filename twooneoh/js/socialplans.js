// The phone, the calendar and the person waiting in the world all use this
// same appointment. Match by id after a save because JSON splits references.
import { T, host } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { mine, now, today, plan, task, finish, tell } from './state.js';
import { OUTINGS, visitName } from './outingdata.js';
import { connect, decline } from './neighbors.js';
import { bondSummary, recordOuting, recordCancel, recordMiss } from './circles.js';
import { social, pending, firstName, roleFor, online, allowed, stillFits, currentVenue, rememberReply, whenText } from './socialdata.js';

export const visits = who => Object.values(mine(who).meets || {}).filter(q => q.social && !q.over).sort((a, b) => a.when - b.when);
export const valid = (who, q) => !!q?.social && !q.over && mine(who).meets?.[q.id] === q;
export const hostAvailable = (who, q) => !q.separated && allowed(who, q.pal) && roleFor(who, q.pal) === q.social.role && currentVenue(who, q.at);
export function rememberNumber(who, id) {
  const state = People.state();
  ((state.numbers ||= {})[who] ||= {})[id] ??= Math.floor(now());
  (state.named ||= {})[id] = 1;
}
function remove(who, q, reason) {
  if (!valid(who, q)) return false;
  q.over = 1;
  const m = mine(who);
  delete m.meets[q.id];
  m.plans = m.plans.filter(p => p.id !== q.id && p.pid !== q.id);
  finish(who, 'meet' + q.id, reason);
  return true;
}
export function remind(who, id) {
  const q = mine(who).meets?.[id];
  if (!valid(who, q) || q.on || q.when + 55 <= now()) return false;
  q.on = 1;
  task(who, { id: 'meet' + q.id, title: q.title, at: q.at, d: q.at.n + ' · ' + whenText(q.when) + '. On foot. Arrive by ' + T.clock(q.when + 55) + '.' });
  tell(firstName(q.pal) + ' is on the way. Meet at ' + q.at.n + ' by ' + T.clock(q.when + 55) + '.');
  return true;
}
function book(who, invite, t, version) {
  const m = mine(who), pal = invite.pal, k = invite.do, social = { ...invite.social, others: online(who, invite, t) };
  const q = { id: (invite.origin || invite.id) + '.' + version, origin: invite.origin || invite.id, version,
    k: 'meet', t: t - 30, pal, do: k, at: { ...invite.at }, when: t, date: 0, social,
    title: visitName(invite) + ' with ' + firstName(pal), place: invite.at.n };
  (m.meets ||= {})[q.id] = q;
  if (q.t <= now()) remind(who, q.id);
  else plan(who, q);
  plan(who, { k: 'standup', t: t + 55, pal, pid: q.id });
  return q;
}
export function accept(who, offer, t = offer?.when) {
  if (!offer || pending(who)?.id !== offer.id || !stillFits(who, offer, t)) return null;
  if (!rememberReply(who, offer, 'accept')) return null;
  if (offer.pal !== offer.social.newcomer) rememberNumber(who, offer.pal);
  return book(who, offer, t, 1);
}
export function reschedule(who, q, t) {
  if (!valid(who, q) || q.busy || now() >= q.when || t === q.when || !stillFits(who, q, t)) return null;
  if (!remove(who, q, 'rescheduled')) return null;
  return book(who, q, t, q.version + 1);
}
export function cancel(who, q, unavailable = false) {
  if (q?.busy || !remove(who, q, 'off')) return false;
  if (!unavailable && q.pal !== q.social.newcomer) recordCancel(who, q);
  return true;
}
export function noShow(who, id) {
  const q = mine(who).meets?.[id];
  if (!valid(who, q) || q.busy || now() < q.when + 55) return null;
  if (!hostAvailable(who, q)) { cancel(who, q, true); return null; }
  if (!remove(who, q, 'missed')) return null;
  if (q.pal !== q.social.newcomer && !recordMiss(who, q)) return null;
  return q;
}
export function complete(who, q, result) {
  if (!result || !remove(who, q, 1)) return null;
  const { newcomer, via } = q.social;
  const traded = newcomer && result.trade && connect(who, newcomer, via);
  if (newcomer && !traded) {
    if (result.trade === false) decline(who, newcomer, via);
    // A public gathering can end at the park. Never start a message thread
    // with someone the player chose not to add to the address book.
    if (q.pal === newcomer) {
      host.emit('socialvisit', { who, id: q.id, family: false, title: 'Neighborhood picnic', line: result.line });
      return { recorded: true, visits: 1, level: 'Neighbor', traded: false };
    }
    q.social.others = q.social.others.filter(id => id !== newcomer);
  }
  const record = recordOuting(who, q, result);
  record.traded = !!traded;
  if (!record.recorded) return null;
  const s = social(who);
  s.lastVisit = { id: q.pal, do: q.do, when: q.when };
  for (const id of q.social.others) if (id !== newcomer) rememberNumber(who, id);
  if (record.follow) {
    const t = now() + 50;
    plan(who, { k: 'outThanks', pal: q.pal, t: T.hour(t) < 8 || T.hour(t) >= 21 ? T.at(today() + 1, 9) : t,
      line: record.follow, repeat: record.unlocked ? { ...s.lastVisit } : null });
  }
  host.emit('wentout', { who, id: q.pal, date: 0, good: true, social: true });
  return record;
}
export function repeat(who, last) {
  if (!last || !OUTINGS[last.do] || !allowed(who, last.id) || !bondSummary(who, last.id).regular || !Number.isFinite(last.when)) return false;
  const week = 7 * 1440;
  const next = last.when + week * Math.max(1, Math.ceil((now() + 91 - last.when) / week));
  social(who).weekly = { id: last.id, do: last.do, next };
  return true;
}
// On loading during an outing the choices can be made again. A busy flag from
// the old UI must never strand a host, nor fire a missed-plan penalty twice.
export function restoreVisits(who) {
  const m = mine(who);
  for (const q of visits(who)) {
    delete q.busy;
    if (!hostAvailable(who, q)) { cancel(who, q, true); continue; }
    if (!q.on && !m.plans.some(p => p.id === q.id)) plan(who, q);
    if (!m.plans.some(p => p.pid === q.id && p.k === 'standup')) plan(who, { k: 'standup', t: q.when + 55, pal: q.pal, pid: q.id });
  }
}
