// The serialized plans list and phone appointment are deliberately different
// objects after a reload. No dangling reminders and no double rewards.
export default async ({ ok, I, host, People, T }) => {
  const { social, nextOffer, pending, timesFor, available, rememberReply } = await I('twooneoh/js/socialdata.js');
  const { visits, valid, cancel, noShow, accept, reschedule, remind, complete, restoreVisits, repeat, hostAvailable } = await I('twooneoh/js/socialplans.js');
  const { agenda } = await I('twooneoh/js/plannerdata.js');
  const { bondSummary, recordApology } = await I('twooneoh/js/circles.js');
  const { timeline } = await I('twooneoh/js/journalbook.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const { meetingPlace } = await I('twooneoh/js/contacts.js');
  const { booked } = await I('twooneoh/js/awaydays.js');
  const old = host.S, w = 'test.book', other = 'friend-seat';
  try {
    const kin = { parents: [], kids: [], sibs: [] }, people = [{ id: w, person: { kin, age: 28 } }, { id: other, person: { kin: {} } }];
    host.S = { seed: 210, clock: T.at(29, 10), players: people, two: { v: 1, opts: {}, p: { [w]: { ...freshPlayer(), bg: 'own', since: 29 }, [other]: freshPlayer() } } };
    People.reset();
    const pal = People.keep('test.parent.plan', { first: 'Lucía', age: 59 }).id;
    kin.parents.push(pal);
    People.feel(pal, { like: 38, trust: 35 }, null, w);
    const m = () => host.S.two.p[w], visible = type => agenda(w).flatMap(day => day.events).filter(e => e.kind === type);
    const reload = () => {
      host.S.two = JSON.parse(JSON.stringify(host.S.two));
      restoreVisits(w);
      restoreVisits(w);
      return visits(w)[0];
    };
    const newOne = (limit = 120) => {
      for (let i = 0; i < limit; i++) {
        const out = nextOffer(w);
        if (out) return out;
        host.S.clock += 60;
      }
      throw Error('Expected another invitation');
    };
    const meet = () => accept(w, newOne());
    const q = newOne();
    ok('an unanswered proposal appears in Planner without blocking work or a calendar skip', !booked(w, 0, Infinity) && !visits(w).length && visible('invitation').length === 1);
    reload();
    ok('a proposal survives saving without the text message', pending(w).id === q.id && !m().phone.msgs?.length);
    const before = People.mind(pal, w).trust;
    const one = accept(w, pending(w));
    ok('accept records one meeting and one no-show timer', !!one && !accept(w, q) && !pending(w) && visits(w).length === 1 && m().plans.length === 2);
    ok('the exact time appears once in Planner and the advance warning stops long skips',
      visible('plan').length === 1 && visible('plan')[0].t === one.when && !visible('invitation').length && booked(w, 0, Infinity)?.t === one.when - 30);
    ok('the meeting cannot overlap another plan, and has an agreed public map point',
      !available(w, one.when + 15, 40) && !!meetingPlace(w, one) && !meetingPlace(other, one));
    const copy = reload();
    ok('duplicate loads leave just the original pair of timers and invalidate the previous screen',
      !valid(w, one) && valid(w, copy) && !cancel(w, one) && m().plans.length === 2);
    const shifted = reschedule(w, copy, timesFor(w, copy)[0]);
    ok('moving a meeting replaces its timers without a cancellation penalty', !!shifted && !valid(w, copy) && !noShow(w, copy.id) &&
      m().plans.length === 2 && People.mind(pal, w).trust === before && visible('plan')[0]?.t === shifted.when);
    ok('giving notice clears both timers and the calendar without losing trust', cancel(w, shifted) &&
      !cancel(w, shifted) && !m().plans.length && !visible('plan').length && People.mind(pal, w).trust === before);
    const missed = meet();
    host.S.clock = missed.when - 30;
    ok('advance warning opens a single routed task', remind(w, missed.id) && !remind(w, missed.id) && m().tasks.filter(t => !t.done).length === 1);
    m().plans = m().plans.filter(q => q.id !== missed.id);
    ok('long calendar skips still stop once the 30-minute notice has fired', booked(w, host.S.clock, host.S.clock + 1440)?.id === missed.id);
    const restored = reload();
    ok('early arrival is not a no-show', !noShow(w, restored.id));
    host.S.clock = restored.when + 55;
    ok('a missed accepted plan removes the task and hurts trust once', noShow(w, restored.id) === restored && !noShow(w, restored.id) &&
      !m().tasks.some(t => !t.done) && !m().plans.length && People.mind(pal, w).trust === before - 8);
    ok('apologies identify the specific plan and recover part of that trust only once',
      !recordApology(w, one) && recordApology(w, restored) && !recordApology(w, restored) && People.mind(pal, w).trust === before - 4);
    const a = meet();
    host.S.clock = a.when + 70;
    a.busy = 1;
    ok('time spent at an activity never triggers its no-show cost', !noShow(w, a.id) && valid(w, a));
    const result = { like: 3, trust: 4, line: 'Saved a blue ticket.', follow: 'I found the other ticket.' };
    const r = complete(w, a, result);
    ok('one visit adds one follow-up, one memory and no duplicate award', r?.visits === 1 && !complete(w, a, result) &&
      m().plans.length === 1 && m().plans[0].k === 'outThanks' && timeline(w, 'family').some(row => row.detail?.includes('blue ticket')));
    const b = meet();
    host.S.clock = b.when;
    const c = complete(w, b, result);
    ok('a second day together unlocks a weekly offer without making an automatic appointment', c?.regular && c.unlocked && repeat(w, social(w).lastVisit) &&
      social(w).weekly.next === b.when + 10080 && !visits(w).length && bondSummary(w, pal).visits === 2);
    const drop = newOne(192), trust = People.mind(pal, w).trust;
    rememberReply(w, drop, 'pass');
    ok('passing costs nothing even with a regular', !visits(w).length && People.mind(pal, w).trust === trust);
    const final = accept(w, newOne(216));
    final.busy = 1;
    const alive = reload();
    ok('a save taken during a conversation leaves the activity playable', valid(w, alive) && !alive.busy);
    host.emit('parted', { who: w, id: pal });
    ok('a separation withdraws that person’s plans without charging the player', !hostAvailable(w, alive) && !social(w).weekly && cancel(w, alive, true) && People.mind(pal, w).trust === trust);
    ok('another player has a separate inbox, calendar and history', !visits(other).length && !pending(other) && !bondSummary(other, pal).visits);
  } finally { host.S = old; People.reset(); }
};
