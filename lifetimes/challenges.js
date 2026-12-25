// Optional starts use normal rules and stay winnable without a lucky event.
export const challenges = [
  {
    id: 'pilot',
    title: 'On borrowed wings',
    line: 'Keep flying long enough to pay off the debt and own your home.',
    bg: 'pilot',
    age: 30,
    goals: [
      ['Clear personal debt', (g) => !g.debt],
      ['Work for 15 years', (g) => g.career.totalYears >= 15],
      ['Own a paid-off house', (g) => g.house.value && !g.house.loan],
    ],
  },
  {
    id: 'street',
    title: 'The new neighbor',
    line: 'Come to San Antonio with one address in your pocket. Put down roots.',
    bg: 'newintown',
    age: 19,
    goals: [
      ['Make five friends', (g) => g.people.friends >= 5],
      ['Go to 12 invitations', (g) => g.people.went >= 12],
      ['Visit 12 neighborhoods', (g) => Object.keys(g.cityBook.stops).length >= 12],
      ['Help the neighborhood ten times', (g) => g.service >= 10],
    ],
  },
  {
    id: 'fortune',
    title: 'Starting at zero',
    line: 'Go from an empty wallet at eighteen to seven figures.',
    bg: 'own',
    age: 18,
    capital: 0,
    goals: [
      ['Start a business', (g) => Object.hasOwn(g.awards, 'business')],
      ['Expand to level five', (g) => Object.hasOwn(g.awards, 'team')],
      ['Reach $1 million in net worth', (g) => Object.hasOwn(g.awards, 'rich')],
    ],
  },
  {
    id: 'late',
    title: 'A second act',
    line: 'At sixty you have enough money to take one chance on a new direction.',
    bg: 'own',
    age: 60,
    capital: 12000,
    goals: [
      ['Finish a program', (g) => g.career.diplomas > 0],
      ['Earn two promotions', (g) => g.career.promotions >= 2],
      ['Collect a pension', (g) => g.career.pensionPaid > 0],
    ],
  },
  {
    id: 'family',
    title: 'A table for everybody',
    line: 'Pass on your family recipes, a home and a story.',
    bg: 'heir',
    age: 28,
    goals: [
      ['Become a parent', (g) => g.people.list.some((p) => p.kind === 'child')],
      ['Host three family reunions', (g) => g.people.reunions >= 3],
      ['Buy a home', (g) => g.house.value > 0],
      ['Publish two cookbooks', (g) => g.cityBook.edition >= 2],
    ],
  },
  {
    id: 'road',
    title: 'Traveling artist',
    line: 'Make a living in music and take your work on the road.',
    bg: 'musician',
    age: 21,
    goals: [
      ['Visit ten destinations', (g) => g.places.length >= 10],
      ['Finish three creative projects', (g) => g.completed.length >= 3],
      ['Reach guitar level 100', (g) => g.skills.guitar >= 100],
      ['Win five competitions', (g) => g.wins >= 5],
    ],
  },
  {
    id: 'community',
    title: 'The long way back',
    line: 'Leave the halfway house, qualify for a new job and help somebody else.',
    bg: 'prison',
    age: 29,
    goals: [
      ['Move into a new home', (g) => g.moves > 0],
      ['Finish a program', (g) => g.career.diplomas > 0],
      ['Work for ten years', (g) => g.career.totalYears >= 10],
      ['Give $5,000 to students', (g) => g.giving >= 5000],
    ],
  },
  {
    id: 'child',
    title: 'A childhood wish',
    line: 'Grow up to become a doctor and leave money for the next class.',
    bg: 'birth',
    age: 0,
    goals: [
      ['Complete medical school', (g) => g.papers.medicine],
      ['Work in medicine', (g) => Object.hasOwn(g.career.history, 'doctor')],
      ['Give $50,000 to students', (g) => g.giving >= 50000],
    ],
  },
];
export function challengeInfo(g) {
  const c = challenges.find((x) => x.id === g.challenge);
  if (!c) return null;
  const goals = c.goals.map(([text, test]) => ({ text, done: !!test(g) || Object.hasOwn(g.checklist, text) }));
  const earned = goals.filter((x) => x.done).length;
  return {
    title: c.title,
    goals,
    earned,
    summary:
      earned === goals.length
        ? 'Completed at age ' + (g.finished ?? g.age)
        : earned + ' of ' + goals.length + ' completed',
  };
}
export function updateChallenge(g) {
  const info = challengeInfo(g);
  if (!info) return;
  for (const step of info.goals) if (step.done) g.checklist[step.text] ??= g.age;
  if (info.earned === info.goals.length) g.finished ??= g.age;
}
