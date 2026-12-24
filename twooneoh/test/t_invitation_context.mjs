// A real event can give the next invitation a reason. Nothing books itself.
export default async ({ ok, I, host, People, T }) => {
  const { social, nextOffer, pending, rememberReply, setPace } = await I('twooneoh/js/socialdata.js');
  const { OCCASIONS, outingFor, OUTINGS } = await I('twooneoh/js/outingdata.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const old = host.S, w = 'occasion';
  try {
    const init = () => {
      const m = { ...freshPlayer(), bg: 'own', since: 29 };
      host.S = { seed: 221, clock: T.at(29, 10), players: [{ id: w, person: { age: 29, kin: {} } }], two: { v: 1, opts: {}, p: { [w]: m } } };
      People.reset();
      return m;
    };
    const start = () => {
      const m = init(), ids = ['Rosa', 'Orla', 'Eli'].map((first, i) => People.keep('host' + i, { first, age: 55 + i }).id);
      host.S.players[0].person.kin.parents = ids.slice(0, 2);
      host.S.players[0].person.kin.sibs = ids.slice(2);
      return m;
    };
    const wait = () => {
      for (let i = 0; i < 40; i++, host.S.clock += 60) {
        const q = nextOffer(w);
        if (q) return q;
      }
    };
    for (const type of Object.keys(OCCASIONS)) {
      const m = start(), event = type === 'home' ? 'bought' : type;
      host.emit(event, { who: w, id: 'someone', home: type === 'home' ? { id: 'test' } : undefined });
      const q = wait(), o = OCCASIONS[type], saved = JSON.parse(JSON.stringify(q));
      const play = outingFor(saved.do, saved.social);
      ok(type + ' connects the text and conversation without booking a visit', q?.line === o.text &&
        play.talk.ask === o.topic.ask && !m.plans.length && !social(w).occasion &&
        (!o.private || !q.social.others.length) && (type !== 'hospital' || OUTINGS[q.do].min <= 65 && q.do !== 'catch'));
      host.emit('retired', { who: w });
      ok(type + ' stays unchanged if the player has more news', !nextOffer(w) && pending(w)?.line === o.text);
    }
    start();
    host.emit('bought', { who: w, meal: 1 });
    ok('a meal or a purchase at a shop is not a new address', !social(w).occasion);
    host.emit('leased', { who: w, home: { id: 'apartment' } });
    ok('signing a lease counts as moving', social(w).occasion?.type === 'home');
    host.S.clock += 4 * 1440;
    ok('the caller does not bring up stale news', !!wait() && !pending(w)?.social.occasion);
    start();
    setPace(w, 'off');
    host.emit('fired', { who: w });
    ok('off means no queued news after a job loss', !social(w).occasion && !wait());
    init();
    const first = wait();
    host.S.clock = first.when + 3;
    nextOffer(w);
    host.S.clock = T.at(T.day(host.S.clock) + 6, 10);
    const second = wait();
    ok('a missed welcome can return once without giving the host a new identity', first.intro && second?.intro && first.pal === second.pal && first.id !== second.id);
    rememberReply(w, second, 'pass');
    host.S.clock += 14 * 1440;
    ok('passing on the welcome ends repeat outreach from that organizer', !wait());
  } finally { host.S = old; People.reset(); }
};
