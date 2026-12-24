// node twooneoh/test/run.mjs t_outings
export default async ({ ok, I, host, People, T }) => {
  const { OUTINGS, outingFor } = await I('twooneoh/js/outingdata.js');
  const { runOuting } = await I('twooneoh/js/gatherings.js');
  const { SKILLS } = await I('people/data/skills.js');
  const { freshPlayer, NEEDS } = await I('twooneoh/js/state.js');
  const { reset } = await I('twooneoh/js/time.js');
  const roles = ['parent', 'sibling', 'cousin', 'child', 'partner', 'friend'];
  const state = host.S, who = 'test.outings', other = 'other.outings', openings = new Set(), topics = new Set(), texts = new Set(), failures = [];
  for (const [kind, d] of Object.entries(OUTINGS)) {
    if (!['home', 'park', 'river'].includes(d.place) || !d.n || d.min < 30 || !Object.keys(d.fx).every(n => NEEDS.includes(n))) failures.push(kind);
    for (const role of roles) for (let round = 0; round < 3; round++) for (let visits = 0; visits < 4; visits++) {
      const { scene, talk } = outingFor(kind, { role, round, visits });
      openings.add(scene.note);
      topics.add(talk.ask);
      if (!scene.ask || !talk.ask || !scene.note || scene.choices.length < 2 || talk.choices.length < 2) failures.push(kind + role);
      for (const choice of scene.choices) {
        texts.add(choice.follow);
        if (!choice.line || !choice.t || !choice.follow || !SKILLS[choice.skill]) failures.push(choice.t);
      }
      for (const choice of talk.choices) {
        if (!choice.say || !choice.t || !choice.like || !choice.trust || !SKILLS[choice.skill]) failures.push(choice.t);
      }
    }
  }
  ok('all nine free activities use valid locations, needs, skill practice and choices', Object.keys(OUTINGS).length === 9 && !failures.length, [...new Set(failures)]);
  ok('27 distinct activities and 54 follow-up texts respond to the player’s choices', openings.size === 27 && texts.size === 54);
  ok('different conversations for each role, independent of the activity count', topics.size === roles.length * 4);
  ok('a repeat visit has a consistent scene after saving', outingFor('catch', { role: 'friend', round: 4, visits: 11 }).scene === OUTINGS.catch.scenes[1]);
  const references = new Set();
  for (const d of Object.values(OUTINGS)) for (const scene of d.scenes) for (const action of scene.choices) {
    for (const role of roles) for (const visits of [2, 5]) {
      const social = { role, regular: true, visits, round: 1 };
      const { talk } = outingFor('game', social, action.line);
      if (action.memory && talk.ask.includes(action.memory) && talk.choices.every(c => SKILLS[c.skill] && c.say)) {
        references.add(role + visits + action.memory);
      }
    }
  }
  ok('regulars recall the exact earlier activity and decision across all roles', references.size === roles.length * 2 * 54);
  const repeated = { role: 'sibling', visits: 2, regular: true };
  ok('legacy saves and other activities cannot invent personalized memories',
    outingFor('photos', repeated).talk === outingFor('photos', repeated, 'Some old plan.').talk);
  try {
    host.S = { seed: state.seed, players: [{ id: who }, { id: other }], two: { v: 1, p: {}, opts: {} }, clock: T.at(29, 9) };
    const party = host.S.two.p;
    const create = (first, age = 44) => People.keep('outing.' + first, { first, last: 'Galván', age }).id;
    const pal = create('Rita'), extra = create('Saúl'), child = create('Noah', 12), gone = create('Leo');
    People.change(gone, { gone: 1 });
    const visit = (key = 'supper', role = 'parent') => ({
      id: 'meeting.' + key, do: key, pal,
      social: { role, round: 0, visits: 0, others: [pal, extra, extra, gone, child] }
    });
    const setup = () => {
      host.S.clock = T.at(29, 9);
      reset();
      const m = party[who] = freshPlayer();
      m.needs.company = 14;
      m.needs.food = 32;
      return m;
    };
    const m = setup(), before = JSON.stringify(m), t = host.S.clock;
    const q = visit();
    const takeFirst = () => 1;
    for (let stop = 0; stop < 3; stop++) {
      let turn = 0;
      const v = await runOuting(who, q, () => turn++ === stop ? null : 1);
      ok('closing card ' + (stop + 1) + ' costs no time, skills, money or hunger', !v && host.S.clock === t && JSON.stringify(m) === before);
    }
    ok('unavailable people and minors cannot host adult activities', !await runOuting(who, { ...q, pal: child }, takeFirst) && !await runOuting(who, { ...q, pal: gone }, takeFirst));
    const pages = [], result = await runOuting(who, q, (note, text, choices) => { pages.push({ note, text, choices }); return 1; });
    ok('other attending adults appear once and absent guests stay out', pages[0].note.startsWith('Saúl comes along.') && !/Leo|Noah|Rita/.test(pages[0].note));
    ok('supper takes the stated time, fills needs and teaches both skills', host.S.clock === t + OUTINGS.supper.min && m.needs.company > 45 &&
      m.needs.food > 80 && m.skills.masa > 0 && m.skills.talking > 0 && m.cash === 0 && m.bank.bal === 0);
    ok('the close, journal and later host text reflect the actual answers', pages.length === 3 && pages[1].note === result.line &&
      result.follow === OUTINGS.supper.scenes[0].choices[0].follow && result.trust > result.like && pages[2].choices[0].t === 'Finish visit');
    ok('a stale tap cannot award the same visit again', !await runOuting(who, q, takeFirst) && host.S.clock === t + OUTINGS.supper.min);
    setup();
    const again = visit();
    let turn = 0;
    const different = await runOuting(who, again, () => ++turn <= 2 ? 2 : 1);
    ok('different answers change the follow-up, skill practice and relationship effects', different.follow !== result.follow &&
      different.like > result.like && different.trust < result.trust && party[who].skills.design > 0);
    setup();
    let release;
    const pending = runOuting(who, visit(), () => new Promise(resolve => { release = resolve; }));
    ok('a player cannot run overlapping activities', !await runOuting(who, visit('catch'), takeFirst));
    const replaced = setup();
    release(1);
    ok('loading a save mid-conversation leaves the new player untouched', !await pending && !Object.keys(replaced.skills).length && host.S.clock === t);
    const shared = setup(), guest = visit('game', 'sibling'), lines = [];
    guest.social = repeated;
    shared.circles = { people: { [pal]: { recent: [result.line] } } };
    await runOuting(who, guest, (note, text) => { lines.push(text); return 1; });
    ok('the returning host remembers the saved result from the right player', lines[1].includes('tortilla the size'));
    const names = [];
    for (const key of Object.keys(OUTINGS)) {
      const p = setup(), day = visit(key, 'friend');
      if (await runOuting(who, day, takeFirst) && host.S.clock === t + OUTINGS[key].min && p.needs.company > 40) names.push(key);
    }
    ok('all nine activities complete on their own schedule', names.length === 9, names.join(' '));
  } finally {
    host.S = state;
    reset();
  }
};
