// Exercise both paths a player can take on the phone, using the actual wallet.
export default async ({ I, ok, T }) => {
  const { mine, plan, two } = await I('twooneoh/js/state.js');
  const { mealsBetween, booked, wakeBy } = await I('twooneoh/js/awaydays.js');
  const who = 'calendar-test', m = mine(who), old = two().opts.prices;
  try {
    m.home = 'room';
    m.homes = [{ id: m.home, kind: 'room' }];
    two().opts.prices = 100;
    for (const n of [1, 3, 7]) {
      m.cash = 100;
      const s = { food: 0 };
      for (let d = 29; d < 29 + n; d++) mealsBetween(who, d, d + 1, s, 0);
      mealsBetween(who, 29 + n, 29 + n, s, 0);
      ok('morning summary bills exactly ' + n + ' day(s) of meals', s.food === n * 10 && m.cash === 100 - s.food);
    }
    m.home = null;
    m.cash = 7;
    const s = { food: 0 };
    const missed = mealsBetween(who, 29, 32, s, 0);
    ok('missed meals and cash survive the final partial day', mealsBetween(who, 32, 32, s, missed) === 2 && m.cash === 0 && s.food === 7);
    const start = T.at(29, 7), early = T.at(31, 5);
    plan(who, { title: 'Bills', k: 'bills', t: T.at(30, 7) });
    plan(who, { title: 'Meet a friend', k: 'meet', t: early });
    ok('wake one hour before an early plan, skipping automatic bills', wakeBy(booked(who, start, T.at(32, 8)).t) === T.at(31, 4));
    ok('a late plan leaves the whole morning free', wakeBy(T.at(32, 15)) === T.at(32, 8));
  } finally {
    delete two().p[who];
    if (old === undefined) delete two().opts.prices; else two().opts.prices = old;
  }
};
