import { Solid } from '../../engine/solid.js';
// Runs inside the original Two-One-Oh page. It owns the city renderer and its
// workers. Only the parent changes the player's life, clock and saved games.
import { start, arrive, Time } from '../../engine/boot.js';
import { G, S, X, onFrame, rng, wrapA } from '../../engine/core.js';
import { P, teleport, floorAt } from '../../engine/walk.js';
import { Cam, Save, City } from '../../engine/contracts.js';
import { UI } from '../../engine/ui.js';
import { stroll } from '../../people/street.js';
import { areaNamed } from '../../people/area.js';
import { company } from './company.js';

export async function direct() {
  const host = window.frameElement;
  const origin = (area) => areaNamed(area) || { x: -330, z: -58 };
  const area = host.life.area;
  G.noSave = true;
  Save.hold.add('lifetimes');
  G.maxDpr = 1.3;
  G.capFps = 30;
  const style = document.createElement('style');
  style.textContent =
    'body>*:not(canvas){display:none!important}canvas#c{position:fixed;inset:0;width:100%;height:100%}';
  document.head.append(style);
  const old = UI.load;
  UI.load = (line, x) => {
    old.call(UI, line, x);
    host.progress?.(line, x);
  };
  Time.rate = 0;
  await start({
    at: { ...origin(area), yaw: 1 },
    clock: host.life.minute,
    low: true,
    oneWorker: true,
    keep: true,
    past: 1,
    tex: 512,
  });
  const cast = company();
  P.hidden = true;
  P.frozen = 1e8;
  G.moving.add(cast.root);
  let map = area,
    path = [],
    x,
    z,
    y,
    yaw = 0,
    t = 0,
    speed = 1.32,
    offset = 0.15,
    serial = 0;
  function walk(from, lead, kind) {
    const road =
      City.road(from.x, from.z, 850, (e) => e.k > 0 && !e.ramp && e.name && e.sw > 1) ||
      City.road(from.x, from.z, 900, (e) => e.k > 0 && !e.ramp);
    if (!road) throw Error('No nearby street');
    const lane = kind === 'drive';
    const sx = road.px + road.dz * (road.e.hw + 1.35),
      sz = road.pz - road.dx * (road.e.hw + 1.35);
    path = stroll(sx, sz, rng(lead.face, lead.age, 'foot'), 260) || [
      [sx, sz],
      [sx + 14 * road.dx, sz + 14 * road.dz],
    ];
    if (lane)
      path = path.map(([u, v]) => {
        const r = City.road(u, v, 32, (e) => e.k > 0 && !e.ramp);
        return r ? [r.px, r.pz] : [u, v];
      });
    [x, z] = path.shift();
    y = floorAt(x, z, X.hgt(x, z) + 0.6);
    yaw = Math.atan2(path[0][0] - x, path[0][1] - z);
    teleport(x, z, yaw, y);
    host.address?.(road.e.name || map);
  }
  let mode = 'walk',
    focus = 1,
    side = 1;
  const blocks = (q) => q.id !== 'you' && q.y1 - q.y0 > 0.4;
  function cameraAt(a, d, h) {
    const at = { x: x + Math.sin(a) * d, y: y + h * focus, z: z + Math.cos(a) * d };
    return Solid.sees(x, y + 1.23 * focus, z, at.x, at.y, at.z, blocks) &&
      Solid.sees(x, y + 0.71 * focus, z, at.x, at.y, at.z, blocks)
      ? at
      : null;
  }
  function position(dt) {
    const step = dt * speed;
    if (path.length) {
      const dx = path[0][0] - x,
        dz = path[0][1] - z,
        d = Math.hypot(dx, dz);
      if (d < 0.12) path.shift();
      else {
        yaw += wrapA(Math.atan2(dx, dz) - yaw) * Math.min(1, dt * 6);
        x += dx * Math.min(1, step / d);
        z += dz * Math.min(1, step / d);
      }
    }
    y = floorAt(x, z, y + 0.08);
    P.x = P.px = x;
    P.z = P.pz = z;
    P.y = P.py = y;
    P.yaw = P.pyaw = yaw;
    cast.root.position.set(x, y + 0.035, z);
    cast.root.rotation.y = yaw - offset;
    const a = 0.63 + 0.26 * Math.sin(t * 0.15);
    const d = (mode === 'drive' ? 4.85 : 2.64) * focus;
    let at = cameraAt(yaw + side * a, d, 1.69);
    if (!at) {
      side = -side;
      at = cameraAt(yaw + side * a, d, 1.69) ||
        cameraAt(yaw, d, 2.4) || { x: x + Math.sin(yaw) * 1.4, y: y + 3.5, z: z + Math.cos(yaw) * 1.4 };
    }
    Cam.look({ at, to: { x, y: y + 0.95 * focus, z } });
  }
  onFrame((dt) => {
    if (!serial) return;
    t += dt;
    cast.tick(dt, t);
    position(dt);
  }, 26);
  UI.loaded();
  G.hold = true;
  host.ready?.({
    hold(value) {
      G.hold = value;
    },
    clock(minute) {
      S.clock = minute;
    },
    async set(data) {
      const id = ++serial;
      G.hold = true;
      if (map !== data.area) {
        map = data.area;
        const a = origin(map);
        await arrive(a.x, a.z, 1, null, { quick: true });
      }
      if (id !== serial) return;
      const kind = data.job.kind;
      mode = ['jog', 'cycle', 'drive'].includes(kind) ? kind : 'walk';
      offset = mode === 'cycle' ? 1.68 : mode === 'drive' ? 1.49 : 0.15;
      speed = mode === 'cycle' ? 3.6 : mode === 'drive' ? 6.7 : mode === 'jog' ? 2.54 : 1.32;
      focus = (data.lead.age < 12 ? 0.82 : 1) * (data.guest ? 1.23 : 1);
      await cast.set({ ...data, job: { ...data.job, kind: mode } }, true);
      if (id !== serial) return;
      t = 0;
      walk(origin(map), data.lead, mode);
      Cam.mode('scene');
      position(0);
    },
  });
}
