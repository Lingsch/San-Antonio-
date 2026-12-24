// The 24 kinds of task that every job is a mix of (Two-One-Oh, Lists tab). Each has a quick way (hold, and it gets done at the pace of your skill)
// and a by-hand way (play), which twooneoh/js/tasks.js draws. skills: what it uses and teaches, main one first.
//   at: what in the room it is done at (tags of things, Chat 3), people: somebody has to be there, out: it takes you out of the building.
const T = (id, group, n, quick, hand, play, skills, o = {}) => ({ id, group, n, quick, hand, play, skills, ...o });
export const TASK_LIST = [
  T('scan', 'things', 'Scan and ring up', 'Ring up the line.', 'Pass each thing over the glass, weigh the loose ones, count back the change.', 'scan', ['math', 'talking'], { at: ['register'], people: 1 }),
  T('stock', 'things', 'Stock and straighten', 'Fill the shelf.', 'Old dates to the front, labels out, nothing crushed.', 'stock', ['logistics', 'strength'], { at: ['shelf', 'cooler'] }),
  T('carry', 'things', 'Carry and load', 'Move it where it goes.', 'Lift with your legs, heavy on the bottom, tie it down.', 'load', ['strength', 'logistics'], { at: ['dock', 'pallet', 'truck'] }),
  T('clean', 'things', 'Clean', 'Leave it clean.', 'Sweep to the pan, then mop your way out of the room.', 'clean', ['stamina', 'managing'], { at: ['floor', 'sink', 'mop'] }),
  T('sort', 'things', 'Sort and pack', 'Get it into the right boxes.', 'Every piece to its own bin, then tape it shut.', 'sort', ['logistics', 'math'], { at: ['shelf', 'table'] }),
  T('prep', 'food', 'Prep', 'Get the kitchen ready.', 'Chop to the size on the card. Keep your fingers.', 'chop', ['knife', 'sauces'], { at: ['counter', 'cuttingboard'] }),
  T('cook', 'food', 'Cook', 'Work the line.', 'Flip it, stir it, pull it off the heat in time.', 'cook', ['stove', 'grill'], { at: ['stove', 'grill'] }),
  T('serve', 'food', 'Serve', 'Take the orders out.', 'Remember who had what, and get it there hot.', 'serve', ['talking', 'plating'], { at: ['table', 'counter'], people: 1 }),
  T('fix', 'tools', 'Find the fault and fix it', 'Get it running.', 'Listen, test, open it, find the bad part, put in a good one.', 'fix', ['engines', 'electronics'], { at: ['bench', 'lift', 'car'] }),
  T('build', 'tools', 'Build', 'Put it up.', 'Measure, cut, set it, nail it.', 'build', ['framing', 'woodwork'], { at: ['lumber', 'frame'] }),
  T('wire', 'tools', 'Wire and plumb', 'Run the lines.', 'Shut it off. Get it from here to there without a leak or a spark.', 'wire', ['wiring', 'plumbing'], { at: ['panel', 'pipe'] }),
  T('paint', 'tools', 'Paint', 'Put on a coat.', 'Cut in the edges, keep it wet, no drips.', 'paint', ['painting', 'bodywork'], { at: ['wall', 'car'] }),
  T('dig', 'tools', 'Dig and plant', 'Work the ground.', 'Dig to the line, set it straight, water it in.', 'dig', ['landscaping', 'gardening'], { at: ['bed', 'lawn'], out: 1 }),
  T('sell', 'people', 'Sell', 'Help a customer.', 'Find out what they came for before you say what you have.', 'sell', ['selling', 'reading_people'], { people: 1 }),
  T('teach', 'people', 'Teach', 'Give the class.', 'Say it, show it, find the one who did not get it.', 'teach', ['teaching', 'speaking'], { at: ['board', 'desk'], people: 1 }),
  T('treat', 'people', 'Examine and treat', 'See the patient.', 'Ask, look, listen, rule things out, then do the least that works.', 'treat', ['nursing', 'medicine'], { at: ['bed', 'gurney'], people: 1 }),
  T('rescue', 'people', 'Rescue', 'Get them out.', 'Look first. Decide who comes first. Then move.', 'rescue', ['rescue', 'firefighting'], { people: 1, out: 1 }),
  T('question', 'people', 'Question', 'Get the story.', 'Ask, listen, and notice what does not fit.', 'question', ['interviewing', 'reading_people'], { people: 1 }),
  T('perform', 'people', 'Perform', 'Play the set.', 'Come in on time, hold it together, watch the room.', 'perform', ['guitar', 'singing'], { at: ['stage'], people: 1 }),
  T('write', 'paper', 'Write', 'Write it up.', 'Pick the words that say it plainly.', 'write', ['writing', 'research'], { at: ['desk', 'computer'] }),
  T('file', 'paper', 'File and count', 'Get the numbers to agree.', 'Match every line to a paper. Find the one that is off.', 'count', ['bookkeeping', 'computers'], { at: ['desk', 'filecab', 'register'] }),
  T('plan', 'paper', 'Plan', 'Work out the day.', 'Who, when, where, and what goes wrong if it rains.', 'plan', ['managing', 'logistics'], { at: ['desk', 'board'] }),
  T('drive', 'out', 'Drive or fly', 'Make the run.', 'The real streets, the real traffic, and whatever is in the back.', 'drive', ['cars', 'trucks'], { out: 1 }),
  T('patrol', 'out', 'Patrol', 'Walk the round.', 'Every door, every corner, and what is different from yesterday.', 'patrol', ['reading_people', 'stamina'], { out: 1 }),
];
export const TASKS = Object.fromEntries(TASK_LIST.map(t => [t.id, t]));
export const TASK_GROUPS = { things: 'With things', food: 'With food', tools: 'With tools', people: 'With people', paper: 'With paper', out: 'Out and about' };
