// Actual visitor schedules, home boundaries, memory, player choice and reloading.
export default async ({ ok, I, host, People, T, C }) => {
  const { DROPINS, dropIn, answerDoor } = await I('twooneoh/js/dropindata.js');
  const { nextOffer, social, rememberReply } = await I('twooneoh/js/socialdata.js');
  const { recordOuting, bondSummary } = await I('twooneoh/js/circles.js');
  const { timeline } = await I('twooneoh/js/journalbook.js');
  const { reset } = await I('twooneoh/js/time.js');
  const { SKILLS } = await I('people/data/skills.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const old = host.S, who = 'test.visit', other = 'test.other';
  const home = { id: 'place', bld: C.id(C.near(0, 0, 15000, t => t === 9)[0]), unit: 1, kind: 'rent' };
  const room = { id: home.bld, unit: 1 }, here = () => room;
  let m, kin, state, relative;
  const clock = (d, h = 12) => { host.S.clock = T.at(d, h); reset(); };
  const start = () => {
    kin = { parents: [], kids: [], sibs: [] };
    m = Object.assign(freshPlayer(), { bg: 'own', home: home.id, homes: [{ ...home }], since: 29 });
    host.S = { seed: 210, players: [{ id: who, person: { age: 36, kin } }, { id: other, person: { age: 35, kin: {} } }],
      two: { v: 1, opts: {}, p: { [who]: m, [other]: JSON.parse(JSON.stringify(m)) } } };
    clock(30);
    People.reset();
    state = People.state();
    relative = People.keep('aunt.visit', { first: 'Paz', age: 60 }).id;
    kin.parents.push(relative);
    People.feel(relative, { like: 35, trust: 30 }, null, who);
  };
  const get = () => dropIn(who, room);
  const respond = (q, v) => answerDoor(who, q, () => v, here);
  try {
    const choices = DROPINS.flatMap(q => q.choices);
    ok('all sixteen drop-in choices practice a skill and have a specific memory', choices.length === 16 &&
      choices.every(c => SKILLS[c.skill] && c.recall && c.reply && c.min <= 20) && new Set(choices.map(c => c.line)).size === choices.length);
    start();
    ok('only at the current apartment and only for the connected player', !dropIn(who, null) &&
      !dropIn(who, { ...room, unit: 2 }) && !dropIn(who, { id: -1 }) && !dropIn(other, room));
    clock(30, 7);
    const early = get();
    clock(30, 20);
    ok('no morning or evening disturbance', !early && !get());
    clock(30);
    m.shift = { start: host.S.clock - 50, end: host.S.clock + 100 };
    ok('a shift blocks an unexpected visit', !get());
    m.shift = null;
    m.jobs.push({ job: 'retail', first: T.at(30, 12.5), shift: { s: 12.5, e: 18, days: [1] } });
    ok('time to get to work stays free', !get());
    m.jobs = [];
    m.plans.push({ t: host.S.clock + 15, title: 'See the mechanic' });
    ok('a reminder blocks the knock', !get());
    m.plans = [{ k: 'kidask', t: host.S.clock + 5 }];
    ok('children’s existing requests take priority', !get());
    m.plans = [];
    m.meets = { x: { pal: relative, when: host.S.clock + 440 } };
    ok('a visitor with plans later won’t ask twice', !get());
    m.meets = {};
    (state.busy ||= {})[relative] = { a: host.S.clock + 15, b: host.S.clock + 60, doing: 'work' };
    ok('a conflict during the visit keeps the guest at work', !get());
    delete state.busy[relative];
    const settings = social(who);
    settings.pace = 'off';
    const off = get();
    settings.pace = 'normal';
    settings.pauseUntil = host.S.clock + 1440;
    const paused = get();
    delete settings.pauseUntil;
    settings.dropins = false;
    const stopped = get();
    settings.dropins = true;
    settings.muted = [relative];
    ok('muting, pausing, turning off invites and disabling visits all work', !off && !paused && !stopped && !get());
    settings.muted = [];
    const q = get();
    ok('a free parent can knock without a phone prompt or an appointment', q?.pal === relative && q === get() &&
      !m.plans.length && !m.circles && !nextOffer(who));
    const trust = People.mind(relative, who).trust, time = host.S.clock;
    ok('closing the window leaves the visitor available', !await respond(q, null) && get() === q && host.S.clock === time);
    m = host.S.two.p[who] = JSON.parse(JSON.stringify(m));
    const loaded = get();
    ok('reload keeps the knock but discards a stale answer', loaded?.id === q.id && loaded.scene === q.scene && !await respond(q, 0));
    ok('another day carries no penalty', (await respond(loaded, 'later'))?.later && !get() &&
      host.S.clock === time && People.mind(relative, who).trust === trust && !m.circles);
    clock(33);
    const second = get();
    host.S.clock += 35;
    ok('ignoring the door costs no trust', !!second && !get() && !await respond(second, 0) && People.mind(relative, who).trust === trust);
    clock(36);
    const q3 = get();
    let resolve;
    const waiting = answerDoor(who, q3, () => new Promise(r => { resolve = r; }), here);
    ok('duplicate taps cannot duplicate the visit', !await respond(q3, 1));
    resolve(0);
    const result = await waiting;
    ok('a short visit advances ten minutes and records a memory in Family', host.S.clock === T.at(36, 12) + 10 &&
      result?.min === 10 && m.skills[result.skill] > 0 && bondSummary(who, relative).visits === 1 &&
      timeline(who, 'family').some(q => q.detail?.includes(result.line)) && !await respond(q3, 0));
    clock(38);
    ok('two full dates go by before the next knock on Regular', !get());
    clock(39);
    const again = get();
    ok('the next visitor remembers your answer and brings a new activity', again?.scene !== q3.scene && again.recall === result.recall);
    ok('a longer visit lasts twenty minutes and grows a relationship', (await respond(again, 1))?.min === 20 &&
      host.S.clock === T.at(39, 12) + 20 && bondSummary(who, relative).regular);
    clock(42);
    const midway = get();
    m.homes[0].unit++;
    ok('a move withdraws an outstanding knock', !!midway && !get() && !await respond(midway, 0));
    start();
    const newcomer = People.keep('guest.visit', { first: 'Mara', age: 38 }).id;
    const co = People.keep('co.visit', { age: 30, first: 'Alma', home: home.bld, unit: home.unit }).id;
    const kid = People.keep('kid.visit', { age: 11, first: 'Jack' }).id;
    kin.parents = [];
    kin.kids = [kid];
    kin.sibs = [co];
    (state.numbers ||= {})[who] = { [newcomer]: 1 };
    for (const id of [newcomer, co, kid]) People.feel(id, { like: 40, trust: 40 }, null, who);
    ok('a new contact, a child and an adult who lives here cannot drop in', !get());
    for (const d of [30, 31]) {
      clock(d);
      recordOuting(who, { id: 'test-' + d, do: 'stroll', pal: newcomer }, { line: 'At the river.' });
    }
    clock(33);
    ok('a trusted friend can visit after two separate days together', get()?.pal === newcomer);
    social(who).muted = [newcomer];
    ok('a mute withdraws the pending knock', !get() && !m.doorVisit);
    start();
    const sent = nextOffer(who);
    ok('an unanswered text invitation takes priority', !!sent && !get());
    // Regular invitations reach people by text or at home on different days.
    const dates = [], texts = [];
    for (let day = 31; day < 52; day++) for (let h = 9; h < 19; h++) {
      clock(day, h);
      const offer = nextOffer(who);
      if (offer) { texts.push(day); rememberReply(who, offer, 'pass'); }
      const atDoor = get();
      if (atDoor) { dates.push(day); await respond(atDoor, 'later'); }
    }
    ok('ordinary daytime play at default settings gets both invitations and spontaneous visits',
      texts.length > 2 && dates.length > 1 && dates.every((d, i) => !i || d - dates[i - 1] >= 3), { dates, texts });
  } finally {
    host.S = old;
    People.reset();
    reset();
  }
};
