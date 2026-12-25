// Full paths from automatic suggestions through the phone/save boundary,
// choice cards, consent and the next day. Uses the real city and clock.
export default async ({ ok, I, host, People, T, C }) => {
  const { nextOffer, pending, social, timesFor, stillFits, candidates, rememberReply } = await I('twooneoh/js/socialdata.js');
  const { visits, accept, reschedule, restoreVisits, complete, noShow } = await I('twooneoh/js/socialplans.js');
  const { connections } = await I('twooneoh/js/neighbors.js');
  const { runOuting } = await I('twooneoh/js/gatherings.js');
  const { visitName, outingFor } = await I('twooneoh/js/outingdata.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const { SKILLS } = await I('people/data/skills.js');
  const { agenda } = await I('twooneoh/js/plannerdata.js');
  const { reset } = await I('twooneoh/js/time.js');
  const old = host.S, w = 'you', home = C.id(C.nearest(-1200, -1800, k => k === 9));
  const clock = (d, h = 9) => { host.S.clock = T.at(d, h); reset(); };
  const m = () => host.S.two.p[w];
  const init = (day = 30) => {
    host.S = { seed: 210, players: [{ id: w, person: { name: 'Ada', age: 34, kin: { parents: [], sibs: [], kids: [] } } }],
      two: { v: 1, opts: {}, p: { [w]: { ...freshPlayer(), bg: 'own', since: 29, birthDay: 79 } } } };
    clock(day);
    People.reset();
    m().homes.push({ id: 'ours', bld: home, unit: 0 });
    m().home = 'ours';
    return host.S.players[0].person.kin;
  };
  const guest = (name, offset = 90) => {
    const id = People.keep('social.' + name, { first: name, age: 44 }).id;
    People.change(id, { birthDay: offset });
    return id;
  };
  const reload = () => {
    host.S = JSON.parse(JSON.stringify(host.S));
    People.reset();
    restoreVisits(w);
    return visits(w)[0];
  };
  const numbers = id => People.state().numbers?.[w]?.[id];
  function next() {
    for (let i = 0; i < 38; i++, host.S.clock += 30) {
      const x = nextOffer(w);
      if (x) return x;
    }
  }
  const participate = async (p, trade = true) => {
    host.S.clock = p.when;
    reset();
    const prompts = [];
    p.busy = 1;
    const result = await runOuting(w, p, (note, line) => {
      prompts.push(line);
      return line.includes('Exchange numbers') && !trade ? 2 : 1;
    });
    return { prompts, result, record: complete(w, p, result) };
  };
  try {
    let scriptsOK = true;
    const scenes = new Set(), endings = new Set();
    for (const event of ['birthday', 'mine', 'reunion', 'block', 'meet']) for (const round of [0, 1]) {
      const s = { event: event === 'mine' ? 'birthday' : event, mine: event === 'mine', round };
      const q = outingFor('picnic', s);
      scenes.add(q.scene.ask);
      for (const c of q.scene.choices) {
        endings.add(c.follow);
        const memory = outingFor('catch', { regular: true, visits: 2, role: 'friend' }, c.line);
        scriptsOK &&= memory.talk.ask.includes(c.memory) && !!SKILLS[c.skill];
      }
      scriptsOK &&= q.talk.choices.every(c => c.like && c.trust && SKILLS[c.skill]);
    }
    ok('ten distinct special picnic scenes provide twenty later callbacks and valid skill practice', scriptsOK && scenes.size === 10 && endings.size === 20);
    let k = init(), pal = guest('Lidia', 30);
    k.parents.push(pal);
    let q = next();
    ok('a parent proposes their own birthday and Planner distinguishes date from invitation', q?.social.event === 'birthday' &&
      q.pal === pal && !q.social.mine && q.social.honoree === pal && T.day(q.when) === 31 &&
      agenda(w)[1].events.some(e => e.kind === 'birthday' && e.celebration.id === pal) &&
      agenda(w)[1].events.some(e => e.kind === 'invitation' && e.title.includes('Birthday picnic')));
    reload();
    const first = accept(w, pending(w)), alt = timesFor(w, first);
    ok('moving a birthday stays within two days of the date', alt.length > 0 && alt.every(t => T.day(t) >= 31 && T.day(t) <= 33) &&
      !stillFits(w, first, T.at(35, 12)) && !reschedule(w, first, T.at(35, 12)));
    const revised = reschedule(w, first, alt[0]), second = reload();
    const done = await participate(second);
    ok('a birthday party survives moving and reloading with a real follow-up', second.id === revised.id &&
      second.title.includes('Birthday picnic') && done.prompts.length === 3 && done.record.visits === 1 && m().plans.some(x => x.line === done.result.follow));
    k = init();
    m().birthDay = 30;
    k.sibs.push(guest('Ann'));
    q = next();
    ok('the player’s birthday has its own invitation and a separate script', q?.social.mine && q.social.honoree === w &&
      q.line.includes('for you') && outingFor('picnic', q.social).scene.ask !== outingFor('picnic', first.social).scene.ask);
    rememberReply(w, q, 'pass');
    clock(31);
    social(w).tryAt = 0;
    ok('passing a birthday never triggers a second invitation for it', nextOffer(w)?.social.event !== 'birthday' && !visits(w).length);
    k = init(40);
    k.sibs.push(guest('Mona'), guest('Jody'), guest('Tom'));
    const friend = guest('Wayne');
    People.feel(friend, { like: 30 }, null, w);
    (People.state().numbers ||= {})[w] = { [friend]: 1 };
    q = next();
    ok('a relative initiates a reunion with available family and no unrelated guests', q?.social.event === 'reunion' &&
      visitName(q) === 'Family reunion' && q.social.day === 42 && q.social.others.length === 2 &&
      [q.pal, ...q.social.others].every(id => k.sibs.includes(id)));
    const party = accept(w, q);
    await participate(party);
    ok('attending creates a separate memory for each family member', k.sibs.every(id => m().circles.people[id]?.visits === 1) && !m().circles.people[friend]);
    init();
    social(w).introductions = false;
    ok('switching introductions off also suppresses the welcome bulletin', !next());
    init();
    const welcome = next(), welcomePlan = accept(w, welcome);
    ok('a public invitation and RSVP do not exchange phone numbers', welcome.intro && !numbers(welcome.pal));
    const justOnce = await participate(welcomePlan, false);
    ok('just for today ends at the picnic without a new number, thread or weekly plan',
      justOnce.prompts.length === 4 && justOnce.result.trade === false && !numbers(welcome.pal) &&
      !m().plans.some(p => p.pal === welcome.pal) && !connections(w).length && !social(w).lastVisit);
    init(35);
    social(w).count = 1;
    q = next();
    ok('a local initiates a public picnic, with a short route and no home number', q?.social.event === 'block' &&
      q.intro && q.at.bld == null && q.social.newcomer === q.pal && !numbers(q.pal));
    accept(w, q);
    const local = reload();
    host.S.clock = local.when;
    let call = 0;
    const before = host.S.clock;
    const nothing = await runOuting(w, local, () => ++call === 4 ? null : 1);
    ok('leaving the final choice spends no time and exchanges no numbers', !nothing && !numbers(local.pal) && before === host.S.clock);
    const shared = await participate(local);
    ok('consent once creates a returning neighbor and stores the introduction', shared.record.traded && numbers(local.pal) &&
      candidates(w).some(p => p.id === local.pal) && connections(w)[0].via === 'neighbor' && !complete(w, local, shared.result));
    init(35);
    social(w).count = 1;
    q = next();
    const missed = accept(w, q);
    host.S.clock = missed.when + 56;
    ok('missing a community event creates no contact and no personal apology prompt', noShow(w, missed.id) && !numbers(q.pal) && !m().circles?.people?.[q.pal]);
    for (const trade of [true, false]) {
      init(35);
      const id = guest('Elise'), person = guest('Fran');
      People.feel(id, { like: 35 }, null, w);
      (People.state().numbers ||= {})[w] = { [id]: 1 };
      (People.state().ties ||= {})[id] = { [person]: 1 };
      q = next();
      ok('a friend introduces a real adult they know at a public venue', q?.social.event === 'meet' &&
        q.social.others[0] === person && q.pal === id && q.social.via === id && !numbers(person));
      accept(w, q);
      const together = reload(), rr = await participate(together, trade);
      ok('a mutual introduction honors the ' + (trade ? 'yes' : 'no') + ' after saving', rr.prompts.length === 4 && !!numbers(person) === trade &&
        (connections(w)[0]?.via === id) === trade && m().circles.people[id]?.visits === 1 && !m().plans.some(p => p.pal === person));
    }
  } finally { host.S = old; People.reset(); }
};
