// Neighborhood defenses. Build painted geometry once, with a separate mesh only
// where something moves or lights up. The placement ghost can swap its material.
import * as THREE from '../../engine/three.js';
import { X } from '../../engine/core.js';
import { box, bar, tube, paint, merge } from './kit.js';

const iron = 0x343c40, tread = 0x202729, steel = 0x808d90, tin = 0xb7c0b9;
const yellow = 0xe3ab36, red = 0xb9432d, teal = 0x28706b, wood = 0x95683d;
const halfPi = Math.PI / 2;
const shapes = new Map();
let lit, plain;

function part(parent, key, build, glow = false) {
  if (!shapes.has(key)) shapes.set(key, merge(build()));
  const material = glow
    ? (lit ||= new THREE.MeshBasicMaterial({ vertexColors: true }))
    : (plain ||= X.plainMat ? X.plainMat() : new THREE.MeshBasicMaterial({ vertexColors: true }));
  const m = new THREE.Mesh(shapes.get(key), material);
  m.name = key;
  m.castShadow = !glow;
  parent.add(m);
  return m;
}

// A bolted, beveled road mat. Both trap types stay readable on dark pavement.
function plate(accent) {
  const a = [box(iron, 1.76, .09, 1.76, 0, .05, 0)];
  for (const x of [-.81, .81]) {
    a.push(box(tread, .14, .07, 1.76, x, .115, 0));
    for (let i = -2; i <= 2; ++i) a.push(box(accent, .12, .018, .14, x, .15, i * .3, 0, .42));
    for (const z of [-.79, .79]) a.push(tube(tin, .04, .04, .026, x, .16, z, 0, 0, 0, 6));
  }
  for (const z of [-.84, .84]) a.push(box(steel, 1.5, .06, .08, 0, .112, z));
  return a;
}

function snare(root) {
  part(root, 'snare-bed', () => {
    const a = plate(yellow);
    for (const z of [-.67, 0, .67]) {
      a.push(box(wood, 1.46, .1, .17, 0, .14, z));
      for (let i = -2; i <= 2; i++) {
        a.push(tube(tin, .052, .006, .26, i * .28, .31, z, z * .14, 0, .13 * i, 5));
      }
    }
    return a;
  });
  root.userData.action = part(root, 'snare-coils', () => [-1, 1].map(side => {
    const points = [];
    for (let i = 0; i <= 40; ++i) {
      const phase = side * i * Math.PI / 4;
      points.push(new THREE.Vector3(i * .036 - .72, .31 + .21 * Math.cos(phase), side * .37 + .21 * Math.sin(phase)));
    }
    return paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, .019, 4, false), tin);
  }));
}

function crusher(root) {
  part(root, 'crusher-frame', () => {
    const a = [box(iron, 1.78, .14, .25, 0, 1.83, 0), tube(steel, .16, .16, .37, 0, 1.76, 0, halfPi)];
    for (const x of [-.82, .82]) {
      a.push(box(iron, .16, .16, 1.63, x, .08, 0), box(steel, .115, 1.7, .13, x, .96, 0));
      for (const z of [-.71, .71]) {
        a.push(bar(iron, [x, .12, z], [x, 1.18, 0], .055));
        a.push(box(yellow, .17, .12, .19, x, .15, z));
      }
      for (const y of [.6, .89, 1.18]) a.push(box(red, .13, .15, .145, x, y, 0));
    }
    return a;
  });
  const ram = root.userData.action = part(root, 'crusher-arm', () => {
    const a = [tube(yellow, .083, .083, .42, 0, 0, 0, halfPi),
      box(steel, .11, .94, .11, 0, -.5, 0), box(iron, .36, .38, 1.2, 0, -1.11, 0)];
    for (const z of [-.53, .53]) a.push(box(yellow, .38, .405, .095, 0, -1.11, z));
    for (const x of [-.19, .19]) {
      for (const z of [-.28, 0, .28]) a.push(box(tin, .045, .3, .12, x, -1.11, z, .32));
    }
    return a;
  });
  ram.position.y = 1.76;
  ram.rotation.z = -.42;
}

