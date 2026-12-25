// The same clock and holidays as Two-One-Oh. One day is 1,440 minutes,
// with four 28-day seasons and sixteen Monday-to-Sunday weeks in a year.
// Only complete actions commit. Looking at a menu or restoring a queue
// never changes a need, a relationship or a paycheck.
import { daysOf, isOff, offWork } from '../../people/data/calendar.js';
import { HOURS } from '../../people/data/jobs.js';
import { SKILLS } from '../../people/data/skills.js';
import { skillsOf } from '../../people/data/tasks.js';
import { CATALOG } from '../careerCatalog.js';
import { courses } from '../careerSchool.js';
import { salary, occupation, tickCareer } from '../careers.js';
import { roll, clamp, money, log, change } from '../kit.js';

const positions = new Map(CATALOG.map((x) => [x.id, x]));
const morning = { energy: 91, food: 37, fun: 68, social: 61, hygiene: 55 };
const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dayOfWeek = (day) => (day.number - 1) % 7;
const bedHour = (age) => (age < 6 ? 20 : age < 13 ? 21 : age < 18 ? 22 : 23);
const today = (g, key) => g.day.done[key] === g.day.number;
const first = (p) => p.nickname || p.first || p.name;
const reachable = (p) => !p.dead && !p.rift && !p.quiet && p.kind !== 'ex';

export function initDay(g) {
  const d = (g.day ||= {});
  d.number ??= 1;
  d.minute ??= 420;
  d.needs ??= {};
  for (const [key, value] of Object.entries(morning)) d.needs[key] ??= value;
  d.done ??= {};
  d.practice ??= {};
  d.recent ??= [];
  d.actions ??= 0;
  d.dropins ??= 0;
  d.shifts ??= 0;
  d.classes ??= 0;
  d.paidDays ??= 0;
  d.advanced ??= 0;
  d.units ??= 0;
  d.last ??= '';
  d.lastVisit ??= {};
  d.servings ??= 0;
  d.fitDays ??= 0;
  d.pleasantDays ??= 0;
  d.outings ??= 0;
  return d;
}

export function resetYear(g) {
  const d = initDay(g);
  if (d.number > 112) d.number -= 112;
  else {
    d.number = 1;
    d.minute = 420;
    d.needs = { ...morning };
  }
  d.done = {};
  d.servings = 0;
  d.lastVisit = {};
  d.last = '';
  return d;
}

// Representative workstations for the original job IDs. A shift is
// specifically tied to the employer that was present when it was queued.
const scenes = [
  ['drive', 'street', 'delivery rideshare tow trucker busdriver rail'],
  ['care', 'clinic', 'nurse doctor dentist homeaide vet pharmacy paramedic physical imaging'],
  ['talk', 'clinic', 'counselor socialwork'],
  ['desk', 'clinic', 'medoffice'],
  ['garden', 'garden', 'landscaper ranchhand orchard arborist florist golf'],
  ['walk', 'park', 'field ranger parks zookeeper tourguide'],
  ['walk', 'street', 'mail citycrew security police deputy barge rides'],
  [
    'repair',
    'workshop',
    'mechanic bodyshop builder plumber electrician hvac welder lineman factory warehouse locksmith airframe solar woodshop saddle stone watch printshop seamstress',
  ],
  ['cook', 'shop', 'kitchen fastfood barista bartender truckfood catering coffee'],
  ['serve', 'shop', 'server hotel retail grocery gasclerk pawnclerk barber laundry storageclerk books fun cinema'],
  ['clean', 'shop', 'cleaner janitor carwash'],
  ['pilot', 'street', 'pilot'],
  ['bake', 'shop', 'baker'],
  ['sing', 'shop', 'theater'],
  ['photos', 'park', 'photographer film'],
  ['pet', 'garden', 'groom'],
  ['teach', 'school', 'teacher college childcare'],
  ['read', 'school', 'library museum archivist'],
  ['music', 'shop', 'musician'],
  ['paint', 'workshop', 'artist animation'],
  ['dance', 'shop', 'dance'],
  ['exercise', 'park', 'gym coach fire soldier'],
  [
    'talk',
    'office',
    'lawyer court realtor politicalstaff priest funeral events nonprofit personnel translator radio television',
  ],
  ['phone', 'office', 'callcenter emergency dispatchair'],
];
const station = new Map();
for (const [kind, place, ids] of scenes) {
  for (const id of ids.split(' ')) station.set(id, { kind, place });
}
export function workScene(g) {
  return { ...(station.get(g.career?.job) || { kind: 'desk', place: 'office' }) };
}

