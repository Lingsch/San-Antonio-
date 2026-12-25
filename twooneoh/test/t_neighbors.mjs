// node twooneoh/test/run.mjs t_neighbors
export default async ({ ok, I, host, People, C, T }) => {
  const { connections, neighborFor, neighborhoodSpot, introductionFor, canConnect, connect, decline } = await I('twooneoh/js/neighbors.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const { candidates } = await I('twooneoh/js/socialcontacts.js');
  const { timeline } = await I('twooneoh/js/journalbook.js');
  const { contacts } = await I('twooneoh/js/contacts.js');
  const { recordOuting } = await I('twooneoh/js/circles.js');
  const save = host.S, who = 'you', other = 'you2', kind = 'neighbor';
  const m = () => host.S.two.p[who], seat = who => ({ id: who, person: { age: 29, kin: { kids: [] } } });
  const number = id => People.state().numbers?.[who]?.[id];
  const guest = (first, age = 37, extra = {}) => People.keep('next.' + first, { age, first, last: 'Mata', ...extra }).id;
  const reload = () => { host.S = JSON.parse(JSON.stringify(host.S)); People.reset(); };
  let newNumbers = 0;
  const off = host.on('number', e => { if (e.who === who) newNumbers++; });
  try {
    host.S = { seed: 210, players: [seat(who), seat(other)], clock: T.at(35, 11),
      two: { v: 1, opts: {}, p: { [who]: { ...freshPlayer(), bg: 'own' }, [other]: freshPlayer() } } };
    People.reset();
    ok('an old save with no home gets no invented address', !neighborFor(who) && !neighborhoodSpot(who) &&
      !connections(who).length && !m().introductions);
    const k = C.nearest(-1200, -1800, t => t === 9 || t === 72), bld = C.id(k);
    m().homes.push({ id: 'ours', bld, unit: 0 });
    m().home = 'ours';
    const person = neighborFor(who), p = People.get(person), at = neighborhoodSpot(who);
    const dist = q => Math.hypot(C.x(k) - C.x(q), C.z(k) - C.z(q));
    const pavilion = at && C.nearest(at.x, at.z, t => t === 37);
    ok('a real adult neighbor from a nearby home outside the household', p?.age >= 18 &&
      People.home(p.home, p.unit).includes(person) && (p.home !== bld || p.unit !== 0) && dist(C.k(p.home)) < 1500);
    ok('the public meeting point is a real park pavilion without a household identifier',
      at && pavilion >= 0 && dist(pavilion) <= 3200 && Object.keys(at).sort().join() === 'n,x,z' &&
      !at.n.includes(String(bld)) && !at.n.includes(String(p.home)));
    reload();
    ok('candidate selection survives a reload and creates no contact or friendship',
      neighborFor(who) === person && !number(person) && !m().introductions && !People.mind(person, who).met);
    const before = { ...People.mind(person, who) };
    ok('passing leaves no number, penalty or invitation to the same person', decline(who, person, kind) &&
      !connect(who, person, kind) && !decline(who, person, kind) && !number(person) &&
      People.mind(person, who).like === before.like && neighborFor(who) !== person && !newNumbers);
    reload();
    ok('passing remains in effect across saves', !canConnect(who, person, kind));
    const first = neighborFor(who), start = People.mind(first, who).trust;
    ok('exchanging numbers works once and makes the neighbor eligible to invite you',
      first && connect(who, first, kind) && !connect(who, first, kind) && !decline(who, first, kind) &&
      newNumbers === 1 && number(first) && People.mind(first, who).trust === start + 2 &&
      contacts(who).find(e => e.id === first)?.inGroup.friends && candidates(who).some(q => q.id === first));
    ok('a new local friendship gets a journal entry without any private map point',
      timeline(who, 'friends').some(q => q.detail.includes(People.name(first)) && !q.detail.includes(String(bld))));
    const friend = guest('Nora'), missed = guest('Noé'), kid = guest('Liz', 11), teen = guest('Ben', 17);
    const muted = guest('Rosa'), gone = guest('Javier'), fearful = guest('Max'), sick = guest('Pat');
    const roommate = guest('Nita', 40, { home: bld, unit: 0 });
    const kin = guest('Frank', 25);
    host.S.players[0].person.kin.kids.push(kin);
    People.feel(fearful, { fear: 75 }, null, who);
    People.change(gone, { gone: true });
    m().social = { muted: [muted], asked: {}, count: 0, recent: [], pace: 'normal' };
    const s = People.state();
    (s.state ||= {})[sick] = { k: 'hospital', for: 1440, t: host.S.clock };
    s.ties[first] = Object.fromEntries([kid, teen, muted, sick, gone, fearful, roommate, kin, missed, person, friend].map(id => [id, 1]));
    ok('a stranger or child cannot act as the introducing friend',
      !introductionFor(who, friend) && !introductionFor(who, kid) && !connect(who, friend, kid) && !canConnect(who, friend, friend));
    ok('minors, relatives, household members, muted, unavailable and unsafe people cannot be introduced',
      [kid, teen, muted, sick, gone, fearful, roommate, kin, who, first, other].every(id => !canConnect(who, id, first)));
    m().meets = { otherPlan: { social: { others: [missed] } } };
    ok('the host can introduce an adult friend without duplicating a guest or sharing either number',
      introductionFor(who, first) === friend && !number(friend) && !number(missed));
    const outing = { pal: first, id: 'neighbor.1', do: 'catch', social: { role: 'friend', others: [friend] } };
    m().meets = { one: outing };
    recordOuting(who, outing, { line: 'We played catch.', trust: 3 });
    ok('the guest can choose an exchange after taking part', canConnect(who, friend, first) &&
      connect(who, friend, first) && number(friend) && connections(who)[0]?.via === first &&
      candidates(who).some(q => q.id === friend) && newNumbers === 2);
    ok('the guest’s friend introduction is recorded in Journal', timeline(who, 'friends').some(q =>
      q.detail.includes(People.name(first)) && q.detail.includes('introduced me to ' + People.name(friend))));
    reload();
    const history = connections(who);
    history[0].via = 'changed';
    ok('source history is newest first and read-only across saves',
      JSON.stringify(connections(who)) === JSON.stringify([{ id: friend, via: first }, { id: first, via: kind }]) &&
      !connect(who, friend, first) && introductionFor(who, first) !== friend);
    ok('a second player has a separate address book and no inherited history',
      !connections(other).length && !People.state().numbers?.[other] && !timeline(other).length);
    const last = neighborFor(who);
    People.change(last, { dead: true });
    ok('an unavailable guest cannot be added from a stale screen', !!last && !connect(who, last, kind) && !number(last));
    host.S.players[0].person.age = 16;
    ok('underage players are not offered adult introductions', !neighborFor(who) && !introductionFor(who, first));
    host.S.players[0].person.age = 27;
    m().home = null;
    m().since = 35;
    const welcome = People.keep('welcome.you.35', { age: 35, near: [-291, -224] }).id;
    People.feel(welcome, { like: 34 - People.mind(welcome, who).like }, null, who);
    ok('a new arrival can exchange numbers at the welcome picnic without a home or prior friends',
      canConnect(who, welcome, kind) && connect(who, welcome, kind) && candidates(who).some(q => q.id === welcome));
    const mutual = introductionFor(who, welcome);
    ok('the welcome host can bring a local adult along even when neither has a home',
      mutual && People.get(mutual).age >= 18 && !number(mutual) && canConnect(who, mutual, welcome));
    for (let i = 0; i < 210; i++) {
      const id = guest('extra' + i);
      if (i % 2) connect(who, id, first);
      else decline(who, id, first);
    }
    ok('history stays bounded even in a long life and older friends remain contacts',
      connections(who).length === 64 && m().introductions.passed.length === 96 && !!number(first) && !connect(who, first, kind));
  } finally {
    off();
    host.S = save;
    People.reset();
  }
};
