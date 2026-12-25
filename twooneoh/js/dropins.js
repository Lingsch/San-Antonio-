// A prompt at home. Nobody enters the scene until invited in.
import { X, G } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { People, Street } from '../../people/index.js';
import { SKILLS } from '../../people/data/skills.js';
import { mine, now, tell } from './state.js';
import { choose, esc, Screen } from './ui.js';
import { across } from './face.js';
import { answerDoor, dropIn } from './dropindata.js';

const who = 'you';
const here = () => X.live && !X.away && !G.menu && !P.car && !P.frozen && !Screen.on && !X.busyNow?.() ? G.indoors : null;
let timer = 0, said = null, checkAt = 0;

export function begin() {
  X.prompts?.delete('dropin');
  timer = checkAt = 0;
  said = null;
}
function ask(scene, q) {
  const buttons = scene.choices.map((c, v) => ({ t: c.t, sub: c.min + ' min · ' + SKILLS[c.skill].n, v }));
  buttons.push({ t: 'Another day', sub: 'No cost', v: 'later' });
  const line = [q.recall, scene.pitch].filter(Boolean).join(' ');
  return choose(People.get(q.pal).name + ' at the door', '“' + esc(line) + '”<br><br>Invite in for a short visit?', buttons, { icon: 'door' });
}
async function answer(q) {
  X.prompts.delete('dropin');
  const result = await answerDoor(who, q, ask, here);
  if (!result || !here()) return;
  if (result.later) { tell('“Sure. I’ll catch you another time.”'); return; }
  // Never move an actor from another conversation, and remove only the
  // temporary guest created for this visit when the farewell closes.
  const a = !Street.Actors.has(q.pal) && Street.spawn(q.pal, P.x + 1.6 * Math.sin(P.yaw),
    P.z + 1.6 * Math.cos(P.yaw), { keep: 1, y: P.y, body: 1, yaw: P.yaw + Math.PI, until: now() + 2 })?.actor;
  let card;
  try {
    card = await across({ a, nobody: !a, title: People.get(q.pal).name, sub: result.min + ' minutes together' });
    card.mood('happy');
    const detail = [result.line, result.help].filter(Boolean).join(' ');
    await card.ask(card.say(result.reply, esc(detail)), [{ t: 'See you soon', v: 1 }]);
  } finally {
    card?.end(1);
    if (a && Street.Actors.get(q.pal) === a && !a.story && !X.company?.(who)?.includes(q.pal)) Street.drop(q.pal);
  }
}
export function step(dt) {
  if ((timer -= dt) > 0 || !X.prompts) return;
  timer = .7;
  const room = here();
  if (!room || X.prompts.has('knock') || X.prompts.has('kidtime') || X.prompts.has('outing')) {
    X.prompts.delete('dropin');
    if (X.live && !Screen.on && !G.menu && mine(who).doorVisit) dropIn(who, null);
    checkAt = 0;
    return;
  }
  if (now() < checkAt && !mine(who).doorVisit) return;
  const q = dropIn(who, room);
  if (!q) { checkAt = now() + 10; X.prompts.delete('dropin'); return; }
  checkAt = 0;
  const label = People.get(q.pal).first + ' is at the door';
  if (said !== q) { said = q; tell(esc(label) + '.'); }
  X.prompts.set('dropin', [{ label, icon: 'door', top: 6, act: () => answer(q) }]);
}