function arc(root) {
  part(root, 'arc-pad', () => {
    const a = plate(0x43b1b1);
    for (let i = -3; i <= 3; ++i) {
      a.push(box(tread, 1.4, .04, .17, 0, .116, i * .216));
      a.push(box(i % 2 ? steel : tin, 1.3, .035, .067, 0, .15, i * .216));
    }
    for (const x of [-.695, .695]) for (const z of [-.64, .64]) {
      a.push(tube(teal, .1, .077, .19, x, .205, z), tube(tin, .06, .06, .052, x, .326, z));
    }
    return a;
  });
  root.userData.lamp = part(root, 'arc-armed', () => [-.703, .703].map(x => box(0x6cfbf6, .043, .04, 1.02, x, .148, 0)), true);
  const spark = root.userData.flash = part(root, 'arc-current', () => {
    const a = [];
    for (const side of [-1, 1]) {
      let last = [-.695, .35, .64 * side];
      for (const [x, y, z] of [[-.38, .45, .15], [-.13, .31, .29], [.12, .53, -.16], [.33, .34, .02], [.695, .35, -.64]]) {
        const next = [x, y, z * side];
        a.push(bar(0x9cffff, last, next, .021, .014, 4));
        last = next;
      }
    }
    return a;
  }, true);
  spark.visible = false;
}

function turret(root, wide) {
  const id = wide ? 'scatter' : 'sentry', color = wide ? red : 0x527662;
  part(root, 'gun-stand', () => {
    const a = [tube(steel, .1, .09, .52, 0, .88, 0), tube(tread, .24, .24, .11, 0, 1.1, 0)];
    for (let i = 0; i < 3; i++) {
      const x = Math.sin(i * 2.094), z = Math.cos(i * 2.094);
      a.push(bar(iron, [.56 * x, .07, .56 * z], [.1 * x, .97, .1 * z], .067, .042));
      a.push(bar(steel, [.39 * x, .41, .39 * z], [0, .65, 0], .033));
      a.push(tube(tread, .125, .11, .09, .56 * x, .055, .56 * z, 0, 0, 0, 6));
    }
    return a;
  });
  const head = root.userData.head = new THREE.Group();
  head.position.y = 1.35;
  root.add(head);
  part(head, id + '-housing', () => {
    const a = [box(color, .46, .36, .57, 0, 0, -.07), box(iron, .54, .09, .48, 0, -.16, -.06),
      box(iron, .16, .13, .26, 0, .233, -.025), box(tread, .35, .21, .025, 0, 0, -.36),
      box(steel, .13, .31, .34, -.286, -.05, -.045)];
    for (const x of [-.24, .24]) a.push(box(yellow, .04, .18, .065, x, .04, .16));
    if (wide) {
      for (let i = -1; i <= 1; ++i) a.push(tube(0xbd8943, .04, .04, .25, .26, 0, i * .103));
    } else {
      a.push(box(iron, .18, .31, .3, .3, -.08, -.08), box(color, .21, .05, .33, .3, .085, -.08));
    }
    return a;
  });
  const barrels = wide ? [-.12, .12] : [0], end = wide ? .68 : .86;
  root.userData.action = part(head, id + '-barrel', () => {
    const a = [], r = wide ? .088 : .047;
    for (const x of barrels) {
      a.push(tube(iron, r, r, end - .15, x, 0, (end + .15) / 2, halfPi),
        tube(steel, r * 1.21, r * 1.21, .1, x, 0, end - .05, halfPi),
        tube(0x141a1a, r * .81, r * .81, .013, x, 0, end + .005, halfPi));
    }
    if (!wide) for (let i = 0; i < 4; i++) a.push(tube(steel, .073, .073, .033, 0, 0, .26 + i * .058, halfPi));
    return a;
  });
  root.userData.lamp = part(head, 'gun-sensor', () => [box(0x63f5ab, .114, .066, .021, 0, .233, .11),
    box(0x63f5ab, .18, .045, .025, 0, .04, -.38)], true);
}

