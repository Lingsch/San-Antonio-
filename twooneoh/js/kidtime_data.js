// At home, a child can ask for a few minutes of the player's company. The
// second part of each project picks up the detail the child remembers.
import { T, host } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { At } from '../../people/hours.js';
import { hash } from '../../people/rng.js';
import { now, today } from './state.js';
import { booked } from './awaydays.js';
import { insideHome } from './homes.js';
import { nextStart } from './work.js';
import { skip } from './time.js';
import { learn } from './skills.js';
import { shiftAll } from './needs.js';

const choice = (t, min, skill, line, next) => ({ t, min, skill, line, next });
const ask = (title, call, question, a, b) => ({ title, call, question, choices: [a, b] });
const projects = [
  [
    ask('The box bus', 'Ride my bus?', '“Can you ride on my bus? I made a seat for you.” A cereal box sits sideways behind two cushions.',
      choice('Make tickets', 10, 'design', 'You draw a little sun on each ticket. The driver charges two for the stuffed bear.', '“I saved your sun ticket.”'),
      choice('Call out the stops', 20, 'storytelling', 'The bus stops at a lake, a bakery and the moon. The bear gets off at the bakery.', '“The bear wants a ride back from the bakery.”')),
    ask('The last stop', 'Help me park?', '“Will you help me park the bus?” Every cushion in the room is in the way.',
      choice('Draw a parking space', 10, 'painting_art', 'The bus fits inside the blue lines. You get a parking space for your slippers too.'),
      choice('Build a garage out of cushions', 20, 'design', 'A soft roof goes up over the bus. By the time you sit down, the driver has opened a garage for bears next door.')),
    ask('The sock shop', 'Want some socks?', '“Want to buy some socks?” A row of mismatched socks runs down the couch.',
      choice('Pay with pretend pennies', 10, 'math', 'You count out five imaginary pennies. The shopkeeper gives you six back.', '“I have your change. Hold out your hand.”'),
      choice('Find a match for every sock', 15, 'games', 'Two blue socks with different stripes become a pair under a new store rule.', '“The stripey socks came back.”')),
    ask('A window display', 'Help open my shop?', '“How will people know we’re open?” The shopkeeper points to the empty end of the couch.',
      choice('Draw a shop sign', 10, 'design', 'The sign has a picture of a foot. A small foot goes next to yours.'),
      choice('Put on a sock puppet show', 20, 'acting', 'Your left hand buys a hat from your right hand. The shopkeeper closes for a laughing break.')),
    ask('The pocket zoo', 'Make a zoo with me?', '“Will you help me make a zoo?” A dozen animals have been drawn on the back of an envelope.',
      choice('Name the animals', 10, 'storytelling', 'You name the elephant Peaches. The keeper insists the ant be called Big Peaches.', '“Big Peaches needs a snack.”'),
      choice('Draw a pond for the ducks', 15, 'painting_art', 'You draw a whole page of water. Three ducks get a floating house with a red door.', '“The ducks are home. I can tell by the door.”')),
    ask('Lunch for the zoo', 'Feed the animals?', '“Can you help with lunch?” The menu is one big picture of a banana.',
      choice('Count how many plates to draw', 10, 'math', 'The keeper counts twelve plates, then draws one more so you can stay for lunch.'),
      choice('Make up voices for the animals', 20, 'acting', 'Your giraffe would like a very tall glass of water. The keeper draws one on two pieces of paper.')),
    ask('A blanket river', 'Make me a boat?', '“Come see my river.” A folded blanket winds past the coffee table. “Can you make a boat?”',
      choice('Fold a paper boat', 10, 'design', 'You fold the corners down. A tiny flag goes on the front so the boat knows which way to go.', '“I found the boat with the flag.”'),
      choice('Try a fleet of slippers', 15, 'games', 'A pair of slippers sails down the blanket with a pair of socks for passengers.', '“The slippers need a place to stop.”')),
    ask('A bridge at home', 'Build a bridge?', '“Could you make a bridge over here?” Two little hands hold up the ends of a book.',
      choice('Make a tunnel with your hands', 10, 'games', 'You raise your hands when the boat passes. A little hand takes the next turn.'),
      choice('Draw the river on a map', 15, 'painting_art', 'The river goes around the table, under the bridge and right up to the door of a purple castle.'))
  ], [
    ask('A paper town', 'Draw a town with me?', '“Can we build a town on the back of this box?” There’s one pencil road, ending at an ice cream shop.',
      choice('Lay out the streets', 15, 'design', 'You draw a street shaped like a horseshoe. Both ends lead to ice cream.', '“Remember our horseshoe street?”'),
      choice('Give the shop a menu', 25, 'writing', 'You write down twelve flavors, including dill pickle. It sells out before lunch.', '“The shop needs more pickle ice cream.”')),
    ask('A parade route', 'Plan a parade?', '“Can you help me fit a parade in our town?” A little paper float is too wide for the street.',
      choice('Fold the sides in', 10, 'design', 'The float fits. A paper dog gets to sit up front and wave.'),
      choice('Plan a route through the park', 20, 'logistics', 'You draw a winding path through the trees. Everyone in town can see the parade from a shady spot.')),
    ask('An announcer’s voice', 'Call my game?', '“Can you call the game while I play?” Two teams of bottle caps line up on a field drawn on paper.',
      choice('Announce the starting lineup', 10, 'speaking', 'A green cap named Cactus gets the loudest cheer. You have to announce Cactus twice.', '“Cactus made the all-star team.”'),
      choice('Keep score through extra innings', 25, 'math', 'You run out of boxes for the score. The winning run lands on the edge of the placemat.', '“I brought a longer scorecard.”')),
    ask('The postgame show', 'Interview me?', '“Can you do the questions? I’ll be both coaches.” A spoon does duty as a microphone.',
      choice('Ask about the last play', 10, 'interviewing', 'One coach calls it skill. The other coach blames the slope of the table.'),
      choice('Print a sports page together', 20, 'writing', 'You write the game report. A careful drawing of the winning cap fills the rest of the page.')),
    ask('A family museum', 'Start a museum?', '“Will you lend me something for my museum?” The first exhibit is a rock with a very long label.',
      choice('Tell the story of your oldest shoes', 15, 'storytelling', 'Your old shoes go on display with a sign that reads MANY MILES.', '“I think your shoes need a new label.”'),
      choice('Pick out a family photograph', 25, 'history', 'You tell the story behind an old photograph. The curator wants to know who stood behind the camera.', '“I have another question about that picture.”')),
    ask('The guided tour', 'Take my tour?', '“Would you be my first visitor?” A homemade arrow points toward the exhibits.',
      choice('Ask the guide to pick a favorite', 10, 'listening', 'The guide shows you a perfectly round stone and explains where to find another one for your collection.'),
      choice('Draw a museum map together', 20, 'design', 'The map includes the kitchen. Every tour ends there for a glass of water.')),
    ask('Birds on the wire', 'Count birds with me?', '“Can we count the birds before they move?” A little notebook is open on the windowsill.',
      choice('Keep a tally together', 10, 'math', 'Twenty-three grackles leave the wire together. You both put a big zero on the next line.', '“The last page has that big zero.”'),
      choice('Sketch the shapes', 20, 'painting_art', 'You draw the long tails. A little hand adds a white-winged dove on the far end of the wire.', '“I found our drawing of the dove.”')),
    ask('A bird guide', 'Help with my book?', '“Will you help me make the cover?” The notebook already has a title in big green letters.',
      choice('Give the guide a dedication', 10, 'writing', 'The dedication reads FOR ANYONE WHO HAS A WINDOW. Your name gets a tiny line underneath.'),
      choice('Try a portrait of a grackle', 20, 'painting_art', 'The black feathers take blue, purple and green pencils. Both of you sign the cover.'))
  ], [
    ask('The family interview', 'Can I interview you?', '“Can I interview you about your first day at a new school? I’ll write it down.”',
      choice('Tell the story of the lunch line', 15, 'storytelling', 'You remember the surprised relief of someone saving you a seat. Your interviewer underlines that part.', '“I used the part about the seat at lunch.”'),
      choice('Trade places halfway through', 25, 'listening', 'You learn about a very long first bus ride and a friend who still saves the window seat.', '“I wrote about the bus ride too.”')),
    ask('A first draft', 'Hear my ending?', '“Would you listen to the ending and tell me where you stopped paying attention?”',
      choice('Listen and ask one question', 15, 'listening', 'Your question gets a better answer than the one on the page. The writer asks you to repeat it slowly.'),
      choice('Read it aloud together', 25, 'speaking', 'You take turns reading the parts. The last paragraph becomes a conversation.')),
    ask('The photo challenge', 'Photo challenge?', '“Want to do a photo challenge? Pick one ordinary thing in here and make it look expensive.”',
      choice('Try the light by the window', 15, 'photography', 'A spoon on a folded napkin gets the full treatment. The first print is called Fine Dining.', '“I found a frame for Fine Dining.”'),
      choice('Build a backdrop out of paper', 25, 'design', 'You prop up a curved sheet of paper. The humble pencil on it could be in a jewelry ad.', '“The pencil picture made the final cut.”')),
    ask('A living room gallery', 'Hang pictures with me?', '“Can you help me hang the pictures? I have a whole exhibit now.”',
      choice('Write a caption for each one', 15, 'writing', 'The final caption lists you as the person responsible for holding things still.'),
      choice('Try two different arrangements', 25, 'design', 'You group the pictures by color. Viewed from the couch they make a sunset.')),
    ask('A tiny tournament', 'Test my game?', '“Got time to test a game I made? You need a pencil and this piece of paper.”',
      choice('Play a practice round', 15, 'games', 'You get stuck on the second turn. The inventor draws a shortcut in green pencil.', '“I moved that green shortcut.”'),
      choice('Try to win without using the bonus', 30, 'planning', 'You win by saving the bonus. The inventor spends the next five minutes working out how you did it.', '“I figured out your bonus trick.”')),
    ask('The rules committee', 'Want a rematch?', '“Try the new version with me? I changed how you win.” The board now takes up half the table.',
      choice('Test the two-player rules', 15, 'games', 'A tie now means a rematch. You earn the first one by a single square.'),
      choice('Work out the odds together', 25, 'math', 'A few rows of numbers explain why the blue side keeps winning. The inventor erases one square.')),
    ask('The family cookbook', 'Help with a recipe?', '“Can we put together a page for the family cookbook? I’m doing the dishes nobody measures.”',
      choice('Describe a pinch and a handful', 15, 'teaching', 'You compare two handfuls side by side. A note goes in the margin asking whose hand to use.', '“I added your hand to the measuring chart.”'),
      choice('Tell the story behind a favorite dish', 25, 'history', 'You remember a pot of beans that fed a whole table of unexpected guests. The story takes up half the page.', '“The bean story needs a title.”')),
    ask('A recipe for two', 'Check my math?', '“Help me make a smaller version on paper? This one feeds twelve.”',
      choice('Work out the fractions', 15, 'math', 'You get as far as a sixth of an onion. The new recipe calls for enough onion to make you happy.'),
      choice('Write a version for a beginner', 25, 'writing', 'You replace “until done” with a description of what to look for. The editor signs both your names.'))
  ]
];