// Fit the city's most common shift into a five-day week. Students attend
// class first and a late shift still leaves room to sleep before school.
function shiftTime(g) {
  const pattern = HOURS[positions.get(g.career.job)?.hours] || HOURS.day;
  if (!pattern.of.slice(0, 5).includes(dayOfWeek(g.day))) return null;
  const usual = pattern.s.reduce((best, s) => (s[2] > best[2] ? s : best));
  const latest = Math.max(8, bedHour(g.age) - g.career.hours / 5);
  return clamp(usual[0], 8, latest);
}

const businesses = {
  grill: ['cook', 'shop'],
  animals: ['pet', 'garden'],
  engines: ['repair', 'workshop'],
  photography: ['photos', 'park'],
  gardening: ['garden', 'garden'],
  computers: ['desk', 'office'],
  acting: ['sing', 'shop'],
  planes: ['pilot', 'street'],
};

function shiftPay(g) {
  const d = g.day;
  return d.paidDays < 80 ? Math.round((d.units + salary(g)) / 80) - d.advanced : 0;
}

// Annual pay represents 80 working days. Advance the player a rounded
// share after each shift. At year's end tickCareer books the whole salary
// at the closing rate. Replace just the prepaid portion with what the
// player actually earned, including shifts at a previous job. This also
// handles leaving work or starting retirement between paydays.
export function closePayroll(g) {
  const d = g.day;
  const c = g.career;
  const full = salary(g);
  const paid = d?.paidDays || 0;
  const prepaid = d?.advanced || 0;
  const covered = Math.round((full * paid) / 80);
  const gross = full - covered + prepaid;
  const line = g.log.length;
  tickCareer(g);
  if (!paid) return full;
  g.cash -= covered;
  g.stats.earned -= covered;
  if (c.retired) c.pensionPaid -= covered;
  c.earnings += prepaid - (c.retired ? 0 : covered);
  const text =
    'My pay for the year came to ' + money(gross) + ', including ' + money(prepaid) + ' from completed shifts.';
  if (prepaid && (g.log[line]?.category === 'work' || c.retired)) g.log[line].text = text;
  else if (prepaid) log(g, 'work', text);
  d.advanced = 0;
  d.paidDays = 0;
  d.units = 0;
  return gross;
}

function work(g) {
  const c = g.career,
    d = g.day;
  const position = positions.get(c.job);
  if (!position || c.retired) return null;
  const { kind, place } = workScene(g);
  const skill = position.skill || skillsOf(position.id, Object.keys(position.tasks)[0])[0];
  const advance = shiftPay(g);
  const reason = today(g, 'work')
    ? 'Your shift is done today'
    : offWork(c.job, d.number)
      ? 'Closed for the holiday'
      : '';
  return {
    id: 'work',
    group: 'Work & school',
    label: 'Work a shift',
    desc: [occupation(g), advance ? money(advance) + ' toward annual pay' : 'Build performance'].join(' · '),
    kind,
    place,
    skill,
    employer: c.job,
    minutes: Math.round(c.hours * 12),
    disabled: reason,
  };
}

function classroom(g) {
  const c = g.career,
    d = g.day,
    t = c.training;
  if (!(g.age >= 5 && g.age < 18) && !t) return null;
  const open = !isOff(d.number) && dayOfWeek(d) < 5;
  const course = t && courses[t.id];
  return {
    id: 'class',
    group: 'Work & school',
    label: course ? 'Attend class' : 'Go to school',
    desc: course?.name || 'Classes, lunch and recess',
    minutes: course ? 240 : 360,
    kind: 'study',
    place: 'school',
    skill: course?.skill || (d.number % 2 ? 'reading' : 'math'),
    disabled: !open ? 'No classes today' : today(g, 'class') ? 'Already attended today' : '',
  };
}

