// Calendar dates follow the 112-day year, independently of the player's aging
// slider. Offsets are zero-based to match the original greeting and gift code.
import { hashOf } from '../../engine/core.js';
import { host, T } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { mine, now, today } from './state.js';
import { candidates, muted } from './socialcontacts.js';
import { allowed } from './circles.js';

const YEAR = 112, SEASON = 28;
const valid = n => Number.isInteger(n) && n >= 0 && n < YEAR;
const seat = who => host.S.players.find(p => p.id === who);
export function ownBirthday(who) {
  const m = mine(who);
  if (valid(m.birthDay)) return m.birthDay;
  // In old saves born was also incremented every time a child was created.
  // Unwind only increments we can identify from that life’s saved child IDs.
  const legacy = m.born, prefix = 'x:' + who + '.c';
  if (Number.isInteger(legacy)) {
    let original = legacy;
    while (original > 0 && m.child?.[prefix + original]) original--;
    if (valid(original) && (original === legacy || original > 0)) return original;
  }
  return ((m.since || 1) + 3 + hashOf(host.S.seed, m.bg, seat(who)?.name || '') % 104) % YEAR;
}
export function nextChildNumber(who) {
  const m = mine(who), made = People.state().made, prefix = 'x:' + who + '.c';
  m.birthDay = ownBirthday(who);
  // Children keep their identity across generations even if the heir has
  // never had a child before. Never replace someone already in the city.
  let n = (m.childNumber || 0) + 1;
  while (made?.[prefix + n] || m.child?.[prefix + n]) n++;
  m.childNumber = n;
  return n;
}
function birthdayOf(who, p) {
  if (valid(p.birthDay)) return p.birthDay;
  const c = mine(who).child?.[p.id];
  if (c?.age0 === 0 && !c.adopted && c.t > 0) return (c.t - 1) % YEAR;
  return hashOf(p.id, 'born') % YEAR;
}
host.on('heir', ({ who, id }) => {
  const p = People.get(id);
  if (p && host.S.two?.p?.[who]) mine(who).birthDay = birthdayOf(who, p);
});

// Inclusive game days. This is a read-only projection, never a reservation.
export function celebrations(who, startDay, endDay, pool) {
  const m = host.S.two?.p?.[who], owner = seat(who);
  if (!m?.bg || !owner || !Number.isSafeInteger(startDay) || !Number.isSafeInteger(endDay) || endDay < startDay) return [];
  const first = Math.max(1, startDay), out = [], seen = new Set([who]);
  const add = (offset, period, event, after = 0) => {
    const begin = Math.max(first, after + 1);
    const next = begin + (offset - (begin - 1) % period + period) % period;
    for (let day = next; day <= endDay; day += period) out.push({ day, ...event });
  };
  add(ownBirthday(who), YEAR, { kind: 'birthday', id: who, name: owner.name || owner.person?.name || 'You',
    title: 'Your birthday', role: 'self', child: false });
  let family = false;
  for (const { id, role } of pool ?? candidates(who)) {
    if (seen.has(id) || muted(who, id) || !allowed(who, id)) continue;
    const p = People.get(id);
    seen.add(id);
    if (role !== 'friend') family = true;
    add(birthdayOf(who, p), YEAR, { kind: 'birthday', id, name: p.name, title: p.name + '’s birthday', role, child: false });
  }
  // Children only appear here for their own parent. This never adds their
  // number to the phone or makes them eligible for an adult activity.
  for (const id of owner.person?.kin?.kids || []) {
    const p = People.get(id), c = m.child?.[id];
    if (!p || seen.has(id) || p.gone || p.dead || !(p.age < 18) || muted(who, id)) continue;
    seen.add(id);
    add(birthdayOf(who, p), YEAR, { kind: 'birthday', id, name: p.name, title: p.first + '’s birthday',
      child: true, role: 'child' }, c?.age0 === 0 && !c.adopted ? c.t : 0);
  }
  if (family) add(13, SEASON, { kind: 'reunion', id: null, name: 'Family', title: 'Family reunion', child: false });
  return out.sort((a, b) => a.day - b.day);
}

