import { SKILLS } from '../people/data/skills.js';
import { change, log, money, roll } from './kit.js';

export const traits = {
  curious: ['Curious', 'Learn faster in practice and begin with extra smarts.'],
  kind: ['Kind', 'A little happier each year. More rewarding community work.'],
  bold: ['Bold', 'Begin with extra charm. Better odds in competitions.'],
  steady: ['Steady', 'Begin with extra health and lose less to aging.'],
  creative: ['Creative', 'Pick up hobbies faster. Earn more from projects.'],
};
export const interests = [
  ['Photography', 'photography', 'a book of portraits', 'a night in a tiny darkroom', 'the city photo show'],
  [
    'Painting',
    'painting_art',
    'a mural under the railway',
    'an afternoon painting outside',
    'the public art exhibition',
  ],
  ['Cooking', 'grill', 'a family cookbook', 'Sunday over a hot grill', 'the barbecue cook-off'],
  [
    'Creative writing',
    'writing',
    'a collection of short stories',
    'a quiet morning revising a story',
    'the short fiction prize',
  ],
  ['Guitar', 'guitar', 'a live album', 'a long night learning chords', 'the summer talent show'],
  ['Track', 'running', 'a neighborhood running club', 'an early morning on the track', 'the river race'],
  ['Theater', 'acting', 'a one-person play', 'the afternoon at rehearsal', 'the fringe festival'],
  ['Gardening', 'gardening', 'a pollinator garden', 'Saturday pulling weeds', 'the county flower show'],
  ['Woodworking', 'woodwork', 'a set of rocking chairs', 'a day at the workbench', 'the local craft fair'],
  ['Programming', 'computers', 'a puzzle game', 'a rainy weekend writing code', 'the game makers’ showcase'],
  ['Dance', 'dancing', 'a dance revue', 'a few evenings at the studio', 'the two-step competition'],
  [
    'Storytelling',
    'storytelling',
    'an oral history of my block',
    'a lunch break trading stories',
    'the tall tale contest',
  ],
  ['Stargazing', 'research', 'an atlas of dark skies', 'a night charting stars', 'the science exhibition'],
  ['Animal training', 'animals', 'a dog agility course', 'the weekend teaching a dog to spin', 'the agility meet'],
  ['Baking', 'baking', 'a pan dulce pop-up', 'the morning folding pastry', 'the county bake-off'],
  ['Robotics', 'electronics', 'a tiny mechanical band', 'a few hours fixing a circuit', 'the robotics invitational'],
];
export const tours = [
  ['Market Square', 0, 'talking', 'I spent the afternoon following my nose from stall to stall.'],
  ['The river at dawn', 0, 'running', 'I got there before the tour boats. There were herons in the shallows.'],
  ['A Southtown art walk', 0, 'painting_art', 'I fell in love with a painting much too big to fit through our door.'],
  ['A day on the Mission Reach', 0, 'cycling', 'I rode along the old aqueduct and cooled off under a pecan tree.'],
  ['The Hill Country', 80, 'photography', 'I stopped for peaches. The paper sack was empty by the time I got home.'],
  ['The Gulf Coast', 340, 'swimming', 'I watched the shrimp boats come in and got sand in both shoes.'],
  ['Big Bend', 720, 'climbing', 'I slept under the Milky Way. The desert got cold before midnight.'],
  ['Santa Fe', 1200, 'design', 'I came home from Santa Fe with a pocket full of sketches.'],
  ['Mexico City', 1650, 'languages', 'I learned to navigate the Metro and found a bakery worth going back for.'],
  ['New Orleans', 1400, 'singing', 'I followed a brass band through three neighborhoods.'],
  ['Tokyo', 3850, 'computers', 'I caught the last train out of Shinjuku and saw the city light up.'],
  ['Florence', 3900, 'history', 'I spent so long looking at ceilings that I came home with a stiff neck.'],
  [
    'New Zealand',
    6100,
    'boats',
    'I took a little boat out into the sound. I could hear the seals long before I saw them.',
  ],
];
export function initActivities(g) {
  Object.assign(g, {
    pets: [],
    petHistory: [],
    projects: {},
    wins: 0,
    places: [],
    service: 0,
    condition: '',
    contests: {},
    completed: [],
    routine: 'balance',
    visits: 0,
  });
}
export const habits = {
  balance: ['A little of everything', 'Steady energy, time to unwind.'],
  active: ['Move every morning', 'More health, less leisure.'],
  books: ['Keep a reading list', 'Build smarts and reading skill.'],
  nights: ['Go out on weekends', 'More charm and joy. Costs $360 a year as an adult.'],
  hustle: ['Freelance after hours', 'Earn a little more and give up some rest.'],
};
export function tickActivities(g) {
  const r = roll(g, 'condition');
  let loss = (g.age < 28 ? 1 : g.age < 55 ? 2 : g.age < 75 ? 3 : 5) + r.among(-1, 1);
  if (g.trait === 'steady') loss--;
  if (g.trait === 'kind') change(g, { joy: 1 });
  if (g.condition) loss += 3;
  if (!g.condition && g.age > 21 && r.is(g.age > 60 ? 0.16 : 0.065)) {
    g.condition = r.pick([
      'a sore knee',
      'a persistent cough',
      'trouble sleeping',
      'an aching shoulder',
      'a toothache',
    ]);
    log(g, 'health', 'I started having trouble with ' + g.condition + '. I can book a visit in Activities.');
  }
  change(g, { health: -loss, joy: -r.among(1, 4) });
  if (g.age < 6 || g.routine === 'balance') change(g, { health: 1, joy: 1 });
  else if (g.routine === 'active') change(g, { health: 4, joy: -1, skills: { stamina: 2 } });
  else if (g.routine === 'books') change(g, { smarts: 2, skills: { reading: 3 } });
  else if (g.routine === 'nights') change(g, { charm: 2, joy: 3, cash: g.age >= 18 ? -360 : 0 });
  else if (g.routine === 'hustle')
    change(g, { cash: g.age < 18 ? 850 : 4800, health: -2, joy: -1, skills: { selling: 2 } });
  for (const p of g.pets) {
    p.age++;
    if (p.age >= p.years) {
      log(
        g,
        'home',
        'My ' + p.kind + ' ' + p.name + ' died at ' + p.age + '. I kept my favorite picture by the door.',
        true
      );
      change(g, { joy: -6 });
      g.petHistory.push(p.name);
    } else change(g, { joy: 1 });
  }
  g.pets = g.pets.filter((p) => p.age < p.years);
}
function act(g, label, desc, category, text, effects, disabled) {
  const cost = -(effects.cash || 0);
  return {
    label,
    desc: (cost > 0 ? money(cost) + ' · ' : '') + desc,
    disabled: disabled || (cost > 0 && g.cash < cost ? 'Need ' + money(cost - g.cash) + ' more' : ''),
    apply() {
      change(g, effects);
      log(g, category, text);
    },
  };
}
export function wellness(g) {
  if (g.age < 4)
    return [
      act(
        g,
        'Listen to a bedtime story',
        'Smarts',
        'life',
        'I wanted to hear the part about the little red truck again.',
        { smarts: 4, joy: 2, skills: { reading: 2 } }
      ),
      act(g, 'Play peekaboo', 'Charm', 'family', 'I could get a laugh just by hiding behind a napkin.', {
        charm: 4,
        joy: 4,
      }),
      act(g, 'Take a nap', 'Health', 'health', 'I fell asleep to the sound of the ceiling fan.', {
        health: 6,
        joy: 3,
      }),
      act(g, 'Stack blocks', 'Coordination', 'life', 'My tower made it all the way up to my chin.', {
        smarts: 3,
        skills: { design: 5 },
      }),
    ];
  return [
    {
      label: g.condition ? 'Get help with ' + g.condition : 'Get a checkup',
      desc: 'Health · Covered by the neighborhood clinic',
      apply() {
        change(g, { health: g.condition ? 16 : 9, joy: 3 });
        log(
          g,
          'health',
          g.condition
            ? 'I got help with ' + g.condition + '. I feel better.'
            : 'I went for a checkup at the neighborhood clinic.'
        );
        g.condition = '';
        g.visits++;
      },
    },
    act(g, 'Go swimming', 'Health and stamina', 'health', 'I swam until the lifeguard called closing time.', {
      health: 10,
      joy: 3,
      skills: { swimming: 8, stamina: 5 },
    }),
    act(
      g,
      'Quiet weekend',
      'Happiness and rest',
      'health',
      'I kept the whole weekend open. I even got to sleep in.',
      { joy: 13, health: 4 }
    ),
    act(
      g,
      'Try a new look',
      'Charm and confidence',
      'life',
      'I went for a different haircut. It took a few days to get used to my reflection.',
      { charm: 7, joy: 5 }
    ),
    act(g, 'Use the library', 'Smarts and reading', 'life', 'I came in for one book and left with a whole stack.', {
      smarts: 7,
      skills: { reading: 10, research: 4 },
    }),
    act(
      g,
      'Walk the neighborhood',
      'Free exercise',
      'city',
      'I took the long way around ' + g.area + ' and discovered a shortcut.',
      { health: 6, joy: 6, skills: { running: 6 } }
    ),
  ];
}
export function routines(g) {
  return Object.entries(habits)
    .filter(([k]) => g.age >= 6 && (k !== 'hustle' || g.age >= 16))
    .map(([k, [label, desc]]) => ({
      label,
      desc,
      disabled: g.routine === k ? 'Current routine' : '',
      apply() {
        g.routine = k;
        log(g, 'health', 'I decided to make a habit of this. ' + label + '.');
      },
    }));
}
export function practice(g, id) {
  const s = SKILLS[id],
    points = g.trait === 'curious' ? 15 : 11;
  return act(
    g,
    'Practice ' + s.n.toLowerCase(),
    'Gain up to ' + points + ' points',
    'school',
    'I set aside an hour every afternoon for ' + s.n.toLowerCase() + '.',
    { smarts: 2, skills: { [id]: points } },
    (g.skills[id] || 0) >= 100 ? 'Mastered' : ''
  );
}
export function hobby(g, i) {
  const [, k, piece, time, contest] = interests[i],
    level = g.skills[k] || 0,
    count = g.projects[k] || 0,
    talent = g.trait === 'creative';
  const chance = Math.max(12, Math.min(94, Math.round(level * 0.82) + 12 + (g.trait === 'bold' ? 10 : 0)));
  const prize = g.age < 16 ? 120 : g.age < 18 ? 420 : 1750;
  const finished = count === 2,
    fee = g.age < 18 ? 0 : 120;
  return [
    act(g, 'Practice', 'Skill and happiness', 'life', 'I spent ' + time + '.', {
      skills: { [k]: talent ? 16 : 12 },
      joy: 6,
    }),
    {
      label: finished ? 'Finish ' + piece : (count ? 'Keep working on ' : 'Start ') + piece,
      desc: 'Step ' + (count + 1) + ' of 3' + (fee ? ' · ' + money(fee) : ''),
      disabled: level < 10 ? 'Reach skill 10 first' : g.cash < fee ? 'Need ' + money(fee - g.cash) + ' more' : '',
      apply() {
        g.projects[k] = finished ? 0 : count + 1;
        change(g, { skills: { [k]: 7 }, cash: -fee, joy: 4 });
        if (finished) {
          const pay = Math.round((g.age < 16 ? 1 : g.age < 18 ? 5 : 40) * level * (talent ? 1.5 : 1));
          g.completed.push({ k, piece, age: g.age });
          change(g, { cash: pay, joy: 12, charm: 5 });
          log(g, 'life', 'I finished ' + piece + '. It brought in ' + money(pay) + '.', true);
        } else log(g, 'life', count ? 'I was nearly done with ' + piece + '.' : 'I started work on ' + piece + '.');
      },
    },
    {
      label: 'Enter ' + contest,
      desc: chance + '% chance · Prize ' + money(prize),
      disabled: g.contests[k] === g.age ? 'Entered this year' : level < 20 ? 'Reach skill 20 first' : '',
      apply() {
        g.contests[k] = g.age;
        let win = roll(g, 'competition' + k).int(100) < chance;
        change(g, { joy: win ? 12 : 1, charm: 3, cash: win ? prize : 0, skills: { [k]: 6 } });
        if (win) g.wins++;
        log(
          g,
          'city',
          win
            ? 'I took first place at ' + contest + ' and won ' + money(prize) + '.'
            : 'I entered ' + contest + '. No prize this time. I came home with ideas for next year.',
          win
        );
      },
    },
  ];
}
export function travel(g) {
  return tours
    .filter(([, cost]) => g.age >= 18 || !cost)
    .map(([place, cost, skill, text]) => ({
      ...act(g, place, SKILLS[skill].n + (g.places.includes(place) ? ' · Visit again' : ''), 'city', text, {
        cash: -cost,
        joy: cost ? 15 : 6,
        skills: { [skill]: 8 },
      }),
      apply() {
        change(g, { cash: -cost, joy: cost ? 15 : 6, skills: { [skill]: 8 } });
        if (!g.places.includes(place)) g.places.push(place);
        log(g, 'city', text, cost >= 1200);
      },
    }));
}
export function community(g) {
  const choices = [
    ['Help at the food pantry', 'I packed grocery bags until we ran out of beans.', 'logistics'],
    ['Clean up the creek', 'We hauled two tires and a rusty tricycle out of the creek.', 'stamina'],
    ['Interview an old neighbor', 'I recorded a neighbor’s memories of our street before it was paved.', 'listening'],
    ['Organize a block party', 'I got almost everyone in ' + g.area + ' out for a potluck.', 'leading'],
    ['Mentor a student', 'I showed up for tutoring every Thursday.', 'teaching'],
    ['Raise funds for a playground', 'We made enough at the raffle to put swings back in the park.', 'fundraising'],
  ]
    .slice(0, g.age < 16 ? 3 : 6)
    .map(([label, text, id]) => ({
      label,
      desc: SKILLS[id].n + ' and goodwill',
      apply() {
        change(g, { joy: g.trait === 'kind' ? 14 : 8, charm: 3, skills: { [id]: 8, contacts: 5 } });
        g.service++;
        log(g, 'city', text, g.service % 5 === 0);
      },
    }));
  if (g.age >= 18)
    for (let amount of [500, 5000, 50000])
      choices.push({
        label: 'Give ' + money(amount),
        desc: 'To a neighborhood scholarship fund',
        disabled: g.cash < amount ? 'Not enough cash' : '',
        apply() {
          change(g, { cash: -amount, joy: 10 });
          g.giving += amount;
          log(g, 'city', 'I put ' + money(amount) + ' toward a scholarship for someone from ' + g.area + '.', true);
        },
      });
  return choices;
}
export function pets(g) {
  const a = g.pets.map((p) =>
    act(
      g,
      'Play with ' + p.name,
      'Age ' + p.age + ' · ' + p.kind,
      'home',
      'I spent an unhurried afternoon with ' + p.name + '.',
      { joy: 12, health: 3, skills: { animals: 7 } }
    )
  );
  if (g.pets.length < 3)
    for (const [kind, name, years] of [
      ['dog', 'Pinto', 14],
      ['cat', 'Pickle', 17],
      ['rabbit', 'Bunny', 10],
      ['parakeet', 'Lime', 12],
    ]) {
      const fee = g.age >= 18 ? 150 : 0;
      a.push({
        label: 'Adopt a ' + kind,
        desc: fee ? '$150 · $280 each year' : 'With family help',
        namePrompt: 'What will you call your ' + kind + '?',
        defaultName: name,
        disabled: g.cash < fee ? 'Need $150' : '',
        apply(n) {
          n = n || name;
          g.pets.push({ kind, name: n, age: 0, years: years + roll(g, kind + n).among(-2, 2) });
          change(g, { cash: -fee, joy: 12, skills: { animals: 6 } });
          log(g, 'home', 'I brought home a ' + kind + ' named ' + n + '.', true);
        },
      });
    }
  return a;
}
export function oddJobs(g) {
  if (g.age < 8) return [];
  return [
    ['Water plants', 'gardening', 35, 'I carried a watering can up and down our street.'],
    ['Sell homemade cookies', 'baking', 65, 'I sold the last of the cookies before noon.'],
    ['Pet sit', 'animals', 130, 'I learned the feeding schedules of six different cats.'],
    ['Work a market stall', 'selling', 250, 'I took the Saturday shifts at a fruit stand.'],
    ['Take on design commissions', 'design', 420, 'I spent my weekends making posters for local events.'],
  ]
    .slice(0, g.age < 12 ? 2 : g.age < 16 ? 3 : 5)
    .map(([label, id, base, text]) => {
      let amount = Math.round(base * (g.age < 16 ? 1 : g.age < 18 ? 3 : 6) * (1 + (g.skills[id] || 0) / 120));
      return act(
        g,
        label,
        'Earn ' + money(amount) + ' · ' + SKILLS[id].n,
        'work',
        text + ' I made ' + money(amount) + '.',
        { cash: amount, skills: { [id]: 8 }, joy: 2 }
      );
    });
}