const options = [
  // ID, button, effect hint, minutes, action, room, minimum age, practiced skill
  ['nap', 'Take a nap', 'A little more energy', 60, 'sleep', 'bedroom', 0],
  ['clean', 'Tidy the room', 'Help around the house', 35, 'clean', 'home', 5, 'planning'],
  ['read', 'Read a book', 'Unwind and learn', 60, 'read', 'home', 0, 'reading'],
  ['play', 'Play a game', 'Fun and problem solving', 75, 'play', 'home', 0, 'games'],
  ['walk', 'Walk around the block', 'Fresh air and stamina', 45, 'walk', 'street', 4, 'stamina'],
  ['jog', 'Run in the park', 'Health and stamina', 45, 'jog', 'park', 7, 'running'],
  ['swim', 'Swim a few laps', 'Fitness and fun', 60, 'swim', 'park', 8, 'swimming'],
  ['exercise', 'Do a workout', 'Strength and health', 45, 'exercise', 'garden', 12, 'strength'],
  ['garden', 'Tend the garden', 'Calm and gardening', 70, 'garden', 'garden', 5, 'gardening'],
  ['paint', 'Paint a picture', 'Creativity and fun', 90, 'paint', 'home', 3, 'painting_art'],
  ['music', 'Practice guitar', 'Music and fun', 60, 'music', 'home', 7, 'guitar'],
  ['dance', 'Dance for fun', 'Movement and joy', 45, 'dance', 'home', 4, 'dancing'],
  ['repair', 'Fix up a bike', 'Hands-on experience', 90, 'repair', 'workshop', 14, 'engines'],
  ['write', 'Work on a story', 'Writing and imagination', 90, 'desk', 'home', 7, 'writing'],
  ['cafe', 'Stop at a café', 'Meet the regulars', 65, 'eat', 'shop', 12, 'talking'],
  ['market', 'Browse the market', 'Explore nearby shops', 75, 'shop', 'shop', 10, 'haggling'],
  ['bake', 'Bake pan dulce', 'Fresh bread for the family', 90, 'bake', 'home', 10, 'baking'],
  ['photos', 'Take street photos', 'Learn to frame a shot', 60, 'photos', 'street', 8, 'photography'],
  ['cycle', 'Ride through the park', 'Fresh air and balance', 55, 'cycle', 'park', 8, 'cycling'],
  ['fish', 'Fish at the lake', 'Some quiet time by the water', 90, 'fish', 'park', 12, 'fishing'],
  ['sing', 'Sing a favorite song', 'Vocals and confidence', 30, 'sing', 'home', 4, 'singing'],
  ['drums', 'Practice a rhythm', 'Coordination and fun', 40, 'drums', 'home', 3, 'drums'],
  ['service', 'Help at the food pantry', 'Lend a hand', 100, 'serve', 'shop', 12, 'logistics'],
  ['visit', 'Get a checkup', 'Take care of yourself', 70, 'care', 'clinic', 6, 'firstaid'],
  ['earn', 'Do a freelance project', 'Extra pay for your time', 150, 'desk', 'home', 16, 'computers'],
];

const interests = {
  music: ['music', 'home', 'Play guitar with ', 'brought a guitar.'],
  reading: ['read', 'home', 'Trade books with ', 'found a book I might like.'],
  cooking: ['bake', 'home', 'Bake with ', 'wants to make pan dulce.'],
  photos: ['photos', 'street', 'Take photos with ', 'asked me out for a photo walk.'],
  painting: ['paint', 'garden', 'Paint outside with ', 'brought a set of paints.'],
  hiking: ['walk', 'park', 'Hit the trail with ', 'wants to walk the greenway.'],
  garden: ['garden', 'garden', 'Plant herbs with ', 'brought over some seedlings.'],
  birds: ['walk', 'park', 'Go birding with ', 'spotted a heron down by the water.'],
  chess: ['play', 'home', 'Play chess with ', 'wants a rematch.'],
  cars: ['repair', 'workshop', 'Tinker with ', 'asked for help in the garage.'],
  trains: ['walk', 'street', 'Watch trains with ', 'wants to watch the trains roll by.'],
};

