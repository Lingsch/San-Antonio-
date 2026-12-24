// These are background listeners. People with names, including the player, get first pick.
import { Bus, G, S, X } from '../../engine/core.js';
import { Things } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { People, Street } from '../../people/index.js';
import { furnitureOf } from '../../people/indoors.js';
import { Throng, howMany } from '../../people/throng.js';
import { congregation, service } from './seats.js';

let audience = null, inside = null, wait = 0;
function leave() {
  audience?.drop();
  audience = null;
  inside = null;
  wait = 0;
}
Bus.on('again', leave);
Bus.on('leave', e => { if (e.who === 'you') leave(); });
export const begin = leave;
export function step(dt) {
  if ((wait -= dt) > 0) return;
  wait = .7;
  const id = G.indoors?.id, k = howMany();
  if (!X.live || id == null || P.car || k <= 0 || !service(S.clock) || !Things.spot) {
    if (audience) leave();
    return;
  }
  if (id !== inside) {
    leave();
    inside = id;
    // Only in venues where the same church rule also puts away all weapons.
    if (People.firms(id).some(f => f.trade === 'church')) audience = new Throng({ id: 'pews' + id, kids: 0 });
  }
  if (!audience) return;
  const pews = furnitureOf(id, P.y).filter(t => t.k === 'pew' && Math.abs(t.y - P.y) < .5);
  const people = [P];
  for (const a of Street.Actors.values()) if (a.inside === id || a.d2 < 1600) people.push(a.e);
  const spots = congregation(pews, Things, people, S.seed, S.clock, k, G.low ? 84 : 220);
  audience.keep(spots);
  for (const [key, spot] of spots) audience.want(key, () => spot);
}