export function project(age, id, memory) {
  if (!(age >= 3 && age < 18)) return null;
  const band = age < 6 ? 0 : age < 11 ? 1 : 2, set = projects[band];
  const turn = memory?.band === band ? memory.turn : 0;
  const index = (2 * (hash(id) % (set.length / 2)) + turn) % set.length;
  const activity = set[index];
  const callback = index % 2 ? set[index - 1].choices[memory.answer]?.next : '';
  return { ...activity, band, turn, question: [callback, activity.question].filter(Boolean).join(' ') };
}

const player = who => host.S.two?.p?.[who];
const locked = new WeakSet();
function homeFor(id, bld, t, end) {
  // Check transitions as well as the first minute. A visit must end before
  // school, a trip away, or sleep begins.
  while (t < end) {
    const slot = At(id, t);
    if (slot?.where !== 'home' || slot.bld !== bld || ['sleep', 'wash'].includes(slot.doing) || !(slot.until > t)) return false;
    t = slot.until;
  }
  return true;
}

export function childOffer(who, room) {
  const m = player(who), t = now(), day = today();
  if (!m?.bg || !room || m.shift || m.social?.pace === 'off' || m.social?.pauseUntil > t || day < (m.nextChildDay || 0) || T.hour(t) < 8 || T.hour(t) >= 21) return null;
  const parent = host.S.players.find(p => p.id === who), kids = parent?.person?.kin?.kids;
  if (!kids?.length || (parent.person.age ?? parent.age ?? 0) < 18) return null;
  const h = m.homes.find(q => q.id === m.home);
  if (!insideHome(h, room)) return null;
  const ids = kids.filter(id => m.child?.[id] && !m.child[id].out);
  ids.sort((a, b) => (m.child[a].atHome?.asked || 0) - (m.child[b].atHome?.asked || 0));
  for (const id of ids) {
    const p = People.get(id), c = m.child[id];
    if (!p || p.dead || p.gone || p.home !== h.bld || (p.unit || 0) !== (h.unit || 0)) continue;
    const a = project(p.age, id, c.atHome);
    if (!a) continue;
    const end = t + Math.max(...a.choices.map(o => o.min));
    if (!homeFor(id, h.bld, t, end)) continue;
    if (booked(who, t, end + 1) || m.plans.some(q => q.k === 'kidask' && q.t >= t && q.t <= end)) return null;
    if (Object.values(m.meets || {}).some(q => !q.over && q.when + 55 > t && q.when - 30 <= end)) return null;
    if (m.jobs.some(j => j.shift && (nextStart(j, t) ?? Infinity) < end + 15)) return null;
    return { ...a, m, c, id, day, bld: h.bld, first: p.first };
  }
  return null;
}

