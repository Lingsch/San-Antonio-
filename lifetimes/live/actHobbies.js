import { ink, pine, tan, dark, gold, white, blue, green, rust, steel, slate, peach, tau, brass } from './actKit.js';
import { chair } from './actWork.js';

function bed(k) {
  const { box, oval, contact, pivot, animating } = k;
  contact(0, 0, 1.27, 2.27);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const h = j > 0 ? 0.36 : 0.79;
      box(dark, i * 0.456, h / 2, j * 0.937, 0.081, h, 0.083);
      if (j < 0) oval(brass, i * 0.456, h + 0.037, j * 0.937, 0.088, 0.094, 0.088);
    }
  box(tan, 0, 0.214, 0, 0.975, 0.147, 1.9);
  box(tan, 0, 0.48, -0.934, 0.91, 0.47, 0.066);
  for (let i = -1; i <= 1; i++) box(dark, i * 0.264, 0.49, -0.894, 0.016, 0.345, 0.015);
  box(white, 0, 0.319, 0, 0.95, 0.126, 1.81);
  oval(0xd2e6d9, 0, 0.416, -0.632, 0.739, 0.148, 0.41);
  oval(white, 0, 0.432, -0.632, 0.712, 0.132, 0.396);
  // The quilt rises and settles with the sleeper's breathing.
  const quilt = pivot(0, 0.365, 0.368);
  box(0x255868, 0, 0.022, 0, 1.01, 0.132, 1.129, quilt);
  oval(0x318377, 0, 0.071, 0.004, 1.042, 0.41, 1.398, quilt);
  box(0x56a394, 0, 0.116, 0, 1, 0.057, 1.12, quilt);
  for (const s of [-1, 1]) {
    box(0x458d80, s * 0.501, 0.003, 0, 0.053, 0.24, 1.115, quilt);
    for (let i = 0; i < 4; i++)
      box(i === 0 ? white : pine, s * 0.502, 0.002, -0.468 + i * 0.284, 0.058, 0.24, 0.032, quilt);
  }
  for (let i = 0; i < 4; i++) {
    const z = -0.41 + i * 0.244;
    oval(i === 0 ? 0x86b6a3 : 0x4a9989, 0, 0.163, z, 0.984, 0.389, 0.419, quilt);
  }
  oval(0x4a9989, 0, 0.189, 0.337, 0.813, 0.412, 0.438, quilt);
  for (const x of [-0.32, 0.32]) box(gold, x, 0.175, -0.525, 0.279, 0.064, 0.079, quilt);
  animating((t) => {
    quilt.scale.y = 1 + 0.018 * Math.sin((t * tau) / 5);
  });
}
function guitar(k) {
  const { pivot, box, rod, oval, cyl, hoop, animating } = k;
  const p = pivot(0.015, 0.895, 0.198);
  p.rotation.z = 0.37;
  k.held(p);
  for (const [x, w, h] of [
    [-0.132, 0.31, 0.334],
    [0.023, 0.238, 0.261],
  ]) {
    oval(dark, x, 0, 0, w, h, 0.117, p);
    oval(gold, x, 0, 0.018, w - 0.015, h - 0.015, 0.098, p);
    oval(0xd78130, x, 0, 0.038, w - 0.026, h - 0.036, 0.063, p);
  }
  box(dark, 0.28, 0, 0.001, 0.47, 0.062, 0.04, p);
  box(ink, 0.277, 0, 0.022, 0.433, 0.058, 0.018, p);
  for (let i = 0; i < 14; i++) box(steel, 0.09 + i * 0.029, 0, 0.034, 0.004, 0.057, 0.005, p);
  box(dark, 0.538, 0, 0.001, 0.105, 0.076, 0.037, p);
  for (let i = -1; i <= 1; i++)
    for (const n of [-1, 1]) oval(white, 0.54 + i * 0.033, 0.049 * n, 0.004, 0.018, 0.028, 0.022, p);
  cyl(ink, -0.046, 0, 0.073, 0.053, 0.014, p, [tau / 4, 0, 0]);
  hoop(white, -0.046, 0, 0.081, 0.056, 0.004, p);
  box(dark, -0.188, 0, 0.064, 0.025, 0.099, 0.023, p);
  for (let i = -2; i <= 2; i++) rod(white, [-0.188, 0.012 * i, 0.079], [0.552, 0.009 * i, 0.038], 0.0014, p);
  animating((t) => {
    p.rotation.z = 0.37 + 0.017 * Math.sin((t * tau) / 1.2);
    p.position.y = 0.875 + 0.005 * Math.sin((t * tau) / 1.2);
  });
}
function drums(k, actor) {
  const { cyl, hoop, pivot, rod, bind, contact } = k;
  chair(k);
  contact(0, 0.554, 1.31, 0.71);
  cyl(ink, 0, 0.269, 0.597, 0.264, 0.275, null, [tau / 4, 0, 0]);
  cyl(white, 0, 0.269, 0.743, 0.25, 0.014, null, [tau / 4, 0, 0]);
  cyl(ink, 0, 0.169, 0.754, 0.037, 0.018, null, [tau / 4, 0, 0]);
  for (const s of [-1, 1]) {
    const x = s * 0.173;
    cyl(rust, x, 0.61, 0.524, 0.167, 0.154);
    cyl(white, x, 0.69, 0.524, 0.168, 0.013);
    for (let i = -1; i <= 1; i++) hoop(steel, x, 0.614 + i * 0.073, 0.524, 0.168, 0.008, null, [tau / 4, 0, 0]);
    rod(slate, [x, 0.528, 0.524], [0.111 * s, 0.33, 0.541], 0.014);
    rod(steel, [0.449 * s, 0.007, 0.467], [0.449 * s, 0.978, 0.467], 0.009);
    for (let i = 0; i < 3; i++)
      rod(
        ink,
        [0.449 * s, 0.19, 0.467],
        [0.449 * s + 0.136 * Math.cos((i * tau) / 3), 0.008, 0.467 + 0.131 * Math.sin((i * tau) / 3)],
        0.011,
      );
    cyl(gold, 0.449 * s, 0.919, 0.467, 0.052, 0.035, null, [0, 0, s * 0.22], 3.58);
    const stick = pivot();
    rod(peach, [0.02 * s, 0.013, -0.091], [-0.019 * s, -0.035, 0.209], 0.008, stick);
    bind(actor, s > 0 ? 'handL' : 'handR', stick, [0, -0.061, 0], (p, t) => {
      p.rotation.x = 0.205 - 0.8 * Math.max(0, -s * Math.sin((t * tau) / 0.4));
    });
  }
}
function devices(k, actor, kind) {
  const { box, cyl, pivot, bind, rod, oval, animating } = k;
  if (kind === 'phone') {
    const p = pivot();
    box(ink, 0, 0, 0, 0.093, 0.17, 0.018, p);
    box(0x46bbd7, 0, 0.004, -0.012, 0.082, 0.14, 0.007, p);
    box(0x133f50, 0, 0, 0.01, 0.085, 0.163, 0.009, p);
    oval(ink, 0.021, 0.056, 0.016, 0.028, 0.028, 0.01, p);
    for (let i = 0; i < 4; i++)
      box(i % 2 ? white : blue, i % 2 ? -0.009 : 0.009, -0.047 + i * 0.029, -0.016, 0.055, 0.017, 0.004, p);
    bind(actor, 'handR', p, [0, -0.055, 0], (g) => {
      g.position.x += 0.033;
      g.position.y += 0.021;
      g.rotation.x = 0.63;
    });
  }
  if (kind === 'photos') {
    const p = pivot(0, 0.89, 0.293);
    box(ink, 0, 0, 0, 0.303, 0.168, 0.104, p);
    box(slate, 0, 0.065, 0, 0.304, 0.054, 0.118, p);
    box(ink, 0, 0.096, 0, 0.106, 0.041, 0.084, p);
    box(white, 0, 0.096, 0.044, 0.083, 0.024, 0.009, p);
    cyl(steel, -0.102, 0.106, 0, 0.022, 0.015, p);
    cyl(steel, 0, 0, 0.059, 0.077, 0.068, p, [tau / 4, 0, 0]);
    cyl(ink, 0, 0, 0.107, 0.07, 0.06, p, [tau / 4, 0, 0]);
    cyl(0x2a8392, 0, 0, 0.134, 0.05, 0.018, p, [tau / 4, 0, 0]);
    const flash = pivot(0, 0.096, 0.056, p);
    oval(0xfffddd, 0, 0, 0, 0.174, 0.162, 0.12, flash);
    animating((t) => {
      flash.visible = t % 2.65 > 0.068 && t % 2.65 < 0.19;
    });
    bind(actor, 'handL', p, [0, -0.052, 0], (g) => {
      g.position.x -= 0.153;
    });
  }
  if (kind === 'sing') {
    const p = pivot();
    rod(ink, [-0.04, -0.092, 0.055], [0.027, 0.076, -0.064], 0.021, p);
    oval(steel, 0.029, 0.084, -0.078, 0.077, 0.083, 0.075, p);
    bind(actor, 'handR', p, [0, -0.059, 0]);
    cyl(slate, -0.43, 0.023, 0.18, 0.139, 0.039);
    rod(ink, [-0.43, 0.042, 0.18], [-0.43, 1.02, 0.18], 0.009);
    rod(steel, [-0.43, 0.99, 0.18], [-0.43, 1.17, 0.18], 0.009);
    box(ink, -0.43, 1.186, 0.18, 0.077, 0.035, 0.04);
  }
}
function easel(k, actor) {
  const { box, oval, rod, cyl, pivot, bind, contact, animating } = k;
  contact(-0.11, 0.654, 1.017, 0.584);
  rod(tan, [-0.08, 1.58, 0.552], [-0.08, 0.015, 0.915], 0.026);
  for (const s of [-1, 1]) rod(tan, [-0.08 + s * 0.122, 1.651, 0.509], [-0.08 + s * 0.377, 0.012, 0.49], 0.027);
  box(tan, -0.08, 0.828, 0.484, 0.894, 0.052, 0.134);
  box(dark, -0.08, 1.23, 0.489, 0.805, 0.764, 0.054);
  box(white, -0.08, 1.23, 0.457, 0.769, 0.733, 0.017);
  box(0x75c8d0, -0.08, 1.23, 0.445, 0.703, 0.667, 0.014);
  oval(gold, -0.253, 1.424, 0.428, 0.18, 0.18, 0.016);
  box(blue, -0.08, 1.001, 0.431, 0.702, 0.204, 0.016);
  for (const [x, y, c, s] of [
    [-0.25, 1.169, pine, 0.14],
    [0.095, 1.182, green, 0.19],
    [-0.04, 1.164, 0x4b8b78, 0.131],
  ]) {
    box(c, x, y, 0.42, s, s, 0.016, null, [0, 0, 0.7854]);
    box(c, x, y - 0.055, 0.42, s * 1.407, 0.071, 0.015);
  }
  box(0x33999e, -0.08, 1.068, 0.394, 0.701, 0.105, 0.014);
  for (let i = 0; i < 5; i++) box(white, -0.321 + i * 0.111, 1.036 + (i % 3) * 0.023, 0.383, 0.102, 0.007, 0.005);
  const p = pivot();
  rod(tan, [-0.033, -0.085, -0.06], [0.026, 0.054, 0.066], 0.009, p);
  oval(blue, 0.026, 0.054, 0.072, 0.022, 0.027, 0.046, p);
  bind(actor, 'handR', p, [0, -0.054, 0], (g) => {
    g.position.z = Math.min(0.36, g.position.z);
  });
  const paint = pivot(-0.218, 0.989, 0.377);
  box(0xffd263, 0, 0.097, 0, 0.033, 0.194, 0.009, paint);
  animating((t) => {
    paint.scale.y = 0.35 + 0.65 * (1 - Math.cos((t * tau) / 2.4)) * 0.5;
  });
  for (let i = 0; i < 3; i++) {
    cyl([rust, blue, gold][i], -0.63, 0.062, 0.42 + i * 0.147, 0.068, 0.124);
    cyl(white, -0.63, 0.127, 0.42 + i * 0.147, 0.068, 0.012);
  }
}
function planter(k) {
  const { contact, oval, rod, cyl, box, pivot, animating } = k;
  contact(0, 0.511, 1.498, 0.668);
  box(dark, 0, 0.028, 0.478, 1.32, 0.056, 0.354);
  box(0x573b27, 0, 0.058, 0.478, 1.283, 0.032, 0.31);
  for (let i = 0; i < 3; i++) box(tan, (i - 1) * 0.435, 0.039, 0.653, 0.432, 0.078, 0.036);
  for (let i = -3; i <= 3; i++) {
    const h = 0.176 + Math.abs(i) * 0.062;
    const p = pivot(i * 0.177, 0.067, 0.485 + Math.sin(i) * 0.057);
    rod(green, [0, 0, 0], [0, h, 0], 0.008, p);
    for (const n of [-1, 1])
      oval(i % 2 ? pine : green, n * 0.045, h * 0.45 + n * 0.023, 0, 0.132, 0.049, 0.072, p, [0, 0, n * 0.6]);
    if (i === 0) {
      animating((t) => {
        p.scale.y = 0.512 - 0.115 * Math.sin((t * tau) / 1.6);
      });
      continue;
    }
    for (let j = 0; j < 5; j++)
      oval(
        [rust, gold, white][Math.abs(i) % 3],
        Math.sin((j * tau) / 5) * 0.039,
        h + Math.cos((j * tau) / 5) * 0.039,
        0.01,
        0.068,
        0.062,
        0.042,
        p,
      );
    oval(0x814325, 0, h, 0.032, 0.055, 0.054, 0.025, p);
  }
  for (let i = -1; i <= 1; i++) oval(0x966239, -0.043 + i * 0.032, 0.085, 0.426, 0.09, 0.063, 0.081);
  cyl(rust, 0.54, 0.08, 0.105, 0.108, 0.154, null, null, 0.72);
  cyl(0x643c24, 0.54, 0.158, 0.105, 0.095, 0.012);
  rod(steel, [0.549, 0.153, 0.114], [0.62, 0.376, 0.15], 0.012);
  rod(tan, [0.601, 0.298, 0.141], [0.628, 0.393, 0.155], 0.021);
}

