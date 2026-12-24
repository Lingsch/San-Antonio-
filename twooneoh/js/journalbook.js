// Each seat keeps one book across lives. An heir gets a fresh player record, so the book lives beside two.p.
// Only store snapshots. Changing names, jobs or addresses later should leave the old pages alone.
import { host, T } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { BACKGROUNDS } from '../../people/data/backgrounds.js';

export const NOTE_LENGTH = 360, NOTE_LIMIT = 64, MOMENT_LIMIT = 160;
const player = who => host.S.players?.find(p => p.id === who);
const byline = who => {
  const p = player(who);
  return String(p?.person?.name || p?.name || p?.first || '').slice(0, 100);
};
const join = (...parts) => parts.filter(Boolean).join(' · ');
const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const name = id => id && People.get(id)?.name;
const when = day => Number.isInteger(day) && day > 0 && day <= T.day(host.S.clock) ? T.at(day, 0) : null;
const empty = () => ({ next: 1, moments: [], notes: [] });
const current = who => {
  const two = host.S.two;
  if (typeof who !== 'string' || !Object.hasOwn(two?.p || {}, who) || !two.p[who]) return null;
  const books = two.journals ||= {};
  if (!Object.hasOwn(books, who)) {
    books[who] = empty();
    recover(who, books[who], two.p[who]);
  }
  return books[who];
};

export function familyOf(who) {
  const kin = player(who)?.person?.kin || {}, list = [], partners = new Set([kin.spouse]);
  for (const [id, bond] of Object.entries(host.S.people?.love?.[who] || {})) {
    if (['together', 'engaged', 'married'].includes(bond?.k)) partners.add(id);
  }
  for (const [label, ids] of [['Partner', partners], ['Child', kin.kids], ['Parent', kin.parents], ['Sibling', kin.sibs]]) {
    for (const id of ids || []) {
      const n = name(id);
      if (n) list.push(label + ' · ' + n);
    }
  }
  return list;
}

function add(book, who, key, group, title, detail, t = host.S.clock, dayOnly = false) {
  if (!Number.isFinite(t) || t < 0 || t > host.S.clock || book.moments.some(row => row.key === key)) return;
  book.moments.push({ id: book.next++, key, t, dayOnly, by: byline(who), group,
    title: String(title).slice(0, 150), detail: String(detail || '').slice(0, 600) });
  if (book.moments.length > MOMENT_LIMIT) {
    // Routine changes at work or at home roll off first. Keep the handoffs longest.
    const weight = row => row.key.startsWith('heir:') ? 3 :
      row.key.startsWith('outing:') || row.key.startsWith('childtime:') ? 1 :
        row.key.startsWith('friendship:') || row.group === 'family' || row.group === 'story' ? 2 : 1;
    const oldest = book.moments.reduce((a, b) => weight(a) < weight(b) || (weight(a) === weight(b) && a.t <= b.t) ? a : b);
    book.moments.splice(book.moments.indexOf(oldest), 1);
  }
}

function actEnd(book, who, story, act, time, title, line) {
  if (!story || !Number.isInteger(act) || act < 1 || act > 4 || !Number.isFinite(time)) return;
  const key = 'act:' + story + ':' + act + ':' + time;
  const heading = join('Act ' + act + ' complete', title);
  const saved = book.moments.find(row => row.key === key);
  if (!saved) add(book, who, key, 'story', heading, line, time);
  else if (title || line) {
    // The end dialog may be dismissed after a save was made.
    if (title) saved.title = heading.slice(0, 150);
    if (line) saved.detail = String(line).slice(0, 600);
  }
}

function recoverStory(book, who, st) {
  if (!st?.id) return;
  const n = st.act || 1;
  for (let i = 1; i <= 4; i++) actEnd(book, who, st.id, i, i === n ? st.over : st['act' + i]);
}

// Dates recorded as game days stay dates. A current job title, home or spouse need not match an older one.
function recover(who, book, m) {
  const day = (d, key, group, title, detail) => add(book, who, key, group, title, detail, when(d), true);
  if (m.since) day(m.since, 'start', 'family', m.heir ? 'Carried on the family story' : 'First day', !m.heir && BACKGROUNDS[m.bg]?.n);
  // Handoffs can copy a child's record or recreate a spouse's bond on the handoff day.
  const ownDate = d => d && (!m.heir || d > m.since);
  for (const [id, bond] of Object.entries(host.S.people?.love?.[who] || {})) {
    if (ownDate(bond?.in)) day(bond.in, 'movedintogether:' + id, 'family', 'Moved in together', name(id));
    if (ownDate(bond?.wed)) day(bond.wed, 'married:' + id, 'family', 'Got married', name(id));
  }
  for (const [id, c] of Object.entries(m.child || {})) {
    if (ownDate(c?.t) && (c.adopted || c.age0 === 0)) day(c.t, 'born:' + id, 'family', c.adopted ? 'Adopted a child' : 'A baby was born', name(id));
  }
  for (const j of [...(m.past || []), ...(m.jobs || [])]) {
    if (!j?.id) continue;
    day(j.since, 'hired:' + j.id, 'work', 'Took a job', j.name);
    if (j.end) day(j.end, 'left:' + j.id, 'work', j.why === 'fired' ? 'Lost a job' : 'Left a job', j.name);
  }
  recoverStory(book, who, m.story);
}

