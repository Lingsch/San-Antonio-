// Invitation proposals are not appointments. Only accepting one creates a
// meeting and a timer. All dates below are on the player's in-game clock.
import { host, T } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { At } from '../../people/hours.js';
import { rng } from '../../people/rng.js';
import { offWork } from '../../people/data/calendar.js';
import { mine, now, today } from './state.js';
import { homeOf } from './homes.js';
import { OUTINGS, OCCASIONS } from './outingdata.js';
import { allowed, roleFor, bondSummary } from './circles.js';
export { allowed, roleFor };

export const paceNames = { often: 'Often', normal: 'Regular', quiet: 'Occasional', off: 'Off' };
const DAY = 1440;
// Already acquainted through the opening story. Do not treat the entire cast
// as friends just because some of them have appeared in the backstory.
const familiar = {
  airforce: ['mrs_alderete'], newintown: ['cousin_beto', 'mrs_zepeda'],
  college: ['mom_celia', 'dad_arturo'], heir: ['brother_rene', 'chole'],
  rookie: ['partner_vic'], doctor: ['nurse_gloria'], musician: ['chema', 'tia_connie'],
  rancher: ['sister_ruth'], organizer: ['sister_pilar'], pilot: ['old_betty'], driver: ['suzy']
};
// Leave some space after a breakup, including for older couples whose kin
// entry remains in their save. Other friends can still extend invitations.
host.on('parted', ({ who, id }) => {
  if (!host.S.two?.p?.[who]) return;
  const s = social(who);
  s.asked[id] = today() + 13;
  if (s.weekly?.id === id) delete s.weekly;
  if (s.pending?.pal === id) delete s.pending;
  for (const q of Object.values(mine(who).meets || {})) if (q.social && q.pal === id) q.separated = true;
});
// Give the next ordinary invitation a reason. A life event never creates
// a second invitation, interrupts the player, or shares a private story with a group.
for (const event of ['hired', 'promoted', 'leased', 'bought', 'retired', 'fired', 'parted', 'hospital']) {
  host.on(event, e => {
    const w = e?.who, m = host.S.two?.p?.[w];
    if (!m?.bg || (event === 'bought' || event === 'leased') && !e.home || m.social?.pace === 'off') return;
    const type = e.home ? 'home' : event;
    social(w).occasion = { type, until: now() + 3 * DAY, exclude: event === 'parted' ? e.id : null };
  });
}
const player = who => host.S.players.find(p => p.id === who)?.person;
const cast = who => (familiar[mine(who).bg] || []).map(k => 'w:' + k);
export const social = who => mine(who).social ||= { pace: 'normal', count: 0, asked: {}, muted: [], recent: [] };
export const firstName = id => People.get(id)?.first || 'Someone';
export const whenText = t => (T.day(t) === today() ? 'Today' : T.day(t) === today() + 1 ? 'Tomorrow' : T.date(t)) + ' at ' + T.clock(t);
export const muted = (who, id) => !!mine(who).social?.muted?.includes(id);
export function candidates(who) {
  const state = People.state(), k = player(who)?.kin || {}, saved = state.numbers?.[who] || {}, ties = state.ties?.[who] || {};
  const kin = [k.spouse, ...(k.parents || []), ...(k.kids || []), ...(k.sibs || []), ...Object.keys(state.love?.[who] || {}).filter(id => roleFor(who, id) === 'partner')];
  const family = new Set(kin.filter(Boolean)), starter = cast(who), out = [], favorites = mine(who).phone?.favorites || [];
  for (const id of new Set([...family, ...starter, ...Object.keys(saved), ...Object.keys(ties)])) {
    if (muted(who, id) || !allowed(who, id)) continue;
    const m = People.mind(id, who), role = roleFor(who, id), favorite = favorites.includes(id);
    const bond = bondSummary(who, id), established = starter.includes(id) && m.met && m.like >= 35;
    if (!family.has(id) && !established && !(m.like >= 40 && (bond.visits || ties[id] || favorite || m.like >= 55))) continue;
    out.push({ id, role, bond, favorite, like: m.like });
  }
  return out;
}
const freeFor = (id, start, end) => {
  const b = People.state().busy?.[id];
  if (b && b.a < end && b.b > start) return false;
  for (let t = start; t < end;) {
    const a = At(id, t);
    if (!a || ['work','sleep','school','jail','hospital','gone'].includes(a.doing) || a.doing === 'way' && a.for === 'work') return false;
    t = a.until > t ? a.until : t + 1;
  }
  return true;
};
export function available(who, t, min, ignore = null) {
  const m = mine(who), a = t - 30, b = t + min + 25;
  if (!Number.isFinite(t) || t <= now() || m.shift?.end > a && m.shift.start < b) return false;
  // Include the preceding day for the back half of an overnight shift.
  for (const j of m.jobs) {
    const s = j.shift;
    if (!s) continue;
    for (let d = T.day(a) - 1; d <= T.day(b); d++) {
      if (d < 1 || j.done === d || d < T.day(j.first ?? 0) || offWork(j.job, d)) continue;
      if (s.every ? (d + (s.off || 0)) % s.every !== 0 : !s.days?.includes((d - 1) % 7)) continue;
      if (T.at(d, s.s) < b && T.at(d, s.e <= s.s ? s.e + 24 : s.e) > a) return false;
    }
  }
  for (const q of Object.values(m.meets || {})) {
    if (ignore === q.id || q.over) continue;
    if (a < q.when + (OUTINGS[q.do]?.min ?? 130) + 20 && b > q.when - 30) return false;
  }
  for (const p of m.plans) {
    if (p.id === ignore || p.over || !p.title || ['payday','taxform','bills','delivery','printed'].includes(p.k)) continue;
    if ((p.when ?? p.t) < b && (p.when ?? p.t) + 90 > a) return false;
  }
  return true;
}
const publicSpots = {
  river: [{ x: -221, z: 432, n: 'the river theater' }, { x: -300, z: 150, n: 'the River Walk' }],
  park: [{ x: -291, z: -224, n: 'Travis Park' }, { x: -1487, z: -2284, n: 'San Pedro Springs' }]
};
const hours = {
  breakfast: [9, 10, 8.5], supper: [18.5, 19, 17.5], workshop: [15, 10, 17.5], game: [19, 16, 13],
  stroll: [17.5, 10.5, 14, 19], music: [18, 19.5, 16], photos: [17, 10, 15.5],
  catch: [16.5, 10, 18], picnic: [12, 13, 17.5]
};
function venue(who, key, r) {
  const place = OUTINGS[key].place;
  if (place !== 'home') return { ...r.pick(publicSpots[place]) };
  // Only a home the player controls, never the location of another household.
  const home = homeOf(who);
  if (home?.bld == null || home.kind === 'van') return null;
  return { bld: home.bld, unit: home.unit || 0, n: 'your place' };
}
export function currentVenue(who, at) {
  if (at.bld == null) return true;
  const h = homeOf(who);
  return h?.bld === at.bld && (h.unit || 0) === (at.unit || 0);
}
const canTake = (who, pal, t, key, ignore) => {
  const min = OUTINGS[key].min;
  return available(who, t, min, ignore) && freeFor(pal, t - 15, t + min + 10);
};
export const timesFor = (who, q, from = now() + 120, days = 4) => {
  const out = [];
  for (let d = T.day(from); d < T.day(from) + days; d++) for (const h of hours[q.do]) {
    const t = T.at(d, h);
    if (t >= from && t !== q.when && canTake(who, q.pal, t, q.do, q.id)) out.push(t);
  }
  return out.sort((a, b) => a - b);
};
const invitation = {
  breakfast: ['I can bring breakfast tacos. Will you put the coffee on?', 'Got time for breakfast? I’ll bring enough to share.'],
  supper: ['I made enough for six again. Can I bring supper over?', 'I can bring the enchiladas if you can clear the table.'],
  workshop: ['I’m bringing my tools over if you’re free. Want to fix something together?', 'Can I come by with my toolbox? I could use an extra pair of hands.'],
  game: ['Feel like a game? I’ll bring something to play.', 'Clear a spot on the table for me. Feel like playing a round?'],
  picnic: ['I packed two lunches out of habit. Want the other one?', 'I’m packing a picnic. Will you come sit with me?'],
  stroll: ['Want to take a walk with me? I’ve got a lot to tell you.', 'I miss our talks. Can you get away for a walk?'],
  catch: ['Want to play catch? I’ll bring the ball.', 'I found a ball in the trunk. Have time to throw it around?'],
  music: ['I’ve been thinking about the old dance halls. Want to take a walk?', 'Can we meet by the river? I remembered a story about a dance.'],
  photos: ['The light’s been pretty down by the river. Want to take pictures?', 'Will you come take some pictures with me? You pick the spot when we get there.']
};
function words(q, r) {
  if (q.intro) return 'New in town? Join the neighborhood picnic. ' + firstName(q.pal) + ' is meeting new neighbors in the park.';
  if (q.social.occasion) return OCCASIONS[q.social.occasion].text;
  if (q.weekly) return q.changed ? 'Our usual time’s taken. Would this work instead?' : 'Same time this week? I’ve kept it open in case you can make it.';
  const pre = { parent: 'I’d like to see you, honey. ', sibling: 'Hey, you. ', cousin: 'Hey, cuz. ', partner: 'Can we get a little time together? ', child: 'I’ve missed you. ', friend: '' };
  return (q.social.visits % 2 === 0 ? pre[q.social.role] || '' : '') + r.pick(invitation[q.do]);
}
export const pending = who => {
  const q = mine(who).social?.pending;
  return q && now() < q.when && allowed(who, q.pal) && !muted(who, q.pal) && currentVenue(who, q.at) ? q : null;
};
export function stillFits(who, q, t = q.when) {
  return allowed(who, q.pal) && (!q.social || q.social.role === roleFor(who, q.pal)) &&
    currentVenue(who, q.at) && canTake(who, q.pal, t, q.do, q.id);
}
export function online(who, q, t) {
  return (q.social.others || []).filter(id => allowed(who, id) && !muted(who, id) && freeFor(id, t - 15, t + OUTINGS[q.do].min + 10));
}
export function describe(q) {
  const extra = q.social.others?.length ? ' ' + q.social.others.map(firstName).join(' and ') + ' can come too.' : '';
  return q.line + extra + ' ' + OUTINGS[q.do].n + ' · ' + whenText(q.when) + ' · ' + q.at.n + '.';
}
export function rememberReply(who, q, reply) {
  const s = social(who);
  if (s.pending?.id !== q.id) return false;
  delete s.pending;
  if (reply === 'pass') s.asked[q.pal] = today() + 1;
  return true;
}
export function setPace(who, pace) {
  if (!Object.hasOwn(paceNames, pace)) return;
  const s = social(who);
  s.pace = pace;
  s.tryAt = now() + 5;
  if (pace === 'off') delete s.pending;
  else if (s.last) s.tryAt = Math.max(s.tryAt, s.last + ({ often: 7, normal: 24, quiet: 72 })[pace] * 60);
}
export function nextOffer(who) {
  const m = mine(who), s = social(who), t = now(), h = T.hour(t), day = today();
  if (s.pending && !pending(who)) {
    if (s.pending.intro && !s.welcomeRetry) s.welcomeRetry = day + 5;
    delete s.pending;
  }
  if (!m.bg || !m.phone?.have || !(m.phone.bat > 0) || s.pace === 'off' || s.pending || t < s.tryAt ||
      h < 8.5 || h >= 20.75 || m.shift || (s.pauseUntil || 0) > t) return null;
  s.tryAt = t + 45;
  const plans = Object.values(m.meets || {}).filter(q => !q.over);
  if (plans.length >= 2 || plans.some(q => q.when < t + 120)) return null;
  const r = rng(host.S.seed, who, 'social', day, s.count);
  const people = candidates(who);
  if (!people.length && ['own','prison'].includes(m.bg) && (!s.welcomed && !s.count || s.count === 1 && day >= s.welcomeRetry)) {
    // The optional public welcome picnic gives a custom life a place to meet
    // somebody without inventing a relative or an existing friendship.
    const id = 'x:welcome.' + who + '.' + (m.since || 0);
    if (!People.get(id)) People.keep(id.slice(2), { age: 35, near: [-291, -224] });
    if (allowed(who, id)) people.push({ id, role: 'friend', bond: { visits: 0 }, intro: 1, like: 0 });
  }
  let weekly = s.weekly;
  if (s.occasion && s.occasion.until < t) delete s.occasion;
  if (weekly && (!allowed(who, weekly.id) || muted(who, weekly.id))) { delete s.weekly; weekly = null; }
  if (weekly && weekly.next <= t + 90) weekly.next += (Math.floor((t + 90 - weekly.next) / (DAY * 7)) + 1) * DAY * 7;
  const priority = p => {
    const last = s.asked[p.id] ?? day - 10;
    const turn = p.role === 'friend' ? 0 : 1;
    return (weekly?.id === p.id && weekly.next <= t + 2 * DAY ? 1000 : 0) +
      (turn === (s.count % 2 ? 0 : 1) ? 24 : 0) + Math.min(7, day - last) * 6 +
      (p.favorite ? 9 : 0) + Math.floor(p.like / 15) + (p.bond.regular ? 4 : 0);
  };
  const sorted = r.shuffle(people).sort((a, b) => priority(b) - priority(a));
  for (const person of sorted) {
    const { id, role, bond, intro } = person;
    const routine = weekly?.id === id && bond.regular && weekly.next <= t + 2 * DAY;
    if (weekly?.id === id && bond.regular && !routine) continue;
    if (!routine && (s.asked[id] ?? -10) + (s.pace === 'often' ? 1 : 2) > day) continue;
    if (plans.some(q => q.pal === id || q.social?.others?.includes(id))) continue;
    if (!freeFor(id, t, t + 1) && !intro) continue;
    const topic = s.occasion?.type, close = role !== 'friend' || bond.regular;
    const occasion = topic && !routine && !intro && s.occasion.exclude !== id && (close || !OCCASIONS[topic].private && person.like >= 60) ? topic : null;
    const group = people.filter(o => o.id !== id && !o.intro && (o.role === 'friend') === (role === 'friend') &&
      !plans.some(q => q.pal === o.id || q.social?.others?.includes(o.id)));
    const keys = r.shuffle(Object.keys(OUTINGS)).sort((a, b) =>
      (s.recent.includes(a) - s.recent.includes(b)) * 10 + ((bond.rounds?.[a] || 0) - (bond.rounds?.[b] || 0)));
    const options = [];
    for (const key of intro ? ['picnic'] : routine ? [weekly.do] : keys) {
      if (occasion === 'hospital' && (key === 'catch' || OUTINGS[key].min > 65)) continue;
      if (OUTINGS[key].place === 'home' && (intro || role === 'friend' && !bond.visits)) continue;
      const at = venue(who, key, r);
      if (!at) continue;
      if (routine && canTake(who, id, weekly.next, key)) options.push({ key, at, when: weekly.next });
      else {
        const slots = timesFor(who, { pal: id, do: key }, routine ? weekly.next : t + 160, 3);
        if (slots.length) options.push({ key, at, when: slots[0] });
      }
      if (options.length >= 4) break;
    }
    if (!options.length) continue;
    const { key, at, when } = options.find(q => q.when <= t + 28 * 60) || options[0];
    const others = !intro && !OCCASIONS[occasion]?.private && group.length && (s.count % 3 === 1 || key === 'picnic') ?
      r.shuffle(group).filter(o => (at.bld == null || o.role !== 'friend' || o.bond.visits) && freeFor(o.id, when - 15, when + OUTINGS[key].min + 10)).slice(0, 2).map(o => o.id) : [];
    const q = { id: 'out-' + Math.floor(t) + '-' + ++s.count, pal: id, at, when, do: key, sent: t,
      social: { role, visits: bond.visits, round: bond.rounds?.[key] || 0, regular: !!bond.regular, others } };
    if (intro) { q.intro = 1; s.welcomed = 1; }
    if (routine) { q.weekly = 1; q.changed = when !== weekly.next; weekly.next += 7 * DAY; }
    if (occasion) { q.social.occasion = occasion; delete s.occasion; }
    q.line = words(q, r);
    s.pending = q;
    s.asked[id] = day;
    s.recent = [key, ...s.recent.slice(0, 2)];
    s.last = t;
    s.tryAt = t + 60 * ({ often: 7, normal: 24, quiet: 72 }[s.pace] + r.int(4));
    return q;
  }
  return null;
}
