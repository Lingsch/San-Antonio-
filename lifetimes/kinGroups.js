// A group only exists after the player gets it together. Return invitations
// use the usual social card. The host rotates among the people who came.
import { change, clamp, log, money, roll } from './kit.js';

const groups = {
  club: { title: 'Domino club', start: 'Start a domino club', again: 'Host the domino club', age: 8, gap: 3, cap: 4,
    desc: 'Play for the traveling trophy.', invitation: 'I’ve got the dominoes out. Can you make a game tonight?',
    attend: 'Play for the trophy', other: 'Teach the game', skill: 'games', alt: 'teaching' },
  supper: { title: 'Block potluck', start: 'Start a block potluck', again: 'Host the block potluck', age: 12, gap: 3, cap: 6,
    desc: 'Trade recipes with neighbors.', invitation: 'It’s my turn to host the potluck. Will you bring something to share?',
    attend: 'Bring a dish', other: 'Invite a new neighbor', skill: 'stove', alt: 'talking' },
  reunion: { title: 'Old friends', start: 'Round up old friends', again: 'Get old friends together', age: 16, gap: 5, cap: 6,
    desc: 'Catch up with people you’ve known for years.', invitation: 'I found our old address book. Think we can get the whole bunch back together?',
    attend: 'Bring the old pictures', other: 'Collect stories for a letter', skill: 'photography', alt: 'writing' },
  trip: { title: 'Family photo night', start: 'Take a family trip', again: 'Take another family trip', age: 18, gap: 1, cap: 6,
    invitation: 'I finally got the pictures from our trip in order. Can everybody come over tonight?',
    attend: 'Make a photo album', other: 'Tell stories over supper', skill: 'photography', alt: 'storytelling' }
};
const destinations = [
  ['the coast', 'I lost count of the shells we brought back in a paper cup.'],
  ['the Hill Country', 'We found a shady swimming hole and let the towels dry on the fence.'],
  ['the Frio River', 'We rented a little cabin with a big porch and played cards till late.'],
  ['the pine woods', 'We took the short trail out and stopped at every sign on the long way back.'],
  ['the high desert', 'We laid a blanket on the ground and counted stars till we lost our place.']
];
const eligible = p => !p.dead && !p.quiet && !p.rift && p.kind !== 'ex';
const people = (g, ids) => ids.map(id => g.people.list.find(p => p.id === id)).filter(p => p && eligible(p));
const ids = list => list.map(p => p.id);
const join = (list, h) => list.length === 1 ? h.named(list[0]) :
  list.slice(0, -1).map(h.named).join(', ') + ' and ' + h.named(list.at(-1));
const price = group => group.reduce((sum, p) => sum + (p.age < 18 ? 35 : 90), 90);
const tripStop = (g, t) => destinations[(roll(g, 'shared-trip').int(destinations.length) + (t?.count || 0)) % destinations.length];

// Keep regulars unless someone has asked for space, fallen out or passed on.
// Invite the distant friends first at a reunion, and children first on trips.
function guestList(g, key, h) {
  const regulars = g.people.circles?.[key]?.ids || [];
  const all = g.people.list.filter(eligible);
  const familiar = all.filter(p => ['friend','neighbor','colleague','mentor'].includes(p.kind));
  let list;
  if (key === 'club') {
    list = all.filter(p => p.age >= 8 && (p.age >= 18) === (g.age >= 18));
    if (!list.some(p => p.kind === 'friend')) return [];
  } else if (key === 'supper') {
    if (!familiar.length || !all.some(p => p.age >= 18)) return [];
    list = all.filter(p => p.age >= 8);
  } else if (key === 'reunion') {
    list = familiar.filter(p => g.age - p.met >= 3 && (p.age >= 18) === (g.age >= 18));
  } else {
    list = all.filter(h.family);
    if (!list.length) return [];
    if (list.length === 1) list.push(...familiar.filter(p => p.bond >= 60));
  }
  const weight = p => {
    if (key === 'trip') return p.kind === 'child' && p.age < 18 ? 1500 : p.kind === 'partner' ? 1300 : h.family(p) ? 500 + p.bond : p.bond;
    if (key === 'reunion') return -p.lastVisit;
    return (regulars.includes(p.id) ? 300 : 0) + (p.kind === 'friend' ? 150 : 0) + p.bond;
  };
  return list.sort((a, b) => weight(b) - weight(a)).slice(0, groups[key].cap);
}