function socialJob(g, p, invite = false) {
  const baby = g.age < 3;
  const partner = p.kind === 'partner' && g.age >= 18 && p.age >= 18;
  const small = p.age < 5 || g.age < 6;
  const h = g.day.minute / 60;
  const name = first(p);
  const variants = baby
    ? [
        ['baby', 'home', 'Cuddle with ', 'wants a cuddle.'],
        ['play', 'bedroom', 'Play peekaboo with ', 'came to play peekaboo.'],
        ['read', 'home', 'Story time with ', 'brought a picture book.'],
      ]
    : small
      ? [
          ['play', 'home', 'Play a game with ', 'brought a new game.'],
          ['play', 'park', 'Go to the park with ', 'asked to meet at the park.'],
          ['read', 'home', 'Read together with ', 'picked a bedtime story.'],
        ]
      : partner
        ? [
            ['date', 'shop', 'Go on a date with ', 'suggested a table for two.'],
            ['hug', 'home', 'Hug ', 'wants a hug.'],
            ['dance', 'home', 'Dance with ', 'asked for a dance.'],
          ]
        : [
            ['talk', h >= 18 ? 'home' : 'park', 'Catch up with ', 'wants to catch up.'],
            ['play', 'home', 'Play a game with ', 'asked for a rematch.'],
            ['talk', 'garden', 'Sit outside with ', 'stopped by to chat.'],
          ];
  const shared = interests[p.hobby];
  if (!small && shared && Math.min(g.age, p.age) >= (shared[0] === 'repair' ? 14 : 8)) variants.push(shared);
  const index = roll(g, 'visit:' + p.id + ':' + g.day.number + ':' + (g.day.lastVisit[p.id] || 0)).int(
    variants.length,
  );
  const [kind, place, label, ask] = variants[index];
  return {
    id: 'meet:' + p.id,
    label: label + name,
    group: 'People',
    desc: p.name + ' · Bond ' + p.bond,
    minutes: baby ? 40 : kind === 'hug' ? 15 : 90,
    kind,
    place,
    personId: p.id,
    skill: baby ? 'listening' : kind === 'dance' ? 'dancing' : 'talking',
    ...(invite ? { incoming: name + ' ' + ask } : {}),
  };
}

function extraPay(g) {
  return Math.round(32 + (g.skills.computers || 0) * 0.7);
}

// Local calendar dates refer to the same traditions as the 3D city.
// These are free outings. Ticketed options remain in the calendar menu.
const annualOutings = {
  christmas: ['See the river lights', 'walk', 'street'],
  kings: ['Share the rosca', 'eat', 'home'],
  march: ['Join the neighborhood march', 'walk', 'street'],
  stockshow: ['Visit the stock show', 'walk', 'park'],
  green: ['Photograph the green river', 'photos', 'street'],
  fiesta: ['Dance at Fiesta', 'dance', 'street'],
  riverparade: ['Watch the river parade', 'cheer', 'street'],
  flowers: ['Photograph the floats', 'photos', 'street'],
  nightparade: ['Wave at the night parade', 'cheer', 'street'],
  mayo: ['Hear the conjunto play', 'dance', 'park'],
  memorial: ['Help set out the flags', 'walk', 'park'],
  juneteenth: ['Share lunch at the long table', 'eat', 'park'],
  fourth: ['Watch fireworks from the grass', 'cheer', 'park'],
  diez: ['Join the celebration', 'cheer', 'street'],
  halloween: ['Hand out candy', 'serve', 'garden'],
  muertos: ['Walk with the candles', 'walk', 'street'],
  veterans: ['Wave at the veterans', 'cheer', 'street'],
  thanks: ['Serve Thanksgiving plates', 'serve', 'shop'],
  lights: ['Count down to the lights', 'cheer', 'street'],
  posadas: ['Sing along at Las Posadas', 'sing', 'street'],
};

function seasonal(g) {
  const d = g.day;
  if (g.age < 4) return null;
  const festival = daysOf(d.number).find(
    (e) =>
      annualOutings[e.id] &&
      g.cityBook?.holidays?.[e.id]?.year !== g.year &&
      d.minute >= e.hour[0] * 60 &&
      d.minute < e.hour[1] * 60,
  );
  if (!festival || d.skippedFestival === d.number + ':' + festival.id) return null;
  const [label, kind, place] = annualOutings[festival.id];
  const p = roll(g, 'festival:' + festival.id).pick(
    g.people.list.filter((p) => reachable(p) && (g.age >= 14 || p.age >= 18)),
  );
  if (g.age < 14 && !p) return null;
  return {
    id: 'festival:' + festival.id,
    group: 'Leisure',
    kind,
    place,
    label,
    desc: festival.n + ' · ' + festival.at,
    minutes: 90,
    festival: festival.id,
    skill: kind === 'photos' ? 'photography' : kind === 'dance' ? 'dancing' : 'talking',
    ...(p ? { personId: p.id, incoming: first(p) + ' invited me to ' + festival.n + '.' } : {}),
  };
}