export function restoreJournals() {
  for (const [who, m] of Object.entries(host.S.two?.p || {})) {
    const book = current(who);
    if (book) recoverStory(book, who, m.story);
  }
}

const family = {
  couple: 'Started seeing each other', movedintogether: 'Moved in together', married: 'Got married',
  parted: 'Went separate ways', grown: 'Turned eighteen', born: 'A baby was born'
};
const work = { hired: 'Took a job', promoted: 'Got a promotion', quit: 'Left a job', fired: 'Lost a job', clockout: 'First shift' };
const homes = { leased: 'Signed a lease', bought: 'Bought a home', evicted: 'Lost a home' };
const events = [...Object.keys(family), ...Object.keys(work), ...Object.keys(homes),
  'newlife', 'heir', 'childtime', 'socialvisit', 'yardvisit', 'act', 'act2', 'pet', 'retired', 'business', 'debtfree', 'elected', 'licensed'];
const started = new WeakSet();

function record(kind, e) {
  const { who, id } = e, m = host.S.two?.p?.[who];
  if (!m || !Object.hasOwn(host.S.two.p, who)) return;
  if (kind === 'newlife') {
    if (started.has(m)) return;
    started.add(m);
    const book = (host.S.two.journals ||= {})[who] = empty();
    add(book, who, 'start', 'family', 'First day', join(BACKGROUNDS[e.bg]?.n, e.home?.d || e.home?.area, ...familyOf(who)));
    return;
  }
  if (kind === 'clockout' && e.j?.days !== 1) return;
  const book = current(who);
  if (!book) return;
  const put = (group, title, detail, ref = id) => add(book, who,
    kind + ':' + Math.floor(host.S.clock) + ':' + String(ref || '').slice(0, 100), group, title, detail);
  if (family[kind]) put('family', e.adopted ? 'Adopted a child' : family[kind], name(id));
  else if (work[kind]) {
    const j = e.job || e.j;
    if (j) put('work', work[kind], join(j.title, j.name), j.id);
  } else if (homes[kind]) put('home', homes[kind], e.home?.d || e.home?.area, e.home?.id);
  else switch (kind) {
    case 'heir': put('family', 'Carried on the family story', join(e.from, byline(who)), id); break;
    case 'pet': put('family', 'Brought a pet home', e.pet?.name, e.pet?.id); break;
    case 'retired': put('work', 'Retired'); break;
    case 'business': put('work', 'Started running a business', e.biz?.name, e.biz?.id || e.biz?.name); break;
    case 'debtfree': put('home', 'Paid off a debt', e.d?.n, e.d?.id || e.d?.n); break;
    case 'licensed': if (e.k === 'pilot') put('work', 'Earned a pilot’s license'); break;
    case 'elected': {
      const office = { council: 'City Council', mayor: 'Mayor', state: 'State office', congress: 'Congress' }[e.k] || e.area;
      put('work', e.won === false || e.won === 0 ? 'Lost the election' : 'Won the election', office, e.k || e.area);
      break;
    }
    case 'childtime': put('family', e.title, join(name(id), e.line)); break;
    case 'socialvisit': {
      const key = (e.milestone ? 'friendship:' : 'outing:') + Math.floor(host.S.clock) + ':' + id;
      add(book, who, key, e.family ? 'family' : 'friends', e.title, e.line);
      break;
    }
    case 'yardvisit': put('work', e.title, e.detail, e.ending); break;
    case 'act2':
      recoverStory(book, who, m.story);
      put('story', 'Act ' + e.act + ' began', '', e.story + ':' + e.act);
      break;
    case 'act': {
      const st = m.story, act = e.act || st?.act || 1;
      const end = st?.id === e.story && ((st.act || 1) === act ? st.over : st['act' + act]);
      actEnd(book, who, e.story, act, end || host.S.clock, e.title, e.line);
      break;
    }
  }
}

for (const kind of events) host.on(kind, e => { if (e?.who) record(kind, e); });

export function timeline(who, group = 'all', query = '') {
  const book = current(who), terms = fold(query).trim().split(/\s+/).filter(Boolean);
  if (!book) return [];
  return book.moments.concat(book.notes)
    .filter(r => {
      if (group !== 'all' && r.group !== group) return false;
      if (!terms.length) return true;
      const line = fold(join(r.by, r.title, r.detail, T.date(r.t), 'Year ' + T.year(r.t)));
      return terms.every(term => line.includes(term));
    })
    .sort((a, b) => b.t - a.t || b.id - a.id);
}

// Keep personal notes out of the automatic eviction queue. A full book never silently drops one.
export function saveNote(who, value, id = null) {
  const book = current(who), detail = String(value ?? '').trim();
  if (!book || !detail || detail.length > NOTE_LENGTH) return false;
  if (id !== null) {
    const note = book.notes.find(row => row.id === id);
    if (!note) return false;
    note.detail = detail;
    return true;
  }
  const t = host.S.clock, by = byline(who), last = book.notes.at(-1);
  if (last?.t === t && last.by === by && last.detail === detail) return true;
  if (book.notes.length >= NOTE_LIMIT) return false;
  book.notes.push({ id: book.next++, t, by, group: 'notes', title: 'Note', detail });
  return true;
}

export function removeNote(who, id) {
  const notes = current(who)?.notes, i = notes?.findIndex(row => row.id === id);
  if (!(i >= 0)) return false;
  notes.splice(i, 1);
  return true;
}
