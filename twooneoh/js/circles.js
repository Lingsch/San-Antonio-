// A relationship belongs to a player and the people in that life. The journal
// keeps the stories when an heir takes over, but the heir starts new friendships.
import { host } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { now, today } from './state.js';
import { shiftAll, need } from './needs.js';

const MAX_PEOPLE = 96, MAX_MEETINGS = 128;
const player = who => host.S.two?.p?.[who];
const label = { parent: 'Parent', sibling: 'Sibling', cousin: 'Cousin', child: 'Adult child', partner: 'Partner', friend: 'Friend' };
const traditions = {
  parent: 'I like having a day when I know I’ll see you. Can we do this again next week?',
  sibling: 'Next week too? I’ll be the one to call this time.',
  cousin: 'If I call you next week, can we do this again? Just us cousins.',
  child: 'Can we keep doing this? I have more to tell you than I can type.',
  partner: 'Let’s keep a little time for the two of us next week.',
  friend: 'Same time next week? I can give you a holler when I know my hours.'
};

const relatives = {
  newintown: { 'w:cousin_beto': 'cousin' },
  college: { 'w:mom_celia': 'parent', 'w:dad_arturo': 'parent' },
  heir: { 'w:brother_rene': 'sibling' },
  rancher: { 'w:sister_ruth': 'sibling' }
};
export function roleFor(who, id, hint) {
  const kin = host.S.players?.find(p => p.id === who)?.person?.kin;
  if (kin?.parents?.includes(id)) return 'parent';
  if (kin?.sibs?.includes(id)) return 'sibling';
  if (kin?.kids?.includes(id)) return 'child';
  const bond = host.S.people?.love?.[who]?.[id]?.k;
  if (kin?.spouse === id || ['married', 'together', 'engaged'].includes(bond)) return 'partner';
  const written = relatives[player(who)?.bg]?.[id];
  if (written) return written;
  // A breakup removes the live bond. Never keep labeling an ex as a partner
  // simply because they were together on the day of the last outing.
  if (hint === 'partner') return 'friend';
  return Object.hasOwn(label, hint) ? hint : 'friend';
}
function adult(who, id) {
  if (!id || id === who || String(id).startsWith('x:in.') || host.S.players?.some(p => p.id === id)) return null;
  const p = People.get(id);
  if (!(p?.age >= 18) || p.dead || p.gone) return null;
  const ps = People.state(), lock = ps.state?.[id];
  if (['hospital', 'jail', 'prison'].includes(lock?.k) && (lock.t || 0) + (lock.for || 1440) > now()) return null;
  if (['divorced', 'ex', 'apart'].includes(ps.love?.[who]?.[id]?.k)) return null;
  return p;
}
export function allowed(who, id) {
  if (!adult(who, id)) return false;
  const m = People.mind(id, who);
  return m.fear < 60 && m.like >= 26;
}

// Read-only even for saves made before there was a social calendar.
export function bondSummary(who, id) {
  const b = player(who)?.circles?.people[id], role = roleFor(who, id, b?.role);
  const visits = b?.visits || 0, days = b?.days || 0, missed = b?.missed || 0;
  const awaitingApology = !!b?.waiting, family = role !== 'friend';
  const regular = days >= 2 && !awaitingApology && allowed(who, id);
  const close = regular && days >= 4 && People.mind(id, who).trust >= 40;
  const level = family ? label[role] : close ? 'Close friend' : regular ? 'Good friend' : 'Friend';
  const count = visits === 1 ? '1 outing' : visits + ' outings';
  const status = awaitingApology ? 'An apology or showing up next time will help.' :
    close ? 'You can count on each other.' : regular ? 'You’ve made a habit of getting together.' :
      visits ? 'Another day together could make this a regular thing.' : '';
  return { role, level, visits, days, missed, awaitingApology, regular, close,
    detail: [visits && count, status].filter(Boolean).join(' · '),
    lastDay: b?.lastDay || 0, lastDo: b?.lastDo || '', lastLine: b?.recent[0] || '',
    recent: [...(b?.recent || [])], rounds: { ...b?.rounds } };
}

// q.id survives save/reload. Only one of attendance, cancellation and a missed
// meeting can close the same plan, even if both the phone and a timer fire.
function claim(who, q) {
  const m = player(who);
  if (!m || !q?.id || !allowed(who, q.pal)) return null;
  const book = m.circles ||= { people: {}, closed: [] };
  if (book.closed.includes(q.id)) return null;
  book.closed.push(q.id);
  if (book.closed.length > MAX_MEETINGS) book.closed.shift();
  return book;
}
function remember(book, who, id, role) {
  const records = book.people;
  if (!records[id]) {
    // Prefer retaining family and regulars over one-time acquaintances.
    const ids = Object.keys(records);
    if (ids.length >= MAX_PEOPLE) {
      const weight = b => (b.role !== 'friend' ? 4 : 0) + (b.waiting ? 2 : 0) + (b.days >= 2 ? 1 : 0);
      const oldest = ids.reduce((a, b) => weight(records[a]) === weight(records[b]) ?
        (records[a].t <= records[b].t ? a : b) : (weight(records[a]) < weight(records[b]) ? a : b));
      delete records[oldest];
    }
    records[id] = { visits: 0, days: 0, missed: 0, recent: [], rounds: {} };
  }
  const b = records[id];
  b.role = roleFor(who, id, role || b.role);
  b.t = now();
  return b;
}

