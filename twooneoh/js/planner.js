// The Planner app. The phone redraws on incoming messages, so keep the selected
// day and any unsent draft for just the lifetime of this phone window.
import { X, G } from '../../engine/core.js';
import { addIcons } from '../../engine/icons.js';
import { T, DAYS } from '../../people/host.js';
import { $, css, esc, icon } from './ui.js';
import { mine, now, today, tell, placeXZ } from './state.js';
import { storyOf } from './story.js';
import { SCREEN, APPS, btns, go, text } from './phone.js';
import { NOTE_LENGTH, addReminder, alerts, clearReminder, agenda } from './plannerdata.js';

addIcons({ planner: 'M7 2h2v3h6V2h2v3h3q2 0 2 2v13q0 2-2 2H4q-2 0-2-2V7q0-2 2-2h3zM4 10v10h16V10zM7 12h3v3H7zM11 12h3v3h-3zM15 12h3v3h-3zM7 16h3v2H7zM11 16h3v2h-3z' });
if (!APPS.some(a => a[0] === 'planner')) APPS.splice(APPS.findIndex(a => a[0] === 'list') + 1, 0, ['planner', 'Planner', 'planner', '#376777']);

css(`
#phone .planner {--ink:#26585f;--amber:#9a4a24;--accent:#08734b;overflow-wrap:anywhere}
#phone .planner .plNav{display:flex;gap:6px;align-items:center;justify-content:space-between;margin-bottom:6px}
#phone .planner .plNav strong{font-size:15px;line-height:1.2;color:var(--ink)}
#phone .planner .plNav button{padding:0 11px;font-size:14px;white-space:nowrap}
#phone .planner .plDays{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-bottom:4px}
#phone .planner .plDays button{padding:6px 0;border:0;border-radius:11px;color:var(--ink);background:#fffcf4;font:700 12px/1.2 var(--font)}
#phone .planner .plDays b{display:block;font-size:18px;margin:2px 0}
#phone .planner .plDays [aria-pressed=true]{background:var(--ink);color:white}
#phone .planner .plDays span{display:flex;justify-content:center;gap:2px;min-height:5px}
#phone .planner .plDays i{width:5px;height:5px;border-radius:100%;background:currentColor}
#phone .planner .plDays [aria-pressed=true] i{background:#ffce78}
#phone .planner .plEntry{padding:12px 0;width:100%;display:block;background:none;border:0;border-bottom:1px solid #22292c2e;text-align:left;color:inherit;font:inherit}
#phone .planner .plEntry:last-child{border-bottom:0}
#phone .planner .plEntry strong{display:block;line-height:1.3;margin:2px 0}
#phone .planner .plEntry small{display:block;color:#535950;line-height:1.4;font-size:14px}
#phone .planner .plEntry .plTime{color:var(--ink);font-weight:800;font-size:13px}
#phone .planner .plEntry .plDue{color:var(--amber)}
#phone .planner .plRoute{display:flex;float:right;gap:3px;align-items:center;padding:6px;margin-left:6px;background:#fffaf0;border-radius:9px;color:var(--accent);font:bold 13px var(--font)}
#phone .planner .plRoute svg{width:18px;height:18px}
#phone .planner .plEntry .row{margin:7px 0 0}
#phone .planner .plEmpty{padding:18px 2px;font-size:15px;color:#535950}
#phone .plEdit{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#phone .plEdit label{font-size:14px;font-weight:700;color:var(--ink);min-width:0}
#phone .plEdit .plFull,#phone .plEdit .row{grid-column:1/-1}
#phone .plEdit .row{margin:0}
#phone .plEdit input,#phone .plEdit select{display:block;-webkit-user-select:text;user-select:text;margin-top:4px;width:100%;min-width:0;min-height:44px;box-sizing:border-box;color:#22292c;background:#fffcf4;border:1px solid #b8b2a4;border-radius:10px;font:500 16px var(--font);padding:6px}
#phone .plEdit .plError{color:var(--amber);font-size:14px}
#phone .plEdit .plError:empty{display:none}
@media(max-height:480px) and (min-width:680px){
 #phone .plGrid{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
 #phone .plGrid .plDates{position:sticky;top:0}
 #phone .plGrid .plEntry:first-child{padding-top:0}
 #phone .plEdit{grid-template-columns:2fr 1fr 1fr}
 #phone .plEdit .plDay{grid-column:auto}
}
`);