function attend(g, key, list, h, mode) {
  const s = g.people;
  const info = groups[key], trip = key === 'trip', returnVisit = mode !== 'organize', alternate = mode === 'other';
  const category = trip ? 'family' : 'people';
  s.circles ||= {};
  const t = s.circles[key] ||= { count: 0, wins: 0, returns: 0 };
  const r = roll(g, 'circle:' + key + ':' + t.count);
  const skill = alternate ? info.alt : info.skill;
  const skillBefore = g.skills[skill] || 0;
  const cost = trip && !returnVisit ? price(list) : 0;
  change(g, { cash: -cost, joy: trip ? 7 : 5, charm: 1, skills: { [skill]: 5 } });
  let line;
  const names = join(list, h);
  if (key === 'club') {
    if (alternate) line = 'I showed ' + names + ' a new way to play dominoes. We played a practice round with open hands.';
    else {
      const won = r.is(.16 + skillBefore * .007);
      const winner = won ? 'I' : h.named(r.pick(list));
      if (won) t.wins++;
      line = 'I played dominoes with ' + names + '. ' + winner + ' got the traveling trophy, an old double six glued to a block of wood.';
    }
  } else if (key === 'supper') {
    if (alternate) {
      const q = h.makeFriend(g);
      list.push(q);
      line = 'I invited ' + q.name + ' to join ' + names + ' at the block potluck. By the end of supper I had a new friend.';
    } else {
      const dish = ['a pot of beans', 'a tray of cheese enchiladas', 'a skillet of cornbread', 'a bowl of lime slaw'][t.count % 4];
      line = 'I brought ' + dish + ' to the block potluck with ' + names + '. ' + h.named(r.pick(list)) + ' went home with the recipe.';
    }
  } else if (key === 'reunion') {
    const oldest = Math.min(...list.map(p => p.met));
    line = 'I got back together with ' + names + '. ' + (alternate ?
      'We put a little news from each of us into a letter and sent copies around.' :
      'We passed pictures around the table. I’d known some of this crowd since I was ' + oldest + '.');
  } else if (returnVisit) {
    line = 'I got together with ' + names + ' to look at pictures from ' + t.place + '. ' +
      (alternate ? 'We took turns telling the story of the trip over supper.' : 'We put the best ones in an album and signed the inside cover.');
  } else {
    const [place, detail] = tripStop(g, t);
    t.place = place;
    line = 'I took ' + names + ' to ' + place + ' for ' + money(cost) + '. ' + detail;
  }
  t.last = g.age;
  t.ids = ids(list.slice(-info.cap));
  if (returnVisit) t.returns++;
  if (!trip || !returnVisit) t.count++;
  t.next = trip && returnVisit ? null : g.age + info.gap;
  s.visits++;
  for (const p of list) {
    p.lastVisit = g.age;
    p.bond = clamp(p.bond + (key === 'reunion' ? 15 : trip ? 9 : 6));
    if (p.kind === 'child' && p.age < 18) p.support = clamp(p.support + (trip ? 2 : 1));
    h.record(g, p, line);
  }
  log(g, category, line, !returnVisit && t.count === 1);
}

