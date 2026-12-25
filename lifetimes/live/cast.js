// The same face recipe, tailored clothes, skeleton and poses as the player on foot.
import { person } from '../../art/people.js';
import { Mover } from '../../art/motion.js';
import { lookOf, outfitOf } from '../../people/look.js';
import { JOBS } from '../../people/data/jobs.js';
import { rng } from '../../people/rng.js';
import { loadFolk } from '../../engine/wf/js/folk.js';
import { G } from '../../engine/core.js';

export async function loadBodies() {
  G.touch = navigator.maxTouchPoints > 0;
  await loadFolk();
}
export function recipe(p, outfit = 'out') {
  const { age = 26, sex = 'f', face = 1 } = p;
  const rand = rng(face, sex, 'portrait');
  const skin = rand.pick([0xefb68c, 0xc67c4e, 0x894932, 0xe19b68, 0xf6c7a4, 0xad6745, 0x9a5438]);
  const shirt = rand.pick([0x156964, 0xd25832, 0x315b80, 0xedaa33, 0x813e56, 0x347d72]);
  const hair =
    age > 70
      ? 0xebe4d6
      : age > 54
        ? 0x89857b
        : rand.pick([0x392428, 0x27242a, 0x80422b, 0xe0a149, 0x442828, 0x362421, 0xbb6932, 0x241d22]);
  const who = { id: 'you', sex, age, b: 'hispanic', uni: JOBS[p.job]?.wear || p.uniform || 'office' };
  const folk = lookOf(face, who);
  folk.col.skin = skin;
  folk.col.hair = hair;
  folk.h = 1;
  if (age < 3) {
    folk.styles = ['crop'];
    folk.head = 1.26;
  }
  const size = age < 2 ? 0.46 : age < 15 ? 0.48 + age * 0.033 : sex === 'f' ? 0.954 : 1.015;
  const wear = outfitOf(face, who, outfit);
  if (outfit === 'out' && wear.top) wear.top.c = shirt;
  if (p.originalLook?.folk) {
    const original = p.originalLook;
    const f = JSON.parse(JSON.stringify(original.folk));
    if (age >= 70) f.col.hair = hair;
    return {
      seed: face,
      look: { female: sex === 'f', old: age >= 64, folk: f, h: 1, skin: f.col.skin, hair: f.col.hair },
      wear: outfit === 'out' && original.wear?.top ? original.wear : wear,
      size,
      who,
    };
  }
  return { seed: face, look: { female: sex === 'f', old: age >= 64, folk, h: 1, skin, hair }, wear, size, who };
}
export async function cast(p, outfit = 'out') {
  await loadBodies();
  const data = recipe(p, outfit);
  const a = await person(data);
  a.m.root.rotation.y = 0;
  a.root.scale.setScalar(data.size);
  const mover = new Mover(a.m),
    tick = a.tick;
  a.tick = (dt, st = {}) => {
    tick(dt, st);
    if (mover.on) mover.tick(dt);
  };
  a.play = (name, o) => mover.play(name, o || {});
  a.stop = (fade = 0) => mover.stop(fade);
  return a;
}
