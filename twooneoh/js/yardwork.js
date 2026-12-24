// The use the crew makes of the yard after the last meeting. Each player keeps
// their own last visit day, separate from the day the gates first opened.
import { host, T } from '../../people/host.js';
import { rng } from '../../people/rng.js';
import { SKILLS } from '../../people/data/skills.js';
import { now, today, placeXZ } from './state.js';
import { skip } from './time.js';
import { earn, money } from './money.js';
import { eat, shiftAll } from './needs.js';
import { learn } from './skills.js';
import { YARD } from './acts11.js';

const jobs = {
  co_op: {
    title: 'Tool exchange and supper',
    desc: 'Spend an hour fixing something at the tool exchange. The crew saves you a plate.',
    min: 60, icon: 'food'
  },
  pay: {
    title: 'Unload with the crew',
    desc: 'The crew pays $96 for two hours on the dock, plus $12 if your tally matches theirs.',
    min: 120, pay: 96, bonus: 12, icon: 'work'
  },
  press: {
    title: 'A column for Nell',
    desc: 'Spend half an hour talking to a worker for Nell’s column. She pays $35.',
    min: 30, pay: 35, icon: 'news'
  },
  office: {
    title: 'The Voss freight office',
    desc: 'Two hours on the books pay $110. Balance the drawer for another $15.',
    min: 120, pay: 110, bonus: 15, icon: 'work'
  }
};
const player = who => host.S.two?.p?.[who];
export function yardOffer(who) {
  const y = player(who)?.yard;
  if (!y || !Object.hasOwn(jobs, y.ending)) return null;
  const { title, desc } = jobs[y.ending];
  return { title, desc, readyDay: Math.max(y.day, (y.last ?? -7) + 7) };
}

const ready = who => {
  const offer = yardOffer(who), h = T.hour(now());
  return offer && today() >= offer.readyDay && h >= 7 && h < 20 && !player(who).shift;
};

// Advance on a completed visit, never while looking at a choice. A player who
// takes a month off still gets the next story when they come back.
const repairs = [
  ['A workbench rocks on one short leg. There’s a radio on it with a loose knob. Which one do you want?',
    'Level the bench', 'You set a glass of tea on the bench. It stays put. Someone passes you the beans and a stack of warm tortillas.',
    'Fix the radio', 'The knob turns again. The crew listens to the ball game over beans and tortillas.'],
  ['A driver brings a crate of peaches. The crate is coming apart and the counter scale thinks it weighs nothing.',
    'Brace the crate', 'The driver takes back a sturdy crate. You get the bruised ones sliced up over ice cream after supper.',
    'Reset the scale', 'Eighteen pounds. The cook splits them into six little bags to send home. You carry yours out in the crook of your arm.'],
  ['The crew found an old card table and a desk fan in the loft. Someone has already dealt a hand on the floor.',
    'Fit the table leaf', 'Four elbows go down on the table. The first game lasts through a whole pot of stew.',
    'Fix the fan switch', 'The fan blows three aces across the dock. Nobody will own up to the third one.'],
  ['A woman comes to return the book cart. One shelf sags in the middle and the little reading lamp has gone dark.',
    'Put in a shelf support', 'The heavy books go on the bottom shelf. Over chicken and rice, somebody reads aloud from a book about ships.',
    'Check the reading lamp', 'The shade turns the page a pale green. The last reader is still there while you wash the plates.'],
  ['Two men are making a sign for the exchange. They need a frame and a doorbell loud enough for the back room.',
    'Build the frame', 'You leave room for the names of the people working today. Somebody prints yours first, in red chalk.',
    'Pair the doorbell', 'The first ring brings six people running. The second brings a woman with a pan of enchiladas.'],
  ['The cook wants a new handle for the bread board. A driver wants to hear the score on a pocket radio.',
    'Shape a wooden grip', 'The cook tries the board with both hands and then just one. You get the heel of the loaf with butter.',
    'Clean the radio contacts', 'The game went to extra innings. The driver stays to help dry the dishes and hear how it comes out.']
];
const interviews = [
  ['The first driver off the dock agrees to an interview. Her thermos has a strip of yellow tape around it.',
    'What’s the tape for?', '“Mine’s yellow. My sister works nights. Hers is green.” Nell keeps that line.',
    'Who taught you to drive?', '“My sister. We used a church parking lot on Mondays.” Nell asks for a picture of them together.'],
  ['A man with a lunch pail is early for the bus. He has a red pencil behind his ear.',
    'Still keeping time?', '“Only for the beans. I put them on before work.” He shows you a timer set for the stop by his house.',
    'What’s in the pail?', '“My wife got tired of sandwiches. We trade at noon now.” He lifts the lid on two stuffed peppers.'],
  ['The woman who sold coffee here for thirty years has come to collect her urn.',
    'Who was your first customer?', '“A man who had a nickel and a story. He came up a nickel short.” You call the piece A Nickel Short.',
    'What will you do with the urn?', '“My niece gets married in April. She invited half the town.” Nell circles April on her calendar.'],
  ['A painter is putting a number on each door. He works from right to left.',
    'Why start over here?', '“The shade moves. I try to move with it.” Nell sends you back to get a picture at noon.',
    'Which number is hardest?', '“Eight. Everybody thinks the circles are the same size.” His brush hangs in the air while you check.'],
  ['A dispatcher takes off her headset for five minutes. A little mirror stands beside the keyboard.',
    'Can you see the gate from here?', '“I can see the coffee pot. The gate takes care of itself.” She tilts the mirror so you can see too.',
    'Do you know the drivers by voice?', '“I know the trucks. That one needs a belt.” You wait for the driver to come in and confirm it.'],
  ['The woman from the first column brings her sister by. This time the thermos has green tape.',
    'Did you read the story?', '“She cut it out and mailed it to me. We share a mailbox.” The sisters laugh in exactly the same voice.',
    'Who’s driving tonight?', '“Neither of us. Our mother got us tickets for the game.” They let you take a picture before they go.']
];
function assignment(who, ending) {
  const n = player(who).yard.visits || 0;
  if (ending === 'co_op' || ending === 'press') {
    const repair = ending === 'co_op', series = repair ? repairs : interviews;
    const [question, a, first, b, second] = series[n % series.length];
    const line = (t, line, skill) => repair ? { t, skill, line } : { t: '“' + t + '”', skill: 'interviewing', line };
    return { question: question + (repair ? '' : ' What do you ask?'),
      options: [line(a, first, 'woodwork'), line(b, second, 'electronics')] };
  }
  // Stable for this shift, including a cancelled and reopened prompt.
  const office = ending === 'office', r = rng(host.S.seed, who, 'yard', ending, today());
  const a = r.among(6, 14), b = r.among(3, 8);
  const question = office ? `The drawer held $${a}. A driver paid $${b} in cash. How much should be in the drawer now?`
    : `You unload ${a} crates from the truck and ${b} from the trailer. How many crates do you sign for?`;
  const total = a + b, label = n => office ? money(n) : n + ' crates';
  const line = office ? 'The clerk counts out ' + label(total) + ' and closes the drawer.' : 'The crew stacks all ' + label(total) + ' against the wall.';
  const choice = (t, right) => ({ t, right, line, skill: office ? 'bookkeeping' : 'strength' });
  const options = r.shuffle([total - 1, total, total + 1]).map(n => choice(label(n), n === total));
  options.push({ ...choice('Count together', false), sub: 'Full base pay' });
  return { question, options };
}

