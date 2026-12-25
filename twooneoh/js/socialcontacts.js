// Keep birthdays and invitations tied to the same people in this player's save.
import { host } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { mine } from './state.js';
import { allowed, roleFor, bondSummary } from './circles.js';

// Already acquainted through the opening story. Do not treat the entire cast
// as friends just because some of them have appeared in the backstory.
const familiar = {
  airforce: ['mrs_alderete'], newintown: ['cousin_beto', 'mrs_zepeda'],
  college: ['mom_celia', 'dad_arturo'], heir: ['brother_rene', 'chole'],
  rookie: ['partner_vic'], doctor: ['nurse_gloria'], musician: ['chema', 'tia_connie'],
  rancher: ['sister_ruth'], organizer: ['sister_pilar'], pilot: ['old_betty'], driver: ['suzy']
};
const player = who => host.S.players.find(p => p.id === who)?.person;
const cast = who => (familiar[mine(who).bg] || []).map(k => 'w:' + k);
export const muted = (who, id) => !!mine(who).social?.muted?.includes(id);
export function candidates(who) {
  const state = People.state(), k = player(who)?.kin || {}, saved = state.numbers?.[who] || {}, ties = state.ties?.[who] || {};
  const kin = [k.spouse, ...(k.parents || []), ...(k.kids || []), ...(k.sibs || []), ...Object.keys(state.love?.[who] || {}).filter(id => roleFor(who, id) === 'partner')];
  const family = new Set(kin.filter(Boolean)), starter = cast(who), out = [], favorites = mine(who).phone?.favorites || [];
  for (const id of new Set([...family, ...starter, ...Object.keys(saved), ...Object.keys(ties)])) {
    if (muted(who, id) || !allowed(who, id)) continue;
    const m = People.mind(id, who), role = roleFor(who, id), favorite = favorites.includes(id);
    const bond = bondSummary(who, id), established = starter.includes(id) && m.met && m.like >= 35;
    if (!family.has(id) && !established && !(m.like >= 40 && (bond.visits || ties[id] || favorite || m.like >= 55))) continue;
    out.push({ id, role, bond, favorite, like: m.like });
  }
  return out;
}