function rally(root) {
  part(root, 'rally-desk', () => {
    const a = [box(wood, 1.74, .1, .99, 0, .91, 0), box(0x684a31, 1.61, .09, .83, 0, .28, 0),
      box(0x50694e, .68, .46, .62, -.31, .56, 0), box(0x704a32, .54, .35, .56, .4, .51, 0),
      box(0xb99763, 1.64, 1.05, .08, 0, 1.51, -.44), box(0xe5d4a6, 1.5, .88, .03, 0, 1.51, -.38)];
    for (const x of [-.76, .76]) for (const z of [-.41, .41]) a.push(box(wood, .095, .88, .095, x, .44, z));
    // A street map, two supply pins and the blue bend of the river.
    for (const x of [-.46, -.1, .23, .46]) a.push(box(0xa99370, .023, .81, .014, x, 1.51, -.363));
    for (const y of [1.24, 1.47, 1.76]) a.push(box(0xa99370, 1.43, .018, .014, 0, y, -.362));
    for (const [x, y, l, angle] of [[-.45, 1.73, .53, -.55], [-.1, 1.44, .39, -.92], [.19, 1.33, .38, .1], [.53, 1.23, .37, -.65]]) {
      a.push(box(0x5095aa, l, .046, .022, x, y, -.345, 0, 0, angle));
    }
    for (const [x, y, c] of [[-.46, 1.47, red], [.23, 1.76, teal]]) a.push(tube(c, .052, .052, .045, x, y, -.317, halfPi));
    // Salvaged radio, handheld mic, field notes and lamp hood.
    a.push(box(iron, .49, .31, .26, -.48, 1.12, .14), tube(steel, .014, .01, .53, -.67, 1.53, .08),
      box(tread, .15, .21, .025, -.595, 1.12, .277), tube(tin, .037, .037, .053, -.32, 1.065, .285, halfPi),
      box(tread, .1, .064, .23, -.097, 1, .265, 0, .25), box(0xf7ecd0, .37, .027, .48, .42, .98, .122, 0, -.22),
      box(iron, .55, .09, .32, 0, 2.055, -.34), bar(steel, [.795, .02, -.49], [.795, 2.54, -.49], .025));
    return a;
  });
  const flag = root.userData.action = part(root, 'rally-pennants', () => {
    const a = [];
    for (const [i, color] of [teal, yellow, red, 0x497cae, 0xe5d4a6].entries()) {
      a.push(box(color, .152, .19 + (i % 2) * .055, .024, -.094 - .175 * i, -.102, 0));
    }
    a.push(box(tin, .9, .018, .025, -.439, 0, 0));
    return a;
  });
  flag.position.set(.795, 2.48, -.49);
  root.userData.lamp = part(root, 'rally-lights', () => [box(0xffeda4, .47, .054, .145, 0, 2.007, -.211),
    box(0x81efbe, .164, .073, .027, -.385, 1.18, .275)], true);
}

export function defenseModel(kind) {
  const root = new THREE.Group();
  root.name = 'defense-' + kind;
  root.userData.pulse = root.userData.time = 0;
  if (kind === 'wire' || kind === 'snare') snare(root);
  else if (kind === 'crusher') crusher(root);
  else if (kind === 'arc') arc(root);
  else if (kind === 'sentry' || kind === 'scatter') turret(root, kind === 'scatter');
  else if (kind === 'rally') rally(root);
  return root;
}

// A one-tick hit is sufficient. The combat loop owns head yaw and targeting.
export function animateDefense(group, kind, dt, firing, ready = true) {
  const d = group.userData;
  d.time += dt;
  if (d.lamp) d.lamp.visible = !!ready;
  if (firing && !d.firing) d.pulse = 1;
  d.firing = !!firing;
  const t = d.pulse;
  if (kind === 'crusher') {
    d.action.rotation.z = -.42 + .84 * Math.sin(t * Math.PI);
  } else if (kind === 'snare' || kind === 'wire') {
    d.action.scale.y = 1 - .3 * Math.sin(t * Math.PI);
  } else if (kind === 'arc') {
    d.flash.visible = t > .01;
    d.flash.scale.y = .86 + .14 * Math.cos(6 * Math.PI * t);
  } else if (d.head) {
    d.action.position.z = -(kind === 'scatter' ? .105 : .058) * t * t;
  } else if (kind === 'rally') {
    d.action.rotation.y = .12 * Math.sin(d.time * 2.1) + .055 * Math.sin(d.time * 4.5);
  }
  d.pulse = Math.max(0, t - dt / (kind === 'crusher' ? .6 : .19));
}