const who = 'you', views = new WeakMap();
const dateOf = d => T.date(T.at(d, 0)).split(', ')[1];
const label = d => d === today() ? 'Today' : d === today() + 1 ? 'Tomorrow' : DAYS[(d - 1) % 7];
const pad = n => String(n).padStart(2, '0');
function draft(day) {
  // Allow a little time for typing, even when opened just before midnight.
  const t = day === today() ? Math.ceil((now() + 30) / 15) * 15 : T.at(day, 9);
  return { day: T.day(t), time: pad(Math.floor(T.hour(t))) + ':' + pad(t % 60), note: '', every: 0 };
}

function edit(el, v, redraw) {
  const d = v.draft;
  const form = $(`<div class="plEdit">
    <label class="plFull">Reminder<input type="text" maxlength="${NOTE_LENGTH}" placeholder="Pick up the dry cleaning" autocomplete="off"></label>
    <label class="plFull plDay">Day<select name="day"></select></label>
    <label>Time<input type="time" step="60"></label>
    <label>Repeat<select name="every"><option value="0">Once</option><option value="1">Daily</option><option value="7">Weekly</option></select></label>
    <div class="plFull plError" role="alert"></div>
  </div>`, el);
  const [note, time] = form.querySelectorAll('input'), [day, every] = form.querySelectorAll('select');
  for (let i = today(); i < today() + 14; i++) day.add(new Option(label(i) + ' · ' + dateOf(i), i));
  note.value = d.note;
  time.value = d.time;
  day.value = Math.max(d.day, today());
  every.value = d.every;
  const read = () => Object.assign(d, { note: note.value, day: +day.value, time: time.value, every: +every.value });
  form.oninput = form.onchange = read;
  const save = () => {
    read();
    const [h, m] = d.time.split(':').map(Number);
    const error = d.time ? addReminder(who, d.note, T.at(d.day, h, m), d.every) : 'Choose a time.';
    if (error) { form.querySelector('.plError').textContent = error; return; }
    v.day = d.day;
    v.draft = null;
    redraw();
  };
  note.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); save(); } };
  btns(form, [
    { t: 'Save reminder', cls: 'pri', fn: save },
    { t: 'Cancel', fn: () => { v.draft = null; redraw(); } }
  ]);
}

function entry(parent, event, redraw) {
  const { t, until, title, detail, reminder, projected, kind, bank, working, at } = event;
  const overdue = (reminder || kind === 'bill') && t <= now();
  const pos = placeXZ(at), route = pos && Number.isFinite(pos.x) && Number.isFinite(pos.z);
  const time = event.allDay ? 'All day' : T.clock(t) + (until ? ' – ' + T.clock(until) : '');
  const state = working ? 'On shift' : kind === 'shift' ? (t <= now() ? 'Started' : 'Work') : reminder ? (overdue ? 'Due' : 'Reminder') : '';
  const stamp = [state, T.day(t) < today() && dateOf(T.day(t)), time, until && T.day(until) > T.day(t) && 'Overnight'].filter(Boolean).join(' · ');
  const story = kind === 'story' || kind === 'yard';
  const link = event.celebration || event.visit || story || bank || route, tag = link ? 'button' : 'div';
  const el = $(`<${tag} class="plEntry">
    ${link ? '<span class="plRoute">' + (event.celebration ? icon('calendar') + ' Dates' : event.visit ? icon('hang') + ' Invites' : story ? icon('book') + ' Story' : bank ? icon('bank') + ' Bank' : icon('map') + ' Map') + '</span>' : ''}
    <small class="plTime${overdue ? ' plDue' : ''}">${esc(stamp)}</small>
    <strong>${esc(title)}</strong><small>${esc(detail || '')}</small>
  </${tag}>`, parent);
  if (event.celebration) el.onclick = () => go('socialDates', event.celebration);
  else if (event.visit) el.onclick = () => go('invites');
  else if (story) el.onclick = () => go('chapter');
  else if (bank) el.onclick = () => go('bank');
  else if (route) el.onclick = () => go('map', { x: pos.x, z: pos.z, n: at.n || title, s: .28 });
  if (reminder) {
    const remove = all => { clearReminder(who, reminder, t, all); redraw(); };
    btns(el, [
      !projected && { t: 'Done', cls: 'pri', icon: 'check', fn: () => remove(false) },
      { t: reminder.every ? 'Stop repeating' : 'Remove', fn: () => remove(true) }
    ]);
  }
}

