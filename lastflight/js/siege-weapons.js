// Fort extensions. Only the placed object (o) is saved. Never save a target or mesh.
import { Bus } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { Solid } from '../../engine/solid.js';
import { Crowd, Combat, FX } from '../../combat/index.js';
import { count, take, ITEM } from './items.js';
import { HUD } from './hud.js';
import { Snd } from './snd.js';
import { Fort, PIECE } from './fort.js';
import { defenseModel, animateDefense } from './siege-art.js';

const { abs, min, max, sqrt, atan2 } = Math;
const pulseCount = 6;
const kind = k => k === 'snare' ? 'wire' : k;
const hostile = e => e.dead && e.alive && !e.gone && !e.hidden && !e.kid && !e.safe;
const targetHeight = e => e.y + (e.kind === 'crawl' || e.down ? .33 : 1.1);
const clear = (p, e, height) => Solid.sees(p.o.x, p.o.y + height, p.o.z,
  e.x, targetHeight(e), e.z, p.blocks);

// Flat traps have no collider. Don't let a second piece occupy the same plate.
function space(x, y, z) {
  for (const p of Fort.live.values()) {
    const o = p.o;
    if (p.d.plate && abs(y - o.y) < 1 && (x - o.x) ** 2 + (z - o.z) ** 2 < 1.7 ** 2)
      return 'Leave room beside the trap';
  }
  return '';
}

// All loaders use inventory units. A partly spent battery counts as one until its last pulse.
function service(p, add) {
  const { o, d } = p, { ammoKey, capacity } = d;
  if (o.ammo >= capacity) return;
  const charge = ammoKey === 'battery';
  const load = charge ? 'Add batteries' : o.k === 'sentry' ? 'Load 5.56' : 'Load shells';
  const label = load + ' (' + o.ammo + '/' + capacity + ')';
  if (!count(P, ammoKey) && o.ammo) return;
  add(label, () => {
    if (Fort.live.get(o.id) !== p || o.hp <= 0) return;
    const n = take(P, ammoKey, max(0, capacity - o.ammo));
    if (!n) return;
    o.ammo += n;
    HUD.tally(d.n + '  ' + o.ammo + '/' + capacity, ITEM[ammoKey].ic);
    Snd.play(charge ? 'click' : 'reload', { v: .65 });
  }, 1, ITEM[ammoKey].ic, ammoKey);
}

function notice(p, sound, radius) {
  const { o } = p;
  Snd.play(sound, { x: o.x, z: o.z, r: radius * 2, v: .65 });
  if (radius > 8) Bus.emit('noise', { x: o.x, z: o.z, radius, by: 'fort', type: 'shot' });
  if (p.d.ammoKey && !o.ammo && (P.x - o.x) ** 2 + (P.z - o.z) ** 2 < 35 ** 2)
    HUD.tally(p.d.n + ' empty', p.d.ic);
}

function plate(p) {
  const { o } = p, arc = o.k === 'arc', snare = o.k === 'snare';
  const hit = p.victims ||= [];
  hit.length = 0;
  let triggered = false;
  for (const e of Crowd.L) {
    if (!hostile(e) || abs(e.y - o.y) > .85) continue;
    const x = e.x - o.x, z = e.z - o.z;
    if (abs(x) > 2.7 || abs(z) > 2.7) continue;
    const on = abs(x * p.c - z * p.s) < 1.04 && abs(x * p.s + z * p.c) < 1.04;
    if (!on && (!arc || x * x + z * z > 2.7 ** 2)) continue;
    if (!clear(p, e, .3)) continue;
    if (on) triggered = true;
    if (snare) e.slowT = max(e.slowT || 0, .6);
    hit.push(e);
  }
  if (!triggered || o.reset > 0) return false;
  o.reset = snare ? .75 : arc ? 3.5 : 2.2;
  if (arc) {
    o.pulses = (o.pulses || 0) + 1;
    if (o.pulses >= pulseCount) { o.pulses = 0; o.ammo--; }
    FX.light(o.x, o.y + .45, o.z, 4, [.2, 1.3, 2.5], .16);
  }
  for (const e of hit) {
    if (!hostile(e)) continue; // an earlier bloater in the same strike can take out a neighbor
    const dx = e.x - o.x, dz = e.z - o.z, r = Math.hypot(dx, dz) || 1;
    Combat.hurt({ to: e, by: 'fort', type: snare ? 'blade' : 'melee', part: 'body',
      dmg: snare ? 14 : arc ? 25 : 98, dir: [dx / r, dz / r], kb: snare || arc ? 0 : 5 });
    if (arc) {
      if (e.alive) e.stun = max(e.stun || 0, e.kind === 'brute' ? .7 : 2.1);
      FX.spark(e.x, e.y + .45, e.z, 0, 0, 3, [.3, 1.4, 2.5]);
    }
  }
  o.hp -= snare ? hit.length : arc ? 3 : 5;
  notice(p, snare ? 'scrape' : arc ? 'buzz' : 'clang', snare ? 6 : arc ? 8 : 13);
  return true;
}