const clip = n => Math.max(0, Math.min(100, n));
export async function shareTime(who, offer, askParent, here) {
  if (!offer || locked.has(offer.m)) return null;
  const current = () => {
    const q = childOffer(who, here());
    return q && q.c === offer.c && q.m === offer.m && q.day === offer.day && q.bld === offer.bld && q.title === offer.title;
  };
  if (!current()) return null;
  const { m, c, day, id, title, band, turn } = offer;
  locked.add(m);
  try {
    const answer = await askParent(offer);
    if (!current()) return null;
    const waitDays = m.social?.pace === 'quiet' ? 4 : m.social?.pace === 'often' ? 1 : 2;
    if (answer === 'later') {
      c.atHome = { ...c.atHome, asked: day };
      m.nextChildDay = day + waitDays;
      return { later: true, line: '“Okay. I’ll save it for another day.”' };
    }
    if (answer !== 0 && answer !== 1) return null;
    const { skill, min, line } = offer.choices[answer];
    m.nextChildDay = day + waitDays;
    c.atHome = { band, turn: turn + 1, answer, asked: day };
    skip(who, min, { alone: 0, sitting: 1 });
    if (player(who) !== m || m.child?.[id] !== c) return null;
    const long = answer === 1;
    c.bond = clip(c.bond + (long ? 5 : 3));
    if (band > 0) c.school = clip(c.school + (long ? 2 : 1));
    c.last = day;
    // Heirs already keep the skills their parent taught them. Never lower
    // a higher level earned through direct instruction.
    const skills = c.can ||= {}, old = skills[skill] || 0;
    skills[skill] = Math.max(old, Math.min(12, old + (long ? 2 : 1)));
    People.feel(id, { like: 2, trust: long ? 3 : 2 }, 'made time for me', who);
    learn(who, skill, min);
    shiftAll(who, { company: long ? 23 : 15, fun: long ? 15 : 10, purpose: 7 });
    host.emit('withchild', { who, id });
    host.emit('childtime', { who, id, title, line });
    return { line, min, skill };
  } finally { locked.delete(m); }
}
