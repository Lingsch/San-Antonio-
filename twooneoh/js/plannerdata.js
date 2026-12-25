// Personal reminders live alongside the phone, outside the appointments that stop a long skip.
// Keep one occurrence per series in the save. Later dates in the calendar are projections.
import { T } from '../../people/host.js';
import { daysOf } from '../../people/data/calendar.js';
import { areaNamed } from '../../people/area.js';
import { mine, now, today } from './state.js';
import { nextStart, lengthOf } from './work.js';
import { yardOffer } from './yardwork.js';
import { celebrations, birthdaySent } from './celebrations.js';
import { pending } from './socialdata.js';
import { visitName } from './outingdata.js';
import { money } from './money.js';

const DAY = 1440;
export const NOTE_LENGTH = 80;
export function addReminder(who, note, t, every = 0) {
  if (typeof note !== 'string' || !note.trim()) return 'Write a reminder first.';
  if (note.trim().length > NOTE_LENGTH) return 'Keep it to ' + NOTE_LENGTH + ' characters.';
  if (!Number.isSafeInteger(t) || t <= now()) return 'Pick a time still ahead of you.';
  if (![0, 1, 7].includes(every)) return 'Choose once, daily or weekly.';
  const list = mine(who).reminders ||= [];
  if (list.length >= 64) return 'You have 64 reminders. Clear one to make room.';
  if (list.some(r => r.note === note.trim() && r.t === t)) return 'That reminder is already on your calendar.';
  list.push({ note: note.trim(), t, every });
  return '';
}

// Jump straight to the most recent occurrence after sleep, travel, or weeks away.
const current = (r, c) => {
  const period = r.every * DAY;
  return period && r.t <= c ? r.t + Math.floor((c - r.t) / period) * period : r.t;
};
export function alerts(who) {
  const c = now(), due = [];
  for (const r of mine(who).reminders || []) {
    if (r.t > c) continue;
    r.t = current(r, c);
    if (r.alerted === r.t) continue;
    r.alerted = r.t;
    due.push(r);
  }
  return due.sort((a, b) => a.t - b.t);
}

export function clearReminder(who, r, t, all = false) {
  const list = mine(who).reminders, i = list?.indexOf(r) ?? -1;
  if (i < 0) return false;
  if (!all && current(r, now()) !== t) return false;
  if (r.every && !all) r.t = t + r.every * DAY;
  else list.splice(i, 1);
  return true;
}

