// Phone > Lists. Always keep a way back into unanswered story texts, even
// after they have scrolled out of a thread or fallen off the message log.
import { X } from '../../engine/core.js';
import { T } from '../../people/host.js';
import { People } from '../../people/index.js';
import { mine, today, placeXZ, taskOf } from './state.js';
import { $, esc, icon, css } from './ui.js';
import { SCREEN, btns, go, row, head, none, reply, text, mark, close } from './phone.js';
import { storyOf, placeOf, dropStory, advance } from './story.js';
import { YARD } from './acts11.js';
import { yardOffer } from './yardwork.js';
const who = 'you', value = (v, f) => typeof v === 'function' ? v(f) : v;
const date = t => T.date(t) + ' at ' + T.clock(t);
const pending = (st, D) => D.steps.filter(s => st.open[s.id] !== undefined && !st.done[s.id]);
const next = m => m.plans.find(p => p.k === 'act2');
function status(m, D) {
  const st = m.story, live = pending(st, D);
  if (st.off) return 'On hold. Tap to resume.';
  if (st.over) return next(m) ? 'Next act around ' + T.date(next(m).t) : 'Complete. Read the ending.';
  const ask = live.find(s => s.kind === 'text');
  if (ask) return 'Reply to ' + (People.get('w:' + value(ask.who, st.f))?.name || 'a message');
  return live.length ? value(live[0].title, st.f) : 'Waiting to hear back';
}
function yard(b) {
  const offer = yardOffer(who);
  if (!offer) return;
  const at = placeXZ(placeOf(who, YARD)), open = today() >= offer.readyDay;
  head(b, 'Back at the rail yard');
  row(b, `<div><b>${esc(offer.title)}</b><small>${esc(offer.desc)}</small><small>${open ? 'Available today' : 'Back ' + esc(T.date(T.at(offer.readyDay, 7)))} · 7 am to 8 pm · On foot</small></div>${icon('pin')}`, at ? () => {
    mark(at.x, at.z, offer.title);
    go('map', { ...at, n: offer.title, s: .2 });
  } : null);
}
X.storyList = b => {
  const m = mine(who), D = storyOf(who);
  if (D) row(b, `${icon('book')}<div><b>${esc(D.act)} · ${esc(D.n)}</b><small>${esc(status(m, D))}</small></div>`, () => go('chapter'), 'myStory');
  btns(b, [{ t: 'Planner', icon: 'calendar', fn: () => go('planner') }, { t: 'Journal', icon: 'book', fn: () => go('journal') }]);
  yard(b);
};
function question(b, s, st, m) {
  const from = 'w:' + value(s.who, st.f);
  const msg = (m.phone.msgs || []).slice().reverse().find(q => q.from === from && q.k === 'story' && q.step === s.id && q.did === undefined);
  const body = msg?.text || value(s.scene, st.f).map(q => q[1]).join(' ');
  const opts = msg?.opts || value(s.opts, st.f).filter(o => o.if === undefined || o.if).map(o => ({ t: o.t, v: o.v }));
  head(b, People.get(from)?.name || 'Message');
  $('<div class="bub them">' + esc(body) + '</div>', b);
  btns(b, opts.map((q, i) => ({ t: q.t, fn: () => {
    if (m.story !== st || !X.storyAnswer(who, { from, step: s.id })) return;
    const src = msg || text(who, from, body, { opts, k: 'story', step: s.id, quiet: 1 });
    src.read = 1;
    reply(who, src, i);
    if (st.over) close();
    else go('chapter');
  } })));
}
SCREEN.chapter = (b, _, title) => {
  const m = mine(who), st = m.story, D = storyOf(who);
  b.scrollTop = 0;
  title('Your story');
  if (!D) return none(b, 'No story in progress.');
  $('<div class="chapterTitle"><small>' + esc(D.act) + ' · </small>' + esc(D.n) + '</div>', b);
  if (st.over) {
    if (st.lastLine) none(b, st.lastLine);
    if (next(m)) none(b, 'Expect a message around ' + T.date(next(m).t) + '.');
    yard(b);
  } else if (!st.off) {
    const live = pending(st, D);
    if (!live.length) none(b, 'Waiting to hear back. You can go about your day.');
    for (const s of live) {
      if (s.days) head(b, 'By ' + date(st.open[s.id] + s.days * 1440));
      if (s.kind === 'text') { question(b, s, st, m); continue; }
      const k = taskOf(who, 'st_' + s.id), at = placeXZ(k?.at);
      const h = s.hour, time = h && !s.id.startsWith('d_') ? (s.weekday ? 'Weekdays · ' : '') + T.clock(60 * h[0]) + ' to ' + T.clock(60 * h[1]) : '';
      row(b, `<div><b>${esc(value(s.title, st.f))}</b><small>${esc(value(s.d, st.f) || '')}</small><small>${esc(time)}</small></div>${at ? icon('pin') : ''}`, at ? () => {
        m.follow = k.id;
        X.waypoint = null;
        go('map', { ...at, n: k.title, s: .2 });
      } : null);
    }
  } else none(b, 'On hold. Your open deadlines wait until you resume.');
  btns(b, [!st.over && { t: st.off ? 'Resume story' : 'Put story on hold', fn: () => { dropStory(who); advance(who); go('chapter'); } },
    { t: 'Read journal', icon: 'book', fn: () => go('journal') }]);
  const past = D.steps.filter(s => st.done[s.id] && st.done[s.id].v !== 'skipped');
  if (past.length) head(b, 'So far');
  for (const s of past.reverse()) {
    const d = st.done[s.id], answer = (value(s.opts, st.f) || []).find(o => o.v === d.v);
    row(b, `<div><b>${esc(value(s.title, st.f) || 'Message')}</b><small>${esc(date(d.t))} · ${esc(answer?.t || (d.v === 'missed' ? 'Missed' : 'Done'))}</small></div>`);
  }
};
css(`
#phone .myStory{background:#234e46;color:#fffcef;border-radius:12px;margin:3px 0 8px;padding-inline:12px}
#phone .myStory small{color:#d6ece4}
#phone .chapterTitle{font:bold 24px/1.15 Georgia,serif;margin:0 0 8px}
#phone .chapterTitle small{font:700 16px var(--font);color:#9b491e}
#wcard .receipt{background:#fff5d9;color:#29313d;padding:10px 14px;box-shadow:inset 4px 0 #d69d6b;font:600 15px/1.4 ui-monospace,monospace;margin:0 0 7px}
#wcard .receipt header{color:#803929;text-transform:uppercase;letter-spacing:.09em;font-weight:900}
#wcard .receipt table{width:100%;font:inherit;border-collapse:collapse;margin-top:5px}
#wcard .receipt td{border-top:1px dashed #988672;padding:3px 2px}
#wcard .receipt td:first-child{color:#973e28}
#wcard .receipt td:last-child{text-align:right}
@media(max-height:540px){
 #wcard:has(.receipt),#wcard:has(.bt button:nth-child(4)){max-height:calc(96dvh - var(--sb));overflow-y:auto}
 #wcard:has(.receipt) .bt.col{display:grid;grid-template-columns:repeat(3,1fr)}
 #wcard .bt.col:has(button:nth-child(4)){display:grid;grid-template-columns:1fr 1fr}
 #wcard .receipt{font-size:14px;line-height:1.28;padding:6px 12px}
 #wcard .receipt td{padding:1px}
 #wcard .tx{min-height:1.5em}
 #wcard .bt.col .pbtn{min-width:0;white-space:normal}
}
`);
