// A new face can attend a public outing without getting the player's number.
// Save a source only after both people have agreed to stay in touch.
import { host, T } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { nearestArea } from '../../people/area.js';
import { meet, met } from '../../people/talk.js';
import { hash } from '../../people/rng.js';
import { allowed, roleFor } from './circles.js';

const player = who => host.S.two?.p?.[who];
function home(who) {
  const m = player(who);
  return m?.homes?.find(h => h.id === m.home);
}
function location(bld) {
  const c = People.C(), k = c && bld != null ? c.k(bld) : -1;
  return k < 0 ? null : { x: c.x(k), z: c.z(k) };
}
// Type 37 is a park pavilion. Aim for the open edge of the slab, clear
// of the picnic tables in the middle and the columns in the corners.
export function neighborhoodSpot(who) {
  const at = location(home(who)?.bld), c = People.C();
  if (!at) return null;
  const k = c.nearest(at.x, at.z, t => t === 37, 3200);
  if (k < 0) return null;
  const d = c.d(k) / 2 - .75, yaw = c.yaw(k);
  const x = c.x(k) + Math.sin(yaw) * d, z = c.z(k) + Math.cos(yaw) * d;
  return { x, z, n: 'the park pavilion in ' + nearestArea(x, z).n };
}

function open(who, id) {
  return typeof id === 'string' && !player(who)?.social?.muted?.includes(id) && allowed(who, id);
}
function knows(who, id) {
  const s = People.state();
  return Object.hasOwn(s.numbers?.[who] || {}, id) || !!s.ties?.[who]?.[id] || roleFor(who, id) !== 'friend';
}
const welcome = (who, id) => id === 'x:welcome.' + who + '.' + (player(who)?.since || 0);
function hostReady(who, via) {
  const seat = host.S.players?.find(p => p.id === who);
  if (!seat || !player(who) || (seat.person?.age ?? seat.age ?? 0) < 18) return false;
  return via === 'neighbor' || open(who, via) && (knows(who, via) || !!player(who).circles?.people?.[via]?.visits ||
    !!People.mind(via, who).met && People.mind(via, who).like >= 40);
}
function newContact(who, id) {
  if (!open(who, id) || knows(who, id) || People.state().love?.[who]?.[id]) return false;
  const m = player(who), p = People.get(id), h = home(who);
  if (p.home != null && p.home === h?.bld && (p.unit || 0) === (h.unit || 0)) return false;
  if (m.introductions?.passed.includes(id) || m.introductions?.made.some(c => c.id === id)) return false;
  return welcome(who, id) || People.mind(id, who).like >= 36;
}
export function canConnect(who, id, via) {
  // A completed visit can add a memory just before the phone question.
  // Recheck safety and consent here without rejecting that new memory.
  return id !== via && hostReady(who, via) && newContact(who, id);
}
function pick(who, via, ids) {
  const m = player(who), plans = [m.social?.pending, ...Object.values(m.meets || {})];
  const free = [...new Set(ids)].filter(id => id !== via && !id.startsWith('x:cover.') &&
    !id.startsWith('w:') && !met(who, id) && !People.mind(id, who).met &&
    !plans.some(q => q && !q.over && (q.pal === id || q.social?.others?.includes(id))) && newContact(who, id));
  const week = T.week(host.S.clock), rank = id => hash(host.S.seed, who, via, week, id);
  return free.sort((a, b) => rank(a) - rank(b))[0] || null;
}

// Follow the local households. Widen the search on sparse ranch roads.
// Only an opaque game id leaves here. No residential map point is published.
function nearby(who, via, bld) {
  const pos = location(bld) || (welcome(who, via) && People.state().made?.[via]?.hints?.near);
  if (!pos) return null;
  const local = bld != null && pick(who, via, People.neighbors(bld, 12));
  if (local) return local;
  const c = People.C();
  if (!c) return null;
  const [x, z] = Array.isArray(pos) ? pos : [pos.x, pos.z];
  for (const radius of [380, 1500]) {
    const homes = c.near(x, z, radius, t => t > 0 && t <= 9 || t === 72).slice(0, 30);
    const ids = [];
    for (const k of homes) {
      if (c.id(k) === bld) continue;
      ids.push(...People.home(c.id(k)).slice(0, 8));
      if (ids.length >= 48) break;
    }
    const match = pick(who, via, ids);
    if (match) return match;
  }
  return null;
}
export function neighborFor(who) {
  return hostReady(who, 'neighbor') ? nearby(who, 'neighbor', home(who)?.bld) : null;
}
export function introductionFor(who, via) {
  if (via === 'neighbor' || !hostReady(who, via)) return null;
  const p = People.get(via);
  const friends = Object.keys(People.state().ties?.[via] || {}).filter(id => People.state().ties[via][id]);
  return pick(who, via, friends) || pick(who, via, People.coworkers(via)) ||
    nearby(who, via, p.home ?? p.work?.bld ?? home(who)?.bld);
}

function history(who) {
  return player(who).introductions ||= { made: [], passed: [] };
}
export function connections(who) {
  return (player(who)?.introductions?.made || []).filter(({ id }) => open(who, id)).map(c => ({ ...c }));
}
export function decline(who, id, via) {
  if (!canConnect(who, id, via)) return false;
  const list = history(who).passed;
  list.unshift(id);
  if (list.length > 96) list.pop();
  return true;
}
export function connect(who, id, via) {
  if (!canConnect(who, id, via)) return false;
  const s = People.state(), person = People.get(id), neighbor = via === 'neighbor';
  const list = history(who).made;
  list.unshift({ id, via });
  if (list.length > 64) list.pop();
  ((s.numbers ||= {})[who] ||= {})[id] = Math.max(1, Math.floor(host.S.clock));
  ((s.ties ||= {})[who] ||= {})[id] = 1;
  (s.named ||= {})[id] = 1;
  meet(who, id);
  const like = Math.max(4, 40 - People.mind(id, who).like);
  People.feel(id, { like, trust: 2 }, neighbor ? 'met at a neighborhood gathering' : 'met through ' + People.get(via).first, who);
  host.emit('number', { who, id });
  host.emit('socialvisit', { who, id, milestone: true, family: false,
    title: neighbor ? 'A neighbor I know by name' : 'A friend of a friend',
    line: neighbor ? 'I got to talking with ' + person.name + '. We traded numbers.' :
      People.name(via) + ' introduced me to ' + person.name + '. We exchanged numbers.' });
  return true;
}
