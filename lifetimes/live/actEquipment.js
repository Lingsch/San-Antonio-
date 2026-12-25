import { tau, ink, pine, tan, dark, gold, white, blue, green, rust, steel, slate, peach, brass } from './actKit.js';

function exercise(k) {
  const { box, cyl, hoop } = k;
  box(blue, 0, 0.012, 0, 0.718, 0.024, 1.9);
  for (const s of [-1, 1]) {
    box(0x6bbbbd, 0.325 * s, 0.026, 0, 0.023, 0.005, 1.896);
    box(steel, 0, 0.026, 0.838 * s, 0.626, 0.005, 0.025);
  }
  for (const z of [-0.441, -0.246]) {
    cyl(steel, -0.603, 0.081, z, 0.017, 0.307, null, [0, 0, tau / 4]);
    for (const n of [-1, 1]) {
      cyl(ink, -0.603 + 0.117 * n, 0.081, z, 0.078, 0.066, null, [0, 0, tau / 4]);
      cyl(brass, -0.603 + 0.152 * n, 0.081, z, 0.036, 0.012, null, [0, 0, tau / 4]);
    }
  }
  cyl(pine, -0.548, 0.134, 0.373, 0.056, 0.264);
  cyl(steel, -0.548, 0.269, 0.373, 0.054, 0.032, null, null, 0.69);
  hoop(white, -0.548, 0.108, 0.373, 0.053, 0.007, null, [tau / 4, 0, 0]);
}
function clean(k) {
  const { pivot, box, rod, cyl, hoop, animating, contact } = k;
  const broom = pivot(),
    brush = pivot();
  k.held(broom);
  k.held(brush);
  rod(tan, [0, -0.016, 0], [0, 1.21, 0], 0.014, broom);
  cyl(pine, 0, 1.16, 0, 0.018, 0.178, broom);
  box(rust, 0, 0, 0, 0.284, 0.052, 0.076, brush);
  for (let i = -6; i <= 6; i++) box(i % 2 ? peach : gold, i * 0.022, -0.036, 0, 0.019, 0.041, 0.076, brush);
  cyl(pine, -0.612, 0.141, -0.046, 0.168, 0.271, null, null, 0.81);
  cyl(0x6ac2cf, -0.612, 0.262, -0.046, 0.16, 0.042);
  hoop(white, -0.612, 0.285, -0.046, 0.17, 0.012, null, [tau / 4, 0, 0]);
  contact(-0.61, -0.052, 0.446, 0.42);
  animating((t) => {
    const c = Math.cos((t * tau) / 1.5),
      x = -0.34 * c;
    broom.position.set(x, 0.06, 0.5);
    broom.rotation.set(-0.276, 0, -Math.atan2(0.1 + 0.36 * c, 1.102));
    broom.scale.y = Math.hypot(0.1 + 0.36 * c, 1.102) / 1.11;
    brush.position.copy(broom.position);
  });
}
function cycle(k) {
  const { pivot, box, rod, cyl, hoop, oval, animating, contact } = k;
  for (const s of [-1, 1]) {
    const z = s * 0.5 + 0.045;
    contact(0, z, 0.238, 0.556);
    const wheel = pivot(0, 0.317, z);
    hoop(ink, 0, 0, 0, 0.297, 0.021, wheel, [0, tau / 4, 0]);
    hoop(steel, 0, 0, 0, 0.269, 0.009, wheel, [0, tau / 4, 0]);
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      rod(steel, [0, 0, 0], [0, 0.276 * Math.cos(a), 0.276 * Math.sin(a)], 0.004, wheel);
    }
    cyl(slate, 0, 0, 0, 0.034, 0.121, wheel, [0, 0, tau / 4]);
    box(gold, 0, 0.18, 0, 0.024, 0.047, 0.017, wheel);
    animating((t) => {
      wheel.rotation.x = t * tau * 1.39;
    });
    rod(blue, [0.035 * s, 0.317, 0.545], [0.035 * s, 0.726, 0.392], 0.015);
    rod(blue, [0.035 * s, 0.317, -0.455], [0.035 * s, 0.285, 0.08], 0.015);
    rod(blue, [0.035 * s, 0.317, -0.455], [0.035 * s, 0.62, -0.017], 0.015);
    const crank = pivot(s * 0.063, 0.28, 0.08);
    rod(slate, [0, 0, 0], [0, s * 0.13, 0], 0.01, crank);
    const pedal = pivot(0.027 * s, 0.13 * s, 0, crank);
    box(ink, 0, -0.009, 0.045, 0.097, 0.018, 0.086, pedal);
    box(gold, 0.047 * s, -0.009, 0.045, 0.005, 0.012, 0.051, pedal);
    animating((t) => {
      crank.rotation.x = (t * tau) / 0.9;
      pedal.rotation.x = -crank.rotation.x;
    });
    rod(steel, [0.14 * s, 0.795, 0.431], [0.221 * s, 0.791, 0.421], 0.018);
    rod(ink, [0.14 * s, 0.795, 0.431], [0.243 * s, 0.786, 0.416], 0.022);
  }
  rod(blue, [0, 0.285, 0.08], [0, 0.687, 0.389], 0.026);
  rod(blue, [0, 0.285, 0.08], [0, 0.64, -0.017], 0.026);
  rod(blue, [0, 0.636, -0.017], [0, 0.661, 0.406], 0.02);
  rod(steel, [0, 0.625, -0.011], [0, 0.725, -0.05], 0.014);
  rod(steel, [0, 0.707, 0.396], [0, 0.796, 0.431], 0.016);
  rod(steel, [-0.205, 0.796, 0.431], [0.205, 0.796, 0.431], 0.012);
  oval(dark, 0, 0.704, -0.046, 0.175, 0.067, 0.23);
  cyl(slate, 0, 0.277, 0.08, 0.081, 0.043, null, [0, 0, tau / 4]);
  hoop(ink, 0, 0.277, 0.08, 0.086, 0.012, null, [0, tau / 4, 0]);
}
function steering(k) {
  const { pivot, box, rod, hoop, cyl, animating } = k;
  const shaft = pivot(0, 0.82, 0.375);
  shaft.rotation.x = 0.48;
  const wheel = pivot(0, 0, 0, shaft);
  hoop(ink, 0, 0, 0, 0.185, 0.019, wheel);
  cyl(ink, 0, 0, 0, 0.049, 0.05, wheel, [tau / 4, 0, 0]);
  for (let n = 0; n < 3; n++) {
    const a = (n * tau) / 3 + 0.45;
    rod(slate, [0, 0, 0], [Math.cos(a) * 0.178, Math.sin(a) * 0.178, 0], 0.016, wheel);
  }
  rod(slate, [0, 0, 0], [0, 0, 0.223], 0.025, shaft);
  animating((t) => {
    wheel.rotation.z = 0.05 * Math.sin((t * tau) / 3);
  });
  box(ink, 0, 0.681, 0.616, 0.819, 0.198, 0.139);
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.125;
    cyl(white, x, 0.712, 0.549, 0.049, 0.019, null, [tau / 4, 0, 0]);
    rod(rust, [x, 0.712, 0.536], [x + 0.023 * i, 0.739, 0.536], 0.005);
  }
  box(0x623b31, 0, 0.379, 0.033, 0.54, 0.137, 0.46);
  box(dark, 0, 0.643, -0.239, 0.536, 0.61, 0.136, null, [-0.14, 0, 0]);
  box(0x633e32, 0, 0.978, -0.293, 0.308, 0.194, 0.146, null, [-0.14, 0, 0]);
}
function car(k) {
  const { pivot, box, rod, cyl, oval, animating, contact } = k;
  steering(k);
  contact(0, 0.09, 1.55, 2.528);
  box(ink, 0, 0.244, 0.116, 0.985, 0.134, 1.97);
  box(rust, 0, 0.407, 0.102, 1.126, 0.252, 2.2);
  box(rust, 0, 0.606, 0.847, 1.112, 0.178, 0.696);
  box(rust, 0, 0.578, -0.671, 1.112, 0.16, 0.588);
  box(steel, 0, 0.309, 1.229, 1.185, 0.113, 0.087);
  box(steel, 0, 0.31, -1.005, 1.185, 0.095, 0.088);
  box(ink, 0, 0.497, 1.212, 0.572, 0.206, 0.04);
  for (let j = -2; j <= 2; j++) box(steel, 0, 0.495 + j * 0.036, 1.239, 0.55, 0.013, 0.015);
  for (const s of [-1, 1]) {
    for (const n of [-1, 1]) {
      const w = pivot(s * 0.55, 0.247, 0.73 * n + 0.094);
      cyl(ink, 0, 0, 0, 0.237, 0.142, w, [0, 0, tau / 4]);
      cyl(steel, 0.078 * s, 0, 0, 0.167, 0.024, w, [0, 0, tau / 4]);
      cyl(slate, 0.093 * s, 0, 0, 0.065, 0.016, w, [0, 0, tau / 4]);
      for (let j = 0; j < 5; j++)
        cyl(ink, 0.093 * s, Math.sin((tau * j) / 5) * 0.11, Math.cos((tau * j) / 5) * 0.11, 0.022, 0.017, w, [
          0,
          0,
          tau / 4,
        ]);
      animating((t) => {
        w.rotation.x = 8 * t;
      });
    }
    box(rust, s * 0.506, 0.581, 0.044, 0.117, 0.237, 1.324);
    box(steel, s * 0.506, 0.696, 0.044, 0.121, 0.031, 1.295);
    box(steel, s * 0.576, 0.63, -0.237, 0.03, 0.037, 0.141);
    box(0x9a3421, s * 0.562, 0.473, 0.08, 0.01, 0.022, 0.729);
    cyl(steel, s * 0.411, 0.551, 1.208, 0.105, 0.06, null, [tau / 4, 0, 0]);
    cyl(0xffef99, s * 0.411, 0.551, 1.239, 0.085, 0.045, null, [tau / 4, 0, 0]);
    box(0x981e1b, s * 0.416, 0.479, -1.003, 0.172, 0.105, 0.069);
    rod(slate, [s * 0.499, 0.691, 0.578], [s * 0.482, 1.039, 0.456], 0.026);
    rod(ink, [s * 0.499, 0.716, 0.46], [s * 0.622, 0.771, 0.438], 0.016);
    oval(rust, s * 0.64, 0.785, 0.429, 0.143, 0.088, 0.074);
    box(0xeaa34c, s * 0.173, 0.702, 0.901, 0.085, 0.012, 0.576);
  }
  rod(slate, [-0.48, 1.039, 0.456], [0.48, 1.039, 0.456], 0.025);
}
function plane(k) {
  const { pivot, rod, cyl, box, oval, contact, animating } = k;
  steering(k);
  contact(0, -0.04, 1.031, 2.738);
  oval(white, 0, 0.356, -0.06, 0.925, 0.412, 2.52);
  box(0x266685, 0, 0.619, -0.53, 0.761, 0.182, 0.458);
  box(blue, 0, 0.587, 0.68, 0.764, 0.204, 0.642);
  for (const n of [-1, 1]) {
    box(blue, 0.398 * n, 0.521, 0.11, 0.12, 0.266, 1.18);
    box(gold, 0.456 * n, 0.593, 0.11, 0.024, 0.072, 1.18);
    box(blue, 0.756 * n, 0.436, 0.112, 0.945, 0.065, 0.62);
    box(white, 1.087 * n, 0.434, 0.111, 0.102, 0.077, 0.618);
    oval(blue, 1.239 * n, 0.435, 0.111, 0.218, 0.065, 0.612);
    box(0x256388, 0.387 * n, 0.53, -1.061, 0.498, 0.061, 0.31);
    rod(slate, [0.268 * n, 0.337, 0.244], [0.391 * n, 0.132, 0.228], 0.018);
    cyl(ink, 0.393 * n, 0.122, 0.229, 0.119, 0.073, null, [0, 0, tau / 4]);
    cyl(steel, 0.435 * n, 0.122, 0.229, 0.068, 0.011, null, [0, 0, tau / 4]);
  }
  box(blue, 0, 0.628, -1.008, 0.069, 0.44, 0.301, null, [-0.413, 0, 0]);
  cyl(gold, 0, 0.547, 1.126, 0.234, 0.111, null, [tau / 4, 0, 0]);
  const rotor = pivot(0, 0.547, 1.227);
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3;
    oval(ink, 0.201 * Math.sin(a), 0.201 * Math.cos(a), 0, 0.074, 0.494, 0.039, rotor, [0, 0, -a]);
    rod(
      gold,
      [0.383 * Math.sin(a), 0.383 * Math.cos(a), 0],
      [0.441 * Math.sin(a), 0.441 * Math.cos(a), 0],
      0.028,
      rotor,
    );
  }
  oval(steel, 0, 0.547, 1.255, 0.183, 0.183, 0.191);
  animating((t) => {
    rotor.rotation.z = t * 15;
  });
}

