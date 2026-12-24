export default async ({ ok, I, host, T }) => {
  const { mine, two } = await I('twooneoh/js/state.js');
  const { agenda, addReminder, alerts, clearReminder } = await I('twooneoh/js/plannerdata.js');
  const { booked } = await I('twooneoh/js/awaydays.js');
  const who = 'planner-test', clock = host.S.clock, other = 'planner-other';
  const entries = (kind, next = false) => agenda(who, next).flatMap(d => d.events).filter(e => e.kind === kind);
  try {
    host.S.clock = T.at(1, 7);
    const m = mine(who);
    ok('an older save opens on seven days without adding timers', !m.reminders && agenda(who).length === 7 && !alerts(who).length && !m.reminders);
    ok('next week starts after this week', agenda(who, true)[0].day === 8);
    const christmas = entries('event').find(e => e.title === 'Christmas');
    ok('a holiday includes real event hours and map location', christmas?.t === T.at(3, 17) && christmas.until === T.at(3, 23) && Number.isFinite(christmas.at.x));

    const time = T.at(1, 7, 30);
    ok('empty, expired and malformed reminders are rejected', !!addReminder(who, ' ', time) && !!addReminder(who, 'Book', time - 30) &&
       !!addReminder(who, 'Call', NaN) && !!addReminder(who, 'Pay', time, 3) && !!addReminder(who, 'x'.repeat(81), time));
    ok('set once, daily and weekly reminders at the same minute', !addReminder(who, '  <bread & jam>  ', time) &&
       !addReminder(who, 'Coffee', time, 1) && !addReminder(who, 'Books', time, 7));
    ok('saving the same note twice does not duplicate alerts', !!addReminder(who, 'Coffee', time, 1) && m.reminders.length === 3);
    ok('a recurring series projects to both weeks without growing the save', entries('note').length === 9 && entries('note', true).length === 8 && m.reminders.length === 3);
    ok('an optional note never stops a time skip', !booked(who, 0, T.at(5, 8)) && !m.plans.length);
    host.S.clock = time - .01;
    ok('nothing fires early', !alerts(who).length);
    host.S.clock = time;
    const first = alerts(who);
    ok('one delivery batch retains exact user text', first.length === 3 && first[0].note === '<bread & jam>' && !alerts(who).length);
    ok('reminders are private to the current player', !alerts(other).length && !clearReminder(other, first[0], time, true));
    two().p[who] = JSON.parse(JSON.stringify(m));
    const saved = mine(who), [once, daily, weekly] = saved.reminders;
    ok('a save loaded at the same minute never resends', !alerts(who).length);
    ok('stale clicks from a previous save do nothing', !clearReminder(who, first[0], time));
    ok('Done advances only one occurrence', clearReminder(who, daily, time) && daily.t === T.at(2, 7, 30) && !clearReminder(who, daily, time));
    host.S.clock = T.at(100, 7, 29);
    const later = alerts(who);
    ok('a long skip delivers only the most recent occurrence of each series', later.length === 2 && daily.t === T.at(99, 7, 30) && weekly.t === T.at(99, 7, 30) && !alerts(who).length);
    ok('an overdue one-time note stays actionable', agenda(who)[0].events.some(e => e.reminder === once) && clearReminder(who, once, time));
    host.S.clock++;
    ok('the original wall clock survives a skip', alerts(who)[0] === daily && daily.t === T.at(100, 7, 30));
    ok('stop repeating clears every projection', clearReminder(who, daily, daily.t, true) && !entries('note', true).some(e => e.reminder === daily));
    ok('a weekly completion rolls to the right weekday', clearReminder(who, weekly, weekly.t) && weekly.t === T.at(106, 7, 30));

    host.S.clock = T.at(1, 7);
    saved.reminders = [];
    const job = { id: 'a', bld: 42, firm: 2, title: 'Clerk', job: 'bank', name: 'Branch', first: T.at(1, 9), shift: { days: [0, 1, 2, 3, 4], s: 9, e: 17 } };
    saved.jobs.push(job);
    const shifts = entries('shift');
    ok('real work rules skip closed holidays, retaining multiple days and routing', shifts.map(q => T.day(q.t)).join() === '1,2,4' &&
       shifts[0].at.bld === 42 && shifts[0].at.firm === 2 && shifts[0].until === T.at(1, 17));
    job.done = 1;
    saved.shift = { j: 'a', start: T.at(1, 9), end: T.at(1, 17) };
    host.S.clock = T.at(1, 10);
    ok('the active shift appears once', entries('shift').length === 3 && entries('shift')[0].working);
    saved.shift = null;
    ok('a completed shift disappears', entries('shift')[0].t === T.at(2, 9));
    saved.bills.push({ n: 'Phone', sum: 15, fee: 2, due: T.at(1, 8) }, { n: 'Rent', sum: 80, paid: 1, due: T.at(1, 15) });
    const meet = { k: 'meet', id: 'date', t: T.at(1, 10), when: T.at(1, 10, 30), title: 'A date', at: { x: 2, z: 4, n: 'Cafe' } };
    saved.plans.push(meet, { id: 'hidden', k: 'internal', t: T.at(1, 12) }, { id: 'pay', k: 'payday', t: T.at(2, 14) });
    saved.meets = { date: { ...meet } };
    const plans = entries('plan');
    ok('an appointment uses its real time and address without internal timers or duplicates', plans.length === 1 && plans[0].t === meet.when && plans[0].at.x === 2);
    saved.plans.shift();
    ok('meetings survive the early warning', entries('plan').length === 1);
    ok('scheduled pay and unpaid bills link to the bank, including fees', entries('payday')[0].bank && entries('bill').length === 1 && entries('bill')[0].title.endsWith('$17'));
    host.S.clock = T.at(2, 1);
    ok('yesterday’s outstanding bill stays on today’s agenda', agenda(who)[0].events.some(e => e.kind === 'bill'));
    saved.bills[0].paid = host.S.clock;
    ok('a payment clears immediately', !entries('bill').length);
    saved.jobs = [{ ...job, job: 'kitchen', first: T.at(1, 22), done: 0, shift: { s: 22, e: 30, days: [0, 1] } }];
    ok('a late shift carries across midnight without duplication', agenda(who)[0].events.filter(e => e.kind === 'shift').length === 2 && entries('shift')[0].until === T.at(2, 6));
    const chapter = (await I('twooneoh/js/acts11.js')).ACT4.block;
    const storyDates = () => agenda(who, false, chapter).flatMap(d => d.events).filter(e => e.kind === 'story');
    host.S.clock = T.at(1, 14);
    saved.story = { act: 4, f: {}, open: { d_sale: host.S.clock }, done: {} };
    ok('a Sunday deadline at City Hall shows the last Friday visit', storyDates()[0]?.t === T.at(5, 8) && storyDates()[0]?.until === T.at(5, 18));
    saved.story.off = true;
    ok('suspended stories leave the calendar until resumed', !storyDates().length);
    saved.story.off = false;
    saved.story.open = { d_crew: host.S.clock };
    ok('the last overnight chance carries into the morning', storyDates()[0]?.t === T.at(5, 20) && storyDates()[0]?.until === T.at(6, 6));
    saved.story.over = host.S.clock;
    saved.yard = { ending: 'pay', day: 1 };
    ok('completed story opens the dock on the same day', !storyDates().length && entries('yard')[0]?.t === T.at(1, 7));
    saved.yard.last = 1;
    ok('the next yard shift moves to next week after a visit', !entries('yard').length && entries('yard', true)[0]?.t === T.at(8, 7));
    host.S.clock = T.at(112, 22);
    ok('the week strip rolls cleanly into next year', agenda(who)[1].day === 113 && entries('event').some(e => e.title === 'Christmas'));
  } finally {
    host.S.clock = clock;
    delete two().p[who];
    delete two().p[other];
  }
};
