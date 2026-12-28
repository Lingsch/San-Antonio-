// Walk one local objective using the same floor route as the blue arrows.
// Steering lasts one physics step. The caller owns prompts, interruptions and
// the lifetime of the objective. It never needs to synthesize player input.
import { G, X, hyp, turnTo, wrapA } from '../../engine/core.js';
import { P, floorAt, guideStep } from '../../engine/walk.js';
import { floorRoute } from '../../engine/trail.js';
import { Solid } from '../../engine/solid.js';
import { In } from '../../engine/input.js';
import { cam } from '../../engine/cam.js';

export const MAX_WALK = 180;
// A nearby marker can be in the next aisle or beyond a locked door.
const barrier = c => c.door || !(c.r && c.id !== undefined) && c.y1 > P.y + 1.4;

export function autoWalk() {
  const steer = { x: 0, z: 0 };
  let goal, search, path, i, best, stall, retries = 0, age = 0, sincePlan = 0;
  let look = 0, lastYaw = null;
  function stop() {
    guideStep();
    goal = search = path = lastYaw = null;
    age = retries = look = sincePlan = 0;
  }
  function finish(status) { stop(); return status; }

  function plan(q) {
    goal = { x: q.x, z: q.z, y: q.y ?? P.y };
    search = floorRoute({ x: P.x, z: P.z, y: P.y }, goal);
    path = null; i = 1; best = Infinity; stall = sincePlan = 0;
  }

  function step(q, r, dt) {
    guideStep();
    if (!q || !Number.isFinite(q.x) || !Number.isFinite(q.z) ||
        !Number.isFinite(q.y ?? P.y) || !Number.isFinite(r) || r < 0 ||
        !Number.isFinite(dt) || dt <= 0 || !Number.isFinite(P.x + P.y + P.z) ||
        G.menu || cam.scene || P.car || P.act || P.swim || P.frozen > 0 ||
        P.hp <= 0 || hyp(In.mx, In.mz) > .05) return finish('blocked');

    const d = hyp(q.x - P.x, q.z - P.z);
    if (d > MAX_WALK || (age += dt) > 150) return finish('blocked');
    if (d <= r) {
      if (Math.abs((q.y ?? P.y) - P.y) > 1.7) return finish('blocked');
      if (Solid.sees(P.x, P.y + 1.3, P.z, q.x, (q.y ?? P.y) + 1.3, q.z, barrier)) return finish('arrived');
    }

    // The camera consumes look input every picture, even between physics ticks.
    const turned = lastYaw !== null && Math.abs(wrapA(cam.yaw - lastYaw)) > .001;
    look = In.lx || In.ly || turned ? 1.5 : look - dt;
    lastYaw = cam.yaw;

    // Copy moving targets and never restart a pending search every tick.
    sincePlan += dt;
    if (!goal || (!search && sincePlan >= .6 && hyp(q.x - goal.x, q.z - goal.z) > .8)) plan(q);
    if (search) {
      // The generator yields after bounded batches of solids and grid cells.
      // Advance one batch per simulation tick, independent of the map display.
      const result = search.next();
      if (!result.done) return 'walking';
      search = null; path = result.value;
      if (!path || path.length < 2) return finish('blocked');
    }
    const end = path.length - 1;
    while (i < end && hyp(path[i][0] - P.x, path[i][1] - P.z) < .31) {
      i++; best = Infinity; stall = 0;
    }
    const dx = (i === end ? q.x : path[i][0]) - P.x;
    const dz = (i === end ? q.z : path[i][1]) - P.z;
    const distance = hyp(dx, dz);
    if (distance < best - .08) { best = distance; stall = 0; }
    else if ((stall += dt) > 1) {
      // Sliding shop doors open normally. Never unlock, force, or interact
      // with a manual door. Retry a changed aisle before giving up.
      if (P.hit?.door || ++retries > 2) return finish('blocked');
      plan(q);
      return 'walking';
    }

    const ux = dx / distance, uz = dz / distance;
    const ahead = Math.min(.5, distance);
    const x = P.x + ux * ahead, z = P.z + uz * ahead;
    const floor = floorAt(x, z, P.y);
    if (!Number.isFinite(floor) || Math.abs(floor - P.y) > .55 ||
        (X.waterLevel?.(x, z) ?? floor) - floor > 1.25) return finish('blocked');

    // Ease into corners and stop at the requested interaction radius.
    const speed = Math.min(1, Math.max(.5, (i === end ? distance - r : distance) * 1.5));
    steer.x = ux * speed; steer.z = uz * speed;
    guideStep(steer);
    if (look <= 0 && !cam.aim) {
      const next = i < end && distance < 1.3 ? path[i + 1] : null;
      const yaw = next ? Math.atan2(next[0] - P.x, next[1] - P.z) : Math.atan2(dx, dz);
      lastYaw = cam.yaw = turnTo(cam.yaw, yaw, 2.5 * dt);
    }
    return 'walking';
  }
  return { step, stop };
}
