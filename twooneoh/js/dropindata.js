// A short visit at home, separate from deliveries and scheduled outings.
// The visitor waits outside. Nothing happens if the player leaves or ignores the knock.
import { host, T } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { At } from '../../people/hours.js';
import { hash } from '../../people/rng.js';
import { now, today } from './state.js';
import { insideHome, homeOf } from './homes.js';
import { booked } from './awaydays.js';
import { available, candidates, pending, muted, social } from './socialdata.js';
import { allowed, roleFor, bondSummary, recordOuting } from './circles.js';
import { childOffer } from './kidtime_data.js';
import { skip } from './time.js';
import { learn } from './skills.js';
import { shiftAll } from './needs.js';

const option = (t, min, skill, line, reply, recall) => ({ t, min, skill, line, reply, recall });
const visit = (title, pitch, a, b) => ({ title, pitch, choices: [a, b] });
export const DROPINS = [
  visit('The last two conchas', 'I got the last pink one and the last white one. You want to split them?',
    option('Split the two', 10, 'tasting', 'We split two conchas and tried to tell the flavors apart with our eyes closed.',
      'Go on, look. You picked pink twice.', 'I tried that taste test again and still got it wrong.'),
    option('Put on a pot of coffee', 20, 'coffee', 'We dunked our conchas in coffee and went fishing for crumbs with spoons.',
      'My grandfather used to call that the best part of the cup.', 'I brought a spoon this time, just in case.')),
  visit('A crooked picture', 'I found a picture of the old drive-in. Can you make out what was on the marquee?',
    option('Enlarge the picture', 10, 'photography', 'We enlarged the old drive-in picture. The sign said CLOSED FOR RAIN.',
      'That explains why we had the whole place to ourselves.', 'I found another photo of that drive-in. Still raining.'),
    option('Ask about that night', 20, 'listening', 'We pieced together a rainy night at the drive-in, right down to the leaky roof of the car.',
      'I kept that coffee can on the passenger seat all summer.', 'You know the leaky car I told you about? I saw one just like it.')),
  visit('A pepper in a paper cup', 'I started too many chile pequín plants. Where would you put this little one?',
    option('Find a sunny window', 10, 'gardening', 'We gave a tiny chile pequín the sunniest spot by the window.',
      'There. Those leaves are already standing up straighter.', 'My little peppers finally caught up with yours.'),
    option('Sketch a kitchen garden', 20, 'design', 'We drew a kitchen garden on a napkin, with a whole row of peppers.',
      'Leave room for a chair. I want to sit out there and admire it.', 'I kept that napkin with the garden on it.')),
  visit('The interview', 'I have to talk about myself tomorrow. Will you be the interviewer for a minute?',
    option('Ask about a proud moment', 10, 'interviewing', 'We practiced an interview and found a good story about a customer who came back to say thanks.',
      'I forgot all about that woman. She brought me a pie.', 'They loved the story about the customer with the pie.'),
    option('Try the tough questions', 20, 'teaching', 'We practiced the tough interview questions until neither of us could keep a straight face.',
      'I’ll be fine as long as you stay out of the front row.', 'I made it through the whole interview without laughing.')),
  visit('A box of buttons', 'I finally emptied my sewing drawer. Want to see how many of these buttons still have a mate?',
    option('Sort them by color', 10, 'sewing', 'We matched every button except one shaped like a yellow duck.',
      'I might keep that one in my change purse.', 'I finally found a mate for the little duck.'),
    option('Invent a game with them', 20, 'games', 'We used buttons as checkers. A brass one won the whole game.',
      'Wait until you see what I’ve got in my other drawer.', 'I still owe you a rematch with the brass buttons.')),
  visit('The short way downtown', 'Somebody drew me a map on the back of a receipt. It starts with a left turn at a tree.',
    option('Mark a better landmark', 10, 'planning', 'We traded a left at the tree for a left at the bakery with a blue door.',
      'At least if I get lost I’ll come home with something good.', 'That bakery with the blue door was right where you said.'),
    option('Trace an old bus route', 20, 'history', 'We sketched the bus route we remembered and compared it with the one on the receipt.',
      'Two transfers just to save six blocks. I think I’ll walk.', 'I walked those six blocks. You can keep the bus.')),
  visit('A note on the good paper', 'I sat down to write a thank-you note and got stuck after “Dear.” Got a minute?',
    option('Start with a simple sentence', 10, 'writing', 'We wrote a thank-you note short enough to fit on the good paper.',
      'I even have room to sign my full name.', 'That little thank-you note went up on the fridge.'),
    option('Get the whole story first', 20, 'storytelling', 'We filled both sides of a thank-you card with a story about a stranger helping change a tire.',
      'I hope he remembers me. It was a long time ago.', 'The man who changed my tire wrote me back. He remembered.')),
  visit('An unclaimed ribbon', 'I won a ribbon at a neighborhood picnic. Take a guess what for.',
    option('Ask for one clue', 10, 'reading_people', 'We laughed over a blue ribbon for the loudest whistle at the picnic.',
      'Don’t worry. I’ll spare the windows.', 'They made me a judge in the whistling contest this year.'),
    option('Trade embarrassing stories', 20, 'charm', 'We traded picnic stories. The ribbon was for crossing the finish line backward in a sack race.',
      'I’d have beaten the rest going forward too.', 'I retired from sack racing while I was ahead.'))
];

