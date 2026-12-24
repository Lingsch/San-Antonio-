// Shared projects offered at home, including persistence, age transitions,
// stale controls and school/work conflicts.
export default async ({ ok, I, host, T, People, C }) => {
  const { childOffer, shareTime, project } = await I('twooneoh/js/kidtime_data.js');
  const { SKILLS } = await I('people/data/skills.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const { reset } = await I('twooneoh/js/time.js');
  const state = host.S, who = 'test.parent', other = 'test.neighbor';
  const parent = { id: who, person: { age: 31, kin: { kids: [] } } };
  const neighbor = { id: other, person: { age: 43, kin: { kids: [] } } };
  const events = [], unsubscribe = host.on('childtime', e => { if (e.who === who) events.push(e); });
  try {
    const home = { id: 'ourplace', bld: C.id(C.near(0, 0, 15000, t => t === 9)[0]), unit: 0 };
    const room = { id: home.bld, unit: 0 };
    let m = freshPlayer();
    const seat = { bg: 'own', home: home.id, homes: [home], child: {} };
    Object.assign(m, seat);
    const n = Object.assign(freshPlayer(), { ...seat, child: {} });
    host.S = { seed: state.seed, players: [parent, neighbor], two: { v: 1, opts: {}, p: { [who]: m, [other]: n } } };
    const start = (day = 29, hour = 18, min = 0) => { host.S.clock = T.at(day, hour, min); reset(); };
    start();
    const get = () => childOffer(who, room);
    const doIt = (v, offer = get(), present = () => room) => shareTime(who, offer, () => v, present);
    ok('being home without children offers nothing', !get() && !m.nextChildDay);
    const child = (first, age, unit = 0) => {
      const id = People.keep('kidtime.' + first, { age, first, home: home.bld, unit }).id;
      m.child[id] = { bond: 61, school: 55, last: 27 };
      parent.person.kin.kids.push(id);
      return id;
    };
    child('Toddler', 2);
    child('Adult', 18);
    child('OtherUnit', 8, 1);
    ok('toddlers, grown children and children in other units have no request', !get());
    const mira = child('Mira', 8), c = m.child[mira];
    ok('a child reaches out at home while awake', get()?.id === mira && get().band === 1);
    ok('the request stays in the family home', !childOffer(who, null) && !childOffer(who, { id: -1 }) && !childOffer(who, { id: home.bld, unit: 1 }));
    const { insideHome } = await I('twooneoh/js/homes.js');
    const floors = Object.assign([{ rooms: [{ unit: 101 }, { unit: 101 }, { unit: 102 }] },
      { rooms: [{ unit: 201 }, { unit: 202 }] }], { T: { type: 'flats' } });
    const at = (unit, floor = 0) => ({ id: home.bld, room: { unit }, floor, house: { floors } });
    ok('the family prompt stays out of the corridor and neighboring apartments',
      childOffer(who, at(101))?.id === mira && !childOffer(who, at(102)) && !childOffer(who, at()) && !childOffer(who, at(201, 1)));
    ok('tower rooms and numbered household records agree above the ground floor',
      insideHome({ ...home, unit: 3 }, at(202, 1)) && !insideHome({ ...home, unit: 3 }, at(201, 1)));
    n.child[mira] = { ...c };
    ok('sharing a building does not give a neighbor parenting prompts', !childOffer(other, room));
    start(30, 11);
    ok('school takes priority', !get());
    start(30, 20, 19);
    ok('the child will not start a project that runs into bedtime', !get());
    start(30, 3);
    ok('no late-night requests', !get());
    start();
    m.shift = { j: 'work' };
    ok('no interruptions on shift', !get());
    m.shift = null;
    m.social = { pace: 'off' };
    ok('turning off invitations disables home requests too', !get());
    m.social = {};
    m.plans.push({ k: 'kidask', t: host.S.clock + 7 });
    ok('an existing request from family.js takes precedence', !get());
    m.plans.pop();
    m.meets = { reunion: { when: host.S.clock + 22 } };
    ok('the family project waits while a meeting is under way', !get());
    delete m.meets;
    m.jobs = [{ id: 's', job: 'retail', first: T.at(29, 18, 15), shift: { s: 18.25, e: 22, days: [0, 2, 4] } }];
    ok('the family project leaves time for a job', !get());
    m.jobs = [];
    const offer = get(), before = host.S.clock;
    ok('closing the window or leaving before answering keeps the request available',
      !await doIt(undefined) && !await doIt(0, offer, () => null) && get().title === offer.title &&
      !c.atHome && !events.length && host.S.clock === before);
    ok('a parent may defer without a penalty or a lost turn', (await doIt('later'))?.later &&
      c.bond === 61 && c.school === 55 && c.last === 27 && !get() && host.S.clock === before);
    start(30);
    ok('a request cannot repeat the following day', !get());
    start(31);
    const next = get();
    ok('the project waits for the next free day', next?.title === offer.title && !await doIt(1, offer));
    const choice = next.choices[1], startTime = host.S.clock;
    let release;
    const pending = shareTime(who, next, () => new Promise(resolve => { release = resolve; }), () => room);
    ok('a second click cannot double-book a parent', !await doIt(1));
    release(1);
    const visit = await pending;
    ok('the chosen activity spends exactly the advertised time and builds skills for both', visit?.skill === choice.skill &&
      host.S.clock === startTime + choice.min && m.skills[choice.skill] > 0 && c.can[choice.skill] === 2);
    ok('sharing time improves company, bond, and school without money or phone messages',
      m.needs.company > 56 && c.bond === 66 && c.school === 57 && c.last === 31 && m.cash === 0 && !m.phone.msgs?.length);
    ok('the child remembers, and the journal records one family moment', events.length === 1 && events[0].id === mira &&
      events[0].line === choice.line && People.mind(mira, who).why.at(-1)[1] === 'made time for me');
    m = host.S.two.p[who] = JSON.parse(JSON.stringify(m));
    ok('the cooldown survives a save', !get());
    start(33);
    ok('the second session remembers the exact choice after a save', get()?.question.startsWith(choice.next));
    const reprise = get();
    m.child[mira].can[reprise.choices[0].skill] = 44;
    await doIt(0, reprise);
    ok('an inherited skill never drops to the casual practice cap', m.child[mira].can[reprise.choices[0].skill] === 44);
    start(35);
    const jules = child('Jules', 14);
    ok('siblings get a turn and older children have their own projects', get()?.id === jules && get().band === 2);
    await doIt(1);
    start(37);
    ok('the sibling who waited longest asks next', get()?.id === mira);
    const oldOffer = get(), loaded = host.S.two.p[who] = JSON.parse(JSON.stringify(m));
    ok('loading a different record cancels stale choices', !await doIt(0, oldOffer) && loaded.nextChildDay === 37);
    m = loaded;
    m.social = { pace: 'quiet' };
    await doIt('later');
    ok('occasional invitations leave four days between family projects', m.nextChildDay === 41);
    start(41);
    m.social.pace = 'often';
    await doIt('later');
    ok('frequent invitations still stop after one response per day', m.nextChildDay === 42 && !get());
    const all = new Set(), distinct = new Set(), calls = new Set();
    let valid = true;
    for (const age of [3, 6, 11]) {
      for (let turn = 0; turn < 8; turn += 2) {
        const band = project(age, mira).band, first = project(age, mira, { band, turn });
        all.add(first.title);
        calls.add(first.call);
        for (let answer = 0; answer < 2; answer++) {
          const second = project(age, mira, { band, turn: turn + 1, answer });
          all.add(second.title);
          calls.add(second.call);
          valid &&= second.question.startsWith(first.choices[answer].next);
          for (const q of [...first.choices, ...second.choices]) {
            valid &&= !!SKILLS[q.skill] && q.min >= 10 && q.min <= 30 && !!q.line;
            distinct.add(q.line);
          }
        }
      }
    }
    ok('24 encounters and 48 outcomes resolve to skills and remember previous choices', all.size === 24 && distinct.size === 48 && valid);
    ok('all activities have short, distinct child requests', calls.size === 24 && [...calls].every(q => q.length < 25));
    ok('aging starts an appropriate new project and ends requests at eighteen',
      project(11, mira, { band: 1, turn: 1, answer: 0 }).turn === 0 && !project(18, mira));
  } finally {
    unsubscribe();
    host.S = state;
    People.reset();
    reset();
  }
};
