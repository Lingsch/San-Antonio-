// Messages and Invites are two views of the same proposals. Keeping proposals
// outside the rolling message log lets the player answer even a buried text.
import { X, G } from '../../engine/core.js';
import { People } from '../../people/index.js';
import { T, DAYS } from '../../people/host.js';
import { mine, now, today, tell, placeXZ } from './state.js';
import { css, $, esc, icon, Screen } from './ui.js';
import { APPS, SCREEN, btns, head, row, none, go, close, text, reply, onMsg, mark } from './phone.js';
import { celebrations, birthdaySent, greetBirthday } from './celebrations.js';
import { connections } from './neighbors.js';
import { OUTINGS, visitName } from './outingdata.js';
import { allowed, pending, social, setPace, paceNames, nextOffer, muted, timesFor, firstName,
  whenText, stillFits, describe, rememberReply } from './socialdata.js';
import { accept, visits, valid, reschedule, repeat, rememberNumber, restoreVisits } from './socialplans.js';
import { bondSummary, recordApology } from './circles.js';
import { atMeetings, nearVisit, joinVisit, resetVisits, canWait, waitForVisit } from './socialworld.js';

const who = 'you', name = id => People.get(id)?.name || 'Someone';
const sender = q => q.intro ? '#210' : q.pal;
const app = () => go('invites');
const replies = [{ t: 'I’ll be there', v: 'yes' }, { t: 'Another time', v: 'move' }, { t: 'Not this time', v: 'pass' }];
const message = (w, q) => mine(w).phone.msgs?.find(m => m.k === 'outing' && m.offer === q.id);
function deliver(w, q, quiet = false) {
  return text(w, sender(q), describe(q), { k: 'outing', offer: q.id, opts: replies.map(o => ({ ...o })), quiet });
}
if (!APPS.some(a => a[0] === 'invites')) APPS.splice(APPS.findIndex(a => a[0] === 'people') + 1, 0, ['invites', 'Invites', 'hang', '#a64b2e']);
X.inviteBadge = () => pending(who) ? 1 : 0;
X.offerOpen = (w, m) => {
  const q = pending(w);
  return !!q && q.id === m.offer && sender(q) === m.from;
};
onMsg.outing = (w, m, v) => {
  const q = pending(w);
  if (!q || !X.offerOpen(w, m)) return null;
  if (v === 'pass') {
    rememberReply(w, q, v);
    return q.intro ? 'We’ll save a seat for someone else.' : q.social.visits ? 'Another time, then. Good to hear from you.' : 'No trouble. I’ll check in another day.';
  }
  const plan = accept(w, q, v === 'move' ? m.atTime : q.when);
  if (!plan) { delete m.did; return 'Our schedules changed. Let’s find a better time.'; }
  return (q.intro ? firstName(q.pal) + ' will see you there. ' : v === 'move' ? 'That works for me. ' : 'See you there. ') +
    whenText(plan.when) + ' · ' + plan.at.n + '.';
};
function answer(q, choice, when) {
  if (pending(who)?.id !== q.id) { tell('That invitation has passed.'); return app(); }
  const msg = message(who, q) || deliver(who, q, true);
  if (choice !== 2 && !stillFits(who, q, when ?? q.when)) { tell('That time is taken. Try another.'); return app(); }
  msg.read = 1;
  if (choice === 1) {
    msg.atTime = when;
    msg.opts[1].t = 'Could we meet ' + whenText(when).replace(/^Today|^Tomorrow/, t => t.toLowerCase()) + ' instead?';
  }
  reply(who, msg, choice);
  app();
}
function choices(b, q) {
  const fits = stillFits(who, q);
  if (!fits) none(b, 'This time no longer works. Pick another or pass.');
  btns(b, [{ t: 'Accept', icon: 'check', cls: 'pri', off: !fits, fn: () => answer(q, 0) },
    { t: 'Another time', fn: () => go('visitTime', q.id) }, { t: 'Pass', fn: () => answer(q, 2) }]);
}
X.inviteLink = (b, people) => {
  const q = pending(who), plan = visits(who)[0];
  if (!q && !plan && !people) return;
  const title = q ? 'Invitation from ' + (q.intro ? 'the neighborhood' : firstName(q.pal)) : plan ? plan.title : 'Invites';
  const sub = q ? visitName(q) + ' · ' + whenText(q.when) : plan ? whenText(plan.when) : 'Plans, regulars and settings';
  row(b, `${icon('hang')}<div><b>${esc(title)}</b><small>${esc(sub)}</small></div>${icon('calendar')}`, app, 'visitLink');
};
X.inviteThread = (b, id) => {
  const q = pending(who), plan = visits(who).find(p => p.pal === id);
  if (q && sender(q) === id) {
    head(b, visitName(q) + ' · ' + whenText(q.when));
    choices(b, q);
  }
  if (plan) row(b, icon('calendar') + '<div><b>' + esc(plan.title) + '</b><small>' + esc(whenText(plan.when)) + '</small></div>', app);
  if (!id.startsWith('#') && People.get(id)?.age >= 18) {
    const bond = bondSummary(who, id);
    row(b, icon('hang') + '<div><b>Time together</b><small>' + esc(bond.detail || 'Invitations and shared memories') + '</small></div>', () => go('visitPerson', id));
  }
};
function card(b, q, offer) {
  const a = OUTINGS[q.do], m = message(who, q);
  if (offer && m) m.read = 1;
  const party = [name(q.pal), ...q.social.others.map(firstName)].join(', ');
  const label = offer ? q.social.event === 'block' ? 'Your neighborhood' : q.social.event === 'meet' ? 'An introduction' : q.intro ? 'Neighborhood welcome' : q.weekly ? 'Weekly invitation' : 'Invited you' : 'Going';
  const wrap = $('<section class="visitCard ' + (offer ? 'asking' : '') + '"></section>', b);
  const content = $('<div class="visitDetails"></div>', wrap);
  $(`<div class="visitWho"><i>${esc(firstName(q.pal).slice(0, 1))}</i><div><small>${esc(label)}</small><strong>${esc(party)}</strong></div></div>`, content);
  if (offer) $('<p>' + esc(q.line) + '</p>', content);
  const aside = $('<div class="visitWhen"></div>', wrap);
  $(`<strong>${icon(a.icon)}${esc(visitName(q))}</strong>`, aside);
  $('<b>' + esc(whenText(q.when)) + '</b>', aside);
  $(`<span>${esc(q.at.n)} · ${a.min} min · Free</span>`, aside);
  if (offer) choices(wrap, q);
  else {
    const here = nearVisit(q), pos = placeXZ(q.at), windowOpen = now() >= q.when - 30 && now() < q.when + 55;
    const join = here && windowOpen && !mine(who).shift;
    $('<small>Meet on foot from ' + T.clock(q.when - 30) + ' until ' + T.clock(q.when + 55) + '.</small>', aside);
    btns(wrap, [
      canWait(q) && { t: 'Wait here', cls: 'pri', fn: () => { close(); waitForVisit(q); } },
      join && { t: 'Join now', cls: 'pri', fn: () => { close(); joinVisit(q); } },
      pos && { t: 'Map', icon: 'map', cls: join ? '' : 'pri', fn: () => {
        mark(pos.x, pos.z, q.title); go('map', { ...pos, n: q.title, s: .24 });
      } },
      pos && !here && { t: 'Get a ride', fn: () => go('ride', { ...pos, n: q.at.n }) },
      now() < q.when && { t: 'Move', fn: () => go('visitTime', q.id) },
      { t: 'Cancel', fn: () => go('visitCancel', q.id) }
    ]);
  }
}
function top(b, title, label) {
  title(label);
  b.scrollTop = 0;
  return $('<div class="visitPage"></div>', b);
}
const calendar = (span = 27) => celebrations(who, today(), today() + span);
const dateLabel = day => day === today() ? 'Today' : day === today() + 1 ? 'Tomorrow' : T.date(T.at(day, 0));
const badge = e => {
  const badgeDay = ((e.day - 1) % 28) + 1;
  return '<span class="pageDate"><small>' + DAYS[(e.day - 1) % 7].slice(0, 3) + '</small><strong>' + badgeDay + '</strong></span>';
};
const birthday = e => e.kind === 'birthday' && e.id !== who;
function dateTile(parent, e, fn) {
  const sent = birthday(e) && e.day === today() && birthdaySent(who, e.id);
  const hint = sent ? 'Card sent' : birthday(e) && e.day === today() ? 'Send a card' : dateLabel(e.day);
  return row(parent, badge(e) + '<div><b>' + esc(e.title) + '</b><small>' + esc(hint) + '</small></div>' + icon('calendar'), fn, 'celebrationRow');
}
function dateDetail(b, e) {
  const todayOnly = e.day === today(), sent = todayOnly && birthday(e) && birthdaySent(who, e.id);
  const q = [pending(who), ...visits(who)].find(o => o?.social?.event === e.kind && o.social.day === e.day && o.social.honoree === e.id);
  const panel = $('<section class="dateNote"></section>', b);
  $('<small>' + esc(dateLabel(e.day)) + '</small>', panel);
  $('<strong>' + esc(e.title) + '</strong>', panel);
  const sub = e.kind === 'reunion' ? 'Family can invite you to the park on the second Sunday of each season. Nothing is booked until you say yes.' :
    e.id === who ? 'Your friends and family can surprise you with a birthday picnic.' :
    sent ? 'You remembered. Your card is in the Journal.' :
    todayOnly ? e.child ? 'Write a birthday card for your child. It stays in the family.' : 'Send a birthday greeting. You’ll find their reply in Messages.' :
    'Come back on the day to send a birthday card.';
  $('<p>' + sub + '</p>', panel);
  const send = () => {
    const answer = e.day === today() && greetBirthday(who, e.id);
    if (!answer) { tell('This birthday card is no longer available.'); return go('socialDates'); }
    if (answer.child) {
      go('familyCard', { ...answer, day: e.day });
    } else {
      text(who, e.id, answer.line, { me: 1, read: 1, quiet: 1 });
      text(who, e.id, answer.reply, { quiet: 1 });
      go('thread', e.id);
    }
  };
  if (q || todayOnly && birthday(e) && !sent) btns(panel, [
    todayOnly && birthday(e) && !sent && { t: 'Send birthday card', cls: 'pri', fn: send },
    q && { t: 'View invitation', fn: app }
  ]);
}
SCREEN.familyCard = (body, arg, title) => {
  const b = top(body, title, 'Birthday card');
  const card = $('<section class="dateNote familyCard"></section>', b);
  $('<small>' + esc(dateLabel(arg.day)) + '</small>', card);
  $('<strong>For ' + esc(arg.name) + '</strong>', card);
  $('<p>' + esc(arg.line) + '</p>', card);
  $('<p>' + esc(arg.reply) + '</p>', card);
  btns(b, [{ t: 'Journal', fn: () => go('journal') }, { t: 'Back to dates', fn: () => go('socialDates') }]);
};
SCREEN.socialDates = (body, pick, title) => {
  const b = top(body, title, 'Birthdays & reunions');
  const list = calendar(111);
  const current = list.find(e => pick?.id === e.id && pick.day === e.day) || list[0];
  if (!current) return none(b, 'No dates for this year.');
  dateDetail(b, current);
  head(b, 'Year ahead');
  for (const e of list) if (e !== current) dateTile(b, e, () => go('socialDates', e));
};
const sourceText = c => c.via === 'neighbor' ? 'Met at a neighborhood picnic' : 'Introduced by ' + name(c.via);
SCREEN.visitFriends = (body, _, title) => {
  const b = top(body, title, 'Introductions'), list = connections(who);
  if (!list.length) none(b, 'A friend can bring someone along to a picnic. You choose whether to exchange numbers after you meet.');
  for (const c of list) row(b, icon('hang') + '<div><b>' + esc(name(c.id)) + '</b><small>' + esc(sourceText(c)) + '</small></div>', () => go('visitPerson', c.id));
};
SCREEN.invites = (body, arg, title) => {
  const b = top(body, title, 'Invites'), q = pending(who), list = visits(who), s = social(who), last = s.lastVisit;
  if (q) card(b, q, true);
  if (list.length) {
    head(b, 'On your calendar');
    for (const p of list) card(b, p, false);
  }
  if (!q && !list.length) {
    const msg = s.pace === 'off' ? 'Invitations are off. Your existing plans stay on the calendar.' :
      s.pauseUntil > now() ? 'Invitations paused until ' + whenText(s.pauseUntil) + '.' :
      'No plans yet. Friends and family can text you here from 8:30 am to 8:45 pm. You can always pass.';
    none(b, msg);
  }
  btns(b, [{ t: 'Settings', fn: () => go('visitSettings') }, { t: 'Planner', icon: 'calendar', fn: () => go('planner') }]);
  const dates = calendar(111);
  if (dates.length) {
    head(b, 'Birthdays & reunions');
    dateTile(b, dates[0], () => go('socialDates', dates[0]));
  }
  btns(b, [{ t: 'All dates', fn: () => go('socialDates') }, { t: 'Introductions', fn: () => go('visitFriends') }]);
  if (s.weekly) {
    head(b, 'Weekly invitation');
    row(b, `<div><b>${esc(firstName(s.weekly.id))} · ${esc(OUTINGS[s.weekly.do].n)}</b><small>${esc(DAYS[T.dow(s.weekly.next)])}s at ${T.clock(s.weekly.next)} · Confirm each week</small></div>`);
    btns(b, [{ t: 'Stop weekly invites', fn: () => { delete s.weekly; app(); } }]);
  } else if (last && bondSummary(who, last.id).regular && !muted(who, last.id)) {
    head(b, 'Make it a regular thing');
    btns(b, [{ t: 'Weekly ' + OUTINGS[last.do].n.toLowerCase() + ' with ' + firstName(last.id), fn: () => { repeat(who, last); app(); } }]);
  }
  const people = Object.keys(mine(who).circles?.people || {}).filter(id => allowed(who, id) && !mine(who).introductions?.passed.includes(id))
    .map(id => ({ id, ...bondSummary(who, id) })).sort((a, b) => b.awaitingApology - a.awaitingApology || b.lastDay - a.lastDay);
  if (people.length) {
    head(b, 'Time together');
    for (const o of people.slice(0, 12)) row(b, `<div><b>${esc(name(o.id))}</b><small>${esc(o.level + ' · ' + (o.detail || 'View history'))}</small></div>`, () => go('visitPerson', o.id));
  }
};
SCREEN.visitTime = (body, id, title) => {
  const b = top(body, title, 'Another time'), offer = pending(who), fresh = offer?.id === id;
  const q = fresh ? offer : mine(who).meets?.[id];
  if (!q || !fresh && (!valid(who, q) || now() >= q.when)) return none(b, 'That time has passed.');
  head(b, visitName(q) + ' with ' + firstName(q.pal));
  none(b, 'Pick a time you’re both free. The original time stays until you choose.');
  const times = timesFor(who, q).slice(0, 7);
  if (!times.length) none(b, q.social.day ? 'No other times near the celebration.' : 'No openings in the next four days.');
  for (const t of times) {
    const guests = q.social.others.length;
    row(b, `<div><b>${esc(whenText(t))}</b><small>${esc(q.at.n)}${guests ? ' · Other guests may have plans' : ''}</small></div>${icon('calendar')}`, () => {
      if (fresh) return answer(q, 1, t);
      if (reschedule(who, q, t)) text(who, q.pal === q.social.newcomer ? '#210' : q.pal, 'The new time is confirmed. ' + whenText(t) + ' works for me.');
      else tell('That time is no longer available.');
      app();
    });
  }
};
SCREEN.visitCancel = (body, id, title) => {
  const b = top(body, title, 'Cancel plans?'), q = mine(who).meets?.[id];
  if (!valid(who, q)) return none(b, 'That plan has passed.');
  head(b, q.title);
  none(b, whenText(q.when) + ' · ' + (q.when - now() > 180 ? 'There’s still time to give notice.' : 'This is short notice. They may be disappointed.'));
  btns(b, [{ t: 'Keep plans', cls: 'pri', fn: app }, { t: 'Call it off', fn: () => { X.cancelVisit(who, q); app(); } }]);
};
SCREEN.visitPerson = (body, id, title) => {
  const b = top(body, title, firstName(id)), s = social(who), o = bondSummary(who, id), silent = muted(who, id);
  const waiting = mine(who).circles?.people?.[id]?.waiting;
  head(b, name(id));
  const src = connections(who).find(c => c.id === id);
  if (src) none(b, esc(sourceText(src)));
  const day = calendar(111).find(e => e.id === id);
  if (day) dateTile(b, day, () => go('socialDates', day));
  if (o.detail) none(b, o.level + ' · ' + o.detail);
  if (waiting) btns(b, [{ t: 'Apologize for missing our plans', fn: () => {
    if (recordApology(who, { id: waiting, pal: id })) text(who, id, 'Thanks for apologizing. I’d still like to see you.');
    go('visitPerson', id);
  } }]);
  for (const line of o.recent) none(b, line);
  btns(b, [{ t: 'Messages', icon: 'message', fn: () => go('thread', id) }, {
    t: silent ? 'Allow invitations' : 'Mute invitations', fn: () => {
      if (silent) s.muted = s.muted.filter(p => p !== id);
      else {
        s.muted.push(id);
        if (s.pending?.pal === id) delete s.pending;
        if (s.weekly?.id === id) delete s.weekly;
      }
      go('visitPerson', id);
    }
  }]);
};
SCREEN.visitSettings = (body, _, title) => {
  const b = top(body, title, 'Invitation settings'), s = social(who);
  head(b, 'How often people reach out');
  const copy = { often: 'Up to twice a day', normal: 'About every day or two', quiet: 'Every few days', off: 'No new requests' };
  for (const [id, label] of Object.entries(paceNames)) row(b, `<div><b>${label}</b><small>${copy[id]}</small></div>${s.pace === id ? icon('check') : ''}`, () => {
    setPace(who, id); delete s.pauseUntil; go('visitSettings');
  });
  none(b, 'This also sets how often children ask for time at home. Accepted plans stay on your calendar.');
  btns(b, [s.pace !== 'off' && { t: s.pauseUntil > now() ? 'Resume invitations' : 'Pause for two days', fn: () => {
    s.pauseUntil = s.pauseUntil > now() ? 0 : now() + 2880; go('visitSettings');
  } }]);
  head(b, 'Who can reach out');
  const switchRow = (key, label, help) => {
    const live = s[key] !== false;
    const button = row(b, '<div><b>' + label + '</b><small>' + help + '</small></div><b class="settingState">' + (live ? 'On' : 'Off') + '</b>', () => {
      s[key] = !live;
      if (live && key === 'introductions' && s.pending?.social?.newcomer) delete s.pending;
      if (live && key === 'dropins') delete mine(who).doorVisit;
      go('visitSettings');
    });
    button.setAttribute('aria-pressed', String(live));
  };
  switchRow('dropins', 'Visits at home', 'Friends and relatives can knock when you’re free.');
  switchRow('introductions', 'Meet new people', 'Neighborhood picnics and introductions through friends.');
  if (s.muted.length) {
    head(b, 'Muted');
    for (const id of s.muted) row(b, '<b>' + esc(name(id)) + '</b>', () => go('visitPerson', id));
  }
};
let timer = 0;
export function begin() {
  timer = 0;
  resetVisits();
  restoreVisits(who);
}
export function step(dt) {
  if ((timer -= dt) > 0 || !X.live || G.menu || X.away) return;
  timer = .65;
  atMeetings();
  if (Screen.on) return;
  const q = nextOffer(who);
  if (!q) return;
  if (!q.intro) rememberNumber(who, q.pal);
  deliver(who, q);
}
css(`
#phone .celebrationRow{display:flex;gap:12px;align-items:center;background:#fffcf4;padding:9px;border-radius:13px}
#phone .celebrationRow>div{flex:1;text-align:left}
#phone .celebrationRow .pageDate{display:grid;width:47px;overflow:hidden;border-radius:9px;background:#f8e4d4;text-align:center;color:#72341b}
#phone .pageDate small{color:white;background:#974623;font-size:12px;font-weight:bold;margin:0;text-transform:uppercase;letter-spacing:1px;padding:2px}
#phone .pageDate strong{font-size:21px;line-height:1.4}
#phone .dateNote{margin:3px 0 12px;padding:14px 16px;background:#fffcf4;border-radius:12px;border-top:5px solid #a64b2e}
#phone .dateNote strong{display:block;margin-top:4px;font:bold 23px Georgia,serif;color:#623620}
#phone .dateNote small{font-weight:700;color:#286254}
#phone .dateNote p{margin:9px 0 0;font-size:16px;line-height:1.35}
#phone .familyCard p+p{color:#245344;padding:12px 0;border-top:1px solid #c1d7cf}
#phone .it .settingState{padding-left:8px;color:#176b57}
#phone .visitLink{background:#e9d9cd;border:0;border-radius:12px;padding:9px 11px;gap:10px;margin-bottom:8px;color:#69391d}
#phone .visitLink>div{flex:1}
#phone .visitPage{padding:1px 0 16px}
#phone .visitCard{background:#fffcf4;border-radius:14px;border:1px solid #ddd4c0;overflow:hidden;margin:0 0 10px;display:grid;grid-template-columns:1fr}
#phone .visitDetails,#phone .visitWhen{min-width:0;padding:11px 13px;overflow-wrap:anywhere}
#phone .visitWho{display:flex;align-items:center;gap:10px}
#phone .visitWho i{display:grid;place-items:center;flex:none;border-radius:50%;width:38px;height:38px;background:#285952;color:#fff;font:bold 21px Georgia,serif}
#phone .asking .visitWho i{background:#984329}
#phone .visitWho small{font:700 13px var(--font);color:#4d615a}
#phone .visitCard strong{display:block;font:800 18px/1.18 var(--font)}
#phone .visitCard p{font:500 16px/1.3 var(--font);margin:8px 0 0}
#phone .visitWhen{display:grid;gap:5px;align-content:center;background:#d9eee5;color:#1c483f}
#phone .asking .visitWhen{background:#f5e1ce;color:#773820}
#phone .visitWhen strong{display:flex;align-items:center;gap:7px}
#phone .visitWhen svg{width:19px;height:19px}
#phone .visitCard .row{grid-column:1/-1;margin:0;padding:8px}
#phone .visitCard .pbtn{flex:1 0 auto;justify-content:center}
@media(min-width:660px) and (max-height:560px){
 #phone .visitCard{grid-template-columns:1.15fr 1fr}
 #phone .visitDetails,#phone .visitWhen{padding:9px 11px}
}
`);