export function groupActions(g, h) {
  const options = [];
  for (const [key, info] of Object.entries(groups)) {
    if (g.age < info.age) continue;
    const list = guestList(g, key, h);
    if (list.length < 2) continue;
    const t = g.people.circles?.[key];
    const priceTag = key === 'trip' ? price(list) : 0;
    const desc = key === 'trip' ? money(priceTag) + ' to ' + tripStop(g, t)[0] + '.' : info.desc;
    const disabled = t?.last === g.age ? 'You’ve met this year.' : priceTag && g.cash < priceTag ? 'Needs ' + money(priceTag) + ' in cash.' : '';
    const option = {
      label: t ? info.again : info.start, desc: desc + ' With ' + join(list, h) + '.', disabled,
      apply: () => attend(g, key, list, h, 'organize')
    };
    if (priceTag) option.confirm = 'Spend ' + money(priceTag) + ' on a trip to ' + tripStop(g, t)[0] + '?';
    options.push(option);
  }
  return options;
}

export function tickGroups(g) {
  const s = g.people;
  if (!s.circles) return;
  s.nextGathering = null;
  const ordered = Object.entries(s.circles).filter(([, t]) => t.next != null && t.next <= g.age)
    .sort(([, a], [, b]) => a.next - b.next);
  for (const [key, t] of ordered) {
    const list = people(g, t.ids);
    const hosts = list.filter(p => p.age >= (g.age < 18 || key === 'trip' ? 8 : 18));
    if (list.length < 2 || !hosts.length) continue;
    const host = hosts[(hosts.findIndex(p => p.id === t.host) + 1) % hosts.length];
    s.nextGathering = { kind: 'circle', group: key, id: host.id, guests: ids(list) };
    break;
  }
}

export function groupEvent(g, p, d, h) {
  const info = groups[d.group];
  const t = g.people.circles?.[d.group];
  if (!t || !info || !Array.isArray(d.guests)) return null;
  const list = people(g, d.guests);
  if (list.length < 2 || !list.includes(p)) return null;
  const names = join(list.filter(q => q !== p), h);
  const text = h.named(p) + ' calls. “' + info.invitation + '” ' + names + (list.length > 2 ? ' are' : ' is') + ' coming too.';
  const accept = mode => {
    t.host = p.id;
    attend(g, d.group, list, h, mode);
  };
  const pass = pause => {
    t.host = p.id;
    t.next = pause || d.group === 'trip' ? null : g.age + info.gap;
    log(g, d.group === 'trip' ? 'family' : 'people', 'I thanked ' + h.named(p) + ' for calling. ' +
      (pause ? 'I asked for a break from the get-togethers.' : 'I couldn’t make it this time.'));
  };
  const skip = [{ label: 'Sit this one out', apply: () => pass(false) }];
  if (d.group !== 'trip') skip.push({ label: 'Pause these get-togethers', desc: 'Host again whenever you like.', apply: () => pass(true) });
  return {
    title: info.title, text, options: [
      { label: info.attend, desc: 'Catch up with the group.', apply: () => accept('attend') },
      { label: info.other, desc: d.group === 'supper' ? 'Make a friend.' : 'Spend time with the whole group.', apply: () => accept('other') }
    ], skip
  };
}

export function groupSummary(g) {
  const t = g.people.circles;
  if (!t) return [];
  const lines = [];
  if (t.club) lines.push('I played at ' + t.club.count + (t.club.count === 1 ? ' domino night.' : ' domino nights.') +
    (t.club.wins ? ' I took home the trophy ' + (t.club.wins === 1 ? 'once.' : t.club.wins + ' times.') : ''));
  if (t.supper) lines.push('I helped keep a block potluck going for ' + t.supper.count + (t.supper.count === 1 ? ' gathering.' : ' gatherings.'));
  if (t.reunion) lines.push('I got old friends back together ' + (t.reunion.count === 1 ? 'once.' : t.reunion.count + ' times.'));
  if (t.trip) lines.push('I took the family on ' + t.trip.count + (t.trip.count === 1 ? ' trip.' : ' trips.') + ' Our last stop was ' + t.trip.place + '.');
  return lines;
}
