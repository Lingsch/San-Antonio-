// The host is already at the meeting point. Keep the meeting live until
// the final answer so leaving a conversation never spends the player's time.
import { host } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { eat, shiftAll } from './needs.js';
import { learn } from './skills.js';
import { skip } from './time.js';
import { canConnect } from './neighbors.js';
import { outingFor } from './outingdata.js';

const participants = new WeakSet(), completed = new WeakSet();
const adult = p => p && p.age >= 18 && !p.gone && !p.dead;
const choices = list => list.map((item, i) => ({ t: item.t, v: i + 1 }));

// The node checks use this same flow with a scripted conversation in place
// of a face. A host can only complete one copy of the same meeting.
export async function runOuting(who, q, conversation) {
  const player = host.S.two?.p?.[who], p = q?.pal && People.get(q.pal);
  const script = q && outingFor(q.do, q.social, player?.circles?.people?.[q.pal]?.recent?.[0]);
  if (!player || !script || !adult(p) || participants.has(player) || completed.has(q) || q.over) return null;
  const { activity, scene, talk } = script;
  const valid = () => !q.over && host.S.two?.p?.[who] === player && adult(People.get(q.pal));
  participants.add(player);
  try {
    const company = [...new Set(q.social.others || [])]
      .filter(id => id && id !== who && id !== q.pal)
      .map(id => People.get(id)).filter(adult).map(person => person.first);
    const group = company.length ? company.join(' and ') + (company.length > 1 ? ' come along. ' : ' comes along. ') : '';
    const action = await conversation(group + scene.note, scene.ask, choices(scene.choices));
    const choice = scene.choices[action - 1];
    if (!choice || !valid()) return null;
    const answer = await conversation(choice.line, talk.ask, choices(talk.choices));
    const reaction = talk.choices[answer - 1];
    if (!reaction || !valid()) return null;
    const { newcomer, via } = q.social;
    let trade;
    if (newcomer && (newcomer === q.pal || q.social.others.includes(newcomer)) && canConnect(who, newcomer, via)) {
      const name = People.get(newcomer).first;
      const v = await conversation(reaction.say, 'Exchange numbers with ' + name + '?', [
        { t: 'Stay in touch', v: 1 }, { t: 'Just for today', v: 2 }
      ]);
      if (![1, 2].includes(v) || !valid()) return null;
      trade = v === 1;
    }
    const closing = trade === undefined ? reaction.say : trade ? 'I’m glad we all got together.' : 'It was good to spend the afternoon together.';
    const finish = await conversation('', closing, [{ t: 'Finish visit', v: 1 }]);
    if (finish !== 1 || !valid()) return null;
    completed.add(q);
    skip(who, activity.min, { sitting: activity.moving ? 0 : 1, alone: 0 });
    learn(who, choice.skill, Math.round(activity.min * .6));
    learn(who, reaction.skill, Math.round(activity.min * .25));
    if (activity.fill) eat(who, { fill: activity.fill, water: 34, joy: 5 });
    shiftAll(who, { ...activity.fx, company: 35 + company.length * 4 });
    return { trade, line: choice.line, follow: choice.follow, like: reaction.like, trust: reaction.trust };
  } finally {
    participants.delete(player);
  }
}

export async function playOuting(who, q) {
  const script = q && outingFor(q.do, q.social);
  if (!script || !adult(People.get(q.pal))) return null;
  const player = host.S.two?.p?.[who];
  const [{ across }, { Street }, { esc }] = await Promise.all([
    import('./face.js'), import('../../people/index.js'), import('../../engine/core.js')
  ]);
  if (!player || host.S.two?.p?.[who] !== player || participants.has(player) || q.over || completed.has(q)) return null;
  const a = Street.Actors.get(q.pal), d = script.activity, title = People.get(q.pal)?.first;
  const card = await across({ a, nobody: !a, title, sub: d.n + ' · ' + d.min + ' min' });
  try {
    return await runOuting(who, q, (note, line, options) => {
      if (!note) card.mood('happy');
      return card.ask(card.say(line, esc(note)), options, true);
    });
  } finally {
    card.end(1);
  }
}