// Return the week starting today, or the next seven days. Recompute from the
// simulation so paid bills, missed shifts and cancelled meetings cannot linger.
export function agenda(who, next = false, chapter = null) {
  const m = mine(who), c = now(), first = today() + (next ? 7 : 0);
  const week = Array.from({ length: 7 }, (_, i) => ({ day: first + i, events: [] }));
  const start = T.at(first, 0), end = start + 7 * DAY;
  function add(t, entry) {
    if (!Number.isFinite(t) || t >= end) return;
    const d = T.day(t);
    if (d < first && (next || !entry.carry)) return;
    week[Math.max(0, d - first)].events.push({ t, ...entry });
  }

  const st = m.story;
  if (chapter && st && !st.off && !st.over) {
    const val = v => typeof v === 'function' ? v(st.f) : v;
    for (const step of chapter.steps) {
      const began = st.open[step.id];
      if (began === undefined || !step.days || st.done[step.id]) continue;
      const deadline = began + step.days * DAY;
      if (deadline <= c) continue;
      // Calendar days can run out in the middle of a night shift or over a
      // weekend. Mark the last actual window the player can still attend.
      let from = deadline, to = null;
      if (step.kind === 'go' && (step.hour || step.weekday)) {
        const [a, b] = step.hour || [0, 24];
        for (let d = T.day(deadline); d >= T.day(c) - 1; d--) {
          if (step.weekday && T.dow(T.at(d, 0)) >= 5) continue;
          const left = Math.max(T.at(d, a), began), right = Math.min(T.at(d, b), deadline);
          if (right > Math.max(c, left)) { from = left; to = right; break; }
        }
      }
      add(from, { kind: 'story', carry: true, until: to, title: val(step.title) || chapter.n,
        detail: (to ? 'Last visit before deadline' : 'Due') + ' · ' + chapter.n });
    }
  }
  const visit = yardOffer(who);
  if (visit) {
    const day = Math.max(visit.readyDay, today() + (T.hour(c) >= 20 ? 1 : 0));
    add(T.at(day, 7), { kind: 'yard', until: T.at(day, 20), title: visit.title, detail: 'Available · Denver Heights' });
  }
  for (const j of m.jobs) {
    const duration = lengthOf(j);
    if (!(duration > 0)) continue;
    const shift = (t, until, working) => add(t, {
      kind: 'shift', title: j.title, detail: j.name, until, working, carry: until > c,
      at: { bld: j.bld, firm: j.firm || 0, n: j.name }
    });
    const active = m.shift?.j === j.id ? m.shift : null;
    if (active && active.end > c) shift(active.start, active.end, true);
    for (let t = nextStart(j, Math.max(c, start)); t != null && t < end; t = nextStart(j, t + duration)) {
      if (t !== active?.start) shift(t, t + duration, false);
    }
  }
  for (const b of m.bills) if (!b.paid) add(b.due, {
    kind: 'bill', carry: true, bank: true, title: b.n + ' · ' + money(b.sum + (b.fee || 0)),
    detail: b.due <= c ? 'Past due' : 'Payment due'
  });
  // A meeting's timer rings half an hour early. Keep showing the actual appointment
  // even after that timer is removed, until the meeting is resolved.
  for (const e of celebrations(who, first, first + 6)) {
    const action = e.kind === 'reunion' ? 'The second Sunday of the season' : e.id === who ? 'Your day' :
      e.day !== today() ? 'Send a card on the day' : birthdaySent(who, e.id) ? 'Card sent' : 'Send a birthday card';
    add(T.at(e.day, 0), { kind: e.kind, title: e.title, allDay: true, detail: action, celebration: e });
  }
  const offer = pending(who);
  if (offer && offer.when > c) add(offer.when, { kind: 'invitation', title: visitName(offer) + ' · Awaiting reply',
    detail: offer.at.n + ' · No commitment yet', visit: true });
  const plans = new Map(m.plans.map(p => [p.id, p]));
  for (const p of Object.values(m.meets || {})) plans.set(p.id, p);
  for (const p of plans.values()) {
    if (p.over) continue;
    if (p.k === 'payday' && (m.jobs.length || m.past.some(j => j.owed > 0))) {
      add(p.t, { kind: 'payday', title: 'Payday', detail: 'Check your bank', bank: true });
    } else if (p.k === 'act2' && st?.over && !st.off) {
      add(p.t, { kind: 'story', title: 'Next act', detail: 'Watch for a message', allDay: true });
    } else if (p.title) {
      const at = p.at || (p.bld != null ? { bld: p.bld, n: p.place } : p.home && m.homes.find(h => h.id === p.home));
      add(p.when ?? p.t, { kind: 'plan', title: p.title, detail: p.place || p.d, at, carry: p.k === 'meet', visit: !!p.social });
    }
  }
  for (const { day } of week) for (const q of daysOf(day)) {
    const area = q.at && areaNamed(q.at);
    const at = q.xz ? { x: q.xz[0], z: q.xz[1] } : area && { x: area.x, z: area.z };
    add(T.at(day, q.hour?.[0] || 0), {
      kind: 'event', title: q.n, detail: [q.at, q.off && 'Holiday closures', q.line].filter(Boolean).join(' · '),
      at, allDay: !q.hour, until: q.hour && T.at(day, q.hour[1])
    });
  }
  for (const r of m.reminders || []) {
    const t0 = current(r, c);
    for (let t = t0; t < end; t += r.every * DAY) {
      add(t, { kind: 'note', title: r.note, reminder: r, carry: true, projected: t !== t0,
        detail: r.every === 1 ? 'Daily' : r.every === 7 ? 'Weekly' : 'Once' });
      if (!r.every) break;
    }
  }
  for (const day of week) day.events.sort((a, b) => a.t - b.t);
  return week;
}
