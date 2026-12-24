// This is a request in the family home. It never creates a phone contact or
// an appointment and it never interrupts play with a forced conversation.
import { X, G } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { SKILLS } from '../../people/data/skills.js';
import { choose, esc, Screen } from './ui.js';
import { childOffer, shareTime } from './kidtime_data.js';

const here = () => X.live && !X.away && !G.menu && !P.car && !P.frozen && !Screen.on ? G.indoors : null;
let timer = 0;
export function begin() {
  X.prompts?.delete('kidtime');
  timer = 0;
}
function ask(o) {
  const buttons = o.choices.map((q, i) => ({ t: q.t, v: i, sub: q.min + ' min · ' + SKILLS[q.skill].n }));
  buttons.push({ t: 'Another day', v: 'later' });
  return choose(o.first + ' · ' + o.title, esc(o.question), buttons, { icon: 'fun' });
}
async function join(offer) {
  X.prompts.delete('kidtime');
  const result = await shareTime('you', offer, ask, here);
  if (!result) return;
  await choose(offer.first, esc(result.line), [{ t: 'Go on', v: 1 }], { icon: 'home' });
}
export function step(dt) {
  if ((timer -= dt) > 0 || !X.prompts) return;
  timer = .7;
  const o = childOffer('you', here());
  if (!o) return X.prompts.delete('kidtime');
  X.prompts.set('kidtime', [{ label: o.first + ' · “' + o.call + '”', icon: 'fun', top: 4, act: () => join(o) }]);
}
