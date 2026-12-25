// Persistent, serializable playback. Ordinary actions commit on completion.
// Story and management choices commit once on confirmation (including their
// time cost). Their short replay can be skipped, interrupted or restored.
import { hashOf } from '../../engine/core.js';
import { initDay, chooseRoutine, routineById, finishRoutine, workScene, advanceNeeds } from './schedule.js';
import { birthday, unlock } from '../life.js';
import { interests } from '../activities.js';
import { settle } from '../household.js';
import { dishes } from '../cityLife.js';

export function prepare(g) {
  const d = initDay(g);
  d.queue ??= [];
  d.repeat ??= [];
  d.auto ??= true;
  d.paused ??= false;
  if (![1, 3, 8, 24].includes(d.speed)) d.speed = 1;
  d.current ??= null;
  d.progress = Math.max(0, Math.min(1, Number(d.progress) || 0));
  d.sequence ??= 0;
  d.place ??= 'home';
  return d;
}

export function clock(min) {
  const m = Math.floor(min) % 1440,
    h = Math.floor(m / 60);
  return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
}
export function duration(m) {
  return ((m >= 60 ? Math.floor(m / 60) + 'h ' : '') + (m % 60 ? (m % 60) + 'm' : '')).trim();
}
export function calendar(n) {
  const d = (n - 1) % 112;
  return (
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][d % 7] +
    ' · ' +
    ['Winter', 'Spring', 'Summer', 'Fall'][Math.floor(d / 28)] +
    ' ' +
    ((d % 28) + 1)
  );
}
export function preview(g) {
  const d = g.day,
    j = d.current;
  const start = j?.external ? j.from : d.minute;
  const m = j ? Math.floor(d.progress * j.minutes) : 0;
  const total = start + m,
    number = (j?.external ? j.day : d.number) + Math.floor(total / 1440);
  let needs = d.needs;
  if (j?.external) {
    needs = { ...needs };
    for (const k of Object.keys(needs)) needs[k] = Math.round(j.before[k] * (1 - d.progress) + needs[k] * d.progress);
  } else if (j) needs = advanceNeeds(g, j, m);
  return { minute: total % 1440, number, needs };
}
export function dimensions(g) {
  const j = g.day.current;
  return j?.external ? 5.2 : j?.id === 'sleep' ? 8 : Math.min(20, 7 + (j?.minutes || 0) / 31);
}
function assign(g, j) {
  const d = g.day;
  d.current = j;
  d.progress = 0;
  d.sequence++;
  d.invitation = !!(d.askVisits && j?.automatic && j.incoming);
  if (j) {
    j.travel =
      g.age >= 4 &&
      d.place !== j.place &&
      !['home/bedroom', 'bedroom/home', 'home/garden', 'garden/home'].includes(d.place + '/' + j.place) &&
      j.place !== 'street';
  }
}
// Pinned actions start in the first free opening after their preferred
// time. They never displace a queued instruction or an urgent need.
export function preferred(g, baseline) {
  const d = g.day;
  if (
    !d.repeat.length ||
    !baseline ||
    ['sleep', 'eat', 'cook', 'wash', 'class', 'work', 'nap', 'visit'].includes(baseline.id) ||
    baseline.incoming
  )
    return baseline;
  for (const slot of d.repeat) {
    const weekend = (d.number - 1) % 7 >= 5;
    if (
      (slot.days === 'weekday' && weekend) ||
      (slot.days === 'weekend' && !weekend) ||
      d.minute < slot.hour * 60 ||
      d.done[slot.id] === d.number
    )
      continue;
    const job = routineById(g, slot.id);
    if (job && !job.disabled) return { ...job, scheduled: true };
  }
  return baseline;
}
export function decline(g) {
  const d = g.day;
  if (d.current?.incoming) {
    d.done.guest = d.number;
    if (d.current.festival) d.skippedFestival = d.number + ':' + d.current.festival;
    d.recent.unshift(d.current.incoming + ' I passed this time.');
    d.recent.length = Math.min(12, d.recent.length);
  }
  return stop(g);
}
export function next(g, force = false) {
  const d = prepare(g);
  if (g.ended || g.queue.length || d.current) return false;
  if (d.number > 112) return birthday(g);
  while (d.queue.length) {
    const request = d.queue.shift(),
      job = routineById(g, request.id);
    if (job && !job.disabled && (!request.employer || request.employer === job.employer)) {
      assign(g, job);
      return true;
    }
    d.recent.unshift('Skipped ' + request.label + ' · ' + (job?.disabled || 'No longer available'));
    d.recent.length = Math.min(d.recent.length, 12);
  }
  if (!d.auto && !force) return false;
  const job = preferred(g, chooseRoutine(g));
  if (!job) return false;
  assign(g, { ...job, automatic: true });
  return true;
}
export function order(g, id, now = false) {
  const d = prepare(g),
    job = routineById(g, id);
  if (!job || job.disabled || g.ended) return false;
  if (now && !g.queue.length) {
    assign(g, job);
    d.paused = false;
  } else {
    if (now) d.queue.unshift(job);
    else d.queue.push(job);
    if (!d.current) next(g);
  }
  return true;
}
export function stop(g) {
  const d = g.day;
  if (d.current?.external) d.place = d.current.place;
  assign(g, null);
  if (!g.queue.length && d.number > 112) return birthday(g);
  return true;
}
export function complete(g) {
  const d = prepare(g),
    job = d.current;
  if (!job || g.ended) return false;
  if (!job.external) {
    finishRoutine(g, job);
    settle(g);
    unlock(g);
  }
  d.place = job.place;
  return stop(g);
}
export function morning(g) {
  if (g.ended || g.queue.length) return false;
  const d = prepare(g),
    a = g.age,
    start = d.number;
  const was = d.paused;
  for (let n = 0; n < 120 && a === g.age && d.number === start && !g.ended && !g.queue.length; n++) {
    if (!d.current && !next(g, true)) break;
    if (d.invitation) break;
    complete(g);
  }
  d.paused = was;
  return true;
}