const busy = new WeakSet();
export async function visitYard(who, ask, present) {
  const y = player(who)?.yard;
  if (!ready(who) || busy.has(y) || !present()) return null;
  busy.add(y);
  try {
    const day = today(), ending = y.ending, job = jobs[ending], task = assignment(who, ending);
    const buttons = task.options.map((o, i) => ({ t: o.t, sub: o.sub, v: i + 1 }));
    buttons.push({ t: 'Leave', v: 0 });
    const value = await ask(job.title, job.desc + '<br><br>' + task.question, buttons, { icon: job.icon });
    const answer = task.options[value - 1];
    // Declining, loading another save or leaving the yard never consumes a visit.
    if (!answer || player(who)?.yard !== y || y.ending !== ending || today() !== day || !ready(who) || !present()) return null;
    y.last = day;
    y.visits = (y.visits || 0) + 1;
    const physical = ending === 'pay' || ending === 'co_op';
    skip(who, job.min, { alone: 0, working: physical ? .8 : .25, sitting: physical ? 0 : 1 });
    const bonus = answer.right ? job.bonus : 0, sum = (job.pay || 0) + bonus;
    if (sum) earn(who, sum, job.title, 'cash');
    if (ending === 'co_op') {
      eat(who, { fill: 55, water: 32, joy: 12 });
      shiftAll(who, { company: 28, purpose: 12 });
    }
    learn(who, answer.skill, job.min, 35);
    host.emit('yardvisit', { who, title: job.title, detail: answer.t + ' · ' + answer.line, ending, sum });
    return { title: job.title, line: answer.line, min: job.min, skill: answer.skill, sum, bonus };
  } finally {
    busy.delete(y);
  }
}

// Resolve the browser and story modules when the game starts. This also keeps
// the phone's offer lookup free of a dependency cycle with the story screen.
let world, timer = 0;
export async function begin() {
  const [{ G, X }, { P }, { choose, Screen }, { placeOf }] = await Promise.all([
    import('../../engine/core.js'), import('../../engine/walk.js'), import('./ui.js'), import('./story.js')
  ]);
  world = { G, X, P, choose, Screen, placeOf };
  X.prompts?.delete('yardwork');
  timer = 0;
}

function atYard() {
  const { G, X, P, Screen, placeOf } = world;
  if (!X.live || X.away || G.menu || G.indoors || P.car || P.frozen || Screen.on) return false;
  const at = placeOf('you', YARD), target = placeXZ(at);
  const door = at?.bld != null && host.City?.door?.(at.bld);
  const distance = p => p ? Math.hypot(p.x - P.x, p.z - P.z) : Infinity;
  return distance(door) <= 12 || distance(target) <= 20;
}

async function work() {
  const { X, choose } = world;
  X.prompts.delete('yardwork');
  const result = await visitYard('you', choose, atYard);
  if (!result) return;
  const { title, line, min, sum, bonus, skill } = result;
  const pay = sum ? money(sum) + ' cash' + (bonus ? ', including a ' + money(bonus) + ' bonus' : '') : 'Supper with the crew';
  const next = T.date(T.at(yardOffer('you').readyDay, 7));
  await choose(title, line + '<br><br>' + pay + ' · ' + min + ' minutes<br>Practice in ' + SKILLS[skill].n.toLowerCase() + '<br>Come back ' + next + ' from 7 am.', [{ t: 'Head out', cls: 'pri' }]);
}

export function step(dt) {
  if (!world || (timer -= dt) > 0) return;
  timer = .35;
  const prompts = world.X.prompts, y = player('you')?.yard;
  if (!prompts) return;
  if (!y || busy.has(y) || !ready('you') || !atYard()) return prompts.delete('yardwork');
  const job = jobs[y.ending];
  prompts.set('yardwork', [{ label: job.title, icon: job.icon, top: 8, act: work }]);
}