export function routines(g) {
  if (g.ended) return [];
  const d = initDay(g);
  const h = d.minute / 60;
  const meal = h < 10 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner';
  const infant = g.age < 3;
  const caregiver =
    infant &&
    g.people.list.find(
      (p) => reachable(p) && p.age >= 18 && ['parent', 'guardian', 'aunt', 'grandparent'].includes(p.kind),
    );
  const jobs = [];
  const add = (id, label, desc, minutes, kind, place, group = 'Care', skill = '', personId) => {
    const item = { id, label, desc, minutes, kind, place, group };
    if (skill) item.skill = skill;
    if (personId) item.personId = personId;
    jobs.push(item);
  };
  const outing = seasonal(g);
  if (outing) jobs.push(outing);
  if (infant) {
    add(
      'story',
      'Listen to a story',
      'Words and pictures',
      40,
      'read',
      'bedroom',
      'Leisure',
      'listening',
      caregiver?.id,
    );
    add('blocks', 'Stack the blocks', 'Play and learn', 40, 'play', 'bedroom', 'Leisure', 'design', caregiver?.id);
    if (caregiver)
      add(
        'cuddle',
        'Cuddle with ' + first(caregiver),
        'Time together',
        35,
        'baby',
        'home',
        'People',
        'listening',
        caregiver.id,
      );
  }
  add(
    'eat',
    infant ? 'Have a snack' : 'Eat ' + meal,
    d.servings ? 'Your food is ready' : 'Fill up',
    30,
    'eat',
    'home',
    'Care',
    '',
    caregiver?.id,
  );
  if (g.age >= 8) add('cook', 'Cook a meal', 'Prepare two servings', 45, 'cook', 'home', 'Care', 'stove');
  add(
    'wash',
    infant ? 'Get ready for the day' : 'Wash up',
    'Freshen up',
    25,
    'wash',
    'home',
    'Care',
    '',
    caregiver?.id,
  );
  const sleep = d.minute >= 19 * 60 ? 24 * 60 + 420 - d.minute : d.minute < 360 ? 420 - d.minute : 480;
  add('sleep', 'Go to bed', 'Rest and recover', sleep, 'sleep', 'bedroom');
  const shift = work(g),
    school = classroom(g);
  if (school) jobs.push(school);
  if (shift) jobs.push(shift);
  if (g.age >= 5)
    add(
      'study',
      school ? 'Do homework' : 'Study a subject',
      school ? 'Grades and smarts' : 'Independent learning',
      75,
      'study',
      'home',
      'Work & school',
      school?.skill || 'research',
    );
  if (g.shop) {
    const [kind, place] = businesses[g.shop.skill] || ['serve', 'shop'];
    add('shop', 'Run the business', g.shop.name, 180, kind, place, 'Work & school', g.shop.skill);
  }
  if (g.car) add('drive', 'Go for a drive', 'Take the scenic route', 80, 'drive', 'street', 'Leisure', 'cars');
  if (g.pets?.length)
    add('pet', 'Play with ' + g.pets[0].name, 'Fun and companionship', 40, 'pet', 'garden', 'Leisure', 'animals');
  for (const [id, label, desc, minutes, kind, place, minAge, skill] of options) {
    if (g.age < minAge) continue;
    const title = infant && id === 'read' ? 'Look at pictures' : label;
    const info = id === 'earn' ? money(extraPay(g)) + ' · Freelance pay' : desc;
    const group = ['repair', 'service', 'earn'].includes(id)
      ? 'Work & school'
      : ['nap', 'visit', 'exercise'].includes(id)
        ? 'Care'
        : 'Leisure';
    add(id, title, info, minutes, kind, place, group, skill);
  }
  const contacts = g.people.list.filter(reachable);
  for (const p of contacts) jobs.push(socialJob(g, p));
  if (g.age >= 8) add('phone', 'Check in by phone', 'Stay connected', 25, 'phone', 'home', 'People', 'listening');
  else if (!contacts.length)
    add('group', 'Join story time', 'Meet the other kids', 45, 'read', 'school', 'People', 'listening');
  return jobs;
}

export function routineById(g, id) {
  return routines(g).find((job) => job.id === id) || null;
}

