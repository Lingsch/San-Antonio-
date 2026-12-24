// node twooneoh/test/run.mjs t_yardwork
export default async ({ ok, I, host, T }) => {
  const { yardOffer, visitYard } = await I('twooneoh/js/yardwork.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const { reset } = await I('twooneoh/js/time.js');
  const state = host.S, who = 'yard-one', other = 'yard-two', present = () => true;
  const pick = n => () => n;
  const go = (n, here = present) => visitYard(who, pick(n), here);
  const set = (ending, hour = 8, day = 1) => {
    const m = freshPlayer();
    m.yard = { day, ending };
    host.S.two.p[who] = m;
    host.S.clock = T.at(day, hour);
    reset();
    return m;
  };
  const correct = (title, q, answers) => {
    const [a, b] = q.split('<br><br>').pop().match(/[0-9]+/g).map(Number);
    return answers.find(item => Number(item.t.replace(/[^0-9]/g, '')) === a + b).v;
  };
  try {
    host.S = { seed: state.seed, players: [{ id: who }, { id: other }], two: { v: 1, opts: {}, p: {} }, clock: 480 };
    ok('an old save has no yard job or new state on lookup', !yardOffer(who) && !host.S.two.p[who]);
    set('gone');
    ok('the closed yard stays closed', !yardOffer(who) && !await go(1));
    set('press', 6);
    ok('seven is opening time', !await go(1));
    set('co_op', 20);
    ok('no new shifts start at eight at night', !await go(1));
    const m = set('co_op', 7), start = host.S.clock;
    ok('walking away or cancelling consumes neither time nor eligibility', !await go(1, () => false) && !await go(0) &&
      !await go(undefined) && !await go(999) && !m.yard.last && host.S.clock === start);
    m.shift = { j: 'other' };
    ok('the yard cannot double-book an active shift', !await go(1));
    m.shift = null;
    m.needs.food = 16;
    m.needs.company = 14;
    const meal = await go(1);
    ok('a repair earns a shared meal and real woodwork practice', meal?.min === 60 && m.cash === 0 && m.needs.food > 60 &&
       m.needs.company > 35 && m.skills.woodwork > 0 && host.S.clock === start + 60);
    ok('a second click is harmless', !await go(2) && !m.skills.electronics && host.S.clock === start + 60);
    const saved = host.S.two.p[who] = JSON.parse(JSON.stringify(m));
    host.S.clock = T.at(7, 19);
    reset();
    ok('after reload the same seven-day wait applies', yardOffer(who).readyDay === 8 && !await go(2));
    host.S.clock = T.at(8, 7);
    reset();
    const radio = await go(2);
    ok('the exchange reopens the following week with the other repair available', radio?.skill === 'electronics' && saved.skills.electronics > 0 && yardOffer(who).readyDay === 15);

    const crew = set('pay'), peer = host.S.two.p[other] = freshPlayer();
    peer.yard = { day: 1, ending: 'press' };
    let release, question;
    const pending = visitYard(who, (...args) => { question = args; return new Promise(resolve => { release = resolve; }); }, present);
    ok('no overlapping choices can consume a second visit', !await go(1));
    release(correct(...question));
    const dock = await pending;
    ok('a correct tally adds the bonus to the two-hour pay', crew.cash === 108 && dock.bonus === 12 && crew.skills.strength > 0 &&
      crew.stats.earned === 108 && host.S.clock === T.at(1, 10));
    ok('a visit leaves another player’s job, pay and eligibility alone', yardOffer(other).readyDay === 1 && !peer.yard.last && peer.cash === 0);
    const interview = await visitYard(other, pick(2), present);
    ok('Nell pays for a half-hour interview', interview?.sum === 35 && peer.skills.interviewing > 0 && peer.cash === 35 &&
      host.S.clock === T.at(1, 10, 30) && crew.cash === 108);
    const base = set('pay');
    const crewCount = await go(4);
    ok('counting with the crew earns the entire base wage', crewCount.sum === 96 && base.cash === 96 && !crewCount.bonus);
    const office = set('office', 19);
    const clerk = await visitYard(who, correct, present);
    ok('the office bonus and bookkeeping skill apply to a late start', clerk.sum === 125 && office.skills.bookkeeping > 0 &&
      office.cash === 125 && host.S.clock === T.at(1, 21));
    const clerk2 = set('office');
    const wrong = await visitYard(who, (...args) => correct(...args) === 1 ? 2 : 1, present);
    ok('a miscount still pays the $110 base wage', wrong.sum === 110 && clerk2.cash === 110 && !wrong.bonus);
    const original = set('pay');
    const stale = await visitYard(who, () => { set('press'); return 1; }, present);
    ok('reloading mid-choice invalidates the old job', !stale && !original.yard.last && !host.S.two.p[who].yard.last);
    let checks = 0;
    ok('the game checks the player is still there after answering', !await go(1, () => ++checks === 1) && !host.S.two.p[who].yard.last);
    const { timeline } = await I('twooneoh/js/journalbook.js');
    for (const kind of ['press', 'co_op']) {
      const current = set(kind, 12, 29), lines = new Set();
      for (let i = 0; i < 6; i++) {
        host.S.clock = T.at(29 + i * 7, 12);
        reset();
        await go(0);
        const result = await go(1 + i % 2);
        lines.add(result?.line);
      }
      ok(kind + ' has six distinct weekly encounters and skips cancellations', current.yard.visits === 6 && lines.size === 6 && !lines.has(undefined));
      const rows = timeline(who, 'work');
      ok('Journal preserves ' + kind + ' visits and responses', [...lines].every(line => rows.some(row => row.detail?.includes(line))));
    }
  } finally {
    host.S = state;
    reset();
  }
};