// Seek the nearest visible enemy, then pay for one shot. The scatter turret
// also checks the lane to every secondary target, including behind closed gates.
function shoot(p) {
  const { o, m } = p, wide = o.k === 'scatter', range2 = wide ? 64 : 28 ** 2;
  const head = m.userData.head, height = head.position.y;
  let aim = null, best = range2;
  for (const e of Crowd.L) {
    if (!hostile(e)) continue;
    const d = (e.x - o.x) ** 2 + (e.z - o.z) ** 2;
    if (d < .25 || d >= best || abs(o.y - e.y) > 5 || !clear(p, e, height)) continue;
    best = d;
    aim = e;
  }
  if (!aim) return false;
  const dx = (aim.x - o.x) / sqrt(best), dz = (aim.z - o.z) / sqrt(best);
  head.rotation.y = atan2(dx, dz) - o.a;
  o.ammo--;
  o.reset = wide ? 1.45 : .62;
  o.hp -= wide ? 1.5 : .5;
  const barrel = wide ? .68 : .86;
  const x = o.x + dx * barrel, y = o.y + height, z = o.z + dz * barrel;
  FX.muzzle(x, y, z, dx, 0, dz, wide ? 1.25 : .8);
  function hit(e, damage) {
    FX.tracer(x, y, z, e.x, targetHeight(e), e.z);
    Combat.hurt({ to: e, by: 'fort', dmg: damage, part: 'body', type: 'gun',
      dir: [dx, dz], kb: wide ? 3.6 : .8, pen: wide ? 0 : 2 });
  }
  hit(aim, wide ? 108 : 92);
  if (wide) {
    let spread = 4;
    for (const e of Crowd.L) {
      if (e === aim || !hostile(e) || abs(e.y - o.y) > 2) continue;
      const u = e.x - o.x, v = e.z - o.z, d = u * u + v * v;
      if (d > range2 || u * dx + v * dz < sqrt(d) * .91 || !clear(p, e, height)) continue;
      hit(e, 76);
      if (--spread === 0) break;
    }
  }
  notice(p, wide ? 'shotgun' : 'rifle', wide ? 32 : 40);
  return true;
}

function step(p, dt) {
  const { o, d } = p;
  o.reset = max(0, (o.reset || 0) - dt);
  if (abs(o.x - P.x) > 100 || abs(o.z - P.z) > 100) return;
  const loaded = !d.ammoKey || o.ammo > 0;
  let fired = false;
  p.scan = (p.scan || 0) - dt;
  if (loaded && p.scan <= 0 && (!o.reset || o.k === 'snare')) {
    p.scan = d.plate ? .12 : .22;
    p.blocks ||= c => c !== p.solid && !c.mover && !(c.gate && !c.gate.shut);
    fired = d.plate ? plate(p) : shoot(p);
  }
  animateDefense(p.m, kind(o.k), dt, fired, !d.ammoKey || o.ammo > 0);
}

const pad = { flat: 1, plate: 1, s: [1.8, .2, 1.8], step, where: space };
const loader = { place(o) { o.ammo = 0; }, verbs: service, step, where: space };
Object.assign(PIECE, {
  snare: { ...pad, n: 'Wire mat', ic: 'leg', hp: 180, cost: { scrap: 2, nails: 4 },
    d: 'Slows and cuts the dead. Your people can cross safely.', model: () => defenseModel('wire') },
  crusher: { ...pad, n: 'Swing trap', ic: 'hammer', hp: 250, cost: { scrap: 4, parts: 2, wood: 2 },
    d: 'Sweeps the plate clear every 2.2 seconds. Needs repairs.', model: () => defenseModel('crusher') },
  arc: { ...pad, ...loader, n: 'Shock pad', ic: 'bolt', hp: 210, cost: { scrap: 3, parts: 4 },
    ammoKey: 'battery', capacity: 6, d: 'Stuns a group. Six pulses per battery.', model: () => defenseModel('arc') },
  sentry: { ...loader, n: 'Rifle turret', ic: 'rifle', hp: 300, cost: { scrap: 8, parts: 5 },
    s: [1.2, 1.65, 1.2], ammoKey: 'a556', capacity: 60,
    d: 'Covers a clear lane up to 28 m. Load 5.56 ammo.', model: () => defenseModel('sentry') },
  scatter: { ...loader, n: 'Scatter turret', ic: 'shotgun', hp: 340, cost: { scrap: 6, parts: 5 },
    s: [1.2, 1.65, 1.2], ammoKey: 'a12', capacity: 18,
    d: 'Hits up to five targets within 8 m. Load shells.', model: () => defenseModel('scatter') }
});