// Clock-driven free will. Follow the player's own job, school, people
// and chosen habit. Take care of urgent needs before the next activity.
export function chooseRoutine(g) {
  if (g.ended) return null;
  const d = initDay(g),
    n = d.needs;
  const instructions = routines(g).filter((x) => !x.disabled);
  const get = (id) => instructions.find((x) => x.id === id);
  const h = d.minute / 60;
  const r = roll(g, 'day:' + d.number + ':' + d.minute);
  const friends = instructions.filter((x) => x.personId && x.id.startsWith('meet:'));
  function meet(incoming) {
    if (!friends.length) return get('phone') || get('group');
    const visitors = friends.filter((x) => d.lastVisit[x.personId] !== d.number);
    const pool = visitors.length ? visitors : friends;
    const next = r.pick(pool);
    if (incoming)
      return socialJob(
        g,
        g.people.list.find((p) => p.id === next.personId),
        true,
      );
    return next;
  }
  const meal = () =>
    get('cook') && d.servings === 0 && n.food > 20 && (h >= 16 || r.is(0.35)) ? get('cook') : get('eat');
  if (n.food < 17) return get('eat');
  if (h >= bedHour(g.age) || h < 5) return get('sleep');
  if (n.energy <= 16) return h >= 19 ? get('sleep') : get('nap');
  if (d.last === 'cook') return get('eat');
  if (n.food < 36 || (h < 9 && n.food < 65 && !today(g, 'eat'))) return meal();
  if (n.hygiene < 28 || (h < 10 && !today(g, 'wash'))) return get('wash');

  const school = get('class');
  const shift = get('work');
  const start = shift && shiftTime(g);
  if (school && h >= 8 && h < 14) return school;
  if (start != null && h >= start && h < 20) return shift;
  const outing = instructions.find((x) => x.festival);
  if (outing && d.minute + outing.minutes <= bedHour(g.age) * 60 + 30) return outing;
  if (g.condition && get('visit') && h >= 9 && h < 18) return get('visit');
  if ((h >= 12 && h < 14 && n.food < 69) || (h >= 18 && n.food < 71 && h < 21)) return meal();
  if (get('shop') && h >= 9 && h < 17 && !today(g, 'shop')) return get('shop');
  if (g.age < 5 && !today(g, 'nap') && h >= 12 && h < 15) return get('nap');

  if (g.age < 3 && !today(g, 'cuddle') && get('cuddle') && h >= 17) return get('cuddle');
  const guest =
    !today(g, 'guest') && friends.length && ((h >= 15 && h < 20) || (dayOfWeek(d) >= 5 && h >= 11 && h < 15));
  if (guest && (d.number === 1 || roll(g, 'incoming:' + d.number).is(0.42))) return meet(true);
  if (n.social < 40 || (n.social < 58 && h >= 18)) return meet(false);
  if (today(g, 'class') && !today(g, 'study') && h >= 16 && n.fun > 35) return get('study');
  if (h >= 17 && get('pet') && !today(g, 'pet')) return get('pet');
  if (g.routine === 'active' && get('jog') && h < 11 && !today(g, 'jog')) return get('jog');
  if (g.routine === 'books' && h >= 17 && !today(g, 'read')) return get('read');
  if (g.routine === 'hustle' && get('earn') && h >= 17 && h < 20 && !today(g, 'earn')) return get('earn');
  if (g.routine === 'nights' && h >= 18 && dayOfWeek(d) >= 5 && !today(g, 'dance') && get('dance'))
    return get('dance');

  // Give the day some shape. Weekends are for outings, evenings for
  // projects at home, and the brief gap before work for a short activity.
  let pool = instructions.filter(
    (x) =>
      x.group === 'Leisure' &&
      x.id !== d.last &&
      !x.festival &&
      (h < 20 || ['home', 'bedroom'].includes(x.place)) &&
      (!today(g, x.id) || g.age < 4) &&
      (n.energy > 30 || !active.has(x.kind)),
  );
  if (h < 17 && (start != null || school)) {
    const time = Math.round((school ? 8 : start) * 60) - d.minute;
    if (time > 0 && time <= 90) {
      const a = (g.routine === 'active' && get('walk')) || get('read');
      return { ...a, minutes: time };
    }
  }
  if (dayOfWeek(d) >= 5 && h >= 9 && h < 16 && pool.some((a) => a.place !== 'home')) {
    pool = pool.filter((x) => x.place !== 'home');
  }
  if (n.fun < 40 && pool.some((a) => pastimes.has(a.kind))) pool = pool.filter((a) => pastimes.has(a.kind));
  if (!pool.length) return d.last === 'read' ? meet(false) : get('read');
  return r.pick(pool);
}