const actions = [
  [/break up|divorce|argue|confront|fight|disagree/, 'argue', 'home', 35],
  [/cuddle|welcome a baby|adopt a child/, 'baby', 'bedroom', 70],
  [/propose|marriage|wedding|embrace|hug|reconcile/, 'hug', 'garden', 80],
  [/date|dinner|restaurant|eat out|share lunch/, 'date', 'shop', 100],
  [/visit the vet|checkup|clinic|doctor|hospital|therapy|health/, 'care', 'clinic', 70],
  [/guitar|instrument|music|band|chords/, 'music', 'home', 70],
  [/garden|plant|flower|harvest/, 'garden', 'garden', 60],
  [/baking|bake|pastry|pan dulce/, 'bake', 'home', 90],
  [/cook|barbecue|grill|kitchen|prepare a meal/, 'cook', 'home', 65],
  [/photo|camera|portrait|stargaz/, 'photos', 'park', 60],
  [/paint|draw|sketch|mural/, 'paint', 'workshop', 90],
  [/craft|woodwork|carpentry|repair|fix |robot|engine/, 'repair', 'workshop', 110],
  [/track|running|jog|race|run a mile/, 'jog', 'park', 55],
  [/fitness|workout|work out|exercise|train hard|gym/, 'exercise', 'garden', 60],
  [/swim/, 'swim', 'park', 60],
  [/fishing/, 'fish', 'park', 90],
  [/dance|dancing/, 'dance', 'shop', 60],
  [/theater|audition|singing/, 'sing', 'shop', 75],
  [/class|train|study|course|college|tuition|school|homework|tutor/, 'study', 'school', 120],
  [/read|book|library|research/, 'read', 'home', 75],
  [/nap|sleep|rest today/, 'sleep', 'bedroom', 90],
  [/play|game|toy|puzzle/, 'play', 'home', 65],
  [/pet|dog|animal|cat |rabbit|puppy/, 'pet', 'garden', 55],
  [/drive|road trip|commute/, 'drive', 'street', 90],
  [/walk|stroll|explore|hike/, 'walk', 'street', 65],
  [/market|buy|shop/, 'shop', 'shop', 60],
  [
    /decline|pass up|pass for|say no|stay home|skip|call|phone|text |message|postpone|another time/,
    'phone',
    'home',
    15,
  ],
  [/visit|discuss|talk|family|apolog|amends|friend|invite|chat|gather|catch up/, 'talk', 'home', 60],
  [/volunteer|help out|food bank/, 'serve', 'shop', 100],
  [/write|publish|screen|computer|coding|programming/, 'desk', 'home', 90],
];
const byPage = {
  garage: ['drive', 'street'],
  business: ['serve', 'shop'],
  learn: ['study', 'school'],
  streets: ['photos', 'park'],
  travel: ['walk', 'street'],
  city: ['walk', 'park'],
  jobs: ['desk', 'office'],
  job: ['desk', 'office'],
  gigs: ['serve', 'shop'],
  money: ['desk', 'home'],
  funds: ['desk', 'home'],
  will: ['study', 'home'],
  move: ['phone', 'home'],
  well: ['exercise', 'garden'],
  pets: ['pet', 'garden'],
  people: ['talk', 'park'],
  person: ['talk', 'home'],
  relatives: ['talk', 'home'],
  community: ['talk', 'park'],
};