function companion(k, info) {
  const kind = info.pet?.kind || info.pet || 'dog';
  const { pivot, contact, oval, cyl, animating, rod } = k;
  const cat = kind === 'cat',
    bunny = kind === 'rabbit',
    bird = kind === 'parakeet';
  const coat = cat ? 0x728292 : bunny ? 0xf6e5bf : bird ? green : 0xca7f3d;
  const paws = cat ? 0xfff0dc : bunny ? white : bird ? gold : 0xffd796;
  const animal = pivot(-0.03, 0, 0.404);
  animal.rotation.y = -1.19;
  if (bird) {
    contact(-0.02, 0.461, 0.338, 0.352);
    cyl(dark, 0, 0.021, 0, 0.147, 0.031, animal);
    rod(brass, [0, 0.03, 0], [0, 0.196, 0], 0.017, animal);
    rod(tan, [-0.136, 0.216, 0], [0.136, 0.216, 0], 0.018, animal);
    oval(coat, 0, 0.301, 0, 0.121, 0.168, 0.124, animal, [0.4, 0, 0]);
    oval(gold, 0, 0.394, 0.042, 0.123, 0.11, 0.114, animal);
    for (const s of [-1, 1]) {
      oval(pine, 0.051 * s, 0.311, -0.022, 0.043, 0.086, 0.151, animal, [0.58, 0, 0]);
      oval(ink, 0.029 * s, 0.403, 0.091, 0.018, 0.018, 0.015, animal);
      oval(rust, 0.024 * s, 0.227, 0.017, 0.029, 0.026, 0.049, animal);
    }
    oval(rust, 0, 0.373, 0.101, 0.029, 0.027, 0.026, animal);
    oval(pine, 0, 0.234, -0.101, 0.058, 0.037, 0.195, animal, [-0.51, 0, 0]);
    animating((t) => {
      animal.rotation.y = -1.35 + 0.37 * Math.cos(t * 3);
    });
    return;
  }
  contact(-0.137, 0.48, 0.719, 0.411);
  oval(coat, 0, 0.208, -0.149, 0.237, 0.23, 0.39, animal, [-0.19, 0, 0]);
  oval(paws, 0, 0.247, -0.027, 0.157, 0.205, 0.125, animal);
  const head = pivot(0, 0.326, 0, animal);
  oval(coat, 0, 0.019, 0.022, 0.26, 0.211, 0.228, head);
  if (!bunny) {
    cyl(pine, 0, 0.284, -0.024, 0.101, 0.047, animal);
    oval(gold, 0, 0.276, 0.082, 0.046, 0.053, 0.017, animal);
  }
  for (const s of [-1, 1]) {
    for (const z of [-0.276, -0.055]) {
      oval(coat, 0.071 * s, 0.11, z, 0.092, 0.177, 0.097, animal);
      oval(paws, 0.071 * s, 0.035, z + 0.024, 0.087, 0.073, 0.129, animal);
    }
    if (cat) cyl(coat, 0.073 * s, 0.115, 0.022, 0.005, 0.097, head, [0, 0, s * -0.259], 10);
    else if (bunny) {
      oval(coat, 0.063 * s, 0.144, -0.024, 0.065, 0.185, 0.067, head, [-0.43, 0, -s * 0.14]);
      oval(0xf2abaa, 0.063 * s, 0.153, 0.003, 0.036, 0.116, 0.047, head, [-0.43, 0, -s * 0.14]);
    } else oval(dark, 0.117 * s, -0.002, -0.016, 0.075, 0.182, 0.083, head, [0.318, 0, 0.185 * s]);
    oval(ink, 0.044 * s, 0.037, 0.126, 0.027, 0.033, 0.019, head);
    oval(white, 0.047 * s, 0.045, 0.135, 0.008, 0.009, 0.007, head);
  }
  oval(paws, 0, -0.013, 0.125, 0.135, 0.083, 0.094, head);
  oval(bunny ? 0xdb8b88 : ink, 0, 0.001, 0.169, 0.046, 0.031, 0.021, head);
  if (!cat && !bunny) oval(0xee8978, 0, -0.055, 0.153, 0.043, 0.056, 0.019, head);
  const tail = pivot(0, 0.238, -0.289, animal);
  if (bunny) oval(white, 0, 0, -0.052, 0.104, 0.118, 0.111, tail);
  else {
    const h = cat ? 0.242 : 0.133;
    rod(coat, [0, 0, 0], [0, h, -0.096], 0.024, tail);
    oval(paws, 0, h, -0.096, 0.054, 0.062, 0.056, tail);
  }
  animating((t) => {
    const v = Math.sin((t * tau) / 1.8);
    tail.rotation.y = Math.sin(t * (cat ? 3.1 : 11)) * 0.87;
    head.rotation.z = 0.096 * v;
    head.rotation.x = 0.072 * v - 0.13;
    head.position.y = 0.324 + 0.007 * v;
  });
}
function toys(k, kind, other, info) {
  const { pivot, box, oval, cyl, animating } = k;
  const mid = other ? 0.245 * (1 + other) : 0.429;
  const little = kind === 'baby' || info.age < 7 || info.partnerAge < 7 || !other;
  const length = mid * 2 + 0.708 * (other || 1);
  box(pine, 0, 0.011, mid, 1.331, 0.022, length);
  box(0x6ca5a0, 0, 0.023, mid, 1.275, 0.01, length - 0.063);
  for (const s of [-1, 1]) {
    box(peach, s * 0.575, 0.03, mid, 0.03, 0.006, length - 0.142);
    box(peach, 0, 0.03, mid + s * (length / 2 - 0.078), 1.143, 0.006, 0.03);
  }
  if (little) {
    for (let i = 0; i < 9; i++) {
      const j = i % 3;
      const base = 0.09 * j + 0.087;
      const x = i < 3 ? -0.138 : i < 6 ? -0.263 : 0.22 + j * 0.094;
      box([gold, rust, pine, white, blue][i % 5], x, i < 6 ? base : 0.086, mid, 0.087, 0.087, 0.087, null, [
        0,
        i * 0.08,
        0,
      ]);
    }
    const ball = pivot(0.036, 0.139, mid);
    oval(rust, 0, 0, 0, 0.225, 0.225, 0.225, ball);
    cyl(white, 0, 0, 0, 0.114, 0.049, ball);
    animating((t) => {
      const travel = other ? mid * 2 - 0.358 * (1 + other) : 0.191;
      const progress = (1 - Math.cos(2.7 * t)) * 0.5;
      ball.position.z = 0.358 + travel * progress;
      ball.rotation.x = (travel * progress) / 0.113;
    });
  } else {
    box(dark, 0, 0.045, mid, 0.469, 0.031, 0.469);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const x = (i - 2.5) * 0.071,
          z = mid + (j - 2.5) * 0.071;
        if ((i + j) % 2) box(peach, x, 0.064, z, 0.071, 0.01, 0.071);
        else if (j < 2 || j > 3) cyl(j < 2 ? rust : white, x, 0.081, z, 0.029, 0.035);
      }
    const piece = pivot(0.036, 0.081, mid - 0.034);
    cyl(gold, 0, 0, 0, 0.028, 0.036, piece);
    animating((t) => {
      const u = (1 - Math.cos(t * 1.45)) * 0.5;
      piece.position.set(0.036 - 0.071 * u, 0.083 + 0.062 * Math.sin(u * Math.PI), mid - 0.034 + 0.071 * u);
    });
  }
  // Both players use the same clock as the piece. Sit and reach into the
  // board in turn, or send the ball back when it rolls within arm's reach.
  return (s, t, guest) => {
    const local = guest ? -1 : 1;
    const u = (1 - Math.cos(1.45 * t)) * 0.5;
    const hand = s.R.hand;
    const reach = little
      ? Math.max(0, local * Math.cos(2.7 * t))
      : Math.min(1, Math.max(0, 0.32 + local * Math.sin(1.45 * t) * 1.85));
    const x = little ? 0.036 : 0.036 - 0.071 * u;
    const z = mid - 0.034 + 0.071 * u;
    const target = [
      x * local - 0.039,
      little ? 0.2 : 0.149 + 0.062 * Math.sin(u * Math.PI),
      little ? 0.286 : (guest ? (mid * 2 - z) / other : z) - 0.046,
    ];
    s.spine[0] += reach * (little ? 12 : 28);
    s.head[0] += 9 + reach * 5;
    for (let i = 0; i < 3; i++) hand.at[i] += (target[i] - hand.at[i]) * reach;
  };
}
export function hobbies(k, actor, kind, info, other) {
  switch (kind) {
    case 'sleep':
      return bed(k);
    case 'music':
      return guitar(k);
    case 'drums':
      return drums(k, actor);
    case 'phone':
    case 'photos':
    case 'sing':
      return devices(k, actor, kind);
    case 'paint':
      return easel(k, actor);
    case 'garden':
      return planter(k);
    case 'pet':
      return companion(k, info);
    case 'play':
    case 'baby':
      return toys(k, kind, other, info);
  }
}