const sameBirthday = (msg, id, day) => msg.k === 'birthday' && msg.from === id && T.day(msg.t) === day;
export function birthdaySent(who, id, except) {
  const m = mine(who), day = today();
  if (m.birthdayCards?.day === day && m.birthdayCards.sent.includes(id)) return true;
  // A reply saved before the calendar existed counts as a card too.
  return !!m.phone?.msgs?.some(q => q !== except && sameBirthday(q, id, day) && q.did === 0);
}
function card(event, p) {
  if (event.child) {
    if (p.age < 3) return ['I made a birthday card with a big yellow sun.', p.first + ' pats the sun and folds the card in half.'];
    if (p.age < 8) return ['Happy birthday! What kind of cake would you invent?', 'A layer of cookies and a layer of birthday cake and then more cookies.'];
    if (p.age < 13) return ['I put a list of my favorite things about you inside your birthday card.', 'You forgot that I’m good at keeping secrets. I’m keeping this one.'];
    return ['Happy birthday. I’m proud of who you’re becoming.', 'I put your card in the box where I keep the good stuff.'];
  }
  const lines = {
    parent: ['Happy birthday. I still tell your stories.', 'You’d better be doing the voices. Those took practice.'],
    partner: ['Happy birthday, love. I’m glad we get to grow older together.', 'Keep this message. I want to read it again twenty years from now.'],
    sibling: ['Happy birthday. You can pick the biggest piece this year.', 'I want the corner with the blue frosting. You know the one.'],
    cousin: ['Happy birthday, cuz. Save me a seat at the next family dinner.', 'Right next to me. We’ll get first crack at the tamales.'],
    child: ['Happy birthday. I still remember how you used to sneak a taste of the icing.', 'Still do. Now I get to buy the icing.'],
    friend: ['Happy birthday! I hope you get a little time for yourself today.', 'I’m having coffee on the porch and letting my chores wait. Thanks for remembering.']
  };
  return lines[event.role] || lines.friend;
}

export function greetBirthday(who, id, message = null) {
  if (!id || id === who || birthdaySent(who, id, message)) return null;
  const day = today(), m = mine(who);
  if (message && !sameBirthday(message, id, day)) return null;
  const event = celebrations(who, day, day).find(e => e.id === id);
  if (!event || message && event.child) return null;
  const p = People.get(id), c = m.child?.[id], [note, back] = card(event, p);
  const line = message?.opts?.[0]?.t || note;
  const reply = message ? 'Thanks. I was hoping I’d hear from you today.' : back;
  if (m.birthdayCards?.day !== day) m.birthdayCards = { day, sent: [] };
  m.birthdayCards.sent.push(id);
  for (const msg of m.phone?.msgs || []) if (sameBirthday(msg, id, day) && msg.did === undefined) {
    msg.read = 1;
    delete msg.opts;
  }
  if (event.child && c) c.bond = Math.min(100, (c.bond || 0) + 3);
  People.feel(id, { like: 3, trust: 1 }, 'remembered my birthday', who);
  host.emit('socialvisit', { who, id: 'birthday.' + id, family: event.role !== 'friend',
    title: event.title, line: line + ' ' + reply });
  return { id, name: event.name, line, reply, child: event.child };
}

// A late wake-up or a temporarily flat battery can postpone a greeting.
// Past birthdays never pile up when the player skips several days.
function canWrite(who, earliest) {
  const m = mine(who), s = m.social;
  return T.hour(now()) >= earliest && T.hour(now()) < 21 && !m.jail && !m.shift && m.phone?.have && m.phone.bat > 0 &&
    s?.pace !== 'off' && !(s?.pauseUntil > now());
}
export function birthdayMail(who) {
  const m = mine(who), day = today();
  if (!canWrite(who, 9) || (day - 1) % YEAR !== ownBirthday(who) || m.greeted?.born === day) return [];
  const people = candidates(who);
  if (!people.length) return [];
  const score = p => (p.role === 'friend' ? 0 : 20) + (p.favorite ? 10 : 0) + p.like;
  people.sort((a, b) => score(b) - score(a));
  (m.greeted ||= {}).born = day;
  const p = people[0];
  host.emit('socialvisit', { who, id: 'mybirthday.' + who, family: p.role !== 'friend',
    title: 'My birthday', line: People.name(p.id) + ' remembered my birthday.' });
  return people.slice(0, 2);
}
export function birthdayPrompt(who) {
  const m = mine(who), s = m.social, day = today();
  if (!canWrite(who, 10) || s?.pending || m.greeted?.friendBirthday === day || (day - 1) % YEAR === ownBirthday(who)) return null;
  if (m.phone?.msgs?.some(msg => msg.k === 'birthday' && T.day(msg.t) === day)) return null;
  const list = celebrations(who, day, day);
  const event = list.find(e => e.kind === 'birthday' && !e.child && e.id !== who && !birthdaySent(who, e.id) &&
    People.mind(e.id, who).like > 60 && !s?.festivals?.some(f => f.kind === 'birthday' && f.day === day && f.id === e.id) &&
    !Object.values(m.meets || {}).some(q => q.social?.event === 'birthday' && q.social.honoree === e.id && q.social.day === day));
  if (!event) return null;
  (m.greeted ||= {}).friendBirthday = day;
  return event;
}
