import assert from 'node:assert/strict';
import { challenges, challengeInfo } from '../challenges.js';
import { newLife, encounter, choose, birthday, carryOn, heirs, report } from '../life.js';
import { advance, suggested } from '../ahead.js';
import { community, travel, hobby, interests } from '../activities.js';
import { cook, recipeBox, publishBook, dishes, explore, districtNames } from '../cityLife.js';
import { housing } from '../household.js';
import { socialActions } from '../relationships.js';
import { plan } from '../planner.js';

const open = (x) => x && !x.disabled;
function move(g) {
  const c = g.challenge;
  const proposal = plan(g, g.target).action;
  if (open(proposal)) return proposal;
  const social = socialActions(g);
  const goal = challengeInfo(g).goals.find((x) => !x.done)?.text || '';
  if (c === 'street') {
    if (g.people.friends < 5) return social.find((x) => x.label === 'Make a friend' && open(x));
    const d = districtNames(g).find((d) => !d.visit);
    if (Object.keys(g.cityBook.stops).length < 12) return explore(g, d);
    if (g.service < 10) return community(g)[0];
  }
  if (c === 'family') {
    if (!heirs(g).length && g.cash > 10000) return social.find((x) => x.label === 'Adopt a child' && open(x));
    if (g.people.reunions < 3 && social.some((x) => /Host a family/.test(x.label) && open(x)))
      return social.find((x) => /Host a family/.test(x.label));
    if (g.cityBook.edition < 2 && g.cash > 1000) {
      const publish = publishBook(g);
      if (!publish.disabled) return publish;
      return cook(
        g,
        dishes.find((d) => !recipeBox(g).includes(d.id))
      )[1];
    }
  }
  if (c === 'road') {
    if (g.places.length < 10 && g.cash > 8000) return travel(g).find((a) => !g.places.includes(a.label));
    const h = hobby(
      g,
      interests.findIndex((x) => x[1] === 'guitar')
    );
    if (g.wins < 5 && open(h[2])) return h[2];
    if (g.completed.length < 3 && open(h[1])) return h[1];
    return h[0];
  }
  if (c === 'community' && !g.moves) return housing(g, 'King William')[0];
  if (c === 'pilot' && g.cash > 55000 && !g.house.value) return housing(g, g.area)[3];
  if (goal.includes('Give') && g.cash > 65000) return community(g).at(-1);
  if (goal.includes('Give') && g.cash > 6000) return community(g).at(-2);
  return suggested(g, 'ambition');
}
for (const challenge of challenges) {
  const { id, bg, age, capital } = challenge;
  const g = newLife({ seed: 23, age, bg, capital, challenge: id });
  if (['late', 'community'].includes(id)) g.target = 'electrician';
  if (['family', 'street'].includes(id)) g.target = 'grocery';
  while (!g.ended && g.finished == null) {
    while (g.queue.length) assert(choose(g, encounter(g).choices.find(open)));
    for (let i = 0; i < 3; i++) {
      const action = move(g);
      if (!open(action)) break;
      assert(choose(g, action));
    }
    assert(birthday(g));
  }
  console.log(id, challengeInfo(g).summary);
  assert(g.finished != null, JSON.stringify(challengeInfo(g).goals.filter((q) => !q.done)));
  g.letter = 'Look in the top drawer.';
  advance(g, 120);
  if (heirs(g).length) {
    const next = carryOn(g, heirs(g)[0].id);
    assert(next.log.some((x) => x.text.includes(g.letter)));
    assert(!next.challenge);
  }
  assert(report(g).summary.find((x) => x.title === 'Challenge'));
}
console.log('All eight challenges completed through normal game choices.');