SCREEN.planner = b => {
  const v = views.get(b) || { day: today() };
  views.set(b, v);
  if (v.day < today() || v.day >= today() + 14) v.day = today();
  const redraw = () => { b.replaceChildren(); b.scrollTop = 0; SCREEN.planner(b); };
  const el = $('<div class="planner"></div>', b);
  if (v.draft) return edit(el, v, redraw);
  const next = v.day >= today() + 7, week = agenda(who, next, storyOf(who));
  const { day, events } = week.find(d => d.day === v.day);
  el.classList.add('plGrid');
  const dates = $('<div class="plDates"></div>', el);
  const nav = $('<div class="plNav"><strong></strong><button class="pbtn"></button></div>', dates);
  nav.firstChild.textContent = label(day) + ' · ' + dateOf(day);
  nav.lastChild.textContent = next ? 'Back to today' : 'Next week';
  nav.lastChild.onclick = () => { v.day = today() + (next ? 0 : 7); redraw(); };
  const strip = $('<div class="plDays"></div>', dates);
  for (const d of week) {
    const t = T.at(d.day, 0), n = d.events.length;
    const tab = $(`<button aria-pressed="${day === d.day}">${DAYS[T.dow(t)].slice(0, 3)}<b>${T.dayOfSeason(t)}</b><span>${'<i></i>'.repeat(Math.min(3, n))}</span></button>`, strip);
    tab.setAttribute('aria-label', T.date(t) + ', ' + n + (n === 1 ? ' entry' : ' entries'));
    tab.onclick = () => { v.day = d.day; redraw(); };
  }
  btns(dates, [{ t: 'Add reminder', cls: 'pri', icon: 'plus', fn: () => { v.draft = draft(day); redraw(); } }]);
  const list = $('<div></div>', el);
  if (!events.length) $('<div class="plEmpty">Nothing scheduled. Tap a day with a dot to see what’s coming up.</div>', list);
  for (const event of events) entry(list, event, redraw);
};

// Use quiet delivery because the standard text toast takes HTML. Keep the
// original note as plain text for Messages and escape it separately for the HUD.
let countdown = 0, lastDay = 0;
export function step(dt) {
  if (X.away || G.menu || (countdown -= dt) > 0) return;
  countdown = .5;
  const due = alerts(who);
  const day = today();
  if (due.length || day !== lastDay) {
    lastDay = day;
    const b = document.querySelector('#phone .plGrid')?.parentElement;
    if (b) { b.replaceChildren(); SCREEN.planner(b); }
  }
  if (!due.length) return;
  const message = due.length === 1 ? due[0].note : due.length + ' reminders due. Open Planner to review them.';
  text(who, '#Planner', message, { quiet: 1 });
  const phone = mine(who).phone;
  if (phone.have && phone.bat > 0) tell('Planner · ' + esc(message));
}
