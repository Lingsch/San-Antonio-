// Where people go on a day off: what it is, when, and what it costs. at: a place on the map (by the road, near the water), trade: the nearest one of that kind.
// kind: water, play, sights, night. The day's own reasons (dow, season, hours) decide if it is on.
export const OUT = [
  { id: 'park', kind: 'play', n: 'Fiesta Park', icon: 'ferris', at: [-11835, -19203], yaw: 3.14, hours: [10, 22], cost: 54, d: 'A wooden coaster that\'s a hundred and forty-seven feet high, a wheel, and a tower that lets go of you.' },
  { id: 'woodlawn', kind: 'water', n: 'Woodlawn Lake', icon: 'fishing', at: [-4160, -2476], yaw: 1.57, d: 'Sunfish, catfish, ducks with opinions. Kayaks at the ramp, fifteen dollars.' },
  { id: 'elmendorf', kind: 'water', n: 'Elmendorf Lake', icon: 'river', at: [-5242, -336], yaw: 0, d: 'Quiet water on the West Side. The egrets own the island.' },
  { id: 'bluestar', kind: 'water', n: 'The river at Blue Star', icon: 'river', at: [-889, 1734], yaw: 1.57, d: 'Kayaks go in below the bridge, and come out at the missions, if your arms hold.' },
  { id: 'brackenridge', kind: 'water', n: 'The river in Brackenridge Park', icon: 'fishing', at: [988, -3353], yaw: 3.14, d: 'Old trees, slow water, and somebody\'s birthday at every table.' },
  { id: 'mission', kind: 'water', n: 'The Mission Reach', icon: 'fishing', at: [1123, 6203], yaw: 0, d: 'Herons, bass, and eight miles of path on both sides.' },
  { id: 'float', kind: 'water', n: 'The float', icon: 'river', at: [1118, 6210], yaw: 0, hours: [10, 18], year: [42, 94], off: 'When it\'s warm', cost: 14, d: 'An inner tube, the river, and four hundred other people with the same idea.' },
  { id: 'riverlights', kind: 'night', n: 'The lights on the river', icon: 'star', at: [-245, 66], yaw: 0, hours: [17.5, 25], year: [106, 7], off: 'From the end of fall until Three Kings', d: 'A hundred thousand bulbs in the trees over the River Walk, and a candle in a paper bag every seven feet.' },
  { id: 'tree', kind: 'night', n: 'The tree in Travis Park', icon: 'tree', at: [-291, -224], yaw: 3.14, hours: [17.5, 23], year: [106, 7], off: 'From the end of fall until Three Kings', d: 'Fifty feet of it, and people who sing underneath. You don\'t have to know the second verse.' },
  { id: 'camp', kind: 'sights', n: 'The campground in Government Canyon', icon: 'tent', at: [-26150, -13835], yaw: 0, hours: [13, 22], cost: 18, d: 'A tent, a fire, and no lights in any direction. They rent you what you don\'t own.' },
  { id: 'mud', kind: 'play', n: 'The mud hole off Noyes Road', icon: 'veh_pickup', at: [-12040, 19214], yaw: 1.57, hours: [11, 19.5], dow: [5, 6], d: 'Two hundred and ten feet of it, a jar with money in it, and a man with a tractor. Bring a truck, or rent the old one.' },
  { id: 'hunt', kind: 'sights', n: 'A morning in a deer blind', icon: 'deer', at: [-22416, -23322], yaw: 3.14, hours: [4.5, 8], year: [92, 14], off: 'In the fall', cost: 60, d: 'Chema Obregón\'s hill, past Helotes. Two hours of not talking. Afternoons too, after four.' },
  { id: 'calaveras', kind: 'water', n: 'Calaveras Lake', icon: 'fish', at: [17618, 10655], yaw: .79, d: 'Red drum and blue catfish as long as your leg. Boats at the dock.' },
  { id: 'braunig', kind: 'water', n: 'Braunig Lake', icon: 'fish', at: [9357, 17404], yaw: .79, d: 'The power plant keeps it warm, and the fish have never heard of winter.' },
  { id: 'chess', kind: 'play', n: 'Chess at the library', icon: 'chess', trade: 'library', hours: [10, 20], d: 'The table by the window. On Saturdays a boy who\'s ten beats everybody.' },
  { id: 'bowling', kind: 'play', n: 'Bowling, and the machines', icon: 'bowling', trade: 'fun', hours: [11, 24], cost: 17, d: 'Two games, rented shoes, somebody else\'s nachos.' },
  { id: 'cinema', kind: 'sights', n: 'A movie', icon: 'cinema', trade: 'cinema', hours: [11, 23], cost: 11.5, d: 'Nine of them this year, all made here.' },
  { id: 'zoo', kind: 'sights', n: 'The zoo', icon: 'zoo', trade: 'zoo', hours: [9, 17], cost: 27, d: 'The hippo\'s eleven, and she looks at you like a principal.' },
  { id: 'museum', kind: 'sights', n: 'A museum', icon: 'museum', trade: 'museum', hours: [10, 17], cost: 14, d: 'It\'s cool in there, and nobody hurries.' },
  { id: 'loteria', kind: 'play', n: 'Lotería in the church hall', icon: 'loteria', trade: 'church', hours: [12.5, 17], dow: [6], cost: 2, d: 'Sundays after the ten o\'clock. Bring your own beans if you\'re serious.' },
  { id: 'dance', kind: 'night', n: 'Dancing', icon: 'dance', trade: 'club', hours: [20, 26], dow: [3, 4, 5], cost: 12, d: 'Thursday to Saturday. The floor\'s the size of a church, and nobody stands along the walls for long.' },
  { id: 'karaoke', kind: 'night', n: 'Karaoke', icon: 'mic', trade: 'bar', hours: [20, 25], dow: [1, 2, 6], d: 'Tuesday, Wednesday and Sunday. You don\'t have to be good. You have to mean it.' },
  { id: 'hoops', kind: 'play', n: 'Basketball', icon: 'basketball', trade: 'gym', hours: [6, 22], d: 'The court behind the gym, and five hundred and forty-eight more, in parks and behind schools. Somebody\'s always short one.' },
  { id: 'downs', kind: 'night', n: 'Selma Downs', icon: 'horse', at: [15406, -18541], yaw: 3.14, hours: [17.8, 22.5], dow: [4, 5], d: 'Six races, Friday and Saturday. The horses don\'t know the odds.' },
  { id: 'fly', kind: 'sights', n: 'A flying lesson', icon: 'airport', at: [1227, 9531], hours: [8, 18], cost: 160, d: 'Stinson Field, one of the oldest ones there is. You get to hold it yourself.' }
];
