// Fireworks: which nights, from where, and what gets said on the grass. day: the id in calendar.js; hour: from and to; at: where they go up; r: how far away it is still worth looking up.
export const SHOWS = [
  { id: 'fourth', day: 'fourth', hour: [21.5, 22.6], at: [-4420, -2900], w: 210, h: [105, 210], r: 4200, water: 1, sit: 640, end: 'That was the last one. Everybody sits there for a minute anyway, in case it wasn\'t.' },
  { id: 'fiestaend', day: 'nightparade', hour: [23, 23.6], at: [330, 700], w: 120, h: [190, 330], r: 3600, end: 'Fiesta\'s over. There\'s confetti in your shoes until June.' },
  { id: 'midnight', day: 'newyear', hour: [0, .75], at: [330, 700], w: 170, h: [190, 330], r: 4200, end: 'That\'s that year.' }
];
// the nights on which the whole city shoots its own, out of driveways, and nobody has a permit
export const YARDS = [{ day: 'fourth', hour: [20.7, 24] }, { day: 'newyear', hour: [0, 1.6] }, { eve: 'newyear', hour: [22.2, 24] }];
export const GRASS = ['Look up, mijo. Look up!', 'Ooooh.', 'That one\'s the willow. That\'s the good one.', 'My dad worked for the city. He used to light these.', 'I counted. It takes a second and a half until you hear it.', 'She\'s crying. She\'s two. She thinks the sky broke.', 'Is that the end? That wasn\'t the end.', 'They cost four hundred dollars each. Boom. There goes my rent.', 'Every year I say we\'ll bring bug spray.', 'I had my first kiss right over there. It wasn\'t him.', 'The ducks hate this.'];
export const DOG = 'Your phone hums. The neighbor says your dog is in the bathtub, and he\'s fine, but he isn\'t coming out.';
