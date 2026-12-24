// Journal is an ordinary phone app. Incoming texts redraw the phone, so keep unfinished writing with the active life.
import { host, T } from '../../people/host.js';
import { $, css } from './ui.js';
import { APPS, SCREEN } from './phone.js';
import { NOTE_LENGTH, NOTE_LIMIT, familyOf, removeNote, restoreJournals, saveNote, timeline } from './journalbook.js';

APPS.push(['journal', 'Journal', 'book', '#885133']);
export const begin = restoreJournals;
const views = new WeakMap();
const groups = { all: 'All entries', family: 'Family', friends: 'Friends', story: 'Story', work: 'Work', home: 'Home', notes: 'Notes' };
const batch = 20;
const who = 'you';

css(`
#phone .journal{--brown:#804124;--muted:#625f55;overflow-wrap:anywhere;padding:3px 0}
#phone .journal .tools{display:grid;grid-template-columns:1fr auto;gap:7px;margin-bottom:8px}
#phone .journal .tools>*{min-width:0}
#phone .journal input,#phone .journal select,#phone .journal textarea{border:1px solid #cdc2aa;border-radius:12px;background:#fffefa;color:#22292c;min-height:44px;padding:9px 10px;font:500 16px/1.35 var(--font);width:100%;user-select:text;-webkit-user-select:text;touch-action:manipulation}
#phone .journal select{font-weight:800;color:var(--brown)}
#phone .journal .pbtn{min-height:44px;justify-content:center;padding:8px 11px;line-height:1.15;font-size:15px}
#phone .journal .pbtn.pri{background:#754128}
#phone .journal .pbtn.danger{color:#942a20}
#phone .journal .pbtn:disabled{opacity:.55;cursor:default}
#phone .journal .date{font:800 14px/1.3 var(--font);color:var(--brown);margin:16px 0 7px}
#phone .journal article{position:relative;margin:0 0 6px 6px;padding:6px 4px 10px 15px;border-left:2px solid #d6c6a6}
#phone .journal article::before{position:absolute;top:12px;left:-5px;width:8px;height:8px;border-radius:50%;content:'';background:#996346}
#phone .journal article.family::before{background:#a63b58}
#phone .journal article.friends::before{background:#416fa2}
#phone .journal article.story::before{background:#26724a}
#phone .journal article.notes,#phone .journal .kin{margin:6px 0 8px 6px;padding:11px 13px;background:#fffaf0;border-radius:0 12px 12px 0;border-left:2px solid #a76331}
#phone .journal .kin{border-color:#a63b58}
#phone .journal .meta{color:var(--muted);font-size:14px;line-height:1.4}
#phone .journal .heading{display:block;font:700 18px/1.25 Georgia,serif;margin:3px 0}
#phone .journal .detail{white-space:pre-wrap;font:500 16px/1.4 var(--font);user-select:text;-webkit-user-select:text}
#phone .journal .notes .pbtn{margin-top:8px;color:var(--brown)}
#phone .journal .editor textarea{display:block;height:clamp(106px,30vh,220px);resize:none;touch-action:pan-y}
#phone .journal .actions{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;align-items:center}
#phone .journal .actions .pbtn{flex:1 1 auto}
#phone .journal .more{width:100%}
@media (min-height:600px){
 #phone .journal .tools{position:sticky;top:0;z-index:1;background:#f3ecdb;padding:3px 0 8px}
}
@media (max-height:480px){
 #phone .journal .editor textarea{height:clamp(60px,22vh,98px)}
 #phone .journal .actions{margin:5px 0}
 #phone .journal .date{margin-top:8px}
}
@media (max-height:480px) and (min-width:600px){
 #phone .journal .tools{grid-template-columns:1fr auto 1.3fr auto}
}
`);

// All user text, including names carried over from earlier lives, goes through textContent or value.
function label(parent, cls, text) {
  const el = $('<div></div>', parent);
  el.className = cls;
  el.textContent = text;
  return el;
}
function button(parent, text, click, style = '') {
  const el = $('<button type="button" class="pbtn"></button>', parent);
  if (style) el.classList.add(style);
  el.textContent = text;
  el.onclick = click;
  return el;
}