const active = new Set(['jog', 'exercise', 'dance', 'swim', 'play', 'garden', 'repair', 'cycle', 'walk']);
const companions = new Set(['talk', 'hug', 'date', 'phone', 'pet', 'baby']);
const pastimes = new Set([
  'read',
  'music',
  'dance',
  'garden',
  'paint',
  'swim',
  'drive',
  'play',
  'pet',
  'jog',
  'exercise',
  'walk',
  'photos',
  'fish',
  'sing',
  'cycle',
  'repair',
  'drums',
  'cheer',
  'bake',
]);
const gain = (n, key, value) => {
  n[key] = clamp(Math.round(n[key] + value));
};

// Returns the projected needs without mutating the save, so an interrupted
// or cancelled animation cannot accidentally double-apply hunger or rest.
export function advanceNeeds(g, job, minutes = job.minutes) {
  const n = { ...initDay(g).needs };
  const duration = Math.max(1, Number(job.minutes) || 1);
  minutes = clamp(Number(minutes) || 0, 0, duration);
  const h = minutes / 60;
  const fraction = minutes / duration;
  const kind = job.kind;
  const exert = active.has(kind);
  const asleep = kind === 'sleep';
  const busy = job.id === 'work' || job.id === 'class' || job.id === 'earn' || job.id === 'shop';
  gain(n, 'energy', h * (asleep ? 13 : exert ? -6.5 : busy ? -4.6 : -3.7));
  gain(n, 'food', h * (asleep ? -1.7 : exert ? -5.6 : -4.4));
  gain(n, 'hygiene', h * (asleep ? -0.8 : exert ? -5.7 : -2.8));
  gain(n, 'social', h * (asleep ? -0.6 : busy ? -1.2 : -3.4));
  gain(n, 'fun', h * (asleep ? -0.45 : busy ? -4.5 : -2.6));
  if (kind === 'clean') gain(n, 'hygiene', 12 * fraction);
  if (kind === 'wash') gain(n, 'hygiene', 95 * fraction);
  if (kind === 'eat') gain(n, 'food', 53 * fraction);
  if (busy && minutes >= 300) gain(n, 'food', 18 * fraction); // a lunch break
  if (!busy && (job.personId || companions.has(kind) || job.id === 'group')) gain(n, 'social', 38 * fraction);
  if (!busy && pastimes.has(kind)) gain(n, 'fun', 24 * fraction);
  if (!busy && job.personId) gain(n, 'fun', 10 * fraction);
  return n;
}

function practice(g, job) {
  if (!job.skill) return '';
  const d = g.day;
  const k = job.skill;
  d.practice[k] = (d.practice[k] || 0) + 1;
  if ((g.skills[k] || 0) < 100 && (d.practice[k] === 1 || d.practice[k] % (g.trait === 'curious' ? 4 : 5) === 0)) {
    change(g, { skills: { [k]: 1 } });
    return ' · ' + (SKILLS[k]?.n || k) + ' +1';
  }
  return '';
}

function social(g, p, job) {
  const d = g.day;
  if (!p || !reachable(p)) return;
  const invite = !!job.incoming;
  const firstOfDay = d.lastVisit[p.id] !== d.number;
  if (invite) {
    d.done.guest = d.number;
    d.dropins++;
    if (d.dropins === 1) log(g, 'people', job.incoming + ' We spent some time together.');
  }
  if (firstOfDay) {
    p.lastVisit = g.age;
    p.bond = clamp(p.bond + (invite || g.trait === 'kind' ? 3 : 2));
    if (p.kind === 'child' && p.age < 18) p.support = clamp((p.support || 0) + 1);
    if (invite && p.lastDropIn !== g.year) {
      p.lastDropIn = g.year;
      p.history.push(g.year + ' · ' + job.incoming + ' I said yes.');
      if (p.history.length > 12) p.history.splice(1, 1);
    }
    d.lastVisit[p.id] = d.number;
  }
}

