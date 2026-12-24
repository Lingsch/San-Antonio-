// A player's own address book. Only the stars live in the save.
import { host } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { bondSummary, roleFor } from './circles.js';
import { feelWord } from '../../people/talk.js';
import { mine, now, placeXZ } from './state.js';

export const groups = { all: 'All', favorites: 'Favorites', family: 'Family', friends: 'Friends', work: 'Work', plans: 'Plans' };
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const numbers = who => People.state().numbers?.[who] || {};
const saved = (who, id) => Object.hasOwn(numbers(who), id) && id !== who && !!People.get(id);

export function toggleFavorite(who, id) {
  if (!saved(who, id)) return;
  const phone = mine(who).phone, stars = phone.favorites ||= [];
  const i = stars.indexOf(id);
  if (i < 0) stars.push(id);
  else stars.splice(i, 1);
}

// Navigate to an agreed venue, never to a person's current whereabouts.
// Check again on tap in case the invitation lapsed while the phone was open.
export function meetingPlace(who, q) {
  if (!q || mine(who).meets?.[q.id] !== q || q.k !== 'meet' || q.over || q.busy || !(q.when + 55 > now()) || !saved(who, q.pal)) return null;
  const p = People.get(q.pal), m = People.mind(q.pal, who), at = q.at;
  if (p.dead || p.gone || !(p.age >= 18) || m.fear >= 60 || m.like < 26) return null;
  if (!at?.n || at.id != null || !(q.social && at.bld == null) && !['eat', 'coffee', 'drink', 'movie', 'bowl', 'walk', 'dance'].includes(q.do)) return null;
  if (at.bld != null && People.isHome(at.bld)) return null;
  const point = placeXZ(at);
  if (!Number.isFinite(point?.x) || !Number.isFinite(point.z)) return null;
  return { x: point.x, z: point.z, n: at.n };
}

function familyRole(kin, id, bond) {
  if (kin?.parents?.includes(id)) return 'Parent';
  if (kin?.sibs?.includes(id)) return 'Sibling';
  if (kin?.kids?.includes(id)) return 'Child';
  if (bond === 'engaged') return 'Engaged';
  if (bond === 'together') return 'Partner';
  if (kin?.spouse === id || bond === 'married') return 'Spouse';
  return '';
}

export function contacts(who) {
  const state = People.state(), player = mine(who), kin = host.S.players.find(p => p.id === who)?.person?.kin;
  const stars = new Set(player.phone.favorites), plans = new Map(), list = [];
  for (const q of Object.values(player.meets || {})) {
    if (!meetingPlace(who, q)) continue;
    const next = plans.get(q.pal);
    if (!next || q.when < next.when) plans.set(q.pal, q);
  }
  for (const id of Object.keys(numbers(who))) {
    const p = People.get(id);
    if (!p || id === who) continue;
    const m = People.mind(id, who), bond = bondSummary(who, id);
    const family = familyRole(kin, id, state.love?.[who]?.[id]?.k) || (roleFor(who, id) !== 'friend' ? bond.level : '');
    const work = player.jobs.some(j => j.boss === id) ? 'Boss' :
      player.jobs.some(j => j.bld != null && j.bld === p.work?.bld && (j.firm || 0) === (p.work.firm || 0)) ? 'Coworker' : '';
    const friends = (m.fear || 0) < 60 && (bond.visits > 0 || m.like >= 66 || !!state.ties?.[who]?.[id] && m.like >= 40);
    const plan = plans.get(id), subtitle = [family || work, bond.regular && !family ? bond.level : feelWord(m), bond.visits ? bond.visits + (bond.visits === 1 ? ' outing' : ' outings') : '', p.work?.title?.toLowerCase()].filter(Boolean).join(' · ');
    const search = fold([p.name, subtitle, work, plan?.at.n].join(' '));
    list.push({ id, name: p.name, subtitle, search, like: m.like, plan,
      inGroup: { all: true, favorites: stars.has(id), family: !!family, friends, work: !!work, plans: !!plan } });
  }
  return list.sort((a, b) => b.inGroup.favorites - a.inGroup.favorites || b.like - a.like || a.name.localeCompare(b.name));
}

export function matches(list, group, query) {
  const terms = fold(query.trim()).split(/\s+/);
  const hits = list.filter(q => q.inGroup[group] && terms.every(t => q.search.includes(t)));
  return group === 'plans' ? hits.sort((a, b) => a.plan.when - b.plan.when) : hits;
}
