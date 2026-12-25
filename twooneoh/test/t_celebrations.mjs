// Dates and one-time birthday greetings belong to the player whose phone
// sent them. Clock changes and reopening a save must not recreate rewards.
export default async ({ ok, I, host, People, T }) => {
  const { celebrations, birthdaySent, greetBirthday, ownBirthday, nextChildNumber, birthdayMail, birthdayPrompt } =
    await I('twooneoh/js/celebrations.js');
  const { freshPlayer } = await I('twooneoh/js/state.js');
  const { candidates } = await I('twooneoh/js/socialcontacts.js');
  const { timeline } = await I('twooneoh/js/journalbook.js');
  const { hashOf } = await I('engine/core.js');
  const old = host.S, who = 'year.test', other = 'year.next';
  const m = () => host.S.two.p[who];
  const day = (d, h = 11) => { host.S.clock = T.at(d, h); };
  const view = (a = 1, b = 112) => celebrations(who, a, b);
  const born = id => view().find(e => e.id === id)?.day;
  const reload = () => { host.S = JSON.parse(JSON.stringify(host.S)); People.reset(); };
  const adult = (id, offset, age = 42) => {
    const p = People.keep('birthdays.' + id, { first: id, last: 'Cruz', age });
    if (offset != null) People.change(p.id, { birthDay: offset });
    People.feel(p.id, { like: 48 }, null, who);
    return p.id;
  };
  try {
    const kin = { parents: [], sibs: [], kids: [] };
    host.S = { seed: 210, players: [{ id: who, name: 'Mari', person: { age: 40, kin } },
      { id: other, name: 'Félix', person: { age: 27, kin: {} } }], two: { v: 1, opts: {}, p: {
        [who]: { ...freshPlayer(), since: 29, bg: 'own' }, [other]: { ...freshPlayer(), since: 29, bg: 'own' } } } };
    day(29);
    People.reset();
    const numbers = (People.state().numbers ||= {})[who] = {};
    const original = JSON.stringify(m());
    const formerFormula = (29 + 3 + hashOf(210, 'own', 'Mari') % 104) % 112;
    ok('the player has one birthday per year even with no contacts', view().length === 1 && born(who) === formerFormula + 1);
    ok('calendar projection leaves the old player record alone', JSON.stringify(m()) === original);
    m().born = 111;
    ok('legacy birthday and zero-based year-end wrap survive projection',
      view(110, 224).map(q => q.day).join() === '112,224' && !view(113, 111).length);
    const parent = adult('Luisa', 40, 61), kid = adult('Eli', null, 9), adopted = adult('Javi', null, 11);
    kin.parents.push(parent);
    kin.kids.push(kid, adopted);
    m().child = { [kid]: { t: 24, age0: 0, bond: 65 }, [adopted]: { t: 42, age0: 5, adopted: 1, bond: 44 } };
    const pal = adult('Nina', 61), legacy = adult('Alma'), gone = adult('Sol', 49), notKin = adult('Kim', 7, 13);
    for (const id of [pal, legacy, gone, notKin]) numbers[id] = 1;
    People.change(gone, { gone: true });
    ok('birthdays of friends follow the same day as the original birthday texts',
      born(legacy) === hashOf(legacy, 'born') % 112 + 1 && born(pal) === 62);
    ok('an adopted child’s birthday is independent of adoption day',
      born(adopted) === hashOf(adopted, 'born') % 112 + 1);
    ok('children born in game celebrate from their first anniversary', !born(kid) && view(135, 136).some(e => e.id === kid && e.child && e.day === 136));
    ok('a child outside the family, an absent adult and a different seat never leak into the calendar',
      !born(notKin) && !born(gone) && celebrations(other, 1, 112).length === 1);
    ok('family reunion is the second Sunday of every season with adult relatives',
      view(29, 141).filter(e => e.kind === 'reunion').map(e => e.day).join() === '42,70,98,126');
    ok('dates in the scheduler and the phone match',
      JSON.stringify(celebrations(who, 1, 112, candidates(who))) === JSON.stringify(view()));
    m().social = { muted: [parent], pace: 'normal' };
    ok('muting the only adult relative leaves the children private and removes the reunion',
      !born(parent) && !view().some(e => e.kind === 'reunion') && born(adopted) > 0);
    m().social.muted = [];
    ok('two birthdays on the same day each have their own entry', view(41, 41).filter(e => [parent, legacy].includes(e.id)).length === 2);
    m().social.muted.push(legacy);
    ok('no early wishes, self awards or stranger cards', !greetBirthday(who, parent) && !greetBirthday(who, who) && !greetBirthday(who, gone));
    day(41, 5);
    ok('a relative waits until daytime before texting', !birthdayPrompt(who));
    day(41);
    m().social.festivals = [{ kind: 'birthday', id: parent, day: 41 }];
    ok('an invitation already received prevents a duplicate prompt', !birthdayPrompt(who));
    m().social.festivals = [];
    ok('the relative can prompt only once that day', birthdayPrompt(who)?.id === parent && !birthdayPrompt(who));
    const msg = { k: 'birthday', t: host.S.clock, from: parent, opts: [{ t: 'Happy birthday!' }] };
    m().phone.msgs = [msg];
    const before = People.mind(parent, who).trust;
    const answer = greetBirthday(who, parent);
    ok('a planner card adds one reply and retires the matching text', answer?.reply && !answer.child &&
      !msg.opts && msg.read && birthdaySent(who, parent) && People.mind(parent, who).trust === before + 1);
    reload();
    ok('reloading cannot give a second birthday reward', !greetBirthday(who, parent) && !birthdayPrompt(who) &&
      People.mind(parent, who).trust === before + 1 && timeline(who, 'family').some(row => row.detail.includes(answer.reply)));
    day(62);
    const reply = { k: 'birthday', t: host.S.clock, from: pal, did: 0, opts: [{ t: 'Happy birthday!' }] };
    m().phone.msgs.push(reply);
    ok('a reply in an older save counts toward the same daily limit', birthdaySent(who, pal) && !greetBirthday(who, pal));
    day(112, 8);
    ok('player birthday texts wait until nine', !birthdayMail(who).length);
    day(112);
    m().social.pace = 'off';
    ok('turning off social requests suppresses automatic birthday messages', !birthdayMail(who).length);
    m().social.pace = 'normal';
    m().phone.bat = 0;
    ok('the birthday text waits for the phone to charge', !birthdayMail(who).length);
    m().phone.bat = 40;
    const senders = birthdayMail(who);
    reload();
    ok('a loved one reaches out without player action and the mailing only happens once',
      senders[0]?.id === parent && senders.every(p => ![kid, adopted].includes(p.id)) &&
      !birthdayMail(who).length && timeline(who, 'family').some(row => row.title === 'My birthday'));
    day(136);
    const count = m().phone.msgs.length, birthday = greetBirthday(who, kid);
    ok('child gets a private card, one small bond increase and no phone number or thread',
      birthday?.child && m().child[kid].bond === 68 && !greetBirthday(who, kid) &&
      !People.state().numbers?.[who]?.[kid] && m().phone.msgs.length === count && !birthdayPrompt(who));
    day(153);
    ok('the next year opens a new opportunity', !birthdaySent(who, parent) && !!greetBirthday(who, parent));
    day(174);
    const newReply = { ...reply, t: host.S.clock };
    m().phone.msgs.push(newReply);
    ok('a fresh direct reply and a card share the same journal history',
      !greetBirthday(who, pal, reply) && greetBirthday(who, pal, newReply)?.line === 'Happy birthday!' &&
      !greetBirthday(who, pal) && timeline(who, 'friends').some(row => row.title.includes('Nina')));
    // The original counter held a birthday offset plus the number of newly
    // created children. The child IDs themselves identify those increments.
    m().born = 59;
    m().child['x:' + who + '.c59'] = { t: 22, age0: 0 };
    People.keep(who + '.c1', { first: 'Ray', age: 17 });
    ok('legacy shared counter recovers the birthday before the most recent birth', ownBirthday(who) === 58);
    const n = nextChildNumber(who);
    ok('a new child cannot overwrite a previous generation or move the player birthday',
      n === 2 && nextChildNumber(who) === 3 && ownBirthday(who) === 58);
    host.S.two.p[who] = { ...freshPlayer(), bg: 'own', since: 174 };
    host.emit('heir', { who, id: parent, from: 'Mari' });
    ok('a new generation keeps the heir’s own birthday', ownBirthday(who) === 40 && !birthdaySent(who, parent));
  } finally {
    host.S = old;
    People.reset();
  }
};
