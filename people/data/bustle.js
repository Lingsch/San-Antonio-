// Places where there are always people, and how many at what hour. x, z, r: where and how far around. n: how many at the busiest time. by: a curve below. look: what people stop and look at. days: 0 is Monday. young: more children
export const BY = { sights: [[7, .06], [9, .35], [11, .8], [13, 1], [16, .95], [19, .7], [21.5, .45], [23.5, .12], [26, .04]], evening: [[8, .1], [11, .4], [13, .6], [17, .75], [19, 1], [21.5, .9], [23.5, .35], [26, .08]], noon: [[7, .15], [11, .55], [12, 1], [13.5, .8], [16, .35], [18, .4], [21, .12], [24, .03]], school: [[7, .2], [8.5, .9], [12, 1], [15, .8], [17, .35], [21, .12], [24, .03]], gate: [[8, .1], [10, 1], [12, .8], [16, .6], [18, .8], [20, .2], [22, .04]] };
export const BUSTLE = [
  { id: 'alamo', x: -21, z: 5, r: 21, n: 120, by: 'sights', young: .2, look: [2, 6], end: 1.3 }, { id: 'west', x: -68, z: 2, r: 24, n: 62, by: 'sights', young: .16, end: 1.3 }, { id: 'plaza', x: -58, z: 86, r: 28, n: 66, by: 'sights', young: .18, end: 1.3 },
  { id: 'market', x: -1290, z: 64, r: 46, n: 112, by: 'evening', young: .16, end: 1.5 }, { id: 'main', x: -722, z: 152, r: 32, n: 86, by: 'noon', end: 1.3 },
  { id: 'travis', x: -302, z: -247, r: 32, n: 74, by: 'noon', end: 1.2 }, { id: 'hemisfair', x: 196, z: 648, r: 52, n: 112, by: 'sights', young: .32, end: 1.8 },
  { id: 'villita', x: -240, z: 486, r: 30, n: 52, by: 'sights', end: 1.4 }, { id: 'pearl', x: 460, z: -1859, r: 56, n: 132, by: 'evening', young: .16, end: 1.6 },
  { id: 'zoo', x: 1352, z: -4046, r: 34, n: 72, by: 'gate', young: .36, end: 1.8 }, { id: 'utsa', x: -12891, z: -17408, r: 70, n: 124, by: 'school', young: 0, week: 1 },
  { id: 'hilltop', x: 256, z: -4016, r: 52, n: 72, by: 'school', young: 0, week: 1 }, { id: 'quarry', x: 545, z: -7685, r: 60, n: 72, by: 'evening', young: .14, end: 1.4 },
  { id: 'arena', x: 4720, z: -114, r: 105, n: 190, by: 'game', young: .2 },      // only on the evening of a home game, before it and after it
  { id: 'laguna', x: -20751, z: -3584, r: 44, n: 84, by: 'gate', young: .34, end: 1.6 }, { id: 'riverside', x: -36, z: 206, r: 30, n: 52, by: 'evening', end: 1.4 }
];
// on the River Walk: how many within seventy meters of you, on both banks together
export const RIVER = { n: 132, by: 'evening', end: 1.3 };