export function equipment(k, actor, kind) {
  switch (kind) {
    case 'exercise':
      return exercise(k);
    case 'clean':
      return clean(k);
    case 'drive':
      return car(k);
    case 'pilot':
      return plane(k);
    case 'cycle':
      return cycle(k);
    case 'swim':
      return swim(k);
    case 'fish':
      return fish(k, actor);
    case 'teach':
      return teach(k);
    case 'care':
      return care(k, actor);
  }
}

function swim(k) {
  const { pivot, box, cyl, rod, oval, hoop, contact, animating } = k;
  const water = 0x359eaf,
    tiles = 0x1b6c87;
  contact(0, 0.105, 1.969, 2.856);
  box(blue, 0, 0.365, 0.12, 1.6, 0.72, 2.575);
  box(water, 0, 0.735, 0.12, 1.61, 0.024, 2.58);
  for (const n of [-1, 1]) {
    box(tiles, n * 0.816, 0.382, 0.12, 0.066, 0.741, 2.576);
    box(white, n * 0.805, 0.756, 0.12, 0.117, 0.067, 2.666);
    box(white, 0, 0.754, 0.12 + n * 1.315, 1.72, 0.067, 0.09);
    box(steel, n * 0.849, 0.184, 0.119, 0.018, 0.094, 2.584);
    box(steel, n * 0.849, 0.531, 0.119, 0.018, 0.038, 2.584);
    for (let i = -3; i <= 3; i++) {
      box(steel, n * 0.848, 0.385, 0.12 + 0.308 * i, 0.022, 0.68, 0.021);
      box(i % 2 ? 0x69cbce : 0x5abac6, n * (0.59 - 0.059 * Math.cos(i)), 0.75, 0.12 + 0.306 * i, 0.035, 0.003, 0.204);
    }
  }
  for (const side of [-1, 1]) {
    const z = -0.857 + 0.311 * side;
    rod(steel, [0.611, 0.568, z], [0.611, 0.911, z], 0.016);
    rod(steel, [0.948, 0.057, z], [0.948, 0.911, z], 0.016);
    rod(steel, [0.611, 0.911, z], [0.948, 0.911, z], 0.016);
  }
  for (let i = 0; i < 4; i++) box(steel, 0.945, 0.213 * i + 0.09, -0.857, 0.054, 0.033, 0.348);
  for (let i = 0; i < 6; i++) {
    const p = pivot(i % 2 ? 0.261 : -0.261, 0.75, Math.floor(i * 0.5) * 0.71 - 0.624);
    const tint = i % 2 ? 0x9de1dc : 0xb2ece4;
    hoop(tint, 0, 0, 0, 0.14, 0.009, p, [tau / 4, 0, 0]);
    oval(tint, 0.09, 0.024, 0.06, 0.029, 0.033, 0.032, p);
    animating((t) => {
      const a = (t * 1.25 + i * 0.12) % 1;
      p.scale.set(0.69 + a, 1 - a, 0.75 + a);
      p.position.z = Math.floor(i * 0.5) * 0.71 - 0.532 - a * 0.141;
    });
  }
}
function fish(k, actor) {
  const { pivot, rod, cyl, oval, hoop, box, animating, bind } = k;
  oval(0x257986, 0, 0.002, 1.056, 1.623, 0.106, 1.416);
  oval(0x3ba6af, 0, 0.018, 1.068, 1.507, 0.121, 1.275);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12,
      x = 0.709 * Math.sin(a),
      z = 1.063 + 0.606 * Math.cos(a);
    if (i === 5 || i === 7 || i === 6) continue;
    oval(i % 2 ? slate : steel, x, 0.033, z, 0.275, 0.154, 0.258);
    if (i % 4 === 0)
      for (let j = -1; j <= 1; j++)
        oval(green, x + 0.076 * j, 0.146, z, 0.078, 0.315, 0.08, null, [0, 0, -j * 0.611]);
  }
  cyl(pine, 0.454, 0.091, 1.171, 0.101, 0.016);
  cyl(pine, 0.423, 0.091, 1.4, 0.128, 0.017);
  oval(white, 0.401, 0.11, 1.393, 0.071, 0.054, 0.073);
  const reel = pivot();
  rod(dark, [0, 0, -0.112], [0, 0, 0.17], 0.022, reel);
  rod(tan, [0, 0, 0], [0, 0.113, 1.013], 0.009, reel);
  cyl(steel, 0.015, -0.045, 0.071, 0.061, 0.047, reel, [0, 0, tau / 4]);
  rod(white, [0, 0.113, 1.013], [0.024, -0.751, 1.018], 0.0025, reel);
  oval(rust, 0.024, -0.754, 1.018, 0.053, 0.067, 0.054, reel);
  bind(actor, 'handR', reel, [0, -0.043, 0], (g) => {
    g.position.z = 0.306;
    g.position.y = Math.max(0.85, g.position.y);
  });
  const wave = pivot(-0.043, 0.084, 1.321);
  hoop(0x9cddd9, 0, 0, 0, 0.082, 0.008, wave, [tau / 4, 0, 0]);
  animating((t) => {
    const a = t % 1;
    wave.scale.set(1 + a, 0.75 - a * 0.62, 1 + a);
  });
  box(blue, -0.459, 0.134, 0.099, 0.402, 0.259, 0.265);
  box(white, -0.459, 0.287, 0.099, 0.429, 0.061, 0.282);
  box(steel, -0.459, 0.349, 0.099, 0.164, 0.054, 0.045);
}
function teach(k) {
  const { box, rod, oval, hoop, contact } = k;
  contact(-0.548, -0.305, 1.519, 0.492);
  for (const n of [-1, 1]) {
    box(dark, -0.554 + n * 0.601, 0.714, -0.357, 0.047, 1.394, 0.052);
    box(tan, -0.554 + n * 0.601, 0.022, -0.357, 0.079, 0.044, 0.542);
  }
  box(tan, -0.554, 1.176, -0.353, 1.404, 0.921, 0.074);
  box(0x16504a, -0.554, 1.176, -0.308, 1.309, 0.833, 0.02);
  box(dark, -0.554, 0.762, -0.28, 1.401, 0.049, 0.152);
  box(white, -0.789, 0.792, -0.245, 0.092, 0.018, 0.022);
  box(slate, -0.976, 0.812, -0.244, 0.156, 0.051, 0.066);
  // A geometry lesson, with the chalk marks drawn as strokes in the world.
  const line = (x1, y1, x2, y2, c = white) => rod(c, [x1, y1, -0.29], [x2, y2, -0.29], 0.008);
  line(-1.11, 1.472, -1.11, 1.025);
  line(-1.11, 1.025, -0.749, 1.025);
  line(-0.749, 1.025, -1.11, 1.472, peach);
  line(-1.11, 1.1, -1.028, 1.1);
  line(-1.028, 1.1, -1.028, 1.025);
  hoop(white, -0.472, 1.303, -0.292, 0.16, 0.008);
  line(-0.472, 1.303, -0.313, 1.303, peach);
  for (let i = 0; i < 3; i++)
    line(-0.687, 1.064 - 0.074 * i, -0.362 + i * 0.061, 1.064 - 0.074 * i, i === 0 ? peach : white);
  for (let i = 0; i < 3; i++) oval(gold, -0.977 + i * 0.055, 1.411, -0.294, 0.026, 0.026, 0.013);
}
function care(k, actor) {
  const { box, rod, pivot, cyl, oval, bind, contact, animating } = k;
  contact(-0.482, 0.25, 0.681, 0.661);
  for (const n of [-1, 1])
    for (const s of [-1, 1]) {
      const x = -0.461 + n * 0.175,
        z = 0.259 + 0.161 * s;
      rod(steel, [x, 0.054, z], [x, 0.826, z], 0.019);
      cyl(ink, x, 0.049, z, 0.048, 0.04, null, [0, 0, tau / 4]);
    }
  box(slate, -0.461, 0.121, 0.258, 0.428, 0.039, 0.411);
  box(steel, -0.461, 0.735, 0.258, 0.436, 0.051, 0.405);
  box(white, -0.461, 0.647, 0.258, 0.386, 0.137, 0.358);
  box(green, -0.461, 0.637, 0.438, 0.202, 0.027, 0.018);
  box(pine, -0.461, 0.303, 0.258, 0.301, 0.226, 0.272);
  box(white, -0.461, 0.306, 0.399, 0.124, 0.041, 0.012);
  box(white, -0.461, 0.306, 0.401, 0.041, 0.121, 0.012);
  box(white, -0.461, 0.914, 0.277, 0.364, 0.298, 0.199);
  box(ink, -0.461, 0.948, 0.381, 0.319, 0.172, 0.012);
  const chart = [0, 0, 0.024, 0, 0, -0.026, 0.056, -0.036, 0.011, 0, 0.014, 0, 0];
  for (let i = 0; i < 12; i++)
    rod(
      0x38d69d,
      [-0.6 + i * 0.023, 0.958 + chart[i], 0.391],
      [-0.6 + (i + 1) * 0.023, 0.958 + chart[i + 1], 0.391],
      0.005,
    );
  for (let i = 0; i < 3; i++)
    cyl(i === 0 ? rust : slate, -0.548 + i * 0.084, 0.818, 0.376, 0.018, 0.011, null, [tau / 4, 0, 0]);
  const led = pivot(-0.366, 0.821, 0.381);
  oval(gold, 0, 0, 0, 0.026, 0.026, 0.018, led);
  animating((t) => {
    led.visible = t % 1.1 < 0.38;
  });
  const pad = pivot();
  box(blue, 0.025, 0.037, 0.013, 0.203, 0.251, 0.017, pad, [0.74, 0, 0]);
  box(white, 0.025, 0.042, 0.007, 0.18, 0.225, 0.009, pad, [0.74, 0, 0]);
  box(steel, 0.026, 0.124, 0.086, 0.083, 0.021, 0.017, pad, [0.74, 0, 0]);
  bind(actor, 'handL', pad, [0, -0.061, 0]);
}
