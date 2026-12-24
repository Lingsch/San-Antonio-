// node twooneoh/test/run.mjs t_journal
export default async ({ ok, I, host, People, T }) => {
  const { saveNote, removeNote, timeline, familyOf, restoreJournals, NOTE_LENGTH, NOTE_LIMIT, MOMENT_LIMIT } = await I('twooneoh/js/journalbook.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const state = host.S, who = 'you', other = 'two', read = (group, query) => timeline(who, group, query);
  const emit = (kind, props = {}) => host.emit(kind, { who, ...props });
  try {
    const m = freshPlayer(), friend = freshPlayer(), p = { id: who, name: 'Lena Torres', person: { name: 'Lena Torres', kin: {} } };
    host.S = { seed: state.seed, players: [p, { id: other, name: 'Guy' }], two: { v: 1, p: { [who]: m, [other]: friend } }, clock: T.at(29, 8) };
    const partner = People.keep('journal.partner', { first: 'Nico', last: 'Luna', age: 30 });
    const child = People.keep('journal.child', { first: 'Sofía', last: 'Torres', age: 7 });
    p.person.kin = { spouse: partner.id, kids: [child.id] };
    m.bg = 'own';
    m.since = 29;
    emit('newlife', { bg: m.bg, home: { d: 'A room in Beacon Hill' } });
    ok('first day remembers the home and the family already there', read('family', 'Beacon Hill')[0]?.detail.includes(child.name) && familyOf(who).length === 2);
    const B = host.S.clock;
    host.S.clock += 15;
    emit('married', { id: partner.id });
    emit('married', { id: partner.id });
    emit('born', { id: child.id, adopted: 1 });
    ok('same-minute family events keep their order and skip repeated callbacks', read().length === 3 && read('family')[0].title === 'Adopted a child' && read('family')[1].detail === partner.name);
    ok('a family search finds names with accents in any order', read('family', 'torres sofia adopted').length === 1);

    host.S.clock += 60;
    const job = { id: 'shop', name: 'West Market', title: 'Cashier', days: 1 };
    emit('hired', { job });
    job.title = 'Manager';
    emit('promoted', { job });
    emit('clockout', { j: job });
    job.days++;
    emit('clockout', { j: job });
    ok('career preserves a former title and skips later ordinary shifts', read('work').length === 3 && read('work', 'cashier').length === 1);
    emit('elected', { area: 'Dignowity Hill', won: false });
    ok('losing an election counts as a loss', read()[0].title === 'Lost the election');
    saveNote(other, 'other player');
    emit('retired', { who: other });
    ok('two players have independent records', read('notes').length === 0 && timeline(other).length === 2);
    const note = '<b>for next year</b>\nLunch at noon';
    ok('notes reject empty and overlong text', !saveNote(who, '  ') && !saveNote(who, 'x'.repeat(NOTE_LENGTH + 1)));
    saveNote(who, note);
    saveNote(who, note);
    emit('newlife', { bg: m.bg });
    const first = read('notes')[0];
    ok('a repeated save keeps literal text and line breaks in one note', read('notes').length === 1 && first?.detail === note);
    host.S.clock += 20;
    ok('an edit keeps the original date', saveNote(who, 'Lunch with Nico', first.id) && read('notes', 'NICO')[0]?.t === first.t && first.t < host.S.clock);
    ok('notes cannot edit or remove automatic milestones', !saveNote(who, 'invalid', read('family')[0].id) && !removeNote(who, read('work')[0].id));

    m.story = { id: 'parts', act: 4, act1: B, act2: B + 1, act3: B + 2, over: null };
    emit('act2', { story: 'parts', act: 4 });
    m.story.over = ++host.S.clock;
    restoreJournals();
    host.S.clock += 5;
    emit('act', { story: 'parts', act: 4, title: 'The last load', line: 'A quiet road home.' });
    restoreJournals();
    const end = read('story')[0];
    ok('Act IV fills in its outcome once even if saved during the closing dialog', read('story').length === 5 && end?.title.includes('The last load') && end.detail === 'A quiet road home.' && end.t === m.story.over);
    host.S.two = JSON.parse(JSON.stringify(host.S.two));
    restoreJournals();
    ok('save and reload preserve note text and outcomes', read('notes')[0].detail === 'Lunch with Nico' && read('story').length === 5);

    host.S.clock += 60;
    host.S.two.p[who] = { ...freshPlayer(), heir: 1 };
    p.person = { name: child.name, kin: { parents: [partner.id] } };
    emit('heir', { from: 'Lena Torres', id: child.id });
    saveNote(who, 'A fresh page');
    ok('an heir can read earlier names, family events and notes', read('notes')[0]?.by === child.name && read('notes')[1]?.by === 'Lena Torres' && read('family')[0]?.detail.includes('Lena Torres') && read('family').length === 4);
    for (let i = 0; i < MOMENT_LIMIT + 8; i++) {
      host.S.clock += 15;
      emit('leased', { home: { id: String(i), area: 'Beacon Hill' } });
    }
    for (let i = 2; i < NOTE_LIMIT; i++) saveNote(who, 'Page ' + i);
    ok('routine changes roll over before family and story milestones', read().length === MOMENT_LIMIT + NOTE_LIMIT && read('family').length === 4 && read('story').length === 5);
    ok('a full journal keeps notes until explicitly removed', !saveNote(who, 'One more') && read('notes').at(-1)?.id === first.id &&
      removeNote(who, first.id) && !removeNote(who, first.id) && saveNote(who, 'One more'));
    host.S.two.p[who] = freshPlayer();
    emit('newlife', { bg: 'own' });
    ok('starting fresh only clears that player’s book', read().length === 1 && timeline(other).length === 2);

    delete host.S.two.journals;
    host.S.two.p[who] = { since: 29, jobs: [{ id: 'c', since: 30, name: 'Corner shop', title: 'Director' }],
      child: { [child.id]: { age0: 7, adopted: 1, t: 30 } }, story: { id: 'parts', act: 2, act1: B + 23, over: null } };
    host.S.two.p[other] = { since: 900 };
    restoreJournals();
    restoreJournals();
    ok('older saves show known days without invented times, previous titles or outcomes',
      read().length === 4 && read().filter(r => r.dayOnly).length === 3 && read('story')[0]?.t === B + 23 &&
      !read('work', 'Director').length && !read('family', 'married').length && !timeline(other).length);
    delete host.S.two.journals;
    host.S.people.love = { [who]: { [partner.id]: { k: 'married', in: 29, wed: 30 } } };
    restoreJournals();
    ok('a dated wedding in an old save can be recovered', read('family', 'married')[0]?.t === T.at(30, 0));
    delete host.S.two.journals;
    Object.assign(host.S.two.p[who], { since: 30, heir: 1 });
    restoreJournals();
    ok('inherited records never fabricate a new wedding or adoption', read('family').length === 1);
  } finally {
    host.S = state;
    People.reset();
  }
};
