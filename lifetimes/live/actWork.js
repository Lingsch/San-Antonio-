import { ink, brass, pine, tan, dark, gold, white, blue, green, rust, steel, slate, peach, tau } from './actKit.js';

// The dimensions match art/motion.js (desk .72, counter .92, chair .46).
export function chair(k, z = 0, back = -1, size = 1, x = 0) {
  const { box, contact } = k;
  const h = 0.46 * size;
  contact(x, z, 0.74, 0.68);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const tall = b === back;
      const l = tall ? h + 0.435 : h - 0.055;
      box(dark, x + a * 0.208, l / 2, z + b * 0.19, 0.046, l, 0.045);
    }
  box(tan, x, h - 0.066, z, 0.47, 0.056, 0.46);
  box(pine, x, h - 0.02, z, 0.455, 0.046, 0.43);
  box(tan, x, h + 0.315, z + 0.19 * back, 0.44, 0.187, 0.035);
  box(brass, x, h + 0.375, z + 0.19 * back, 0.43, 0.011, 0.041);
}
function stock(k, w = 1.28, sink = false) {
  const { box, contact, cyl } = k;
  contact(0, 0.46, w + 0.26, 0.86);
  box(dark, 0, 0.075, 0.46, w - 0.13, 0.15, 0.46);
  box(pine, 0, 0.45, 0.46, w - 0.06, 0.76, 0.52);
  box(0x397f71, 0, 0.85, 0.46, w - 0.06, 0.1, 0.52);
  for (const n of [-1, 1]) {
    box(0x27796a, n * w * 0.228, 0.46, 0.735, w * 0.428, 0.645, 0.044);
    box(pine, n * w * 0.228, 0.46, 0.758, w * 0.37, 0.56, 0.01);
    cyl(gold, n * 0.075, 0.699, 0.78, 0.022, 0.034, null, [Math.PI / 2, 0, 0]);
  }
  box(steel, 0, 0.884, 0.465, w, 0.065, 0.6);
  if (!sink) box(white, 0, 0.906, 0.465, w + 0.018, 0.03, 0.615);
}
function table(k, buffet = false) {
  const { box, contact } = k;
  const w = buffet ? 1.14 : 1.32,
    d = 0.69,
    m = 0.514;
  contact(0, m, w + 0.18, d + 0.26);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      box(dark, i * (w * 0.5 - 0.072), 0.34, m + j * (d * 0.5 - 0.076), 0.065, 0.68, 0.065);
      box(brass, i * (w * 0.5 - 0.072), 0.045, m + j * (d * 0.5 - 0.076), 0.07, 0.09, 0.07);
    }
  box(dark, 0, 0.66, m, w - 0.08, 0.08, d - 0.1);
  box(tan, 0, 0.699, m, w, 0.046, d);
  for (let i = 0; i < 3; i++)
    box(i === 1 ? 0xc1824b : 0xba7844, 0, 0.724, m + ((i - 1) * d) / 3, w, 0.008, d / 3 - 0.006);
}
export function mug(k, x, y, z, c = rust, parent) {
  const { cyl, hoop } = k;
  cyl(c, x, y + 0.061, z, 0.054, 0.122, parent, null, 0.87);
  cyl(dark, x, y + 0.123, z, 0.046, 0.002, parent);
  hoop(c, x + 0.055, y + 0.065, z, 0.029, 0.009, parent);
}
function food(k, x, z, h = 0.729) {
  const { oval, cyl } = k;
  cyl(white, x, h + 0.015, z, 0.14, 0.028, null, null, 0.78);
  cyl(blue, x, h + 0.03, z, 0.126, 0.004);
  cyl(white, x, h + 0.035, z, 0.116, 0.009);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57;
    oval(
      [green, rust, gold, green][i],
      x + Math.sin(a) * 0.068,
      h + 0.051,
      z + Math.cos(a) * 0.068,
      0.068,
      0.034,
      0.055,
    );
  }
  oval(0xe29141, x, h + 0.07, z, 0.12, 0.071, 0.08);
}
function bread(k, x, z, h) {
  k.oval(0xa85e31, x, h + 0.052, z, 0.237, 0.113, 0.11);
  for (let i = -1; i < 2; i++) k.oval(peach, x + i * 0.055, h + 0.101, z, 0.02, 0.012, 0.057, null, [0, 0.38, 0]);
}
function flowers(k, x, z, h) {
  const { rod, cyl, oval } = k;
  cyl(blue, x, h + 0.07, z, 0.056, 0.14, null, null, 1.29);
  for (const i of [-1, 0, 1]) {
    const p = x + i * 0.073,
      y = h + 0.327 - Math.abs(i) * 0.05;
    rod(green, [x, h + 0.1, z], [p, y, z], 0.005);
    oval(i ? gold : rust, p, y, z, 0.084, 0.079, 0.078);
    oval(white, p, y + 0.012, z + 0.032, 0.04, 0.043, 0.029);
  }
}
export function office(k, actor, kind) {
  const { box, rod, bind, pivot, cyl, animating } = k;
  if (kind === 'read') {
    chair(k);
    const book = pivot();
    bind(actor, 'handL', book, [0, -0.064, 0.016], (p) => {
      p.rotation.x = 0.84;
    });
    for (const n of [-1, 1]) {
      box(rust, -0.103 + n * 0.07, -0.021, 0, 0.149, 0.027, 0.188, book, [0, 0, n * 0.184]);
      box(white, -0.103 + n * 0.07, -0.004, 0, 0.144, 0.022, 0.182, book, [0, 0, n * 0.184]);
      for (let i = 0; i < 6; i++)
        box(tan, -0.103 + n * 0.07, 0.009, i * 0.021 - 0.06, 0.102, 0.002, 0.004, book, [0, 0, n * 0.184]);
    }
    return;
  }
  chair(k);
  table(k);
  mug(k, 0.48, 0.728, 0.364, pine);
  for (let i = 0; i < 3; i++) {
    const width = 0.229 - i * 0.015;
    box([rust, pine, blue][i], -0.456, 0.75 + i * 0.042, 0.486, width, 0.042, 0.29);
    box(white, -0.456, 0.75 + i * 0.042, 0.496, width - 0.014, 0.03, 0.28);
  }
  cyl(ink, 0.48, 0.738, 0.672, 0.082, 0.021);
  rod(brass, [0.48, 0.73, 0.672], [0.48, 1.09, 0.672], 0.009);
  rod(brass, [0.48, 1.09, 0.672], [0.351, 1.19, 0.586], 0.009);
  cyl(gold, 0.347, 1.164, 0.586, 0.052, 0.098, null, [0.34, 0, -0.35], 1.85);
  if (kind === 'desk') {
    box(slate, 0, 0.738, 0.394, 0.432, 0.016, 0.29);
    box(ink, 0, 0.749, 0.407, 0.391, 0.004, 0.148);
    for (let i = -5; i <= 5; i++)
      for (let j = 0; j < 4; j++) box(steel, i * 0.034, 0.751, 0.356 + j * 0.034, 0.031, 0.003, 0.028);
    const panel = pivot(0, 0.743, 0.528);
    panel.rotation.x = 0.2;
    box(ink, 0, 0.145, 0, 0.44, 0.29, 0.024, panel);
    box(0x3ca2bf, 0, 0.144, -0.014, 0.402, 0.245, 0.005, panel);
    box(0x386070, 0, 0.14, 0.013, 0.43, 0.27, 0.003, panel);
    box(steel, 0, 0.145, 0.018, 0.058, 0.05, 0.004, panel, [0, 0, 0.785]);
    for (let i = 0; i < 5; i++) box(white, -0.04, 0.09 + i * 0.03, -0.018, i % 2 ? 0.17 : 0.257, 0.012, 0.002, panel);
    const cursor = pivot();
    box(white, 0.09, 0.09, -0.019, 0.011, 0.019, 0.002, cursor);
    panel.add(cursor);
    animating((t) => {
      cursor.visible = t % 1 < 0.6;
    });
  } else {
    box(ink, 0, 0.738, 0.42, 0.43, 0.018, 0.35);
    box(white, 0, 0.75, 0.42, 0.39, 0.012, 0.315);
    for (let i = 0; i < 7; i++) box(steel, 0, 0.758, 0.32 + i * 0.035, 0.34, 0.002, 0.004);
    const p = pivot();
    rod(blue, [-0.04, 0.1, -0.026], [0.05, -0.041, 0.06], 0.009, p);
    bind(actor, 'handR', p, [0, -0.051, 0], (g) => {
      g.position.y = 0.799 + 0.006 * Math.sin(g.position.x * 760);
    });
  }
}
export function meal(k, actor, kind, partnerScale, partner) {
  const { rod, pivot, bind } = k;
  const date = kind === 'date';
  chair(k);
  table(k, true);
  food(k, 0, 0.423);
  mug(k, -0.31, 0.73, 0.36);
  if (date && partnerScale) {
    chair(k, 1.05, 1, partnerScale);
    food(k, 0, 0.716);
    mug(k, 0.32, 0.73, 0.681, blue);
  }
  if (date) flowers(k, -0.425, 0.663, 0.728);
  else bread(k, 0.328, 0.632, 0.728);
  function spoon(person, guest) {
    const handle = pivot(),
      bite = pivot(0.04, -0.069, 0.052, handle);
    const s = guest ? -1 : 1;
    rod(steel, [-0.027, 0.028, -0.037], [0.045, -0.077, 0.057], 0.006, handle);
    k.oval(steel, 0.045, -0.077, 0.055, 0.035, 0.01, 0.042, handle);
    k.oval(gold, 0, 0, 0, 0.035, 0.03, 0.031, bite);
    bind(person, 'handR', handle, [0, -0.058, 0.01], (p, t) => {
      const talking = partner && date && guest !== t % 6 >= 3;
      if (talking) {
        bite.visible = false;
        p.position.set(-s * 0.198, 0.744, guest ? 0.697 : 0.364);
        p.rotation.set(-0.938, guest ? Math.PI : 0, -0.11, 'YXZ');
        return;
      }
      const q = Math.max(0, Math.min(1, (p.position.y - 0.84) * 4.9));
      p.rotation.set(-0.42 - 1.87 * q, guest ? Math.PI : 0, 0, 'YXZ');
      bite.visible = t % 3 > 0.87 && t % 3 < 1.69;
    });
  }
  spoon(actor, false);
  if (partner && date) spoon(partner, true);
}
export function counter(k, actor, kind) {
  const { pivot, box, oval, hoop, cyl, rod, animating, bind } = k;
  stock(k, 1.32, kind === 'wash');
  if (kind === 'cook') {
    box(slate, -0.05, 0.935, 0.425, 0.485, 0.024, 0.45);
    cyl(ink, -0.05, 0.95, 0.414, 0.184, 0.025);
    cyl(rust, -0.05, 1, 0.414, 0.146, 0.113, null, null, 0.945);
    cyl(0x9b2918, -0.05, 1.056, 0.414, 0.143, 0.005);
    hoop(ink, -0.05, 1.055, 0.414, 0.151, 0.011, null, [Math.PI / 2, 0, 0]);
    box(ink, 0.147, 1.011, 0.341, 0.185, 0.032, 0.034, null, [0, 0.34, 0]);
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8;
      oval(
        [gold, green, peach][i % 3],
        -0.05 + Math.sin(a) * 0.1,
        1.06,
        0.414 + Math.cos(a) * 0.1,
        0.04,
        0.014,
        0.025,
      );
    }
    const spoon = pivot();
    rod(tan, [0, 0.115, -0.044], [0, -0.083, 0.032], 0.011, spoon);
    oval(dark, 0, -0.089, 0.032, 0.037, 0.065, 0.025, spoon);
    bind(actor, 'handR', spoon, [0, -0.061, 0], (g) => {
      g.position.y = Math.max(1.086, g.position.y);
    });
    for (let i = 0; i < 3; i++) {
      const w = pivot();
      oval(0xffdfae, 0, 0, 0, 0.029, 0.062, 0.033, w);
      animating((t) => {
        const f = (i * 0.316 + t * 0.91) % 1;
        w.position.set(-0.039 + i * 0.021 + Math.sin(t * 4 + i) * 0.046, 1.089 + f * 0.328, 0.444);
        w.scale.setScalar(Math.sin(f * Math.PI));
      });
    }
    box(tan, 0.393, 0.935, 0.507, 0.36, 0.025, 0.267);
    for (let i = 0; i < 3; i++) oval(i === 1 ? green : rust, 0.304 + i * 0.08, 0.982, 0.522, 0.088, 0.087, 0.084);
    cyl(pine, -0.47, 1.017, 0.51, 0.052, 0.197);
    cyl(pine, -0.47, 1.163, 0.51, 0.022, 0.114);
    cyl(gold, -0.47, 1.216, 0.51, 0.024, 0.02);
    cyl(white, -0.47, 1.029, 0.51, 0.054, 0.064);
  } else if (kind === 'wash') {
    box(white, 0, 0.927, 0.465, 1.31, 0.023, 0.58);
    box(steel, 0, 0.942, 0.416, 0.47, 0.019, 0.333);
    box(0x64bdc7, 0, 0.955, 0.416, 0.414, 0.01, 0.29);
    rod(slate, [0.159, 0.932, 0.551], [0.159, 1.202, 0.551], 0.022);
    rod(slate, [0.159, 1.202, 0.551], [0.021, 1.202, 0.355], 0.022);
    rod(slate, [0.021, 1.202, 0.355], [0.021, 1.155, 0.355], 0.024);
    cyl(0x9bdbdd, 0.021, 1.06, 0.355, 0.009, 0.192);
    cyl(blue, -0.356, 1.024, 0.407, 0.06, 0.165);
    cyl(slate, -0.356, 1.126, 0.407, 0.026, 0.05);
    box(steel, -0.326, 1.152, 0.407, 0.097, 0.02, 0.02);
    for (let i = 0; i < 11; i++) {
      const bubble = pivot(),
        s = 0.022 + 0.016 * Math.sin(i * 0.72);
      oval(white, 0, 0, 0, s, s, s, bubble);
      animating((t) => {
        bubble.position.set(
          0.071 * Math.sin(i * 4 + t * 3),
          0.974 + ((t * 0.39 + i * 0.07) % 0.12),
          0.365 + 0.057 * Math.cos(i * 3 + t),
        );
      });
    }
    for (const j of [0, 1]) box(j ? white : pine, 0.426, 0.966 + j * 0.051, 0.488, 0.27, 0.052, 0.302);
  } else if (kind === 'bake') {
    box(tan, 0, 0.94, 0.395, 0.44, 0.038, 0.396);
    const d = pivot(0, 0.988, 0.344);
    oval(white, 0, 0, 0, 0.245, 0.094, 0.181, d);
    animating((t) => {
      const n = 0.5 - 0.5 * Math.cos((t * tau) / 1.3);
      d.scale.set(1 + n * 0.15, 1 - n * 0.32, 1 + n * 0.25);
      d.position.z = 0.31 + n * 0.07;
    });
    bread(k, 0.408, 0.457, 0.92);
    cyl(blue, -0.449, 0.994, 0.465, 0.129, 0.145, null, null, 0.5);
    cyl(white, -0.449, 1.071, 0.465, 0.118, 0.008);
  } else if (kind === 'repair') {
    for (let i = 0; i < 3; i++) box(tan, 0, 0.954, 0.326 + i * 0.109, 0.75, 0.064, 0.107);
    for (let i = 0; i < 4; i++) cyl(slate, 0.192 - i * 0.106, 1.004, 0.55, 0.007, 0.038);
    const tool = pivot();
    rod(tan, [0, 0, -0.041], [0, 0, 0.174], 0.016, tool);
    box(ink, 0, 0, 0.177, 0.061, 0.161, 0.059, tool);
    cyl(steel, 0, -0.079, 0.177, 0.034, 0.04, tool);
    bind(actor, 'handR', tool, [0, -0.071, 0.022], (p, t) => {
      const phase = (t / 0.86) % 1;
      const step = phase < 0.58 ? phase / 0.58 : 1 - Math.min(1, (phase - 0.58) / 0.15);
      const pull = step * step * (3 - 2 * step);
      p.rotation.x = -0.17 - 1.14 * pull;
      p.position.y = Math.max(p.position.y, 1.059);
    });
    box(rust, 0.484, 1.002, 0.5, 0.202, 0.16, 0.34);
    box(ink, 0.484, 1.089, 0.5, 0.224, 0.035, 0.349);
    box(steel, 0.484, 1.05, 0.682, 0.052, 0.052, 0.018);
  } else {
    if (kind === 'shop') {
      box(slate, -0.085, 0.939, 0.362, 0.29, 0.037, 0.24);
      box(0xb2322c, -0.085, 0.96, 0.362, 0.011, 0.004, 0.22);
      const can = pivot();
      cyl(rust, 0, 0, 0, 0.047, 0.112, can);
      cyl(gold, 0, 0, 0, 0.049, 0.06, can);
      bind(actor, 'handR', can, [0, -0.058, 0.014], (g) => (g.position.y = Math.max(1.014, g.position.y)));
      for (let i = 0; i < 3; i++) cyl([blue, green, gold][i], -0.495, 0.99, 0.321 + 0.127 * i, 0.053, 0.137);
      box(peach, 0.432, 1.078, 0.498, 0.246, 0.312, 0.241);
      oval(green, 0.394, 1.232, 0.498, 0.116, 0.134, 0.116);
      oval(rust, 0.488, 1.221, 0.498, 0.104, 0.107, 0.106);
    } else {
      for (let i = 0; i < 3; i++) mug(k, 0.22 + 0.132 * i, 0.925, 0.378, [gold, pine, rust][i]);
      box(ink, -0.085, 0.957, 0.422, 0.413, 0.061, 0.318);
      for (let i = 0; i < 4; i++) oval(i % 2 ? peach : tan, -0.247 + 0.096 * i, 1.012, 0.416, 0.09, 0.043, 0.112);
      cyl(white, -0.497, 0.973, 0.445, 0.094, 0.107);
    }
  }
}