function journal(who, id, role, title, line, milestone = false) {
  host.emit('socialvisit', { who, id, family: role !== 'friend', title, line, milestone });
}

// Each player can benefit once per rolling week, across all hosts. Help goes
// straight to a need and never creates a saleable item or a debt.
function lendHand(who, book, first) {
  if (book.helpDay != null && today() < book.helpDay + 7) return '';
  book.helpDay = today();
  if (need(who, 'food') < 55 || need(who, 'water') < 48) {
    shiftAll(who, { food: 28, water: 24 });
    return first + ' packed an extra bean taco and iced tea for you.';
  }
  if (need(who, 'calm') < 55) {
    shiftAll(who, { calm: 24, company: 12 });
    return first + ' took a seat beside you and listened until you felt better.';
  }
  shiftAll(who, { comfort: 16, purpose: 12 });
  return first + ' brought a second folding chair. You sit in the shade and make plans for the week.';
}

function attend(book, who, id, q, line, result, guest) {
  const b = remember(book, who, id, guest ? null : q.social?.role), day = today();
  const newDay = b.lastDay !== day, repair = !!b.waiting;
  const activity = String(q.do || 'visit').slice(0, 32);
  if (newDay) b.days++;
  // couplesDay checks this date to see how long it has been since you made
  // time for each other. A shared meal counts without any romance points.
  if (b.role === 'partner') (player(who).sweet ||= {})[id] = day;
  b.visits++;
  b.lastDay = day;
  b.lastDo = activity;
  if (/^[a-z][a-z0-9_]*$/.test(activity) && !Object.hasOwn(Object.prototype, activity)) {
    b.rounds[activity] = (b.rounds[activity] || 0) + 1;
  }
  b.recent.unshift(line);
  b.recent.length = Math.min(3, b.recent.length);
  delete b.waiting;
  if (!result.legacy) {
    const trust = guest ? 1 : result.trust ?? 2, like = guest ? 2 : result.like ?? 3;
    const bonus = newDay && b.days >= 2 && !guest ? 1 : 0;
    People.feel(id, { like, trust: trust + bonus + (repair ? 2 : 0) },
      repair ? 'came through after missing our plans' : line.slice(0, 120), who);
  }
  return b;
}

export function recordOuting(who, q, result) {
  const none = () => ({ ...bondSummary(who, q?.pal), unlocked: false, follow: '', help: '', recorded: false });
  if (!result || (q?.date && roleFor(who, q.pal) !== 'partner')) return none();
  const book = claim(who, q);
  if (!book) return none();
  const id = q.pal, p = People.get(id);
  const line = String(result.line || q.title || 'Spent the afternoon together.').slice(0, 250);
  const b = attend(book, who, id, q, line, result, false);
  const names = [p.name];
  for (const other of new Set((q.social?.others || []).slice(0, 8))) {
    if (other === id) continue;
    if (!allowed(who, other)) continue;
    names.push(People.name(other));
    attend(book, who, other, q, line, result, true);
  }
  const summary = bondSummary(who, id);
  // An ordinary outing still counts. Save the first weekly invitation for
  // the host’s next follow-up, which has the actual calendar choices.
  const unlocked = summary.regular && !q.social?.dropin && !result.legacy && !b.began, close = summary.close && !b.close;
  if (unlocked) b.began = true;
  if (close) b.close = true;
  const help = summary.close && !result.legacy ? lendHand(who, book, p.first) : '';
  const milestone = unlocked ? 'We’re making a habit of this.' :
    close ? (b.role === 'friend' ? 'We’ve become close friends.' : 'We’ve grown closer.') : '';
  const title = q.title || 'An outing with ' + p.first;
  journal(who, id, b.role, title, [names.join(', '), line, milestone, help].filter(Boolean).join(' · '), !!milestone);
  const follow = [result.follow, unlocked && traditions[b.role]].filter(Boolean).join(' ');
  return { ...summary, recorded: true, unlocked, follow, help };
}

export function recordMiss(who, q) {
  const book = claim(who, q);
  if (!book) return false;
  const b = remember(book, who, q.pal, q.social?.role);
  b.missed++;
  b.waiting = q.id;
  People.feel(q.pal, { like: -5, trust: -8 }, 'left me waiting', who);
  journal(who, q.pal, b.role, 'Missed a plan', q.title || People.name(q.pal));
  return true;
}

export function recordApology(who, q) {
  const id = q?.pal, b = player(who)?.circles?.people[id];
  if (!q?.id || b?.waiting !== q.id || !adult(who, id) || People.mind(id, who).fear >= 60) return false;
  delete b.waiting;
  People.feel(id, { like: 2, trust: 4 }, 'apologized for leaving me waiting', who);
  journal(who, id, b.role, 'Made an apology', 'I apologized to ' + People.name(id) + ' for missing our plans.');
  return true;
}

export function recordCancel(who, q) {
  const book = claim(who, q);
  if (!book) return false;
  if (q.when - now() <= 180) People.feel(q.pal, { like: -1, trust: -2 }, 'called off our plans at the last minute', who);
  return true;
}