function applyBenefits(g, job, before) {
  const d = g.day,
    c = g.career;
  const person = job.personId && g.people.list.find((p) => p.id === job.personId);
  const rested = before.energy >= 32 && before.food >= 24;
  const practiced = practice(g, job);
  if (person) social(g, person, job);
  const sameDay = today(g, job.id);
  if (job.festival) {
    const holidays = g.cityBook.holidays;
    holidays[job.festival] = { year: g.year, count: (holidays[job.festival]?.count || 0) + 1 };
    d.outings++;
    change(g, { joy: 2 });
    if (d.outings === 1 || d.outings % 12 === 0) {
      log(g, 'city', job.incoming || 'I spent the day at ' + job.desc.split(' · ')[0] + '.');
    }
  }
  if (job.id === 'work' && c.job === job.employer && !c.retired) {
    const amount = shiftPay(g);
    if (d.paidDays < 80) {
      d.paidDays++;
      d.units += salary(g);
      d.advanced += amount;
      change(g, { cash: amount });
    }
    d.shifts++;
    const review = rested ? (d.shifts % 4 === 1 ? 2 : 0) : -1;
    c.perf = clamp(c.perf + review);
    return 'Finished a shift' + (amount ? ' · ' + money(amount) + ' paid' : '') + ' · Performance ' + c.perf;
  }
  if (job.id === 'earn') {
    const amount = extraPay(g);
    change(g, { cash: amount });
    c.gigPay += amount;
    return 'Freelance project · ' + money(amount) + ' earned';
  }
  if (job.id === 'service' && !sameDay) {
    g.service++;
    change(g, { joy: 1 });
    if (g.service === 1 || g.service === 10) log(g, 'city', 'I handed out groceries at the pantry.');
    return 'Helped at the pantry · Volunteer days ' + g.service;
  }
  if (job.id === 'class') {
    d.classes++;
    if (g.age < 18) c.grade = clamp(c.grade + (rested ? (d.classes % 6 === 1 ? 1 : 0) : -1));
    return g.age < 18 ? 'Finished class · Grades ' + c.grade : 'Attended class';
  }
  if (job.id === 'study' && !sameDay && rested) {
    if (g.age >= 5 && g.age < 18 && d.number % 3 === 1) c.grade = clamp(c.grade + 1);
    if (d.number % 6 === 1) change(g, { smarts: 1 });
  }
  if (job.id === 'visit') {
    if (g.condition || (!sameDay && d.number % 7 === 1)) change(g, { health: g.condition ? 6 : 1 });
    if (g.condition) {
      const text = 'I had the clinic look into ' + g.condition + '.';
      g.condition = '';
      g.visits++;
      log(g, 'health', text);
      return text;
    }
  }
  if (job.id === 'cook' || job.id === 'bake') {
    d.servings = 2;
    return 'Made two servings for later';
  }
  if (job.id === 'eat' && d.servings > 0) d.servings--;
  if (!today(g, 'fitness') && active.has(job.kind) && rested && g.age >= 4) {
    d.done.fitness = d.number;
    if (++d.fitDays % 14 === 1) change(g, { health: 1 });
  }
  if (!today(g, 'pleasant') && d.needs.fun >= 65 && before.fun < 65) {
    d.done.pleasant = d.number;
    if (++d.pleasantDays % 7 === 1) change(g, { joy: 1 });
  }
  if (person) return (job.incoming || job.label) + ' · Bond ' + person.bond;
  return job.label + practiced;
}

export function finishRoutine(g, job) {
  if (!job || g.ended || job.disabled) return '';
  const d = initDay(g);
  const minutes = clamp(Math.round(Number(job.minutes) || 1), 1, 1440);
  const before = d.needs;
  if (!job.external) {
    if (job.personId && !g.people.list.some((p) => p.id === job.personId && reachable(p))) return '';
    if (
      job.id === 'work' &&
      (job.employer !== g.career.job || g.career.retired || today(g, 'work') || offWork(g.career.job, d.number))
    )
      return '';
    if (job.id === 'class') {
      const session = classroom(g);
      if (!session || session.disabled) return '';
    }
    if (job.festival && seasonal(g)?.festival !== job.festival) return '';
  }
  d.needs = advanceNeeds(g, job, minutes);
  const caption = job.external ? job.label : applyBenefits(g, job, before);
  if (!job.external) {
    d.done[job.id] = d.number;
    d.actions++;
  }
  d.last = job.id;
  d.minute += minutes;
  if (d.minute >= 1440) {
    d.minute -= 1440;
    d.number++;
    if (!job.external && [before.energy, before.food, before.hygiene].some((n) => n < 10)) change(g, { health: -1 });
  }
  if (!job.external) {
    const clock = String(Math.floor(d.minute / 60)).padStart(2, '0') + ':' + String(d.minute % 60).padStart(2, '0');
    d.recent.unshift(names[dayOfWeek(d)] + ' ' + clock + ' · ' + caption);
    d.recent.length = Math.min(12, d.recent.length);
    if (job.id === 'work' && d.shifts === 1)
      log(g, 'work', 'I finished my first shift at ' + positions.get(job.employer).n + '.');
    if (job.id === 'class' && d.classes === 1) log(g, 'school', 'I found my seat on the first day of class.');
  }
  return caption;
}