export function directChoice(g, page, arg, c, event) {
  const d = prepare(g);
  const card = g.queue[0]?.d;
  const context = page === 'hobby' ? interests[arg]?.[0] : page === 'skills' ? arg : '';
  const line = [context, c.label].filter(Boolean).join(' ').toLowerCase();
  const category = event?.category;
  const mapping = actions.find(([re]) => re.test(line));
  let [kind, place, minutes = 60] = mapping?.slice(1) ||
    byPage[page] ||
    {
      family: ['talk', 'home'],
      people: ['talk', 'park'],
      school: ['study', 'school'],
      city: ['photos', 'park'],
      health: ['care', 'clinic'],
      money: ['desk', 'home'],
    }[category] || ['phone', 'home', 25];
  if (page === 'work' || category === 'work') {
    if (!mapping || /shift|job|overtime|work hard|promotion|raise/.test(line)) {
      ({ kind, place } = workScene(g));
      minutes = 120;
    }
  }
  if (page === 'recipe') {
    const recipe = dishes.find((x) => x.id === arg);
    kind = recipe?.skills?.includes('baking') ? 'bake' : 'cook';
    place = 'home';
    minutes = recipe?.min || 60;
  }
  let personId = page === 'person' ? arg : g.people.list.find((p) => !p.dead && p.id === card?.id)?.id;
  if (g.age < 3) {
    place = 'home';
    kind = /play|toy|game/.test(line) ? 'play' : /book|read|story/.test(line) ? 'read' : 'baby';
    minutes = 35;
  }
  if (g.age < 7 && ['phone', 'drive', 'desk', 'study'].includes(kind)) {
    kind = 'play';
    place = 'home';
  }
  if (!['talk', 'argue', 'hug', 'play', 'baby', 'date', 'dance', 'read', 'walk', 'eat', 'cook'].includes(kind))
    personId = null;
  return {
    id: 'choice',
    label: c.label,
    desc: event?.title || c.desc || '',
    kind,
    place,
    personId,
    minutes,
    external: true,
    from: d.minute,
    day: d.number,
    before: { ...d.needs },
  };
}
export function replay(g, job) {
  const d = prepare(g);
  if (d.current?.external) d.place = d.current.place;
  if (!job.personId && ['baby', 'talk', 'date', 'hug', 'argue'].includes(job.kind)) {
    const p = g.people.list.filter((p) => !p.dead);
    job.personId =
      (job.kind === 'baby'
        ? p.find((p) => (g.age < 3 ? p.age >= 18 : p.age < 3))
        : ['date', 'hug'].includes(job.kind)
          ? p.find((p) => p.kind === 'partner')
          : null
      )?.id || p.find((p) => p.age >= 18)?.id;
  }
  finishRoutine(g, job);
  assign(g, job);
}
export function scene(g) {
  const d = g.day;
  const baby = g.age < 3;
  const job = d.invitation
    ? { id: 'invite', kind: baby ? 'baby' : 'phone', place: 'home' }
    : d.current || {
        id: 'idle',
        kind: baby ? 'baby' : 'idle',
        place: !['street', 'park'].includes(d.place) ? d.place : 'home',
      };
  const cast = (p) => ({
    age: p.age,
    face: p === g ? p.face : hashOf(g.seed, p.id),
    sex: p.sex,
    job: p === g ? g.career.job : '',
    originalLook: p === g ? g.originalLook : null,
  });
  const guest = g.people.list.find(
    (p) => !p.dead && (job.personId != null ? p.id === job.personId : baby && job.kind === 'baby' && p.age >= 18),
  );
  const extra =
    job.id === 'work' && ['care', 'teach', 'serve', 'talk', 'shop'].includes(job.kind)
      ? {
          age: job.kind === 'teach' ? 12 : 36,
          face: hashOf(g.seed, 'colleague' + d.number),
          sex: d.number % 2 ? 'f' : 'm',
        }
      : null;
  return {
    lead: cast(g),
    job: { ...job },
    guest: guest ? cast(guest) : extra,
    minute: d.minute,
    area: g.area,
    pet: g.pets?.[0]?.kind || 'dog',
  };
}
