// Simulate the in-game dates of spontaneous invitations. These tests leave the
// actual booking to the meeting tests and run without a browser or player input.
export default async ({ ok, I, host, T, People, C }) => {
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const { At } = await I('people/hours.js');
  const { BACKGROUNDS } = await I('people/data/backgrounds.js');
  const { OUTINGS } = await I('twooneoh/js/outingdata.js');
  const { recordOuting } = await I('twooneoh/js/circles.js');
  const { social, candidates, allowed, available, describe, pending, nextOffer, setPace,
    timesFor, stillFits, rememberReply, roleFor, online } = await I('twooneoh/js/socialdata.js');
  const old = host.S, who = 'test.social', other = 'test.second', day = 1440;
  const home = C.id(C.near(0, 0, 15000, t => t === 9)[0]);
  let m, kin, state, numbers, seq = 0;
  const clock = (d, h = 9, min = 0) => host.S.clock = T.at(d, h, min);
  const seat = (id, family) => ({ id, person: { name: 'Vic Soto', age: 40, kin: family } });
  const reset = (bg = 'own') => {
    m = { ...freshPlayer(), bg, since: 29 };
    kin = { sibs: [], kids: [], parents: [] };
    host.S = { seed: 210, players: [seat(who, kin), seat(other, {})],
      two: { v: 1, opts: {}, p: { [who]: m, [other]: { ...freshPlayer(), bg: 'own', since: 29 } } } };
    clock(29);
    People.reset();
    state = People.state();
    numbers = (state.numbers ||= {})[who] = {};
  };
  function add(first, age = 35, extras = {}) {
    const p = People.keep('dates.' + ++seq, { first, last: 'Soto', age, ...extras });
    return p.id;
  }
  function friend(first, age = 32, extras) {
    const id = add(first, age, extras);
    numbers[id] = 1;
    People.feel(id, { like: 40 }, null, who);
    return id;
  }
  const next = () => nextOffer(who);
  const ready = q => q && stillFits(who, q);
  const answer = q => rememberReply(who, q, 'pass');
  try {
    reset();
    const parent = add('Adela', 61), sib = add('Max'), grown = add('Caro', 20), kid = friend('Faye', 12);
    const spouse = add('Rey'), pal = friend('Cam'), blocked = friend('Xavier'), ex = friend('Beto');
    kin.parents.push(parent);
    kin.sibs.push(sib);
    kin.kids.push(kid, grown);
    kin.spouse = spouse;
    (state.love ||= {})[who] = { [ex]: { k: 'ex' } };
    People.feel(blocked, { fear: 95 }, null, who);
    const missing = friend('Leo'), gone = friend('Lee');
    People.change(missing, { gone: 1 });
    People.change(gone, { dead: 1 });
    const held = friend('Ida');
    (state.state ||= {})[held] = { k: 'hospital', t: host.S.clock, for: day };
    const temp = People.keep('in.testvisit', { age: 23 }).id;
    const pool = candidates(who);
    ok('parents, siblings, partner, grown children and friends can initiate without a prior date',
      pool.length === 5 && [[parent, 'parent'], [sib, 'sibling'], [spouse, 'partner'], [grown, 'child'], [pal, 'friend']]
        .every(([id, role]) => pool.some(p => p.id === id && p.role === role)));
    ok('no adult outings for minors, absent, unavailable or frightened contacts, exes, extras or other players',
      [kid, missing, gone, held, ex, blocked, temp, who, other].every(id => !allowed(who, id)));
    ok('relationships and numbers stay with their own player', !candidates(other).length);
    social(who).muted.push(sib);
    ok('a silenced relative leaves the pool', !candidates(who).some(p => p.id === sib));
    const first = next();
    ok('a relative reaches out first with a real free future time and a named venue',
      ready(first) && first.social.role !== 'friend' && first.when >= host.S.clock + 160 &&
      describe(first).includes(first.at.n) && describe(first).includes(T.clock(first.when)));
    ok('an unanswered proposal creates no appointment, task, timer or duplicate', !next() && !m.plans.length &&
      !m.tasks.length && !Object.keys(m.meets || {}).length && pending(who)?.id === first.id);
    m = host.S.two.p[who] = JSON.parse(JSON.stringify(m));
    ok('a save retains an unanswered proposal without replaying it', pending(who)?.id === first.id && !next());
    host.S.clock = first.when;
    ok('an ignored proposal expires without a no-show or loss of standing', !pending(who) &&
      !m.plans.length && !m.circles?.people?.[first.pal]?.missed);
    reset('college');
    People.feel('w:mom_celia', { like: 40 }, null, who);
    People.feel('w:dad_arturo', { like: 40 }, null, who);
    ok('the hardware-store parents also reach out as family in an older save', candidates(who).length === 2 &&
      candidates(who).every(p => p.role === 'parent') && roleFor(other, 'w:mom_celia') === 'friend');

    // The background cast gets the same initial goodwill as in newLife.
    // Nobody has been called, starred, invited or given a new number yet.
    const stranded = [];
    for (const bg of Object.values(BACKGROUNDS)) {
      reset(bg.id);
      for (const k of bg.cast || []) People.feel('w:' + k, { like: 8, trust: 4 }, null, who);
      let opening = null;
      for (let t = T.at(29, 8); t < T.at(32, 8) && !opening; t += 30) {
        host.S.clock = t;
        opening = next();
      }
      if (!ready(opening) || opening.at.bld != null) stranded.push(bg.id);
    }
    ok('every background has a path to a public invitation without sending a message first', !stranded.length, stranded);
    reset();
    clock(29, 7);
    ok('no new invitations before breakfast', !next());
    clock(29, 21);
    ok('no new invitations at night', !next());
    clock(30, 10);
    m.phone.bat = 0;
    ok('a dead phone holds back the first invitation', !next());
    m.phone.bat = 100;
    m.phone.have = 0;
    ok('a missing phone holds back the first invitation', !next());
    m.phone.have = 1;
    m.shift = { start: host.S.clock - 40, end: host.S.clock + 50 };
    ok('the player is left alone on shift', !next());
    m.shift = null;
    const intro = next();
    ok('a custom life with no contacts gets a public neighborhood welcome, never a private address',
      ready(intro) && intro.intro && intro.do === 'picnic' && intro.social.role === 'friend' && !intro.social.others.length &&
      intro.at.bld == null && Number.isFinite(intro.at.x) && Number.isFinite(intro.at.z) && !kin.parents.length && !Object.keys(numbers).length);
    ok('declining the welcome leaves no bill, appointment, obligation or immediate repeat',
      answer(intro) && !answer(intro) && !next() && m.cash === 0 && !m.plans.length && !m.debts.length);
    reset();
    const hostId = friend('Rob', 34, { home, job: 'retail', shift: { s: 9, e: 16, days: [0, 1, 2, 3, 4] } });
    clock(29, 11);
    ok('a working friend waits until off duty before texting', At(hostId).doing === 'work' && !next());
    clock(29, 18);
    const afterWork = next();
    ok('after the shift a friend proposes a public venue and a time outside work',
      ready(afterWork) && afterWork.pal === hostId && afterWork.at.bld == null && At(hostId, afterWork.when).doing !== 'work');
    const free = timesFor(who, { pal: hostId, do: 'breakfast' }, T.at(30, 7), 7);
    ok('a five-day workweek rules out weekday breakfast, including the start of a shift mid-meal',
      free.length && free.every(t => T.dow(t) >= 5));
    const sleep = T.at(30, 2);
    ok('a friend cannot be booked during sleep', At(hostId, sleep).doing === 'sleep' && !stillFits(who, afterWork, sleep));
    (state.busy ||= {})[hostId] = { a: afterWork.when + 20, b: afterWork.when + 40, doing: 'work' };
    ok('a new conflict halfway through the outing invalidates the proposed time', !ready(afterWork));
    delete state.busy[hostId];
    ok('the next suitable slot excludes the original and stays in date order',
      timesFor(who, afterWork).every((t, i, list) => t !== afterWork.when && (i === 0 || t > list[i - 1]) && stillFits(who, afterWork, t)));
    reset();
    const fits = (d, h, len = 50) => available(who, T.at(d, h), len);
    ok('past slots are rejected', !fits(29, 8));
    m.jobs.push({ first: T.at(29, 9), job: 'retail', shift: { s: 9, e: 17, days: [0, 2, 4] } });
    ok('work on either side of the outing includes time to travel', !fits(29, 17.25) && !fits(31, 8) && fits(29, 18) && fits(30, 10));
    m.jobs.push({ first: T.at(29, 22), job: 'retail', shift: { s: 22, e: 6, days: [0] } });
    ok('an overnight second job blocks the next morning', !fits(30, 5.5) && fits(30, 7));
    m.jobs[1].shift.e = 30;
    ok('extended-hour overnight shifts produce the same conflict', !fits(30, 5.5));
    m.jobs = [];
    m.plans.push({ id: 'appointment', title: 'Appointment', k: 'visit', t: T.at(30, 10) });
    ok('one-off appointments block overlapping slots but leave the afternoon clear', !fits(30, 10.5) && fits(30, 15));
    m.plans = [{ id: 'auto', k: 'payday', title: 'Payday', t: T.at(30, 10) }];
    ok('automatic payments do not claim a social time slot', fits(30, 10));
    const lunch = { id: 'pic', do: 'picnic', when: T.at(30, 12), pal: friend('Zoe') };
    m.meets = { pic: lunch };
    ok('an existing meeting blocks a clash, except while moving that meeting',
      !fits(30, 12.25) && available(who, T.at(30, 12.25), 50, lunch.id));
    const second = friend('Claire');
    m.meets.pic.social = { others: [second] };
    ok('people already in a gathering will not invite the player twice', !next());
    m.meets = {};
    const proposal = { pal: lunch.pal, when: lunch.when, do: 'picnic', social: { others: [second] } };
    ok('a second adult can join a group at a mutually free time', online(who, proposal, lunch.when)[0] === second);
    (state.busy ||= {})[second] = { a: lunch.when + 1, b: lunch.when + OUTINGS.picnic.min, doing: 'work' };
    ok('guests are checked again if work comes up', !online(who, proposal, lunch.when).length);

    // A month of game time, crossing the year boundary. Simulate hourly
    // checks and answer each proposal, without forcing any particular venue.
    for (const [pace, hours] of [['often', 7], ['normal', 24], ['quiet', 72]]) {
      reset();
      kin.parents = [add('Paz', 62), add('Joe', 63)];
      kin.sibs = [add('Luz', 38)];
      const friends = [friend('Sid'), friend('Jo'), friend('Harley')];
      const hosts = new Set(), activities = new Set(), delivered = [];
      clock(96);
      setPace(who, pace);
      let clean = true, groups = 0;
      for (let t = T.at(96, 9); t < T.at(126, 9); t += 60) {
        host.S.clock = t;
        const q = next();
        if (!q) continue;
        clean &&= ready(q) && T.hour(t) >= 8.5 && T.hour(t) < 20.75 && (!delivered.length || t - delivered.at(-1) >= hours * 60);
        const ids = [q.pal, ...q.social.others];
        clean &&= q.social.others.length <= 2 && new Set(ids).size === ids.length && ids.every(id => allowed(who, id));
        if (ids.length > 1) groups++;
        hosts.add(q.pal);
        activities.add(q.do);
        delivered.push(t);
        answer(q);
      }
      ok(pace + ' outreach keeps its minimum spacing across the year boundary', clean && delivered.length >= 6, delivered.length);
      ok(pace + ' rotates relatives, friends, activities and group invitations',
        hosts.size >= 4 && friends.some(id => hosts.has(id)) && kin.parents.some(id => hosts.has(id)) && activities.size >= 3 && groups > 0);
    }

    reset();
    const elder = add('Eli', 64);
    kin.parents.push(elder);
    m.home = 'ownhome';
    m.homes.push({ id: m.home, bld: home, unit: 4, kind: 'apartment' });
    const inside = new Set();
    let visit, privateOnly = true;
    for (let d = 29; d < 85; d += 3) {
      clock(d);
      const q = next();
      if (!q) continue;
      if (OUTINGS[q.do].place === 'home') {
        inside.add(q.do);
        visit = q;
        privateOnly &&= q.at.bld === home && q.at.n === 'your place' && !describe(q).includes(String(home));
      }
      answer(q);
    }
    ok('family visits use only the player’s current home and never print an address', privateOnly && inside.size > 0);
    if (visit) {
      host.S.clock = visit.sent;
      m.homes[0].unit = 9;
      ok('changing apartments in the same building retires the old venue', visit.at.unit === 4 && !ready(visit));
      m.homes[0].unit = 4;
      m.homes[0].bld = 123;
    }
    ok('a move invalidates a proposal to meet at the old home', visit && !ready(visit));
    reset();
    const usual = friend('Alba'), routine = social(who);
    for (const d of [29, 36]) {
      clock(d, 11);
      recordOuting(who, { id: 'outing-' + d, pal: usual, do: 'stroll', social: { role: 'friend', others: [] } }, { line: 'A walk.' });
    }
    clock(42, 10);
    friend('Sandy');
    routine.weekly = { id: usual, do: 'stroll', next: T.at(43, 10.5) };
    const weekly = next();
    ok('a weekly tradition takes priority and proposes its agreed time only once', weekly?.weekly && weekly.pal === usual &&
      weekly.do === 'stroll' && weekly.when === T.at(43, 10.5) && routine.weekly.next === T.at(50, 10.5) && !next());
    answer(weekly);
    clock(49, 10);
    const slot = routine.weekly.next;
    m.plans.push({ id: 'later', title: 'Family errand', k: 'family', t: slot });
    const alt = next();
    ok('a weekly invitation can find an alternative if the regular slot filled up',
      alt?.weekly && alt.when > slot && ready(alt) && alt.pal === usual);
    setPace(who, 'off');
    ok('switching off pauses outreach and clears the proposal without a no-show',
      !pending(who) && !m.meets && !m.plans.some(q => q.k === 'standup'));
    host.S.clock += 14 * day;
    ok('no messages accumulate during a long pause', !next());
    setPace(who, 'normal');
    host.S.clock += 60;
    const resumed = next();
    ok('resuming after skipped weeks proposes a single future date', ready(resumed) && resumed.when > host.S.clock && !next());
  } finally {
    host.S = old;
    People.reset();
  }
};