SCREEN.journal = b => {
  const life = host.S.two.p[who];
  if (!views.has(life)) views.set(life, { group: 'all', query: '', oldest: false, limit: batch });
  const view = views.get(life);
  const draw = (focus = false) => {
    b.replaceChildren();
    const page = $('<div class="journal"></div>', b);
    if (view.draft) {
      editor(page, view, draw, focus);
      b.scrollTop = 0;
      return;
    }
    const tools = $('<div class="tools"></div>', page);
    const select = $('<select aria-label="Journal section"></select>', tools);
    for (const [k, name] of Object.entries(groups)) select.add(new Option(name, k));
    select.value = view.group;
    const full = timeline(who, 'notes').length >= NOTE_LIMIT;
    const start = note => {
      view.draft = { id: note?.id ?? null, text: note?.detail || '' };
      draw(true);
    };
    button(tools, full ? 'Notes full' : 'Write note', () => start(), 'pri').disabled = full;
    const find = $('<input type="search" placeholder="Search journal" aria-label="Search this section">', tools);
    find.value = view.query;
    const order = button(tools, view.oldest ? 'Oldest first' : 'Newest first', () => {
      view.oldest = !view.oldest;
      order.textContent = view.oldest ? 'Oldest first' : 'Newest first';
      refresh();
    });
    if (full) label(page, 'meta', 'All ' + NOTE_LIMIT + ' notes are in use. Edit or delete one in Notes.');
    const feed = $('<div></div>', page);
    function render() {
      feed.replaceChildren();
      if (view.group === 'family' && !view.query.trim()) {
        const kin = familyOf(who);
        if (kin.length) {
          const panel = $('<div class="kin"></div>', feed);
          label(panel, 'heading', 'Family today');
          for (const line of kin) label(panel, 'detail', line);
        }
      }
      const rows = timeline(who, view.group, view.query);
      if (view.oldest) rows.reverse();
      if (!rows.length) {
        label(feed, 'meta', view.query.trim() ? 'No entries match that search.' : view.group === 'notes'
          ? 'Use Write note to keep something in your own words.' : 'New milestones will appear here.');
        return;
      }
      let day;
      for (const row of rows.slice(0, view.limit)) {
        if (day !== T.day(row.t)) {
          day = T.day(row.t);
          label(feed, 'date', T.date(row.t) + ' · Year ' + T.year(row.t));
        }
        const entry = $('<article></article>', feed);
        entry.className = row.group;
        label(entry, 'meta', [row.by, row.dayOnly ? '' : T.clock(row.t)].filter(Boolean).join(' · '));
        if (row.group !== 'notes') label(entry, 'heading', row.title);
        if (row.detail) label(entry, 'detail', row.detail);
        if (row.group === 'notes') button(entry, 'Edit note', () => start(row));
      }
      if (rows.length > view.limit) button(feed, 'Show more (' + (rows.length - view.limit) + ')', () => {
        view.limit += batch;
        render();
      }, 'more');
    }
    function refresh() {
      view.limit = batch;
      render();
      b.scrollTop = 0;
    }
    select.onchange = () => { view.group = select.value; refresh(); };
    find.oninput = () => { view.query = find.value; refresh(); };
    render();
    b.scrollTop = 0;
  };
  draw();
};

function editor(page, view, draw, focus) {
  const draft = view.draft;
  const edit = $('<div class="editor"></div>', page);
  const field = $('<textarea rows="4" placeholder="What do you want to remember?" aria-label="Journal note"></textarea>', edit);
  field.maxLength = NOTE_LENGTH;
  field.value = draft.text;
  const actions = $('<div class="actions"></div>', edit);
  const finish = saved => {
    if (saved) Object.assign(view, { group: 'notes', query: '', oldest: false, limit: NOTE_LIMIT });
    view.draft = null;
    draw(true);
  };
  const save = button(actions, 'Save', () => {
    if (saveNote(who, field.value, draft.id)) finish(true);
    else status.textContent = 'Couldn’t save the note. Check its length or make space in Notes.';
  }, 'pri');
  button(actions, 'Cancel', () => finish(false));
  const status = $('<div class="meta" role="status"></div>', edit);
  if (draft.id !== null) {
    const remove = button(actions, 'Delete', () => {
      const confirm = $('<div class="actions"></div>', edit);
      remove.disabled = true;
      status.textContent = 'Delete this note?';
      button(confirm, 'Keep it', () => { confirm.remove(); remove.disabled = false; update(); });
      button(confirm, 'Delete note', () => { removeNote(who, draft.id); finish(false); }, 'danger');
      confirm.scrollIntoView({ block: 'nearest' });
    }, 'danger');
  }
  function update() {
    draft.text = field.value;
    save.disabled = !draft.text.trim() || draft.text.length > NOTE_LENGTH;
    status.textContent = draft.text.length + ' / ' + NOTE_LENGTH;
  }
  field.oninput = () => {
    draft.cursor = field.selectionStart;
    update();
  };
  update();
  if (focus || draft.cursor != null) {
    field.focus();
    const cursor = draft.cursor ?? field.value.length;
    field.setSelectionRange(cursor, cursor);
  }
}
