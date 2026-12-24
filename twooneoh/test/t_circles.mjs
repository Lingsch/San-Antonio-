// node twooneoh/test/run.mjs t_circles
export default async ({ ok, I, host, People, T }) => {
  const { allowed, roleFor, bondSummary, recordOuting, recordCancel, recordMiss, recordApology } = await I('twooneoh/js/circles.js');
  const { timeline } = await I('twooneoh/js/journalbook.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const state = host.S, who = 'you', second = 'you2';
  const go = (day, hour = 12) => { host.S.clock = T.at(day, hour); };
  const make = (first, age = 30) => People.keep('circletest.' + first, { first, age, last: 'Gil' }).id;
  const me = () => host.S.two.p[who];
  const summary = id => bondSummary(who, id);
  const meeting = (pal, id, activity = 'supper') => ({
    pal, id, do: activity, when: host.S.clock, social: { role: 'friend' }, title: 'Potluck with ' + People.get(pal)?.first
  });
  const response = { line: 'We cooked the beans in the dented pot.', like: 4, trust: 4, follow: 'Leave the pot at my place.' };
  try {
    const kin = {};
    host.S = { seed: state.seed, clock: T.at(29, 8), players: [{ id: who, person: { kin } }, { id: second }],
      two: { v: 1, opts: {}, p: { [who]: freshPlayer(), [second]: freshPlayer() } } };
    const friend = make('René'), sister = make('Marta'), child = make('Jack', 8), parent = make('Hugo', 58);
    const adult = make('Paco', 19), partner = make('Silvia'), guest = make('Joe'), missing = make('Max'), fearful = make('Lee');
    kin.kids = [child, adult];
    kin.sibs = [sister];
    kin.parents = [parent];
    kin.spouse = partner;
    People.feel(friend, { like: 16, trust: 15 }, null, who);
    People.change(missing, { gone: true });
    People.feel(fearful, { fear: 80 }, null, who);
    ok('reading an earlier save never creates history or a meeting', !summary(friend).visits && !me().circles);
    ok('an adult child, partner, parent and sibling have different ties', [adult, partner, parent, sister].map(id => summary(id).role).join() === 'child,partner,parent,sibling');
    me().bg = 'college';
    ok('written family ties apply only to the right background', roleFor(who, 'w:mom_celia') === 'parent' &&
      roleFor(who, 'w:dad_arturo') === 'parent' && roleFor(second, 'w:mom_celia') === 'friend' && roleFor(who, 'w:sister_ruth') === 'friend');
    me().bg = 'rancher';
    ok('the rancher recognizes Ruth as family', roleFor(who, 'w:sister_ruth') === 'sibling');
    me().bg = 'heir';
    ok('the restaurant heir recognizes René as family', roleFor(who, 'w:brother_rene') === 'sibling');
    me().bg = 'newintown';
    ok('Beto is a cousin only for the player who starts on his couch', summary('w:cousin_beto').level === 'Cousin' && roleFor(second, 'w:cousin_beto') === 'friend');
    me().bg = 'own';
    const ps = People.state();
    (ps.state ||= {})[friend] = { k: 'hospital', t: host.S.clock, for: 120 };
    const busy = !allowed(who, friend);
    go(29, 10);
    ok('a hospital stay delays invitations until release', busy && allowed(who, friend));
    (ps.love ||= {})[who] = { [friend]: { k: 'divorced' } };
    ok('excluded and temporary contacts cannot start plans', !allowed(who, friend) && !allowed(who, People.keep('in.temp', { age: 36 }).id));
    delete ps.love[who][friend];
    host.emit('outing', { who, k: 'wash' });
    ok('ordinary errands never appear as outings with friends', !timeline(who, 'friends').length);
    const first = meeting(friend, '1');
    const original = People.mind(friend, who), peer = People.mind(friend, second);
    ok('an abandoned activity awards nothing', !recordOuting(who, first, null).recorded && !summary(friend).visits);
    first.social.others = [guest, guest, friend, child, missing, fearful, second, who];
    const out = recordOuting(who, first, response);
    const felt = People.mind(friend, who);
    ok('one shared outing has a real opinion, a memory and a follow-up', out.recorded && out.follow === response.follow && !out.regular &&
      felt.like === original.like + 4 && felt.trust === original.trust + 4 && felt.love === 0 && out.lastLine === response.line);
    ok('one consenting adult guest is counted once, with no credit to children, strangers who are gone, frightened people or players',
      summary(guest).visits === 1 && [child, missing, fearful, second, who].every(id => !summary(id).visits));
    ok('Journal keeps a group memory under Friends', timeline(who, 'friends', 'joe gil rene dented').length === 1 && !timeline(who, 'family').length);
    ok('each player has independent bonds and a personal journal', !bondSummary(second, friend).visits &&
      !timeline(second).length && peer.trust === People.mind(friend, second).trust);
    for (const id of [child, missing, fearful, second]) {
      const q = meeting(id, 'bad-' + id);
      if (recordOuting(who, q, response).recorded || recordMiss(who, q)) throw new Error('Ineligible participant ' + id);
    }
    go(29, 13);
    const more = recordOuting(who, meeting(friend, '2', 'picnic'), response);
    ok('several plans in one day cannot rush a regular invitation', more.visits === 2 && more.days === 1 && !more.regular && more.rounds.picnic === 1);
    host.S.two = JSON.parse(JSON.stringify(host.S.two));
    ok('neither a second callback nor an old timer closes an outing again after reload', !recordOuting(who, first, response).recorded &&
      !recordMiss(who, first) && !recordCancel(who, first) && summary(friend).visits === 2);
    go(30);
    const better = recordOuting(who, meeting(friend, '3'), response);
    ok('coming on a second day unlocks regular invitations and a friendship milestone', better.regular && better.unlocked &&
      better.rounds.supper === 2 && better.follow.includes('next week') && timeline(who, 'friends', 'habit').length === 1);
    go(31);
    const before = People.mind(friend, who);
    const legacy = recordOuting(who, meeting(friend, '4', 'coffee'), { legacy: true, like: 0, trust: 0, follow: '', line: 'We tried a new coffee shop.' });
    ok('an outing booked by the player counts without duplicating opinion or benefit', legacy.visits === 4 && legacy.days === 3 && !legacy.unlocked &&
      !legacy.help && !legacy.follow && legacy.lastDo === 'coffee' && before.trust === People.mind(friend, who).trust);
    go(32);
    me().needs.food = 22;
    const food = recordOuting(who, meeting(friend, '5'), response);
    ok('a close friend brings help after four separate days without cash or clock changes', food.close && food.help && me().needs.food > 22 &&
      host.S.clock === T.at(32, 12) && me().cash === 0 && me().bank.bal === 0 && timeline(who, 'friends', 'taco').length === 1);
    go(38);
    me().needs.calm = 18;
    ok('friend care cannot repeat during the week', !recordOuting(who, meeting(friend, '6'), response).help && me().needs.calm === 18);
    go(39);
    me().needs.food = 90;
    const care = recordOuting(who, meeting(friend, '7'), response);
    ok('next week a friend can notice a different need', care.help && me().needs.calm > 18 && care.recent.length === 3);
    const lost = meeting(friend, 'lost');
    go(40);
    const base = People.mind(friend, who).trust;
    ok('standing someone up loses trust and pauses regulars', recordMiss(who, lost) && !summary(friend).regular &&
      summary(friend).awaitingApology && People.mind(friend, who).trust < base);
    const hurt = People.mind(friend, who).trust;
    ok('an old apology cannot repair a later broken promise', !recordApology(who, first) && summary(friend).awaitingApology);
    ok('one apology restores some trust and keeps the missed appointment in memory', recordApology(who, { pal: friend, id: lost.id }) &&
      summary(friend).regular && !summary(friend).awaitingApology && summary(friend).missed === 1 && People.mind(friend, who).trust > hurt &&
      People.mind(friend, who).trust < base && !recordApology(who, lost));
    const early = meeting(friend, 'cancel'), trust = People.mind(friend, who).trust;
    early.when += 220;
    ok('calling off a plan early has no penalty and prevents a later miss', recordCancel(who, early) && !recordMiss(who, early) && People.mind(friend, who).trust === trust);
    ok('a last-minute cancellation costs less than a no-show', recordCancel(who, meeting(friend, 'late')) && People.mind(friend, who).trust < trust &&
      People.mind(friend, who).trust > trust - (base - hurt) && summary(friend).regular);
    go(41);
    const absent = meeting(friend, 'absent');
    recordMiss(who, absent);
    go(42);
    const repair = recordOuting(who, meeting(friend, 'return'), response);
    ok('following through also repairs a missed plan without granting a second milestone', repair.regular && !repair.unlocked && !recordApology(who, absent));
    const family = recordOuting(who, meeting(sister, 'm1'), response);
    go(43);
    const reunion = recordOuting(who, meeting(sister, 'm2'), response);
    host.emit('childtime', { who, id: child, title: 'Show and tell', line: 'Jack finished his jigsaw.' });
    ok('sibling invitations and child activities are searchable under Family', family.level === 'Sibling' && reunion.follow.includes('call') &&
      timeline(who, 'family', 'Marta').length === 2 && timeline(who, 'family', 'Jack jigsaw').length === 1);
    const love = People.mind(partner, who).love;
    recordOuting(who, meeting(partner, 'dinner'), response);
    ok('time spent with a partner counts for the household without adding romance', me().sweet[partner] === 43 && People.mind(partner, who).love === love);
    kin.spouse = null;
    ok('a past partner stays in the journal without being mislabeled in the phone', summary(partner).role === 'friend' && timeline(who, 'family', 'Silvia').length === 1);
    const legacyFirst = { legacy: true, line: 'We made time for a cup of coffee.' };
    go(44);
    recordOuting(who, meeting(parent, 'early', 'coffee'), legacyFirst);
    go(45);
    const repeated = recordOuting(who, meeting(parent, 'later', 'coffee'), legacyFirst);
    go(46);
    const invited = recordOuting(who, meeting(parent, 'host'), response);
    ok('self-initiated plans count while leaving the first weekly offer for an incoming invitation',
      repeated.regular && !repeated.unlocked && !repeated.follow && invited.unlocked && invited.follow.includes('next week'));
    const picture = summary(friend);
    picture.rounds.supper = 0;
    picture.recent.length = 0;
    ok('a UI cannot overwrite saved counters through a summary', summary(friend).rounds.supper > 0 && summary(friend).recent.length === 3);
    for (let i = 0; i < 137; i++) {
      go(47 + i);
      recordOuting(who, meeting(make('Side' + i), 'new' + i), response);
    }
    ok('a long life keeps bounded meeting and contact records, retaining regulars and family',
      Object.keys(me().circles.people).length === 96 && me().circles.closed.length === 128 && summary(friend).regular && summary(sister).regular);
    host.S.two.p[who] = freshPlayer();
    ok('a new life keeps memories in the journal without inheriting the old friendships', !summary(friend).visits && timeline(who, 'friends', 'René').length > 0);
  } finally {
    host.S = state;
  }
};
