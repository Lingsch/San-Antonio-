// Shared by the streamed city and the close camera. Keep a small wardrobe of
// dressed characters so ordinary changes of activity need no network round trip.
import * as THREE from '../../engine/three.js';
import { cast } from './cast.js';
import { perform } from './acts.js';

function shadow() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  g.addColorStop(0, 'rgba(23,18,21,.46)');
  g.addColorStop(0.5, 'rgba(33,21,30,.24)');
  g.addColorStop(1, 'rgba(33,21,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 1.08),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, transparent: true }),
  );
  sh.rotation.x = -Math.PI / 2;
  return sh;
}
export function company() {
  const root = new THREE.Group(),
    props = new THREE.Group(),
    cache = new Map(),
    s1 = shadow(),
    s2 = s1.clone();
  root.add(props, s1, s2);
  let a,
    b,
    act,
    token = 0,
    kind = 'idle',
    entry = 0,
    endX = 0,
    endZ = 0,
    angle = 0,
    oldRoom = '';
  const obtain = async (p, outfit, role) => {
    if (!p) return null;
    const key = [
      p.face,
      p.age,
      p.sex,
      p.job,
      outfit,
      role,
      p.originalLook ? JSON.stringify(p.originalLook) : '',
    ].join('/');
    const promise = cache.get(key) || cast(p, outfit);
    cache.delete(key);
    cache.set(key, promise);
    try {
      return await promise;
    } catch (err) {
      cache.delete(key);
      throw err;
    }
  };
  async function set(data, street = false) {
    const { lead, guest, job, pet } = data;
    const who = ++token;
    const outfit =
      job.id === 'work'
        ? 'work'
        : job.kind === 'sleep'
          ? 'sleep'
          : ['exercise', 'jog', 'cycle', 'swim'].includes(job.kind)
            ? 'sport'
            : job.kind === 'date'
              ? 'formal'
              : 'out';
    const [actor, partner] = await Promise.all([
      obtain(lead, outfit, 'lead'),
      obtain(guest, job.kind === 'date' ? 'formal' : 'out', 'guest'),
    ]);
    if (who !== token) return;
    act?.dispose();
    a?.root.removeFromParent();
    b?.root.removeFromParent();
    while (cache.size > 7) {
      const key = cache.keys().next().value,
        old = cache.get(key);
      cache.delete(key);
      old
        .then((x) => {
          if (x !== a && x !== b && x !== actor && x !== partner) x.dispose();
        })
        .catch(() => {});
    }
    a = actor;
    b = partner;
    kind = job.kind;
    for (const player of [a, b])
      if (player) {
        player.root.position.set(0, 0, 0);
        player.root.rotation.set(0, 0, 0);
        root.add(player.root);
      }
    props.visible = true;
    act = perform(props, a, b, kind, { age: lead.age, partnerAge: guest?.age, pet });
    s2.visible = !!b;
    const enter =
      !street &&
      !data.skipEntry &&
      oldRoom &&
      lead.age >= 4 &&
      !b &&
      ![
        'sleep',
        'swim',
        'walk',
        'jog',
        'drive',
        'pilot',
        'baby',
        'cycle',
        'idle',
        'exercise',
        'play',
        'read',
        'eat',
        'study',
        'desk',
        'fish',
      ].includes(kind);
    entry = enter ? 0.94 : 0;
    oldRoom = job.place;
    if (enter) {
      act.handsVisible = false;
      endX = a.root.position.x;
      endZ = a.root.position.z;
      angle = a.root.rotation.y;
      a.play(lead.age < 12 ? 'walk.kid' : lead.age >= 68 ? 'walk.old' : 'stroll', { fade: 0 });
    }
    tick(0, 0);
  }
  function tick(dt, t) {
    if (!act) return;
    if (entry && t < entry) {
      const k = t / entry;
      a.root.position.x = endX - 1.12 * (1 - k);
      a.root.position.z = endZ + 0.26 * (1 - k);
      a.root.rotation.y = 1.8 + (angle - 1.8) * Math.max(0, k * 5 - 4);
      a.tick(dt);
    } else {
      if (entry) {
        act.handsVisible = true;
        a.stop(0);
        a.root.position.x = endX;
        a.root.position.z = endZ;
        a.root.rotation.y = angle;
        entry = 0;
      }
      act.tick(dt, t);
    }
    for (const [x, s] of [
      [a, s1],
      [b, s2],
    ])
      if (x) {
        s.position.copy(x.root.position);
        s.position.y = 0.025;
        s.scale.setScalar(x.root.scale.x);
      }
  }
  return { root, set, tick };
}
