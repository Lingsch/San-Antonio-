// Crimes: what the law makes of an act, how it is noticed, and what follows. The numbers are the game's, in game days. cls: ticket, C, B, A (misdemeanors),
// F3, F2, F1 (felonies). worth: the lines at which a theft gets heavier. heat: how hard the police look, 0 to 100. The game never teaches how any of it is really done.
const C = (id, group, n, cls, o) => ({ id, group, n, cls, ...o });
export const CLASSES = { ticket: { n: 'a ticket', fine: [40, 260], jail: 0, bail: 0, record: 0 }, C: { n: 'a Class C misdemeanor', fine: [120, 500], jail: 0, bail: 0, record: 1 }, B: { n: 'a Class B misdemeanor', fine: [300, 1500], jail: [1, 5], bail: 800, record: 2 }, A: { n: 'a Class A misdemeanor', fine: [800, 3500], jail: [3, 12], bail: 2000, record: 4 }, F3: { n: 'a felony', fine: [1500, 6000], jail: [10, 28], bail: 6000, record: 8 }, F2: { n: 'a serious felony', fine: [3000, 9000], jail: [24, 56], bail: 18000, record: 14 }, F1: { n: 'a first-degree felony', fine: [5000, 10000], jail: [56, 160], bail: 60000, record: 25 } };
export const ORDER_OF_CLASS = ['ticket', 'C', 'B', 'A', 'F3', 'F2', 'F1'];
// what a theft of this much is, whatever was taken
export const theftClass = worth => worth < 100 ? 'C' : worth < 750 ? 'B' : worth < 2500 ? 'A' : worth < 30000 ? 'F3' : worth < 150000 ? 'F2' : 'F1';
export const CRIME_LIST = [
  C('speeding', 'road', 'Speeding', 'ticket', { heat: 2, sees: ['police'], d: 'Ten over or more, where somebody with a radar can see it.' }),
  C('reckless', 'road', 'Reckless driving', 'B', { heat: 14, sees: ['anyone'], d: 'Sidewalks, red lights, people jumping out of the way.' }),
  C('hitrun', 'road', 'Hit and run', 'F3', { heat: 45, sees: ['anyone'], d: 'You hit somebody and kept going.' }),
  C('nolicense', 'road', 'Driving without a license', 'C', { heat: 3, sees: ['police'], d: 'It only comes up when you are stopped.' }),
  C('racing', 'road', 'Street racing', 'B', { heat: 20, sees: ['anyone'], d: 'The neighbors call it in before the light turns green.' }),
  C('trespass', 'place', 'Trespassing', 'B', { heat: 8, sees: ['owner', 'camera'], d: 'You were asked to leave, or you knew better.' }),
  C('shoplift', 'theft', 'Shoplifting', 'theft', { heat: 10, sees: ['clerk', 'camera'], skill: ['sneaking', 'pickpocketing'], d: 'Out the door with something nobody rang up.' }),
  C('pickpocket', 'theft', 'Pickpocketing', 'A', { heat: 14, sees: ['victim', 'anyone'], skill: ['pickpocketing'], d: 'Out of a pocket or a purse.' }),
  C('burglary', 'theft', 'Burglary of a home', 'F2', { heat: 40, sees: ['owner', 'neighbor', 'alarm'], skill: ['sneaking', 'lockpicking', 'covering'], d: 'Into a home that is not yours, meaning to take something.' }),
  C('burglarybiz', 'theft', 'Burglary of a business', 'F3', { heat: 28, sees: ['alarm', 'camera', 'guard'], skill: ['lockpicking', 'covering'], d: 'Into a shop or an office after hours.' }),
  C('autotheft', 'theft', 'Car theft', 'F3', { heat: 34, sees: ['owner', 'anyone', 'tracker'], skill: ['hotwiring', 'cars'], d: 'Somebody else\'s car, with or without the keys.' }),
  C('aircraft', 'theft', 'Taking an aircraft', 'F1', { heat: 95, sees: ['anyone', 'camera'], skill: ['planes'], d: 'Everybody within ten miles can see it, and it has a number on the tail.' }),
  C('breakcar', 'theft', 'Breaking into a car', 'A', { heat: 14, sees: ['anyone', 'owner'], skill: ['sneaking'], d: 'A window and whatever was on the seat.' }),
  C('robbery', 'force', 'Robbery', 'F2', { heat: 65, sees: ['victim', 'camera'], skill: ['planning'], d: 'Taking it from a person who is standing there.' }),
  C('armedrobbery', 'force', 'Armed robbery', 'F1', { heat: 85, sees: ['victim', 'camera'], skill: ['planning'], d: 'The same, with a weapon in your hand.' }),
  C('fencing', 'goods', 'Selling stolen goods', 'theft', { heat: 8, sees: ['police'], skill: ['fencing'], d: 'Sooner or later somebody recognizes a thing.' }),
  C('contraband', 'goods', 'Untaxed goods', 'A', { heat: 12, sees: ['police'], skill: ['logistics', 'cons'], d: 'A trunk of cartons with no stamps on them.' }),
  C('drugs', 'goods', 'Dealing', 'F2', { heat: 35, sees: ['police', 'anyone'], d: 'There is money in it, and you will meet the people it is taken from.' }),
  C('fraud', 'lies', 'Fraud', 'theft', { heat: 12, sees: ['victim'], late: 3, skill: ['cons', 'acting'], d: 'They believed you.' }),
  C('forgery', 'lies', 'Forgery', 'F3', { heat: 14, sees: ['clerk'], late: 5, skill: ['forgery'], d: 'A paper that is not what it says.' }),
  C('hacking', 'lies', 'Computer crime', 'F3', { heat: 16, sees: ['trail'], late: 6, skill: ['hacking'], d: 'Into something with a password that was never yours.' }),
  C('gambling', 'lies', 'Illegal gambling', 'C', { heat: 3, sees: ['police'], skill: ['gambling'], d: 'A card room above a tire shop.' }),
  C('bribery', 'lies', 'Bribery', 'F2', { heat: 24, sees: ['victim'], skill: ['negotiating'], d: 'An envelope to somebody who took an oath.' }),
  C('evading', 'police', 'Running from the police', 'A', { heat: 22, sees: ['police'], d: 'They said stop.' }),
  C('resisting', 'police', 'Resisting arrest', 'A', { heat: 20, sees: ['police'], d: 'They already had hold of you.' }),
  C('disorder', 'peace', 'Disorderly conduct', 'C', { heat: 4, sees: ['anyone'], d: 'Loud, drunk, or both, where people live.' }),
  C('vandalism', 'peace', 'Damage to property', 'B', { heat: 8, sees: ['owner', 'anyone'], d: 'Somebody has to pay for that window.' }),
  C('threat', 'force', 'Making threats', 'B', { heat: 12, sees: ['victim'], d: 'You said it, and they believed you.' }),
  C('assault', 'force', 'Assault', 'A', { heat: 26, sees: ['victim', 'anyone'], d: 'You put hands on somebody.' }),
  C('badassault', 'force', 'Assault with a weapon', 'F2', { heat: 60, sees: ['victim', 'anyone'], d: 'You used something on them.' }),
  C('gunfire', 'force', 'Firing a gun in the city', 'A', { heat: 40, sees: ['anyone'], d: 'Everybody within half a mile heard it.' }),
  C('carry', 'force', 'Carrying where you may not', 'A', { heat: 18, sees: ['anyone'], d: 'Into a bar, a courthouse, a school zone.' }),
  C('arson', 'peace', 'Arson', 'F1', { heat: 70, sees: ['anyone', 'trail'], d: 'You set it.' }),
  C('manslaughter', 'force', 'Manslaughter', 'F2', { heat: 90, sees: ['anyone', 'trail'], d: 'You did not mean to, and they are dead.' }),
  C('murder', 'force', 'Murder', 'F1', { heat: 100, sees: ['anyone', 'trail'], d: 'There will be a funeral, and people at it who know your name.' }),
];
export const CRIMES = Object.fromEntries(CRIME_LIST.map(c => [c.id, c]));
export const classOf = (id, worth = 0) => { const c = CRIMES[id]; return !c ? 'C' : c.cls === 'theft' ? theftClass(worth) : c.cls; };
// where none of it can be done at all, by anyone (Fixed rules): schools and churches; and never to a child
export const OUT_OF_BOUNDS = new Set(['school', 'church', 'childcare']);