const player = who => host.S.two?.p?.[who];
const occupied = new WeakSet();
const recollections = new Map(DROPINS.flatMap(v => v.choices.map(c => [c.line, c.recall])));
const length = 20, wait = 35;
const gap = pace => pace === 'often' ? 2 : pace === 'quiet' ? 6 : 3;

function homeFree(who, m, room, t) {
  if (!m?.bg || !room || m.shift || m.social?.dropins === false || m.social?.pace === 'off' ||
      m.social?.pauseUntil > t || T.hour(t) < 9.5 || T.hour(t) >= 20 || pending(who)) return false;
  const h = homeOf(who);
  if (!insideHome(h, room) || h.kind === 'van' || h.kind === 'halfway') return false;
  const adult = host.S.players.find(p => p.id === who);
  if (!((adult?.person?.age ?? adult?.age) >= 18)) return false;
  return !booked(who, t, t + length + 30) && available(who, t + 1, length) &&
    !m.plans.some(q => q.k === 'kidask' && q.t >= t && q.t <= t + length) && !childOffer(who, room);
}

function canVisit(who, m, id, role, t) {
  if (!allowed(who, id) || muted(who, id) || role !== roleFor(who, id)) return false;
  const p = People.get(id), h = homeOf(who);
  if (p.home === h.bld && (p.unit || 0) === (h.unit || 0)) return false;
  const bond = bondSummary(who, id), mind = People.mind(id, who);
  if (mind.fear >= 25 || bond.awaitingApology || bond.lastDay === today() ||
      m.social?.asked?.[id] >= today() || Object.values(m.meets || {}).some(q =>
        !q.over && (q.pal === id || q.social?.others?.includes(id)))) return false;
  if (role === 'friend' ? !bond.regular || mind.trust < 38 || mind.like < 50 : mind.trust < 24 || mind.like < 40) return false;
  const busy = People.state().busy?.[id], end = t + length + 10;
  if (busy && busy.a < end && busy.b > t) return false;
  while (t < end) {
    const slot = At(id, t);
    if (!slot || slot.until <= t || !['home', 'out'].includes(slot.where) ||
        ['work', 'sleep', 'wash', 'school', 'class', 'practice', 'baby'].includes(slot.doing)) return false;
    t = slot.until;
  }
  return true;
}

// The same knock survives saving. A missed knock is forgotten, never a missed appointment.
export function dropIn(who, room) {
  const m = player(who), t = now(), day = today();
  if (!m?.bg) return null;
  const q = m.doorVisit;
  if (q) {
    const h = homeOf(who);
    if (!h || t < q.start || t >= q.until || q.home !== h.id || h.bld !== q.bld || (h.unit || 0) !== q.unit ||
        !homeFree(who, m, room, t) || !canVisit(who, m, q.pal, q.role, t)) {
      delete m.doorVisit;
      return null;
    }
    return q;
  }
  if (day < (m.since || 0) + 1 || day - (m.lastDoor?.day ?? -10) < gap(m.social?.pace) ||
      T.hour(t) >= 19.5 || !homeFree(who, m, room, t)) return null;
  const guests = candidates(who).filter(c => canVisit(who, m, c.id, c.role, t));
  if (!guests.length) return null;
  const score = c => (c.id === m.lastDoor?.pal ? 100 : 0) + (c.bond.lastDay ? Math.max(0, c.bond.lastDay + 7 - day) : 0) +
    (hash(host.S.seed, who, day, c.id) % 100) / 100;
  const { id, role, bond } = guests.sort((a, b) => score(a) - score(b))[0];
  const h = homeOf(who), round = bond.rounds.dropin || 0;
  const scene = (hash(id, who, 'visits') + round) % DROPINS.length;
  const recall = bond.recent.map(line => recollections.get(line)).find(Boolean) || '';
  m.lastDoor = { day, pal: id };
  return m.doorVisit = { id: 'knock-' + day + '-' + Math.floor(t), pal: id, role, home: h.id,
    bld: h.bld, unit: h.unit || 0, start: t, until: t + wait, scene, recall };
}

export async function answerDoor(who, q, ask, here) {
  const m = player(who);
  if (!q || occupied.has(m) || m?.doorVisit !== q) return null;
  const current = () => player(who) === m && m.doorVisit === q && dropIn(who, here()) === q;
  const story = DROPINS[q.scene];
  if (!story || !current()) return null;
  occupied.add(m);
  try {
    const answer = await ask(story, q);
    if (!current()) return null;
    if (answer !== 0 && answer !== 1 && answer !== 'later') return null;
    // The person who just knocked shouldn't immediately send the same player
    // an ordinary invitation. Other people and special occasions stay free.
    social(who).asked[q.pal] = today();
    delete m.doorVisit;
    if (answer === 'later') return { later: true };
    const choice = story.choices[answer];
    skip(who, choice.min, { sitting: 1, alone: 0 });
    if (m !== player(who) || !allowed(who, q.pal)) return null;
    const event = { id: q.id, do: 'dropin', pal: q.pal, title: People.get(q.pal).first + ' stopped by',
      social: { role: q.role, others: [], dropin: true } };
    const record = recordOuting(who, event, { line: choice.line, like: 3, trust: choice.min === 20 ? 4 : 2 });
    if (!record.recorded) return null;
    learn(who, choice.skill, choice.min);
    shiftAll(who, { company: choice.min, fun: 9, calm: 6 });
    return { ...choice, help: record.help };
  } finally {
    occupied.delete(m);
  }
}
