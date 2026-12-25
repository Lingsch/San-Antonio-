// Stage the activity on the same bodies used in the walkable city. Motion,
// inverse-kinematics targets and moving objects share a single local clock.
import { MOTION, newPose, pose, mix, apply, solve } from '../../art/motion.js';
import { kit } from './actKit.js';
import { office, counter, meal, chair } from './actWork.js';
import { hobbies } from './actHobbies.js';
import { equipment } from './actEquipment.js';

const clips = {
  idle: 'idle2',
  walk: 'stroll',
  jog: 'jog',
  cook: 'cook.stir',
  eat: 'siteat',
  sleep: 'lie',
  wash: 'washhands',
  read: 'sitread',
  study: 'write',
  desk: 'type',
  phone: 'text',
  talk: 'talk2',
  hug: 'hug',
  date: 'siteat',
  play: 'sitcross',
  pet: 'pet',
  dance: 'dance',
  music: 'guitar',
  paint: 'paint',
  garden: 'plant',
  exercise: 'pushups',
  shop: 'scan',
  repair: 'hammer',
  care: 'guide',
  teach: 'direct',
  serve: 'work',
  drive: 'drive',
  swim: 'swim',
  baby: 'sitground',
  clean: 'sweep',
  bake: 'cook.knead',
  drums: 'drums',
  sing: 'sing',
  fish: 'fish',
  cycle: 'cycle',
  argue: 'argue',
  cheer: 'cheer',
  photos: 'hold',
  pilot: 'drive',
};
const angles = {
  cook: 1.35,
  eat: 1.32,
  date: 1.86,
  sleep: 1.54,
  wash: 1.23,
  desk: 2.24,
  study: 1.25,
  phone: 1.15,
  talk: 1.77,
  hug: 1.68,
  play: 1.57,
  pet: 0.02,
  dance: 1.36,
  music: 0.15,
  paint: -1.651,
  garden: 0.13,
  exercise: 1.6,
  shop: 1.3,
  repair: 1.21,
  serve: 1.29,
  drive: 1.49,
  swim: 1.53,
  clean: 0.1,
  bake: 1.24,
  fish: 1.33,
  cycle: 1.68,
  argue: 1.76,
  photos: -0.22,
  pilot: 1.4,
  care: 1.65,
  teach: 0.1,
  read: 0.12,
};
function scaleOf(a) {
  return (a.root.scale.x * (a.m?.root?.scale.y || 1) * (a.m?.B?.pelvis?.position.y ?? 0.7563)) / 0.7563;
}
function motion(a) {
  const pos = a.root.position.clone(),
    rot = a.root.rotation.clone(),
    visible = a.root.visible;
  const out = newPose(),
    before = newPose();
  let last = '',
    fade = 0;
  a.stop?.(0);
  return {
    tick(dt, t, name, gameMove, guest) {
      if (!a.m?.B?.pelvis) {
        a.tick(dt, { clip: name, speed: 0 });
        return;
      }
      if (last && last !== name) {
        before.r.set(out.r);
        before.p.splice(0, 3, ...out.p);
        before.q.splice(0, 3, ...out.q);
        before.g = out.g;
        fade = 1;
      }
      last = name;
      const talk = ['talk', 'talk2', 'sittalk', 'guide', 'direct', 'sing'].includes(name);
      const bite = name === 'siteat' && t % 3 > 1.38 && t % 3 < 1.79;
      const mood = bite
        ? 'talk1'
        : name === 'lie'
          ? 'sleep'
          : name === 'argue'
            ? 'angry'
            : ['hug', 'babyrock', 'cheer', 'dance', 'dance2', 'pet', 'laugh', 'clap'].includes(name)
              ? 'happy'
              : undefined;
      a.tick(dt, { speed: 0, talk, mood });
      const u = (t / (MOTION[name]?.dur || 3)) % 1;
      if (gameMove) {
        const state = MOTION[name].f(u);
        gameMove(state, t, guest);
        solve(state, out);
      } else pose(name, u, out);
      if (fade > 0) {
        fade = Math.max(0, fade - dt * 5);
        mix(out, before, fade);
      }
      apply(a.m, out);
    },
    reset() {
      a.root.position.copy(pos);
      a.root.rotation.copy(rot);
      a.root.visible = visible;
      if (a.m?.B?.pelvis) apply(a.m, pose('idle', 0, out));
    },
  };
}
export function perform(group, actor, partner, kind, info = {}) {
  const a = motion(actor),
    b = partner && motion(partner);
  const size = scaleOf(actor),
    other = partner ? scaleOf(partner) / size : 0;
  const k = kit(group, size);
  let yaw = angles[kind] ?? 0.15;
  let name = clips[kind] || (MOTION[kind] ? kind : 'idle');
  let second = 'listen',
    pair = !!partner,
    phase = 0.61;
  let dx = 0,
    dz = 0,
    rel = 0,
    gameMove;
  let originX = 0,
    lift = 0;
  switch (kind) {
    case 'desk':
    case 'study':
    case 'read':
      office(k, actor, kind);
      if (pair && kind === 'read') {
        dx = -0.31 * (1 + other);
        dz = -0.015;
        rel = 0.38;
        second = 'sittalk';
        chair(k, dz, -1, other, dx);
      } else if (pair) {
        dx = 0.9;
        rel = -1.2;
      }
      break;
    case 'eat':
    case 'date':
      meal(k, actor, kind, other, partner);
      if (pair) {
        dz = 1.05;
        rel = Math.PI;
        second = 'sittalk';
        phase = 0;
      }
      if (kind === 'eat' && pair) chair(k, dz, 1, other);
      originX = -0.29;
      break;
    case 'cook':
    case 'wash':
    case 'repair':
    case 'shop':
    case 'serve':
    case 'bake':
      counter(k, actor, kind);
      if (pair) {
        dz = 1.06;
        rel = Math.PI;
      }
      break;
    case 'idle':
    case 'walk':
    case 'jog':
    case 'cheer':
      dx = 0.4 * (1 + other);
      second = name;
      if (kind === 'walk' && info.age < 12) name = 'walk.kid';
      if (kind === 'walk' && info.age >= 68) name = 'walk.old';
      break;
    case 'talk':
    case 'argue':
    case 'dance':
      if (!pair) {
        yaw = 0.29;
        break;
      }
      originX = -0.34;
      dz = 0.45 * (1 + other);
      rel = Math.PI;
      if (kind === 'dance') {
        second = 'dance2';
        dz *= 1.18;
        rel = -2.06;
      }
      break;
    case 'hug':
      if (!pair) {
        name = 'wave';
        yaw = 0.15;
        break;
      }
      originX = -0.18;
      dz = 0.191 * (1 + other);
      rel = Math.PI;
      phase = 0;
      second = 'hug';
      if (other > 1.26) {
        second = 'kneelwork';
        dz = 0.455 * other;
      }
      if (other < 0.79) {
        name = 'kneelwork';
        dz = 0.455;
      }
      break;
    case 'baby':
      if (pair && Math.max(other, 1 / other) > 1.45) {
        const small = other > 1;
        name = small ? 'lie' : 'babyrock';
        second = small ? 'babyrock' : 'lie';
        phase = 0;
        const parent = small ? partner : actor,
          infant = small ? actor : partner;
        yaw = 0.17;
        k.animating((t) => {
          const sway = Math.sin((t * Math.PI * 2) / 2.6);
          const h = small ? other : 1;
          const p = k.root.position;
          parent.root.position.copy(p);
          parent.root.rotation.y = yaw;
          infant.root.position.set(
            p.x + h * size * (0.04 + 0.04 * sway),
            p.y + h * size * (0.874 + 0.008 * sway),
            p.z + h * size * 0.22,
          );
          infant.root.rotation.set(0, yaw + 1.45 + 0.09 * sway, -0.22, 'YXZ');
        });
        break;
      }
      if (pair) second = 'sitcross';
    // A child on their own plays on the rug.
    case 'play':
      if (pair) {
        dz = 0.49 * (1 + other);
        originX = -0.28;
        rel = Math.PI;
        second = 'sitcross';
        if (kind === 'baby') yaw = 1.6;
      }
      phase = 0;
      gameMove = hobbies(k, actor, kind, info, other);
      break;
    case 'sleep':
      lift = 0.38;
      hobbies(k, actor, kind, info, other);
      if (pair) {
        dx = -0.91;
        second = 'sitground';
        dz = -0.51;
        rel = 1.1;
      }
      break;
    case 'clean':
    case 'exercise':
    case 'cycle':
    case 'drive':
    case 'pilot':
    case 'swim':
    case 'fish':
    case 'teach':
    case 'care':
      equipment(k, actor, kind, info, other);
      if (kind === 'care' && pair) {
        originX = -0.31;
        dz = 0.827;
        rel = Math.PI;
        second = 'sit2';
        chair(k, dz, 1, other);
      } else if (kind === 'teach' && pair) {
        dx = 0.8;
        dz = 0.49;
        rel = -1.86;
        second = 'sit2';
        chair(k, dz, 1, other, dx);
      } else if (pair) {
        dx = -0.87;
        rel = 0.89;
      }
      break;
    default:
      hobbies(k, actor, kind, info, other);
      if (pair) {
        dx = -0.8;
        dz = 0.4;
        rel = 2.12;
        second = 'clap';
      }
      break;
  }
  const base = k.root.position.copy(actor.root.position);
  base.x += originX * size;
  k.root.rotation.y = yaw;
  actor.root.position.copy(base);
  actor.root.position.y += lift * size;
  actor.root.rotation.y = yaw;
  if (pair) {
    partner.root.position.set(
      base.x + size * (Math.cos(yaw) * dx + Math.sin(yaw) * dz),
      base.y,
      base.z + size * (Math.cos(yaw) * dz - Math.sin(yaw) * dx),
    );
    partner.root.rotation.y = yaw + rel;
  }
  k.ready();
  let ended = false,
    time = 0;
  function tick(dt, elapsed) {
    if (ended) return;
    time = elapsed ?? time + dt;
    let own = name,
      peer = second;
    if (pair && (kind === 'talk' || kind === 'argue')) {
      const reply = time % 8.4 > 4.2;
      if (reply) {
        own = kind === 'talk' ? 'listen' : 'crossed';
        peer = kind === 'talk' ? 'talk' : 'argue';
      }
    }
    if (pair && kind === 'date' && time % 6 >= 3) {
      own = 'sittalk';
      peer = 'siteat';
    }
    if (pair && kind === 'talk' && time % 16.8 > 15.62) own = 'laugh';
    if (kind === 'dance' && time % 12 > 8) {
      own = 'twostep';
      peer = 'dance';
    }
    if (kind === 'idle' && time % 15 > 9.5) own = 'look';
    a.tick(dt, time, own, gameMove, false);
    if (pair) b.tick(dt, time + phase, peer, gameMove, true);
    k.tick(time);
  }
  tick(0, 0);
  return {
    tick,
    set handsVisible(value) {
      k.handsVisible = value;
    },
    dispose() {
      if (ended) return;
      ended = true;
      k.dispose();
      a.reset();
      b?.reset();
    },
  };
}
