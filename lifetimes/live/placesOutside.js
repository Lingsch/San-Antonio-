// Garden and River Walk edges. Wet limestone, dry caliche and grass share
// the same floor UVs as their painted shade, even on low-end WebGL.
import { sheet } from './placesKit.js';
const { cos, sin, PI, abs } = Math;
const bronze = '#243b39',
  gold = '#d29345',
  wood = '#884929',
  cream = '#edd39b';
const leaves = ['#317249', '#5b8539', '#43803f', '#709441', '#89a548'];
const flowers = ['#ffad19', '#e44456', '#f36f29', '#fa5982', '#e84936', '#ffe793'];
function ground(s, park) {
  const g = sheet(1280, 800),
    r = s.r;
  if (g) {
    const grass = g.createLinearGradient(0, 0, 0, 800);
    grass.addColorStop(0, '#547d39');
    grass.addColorStop(0.52, '#9ab247');
    grass.addColorStop(1, '#67873a');
    g.fillStyle = grass;
    g.fillRect(0, 0, 1280, 800);
    for (let k = 0; k < 1100; k++) {
      g.fillStyle = r.is(0.52) ? '#c3be6c38' : '#2d6a4a22';
      g.beginPath();
      g.ellipse(r.int(1280), r.int(800), r.range(8, 46), r.range(8, 34), 0, 0, PI * 2);
      g.fill();
    }
    for (let k = 0; k < 14000; k++) {
      g.fillStyle = r.is(0.56) ? '#e0e77867' : '#3254214f';
      g.fillRect(r.int(1280), r.int(800), r.range(1, 5), r.range(2, 7));
    }
    if (park) {
      // The walk bends out towards the river steps at both ends.
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(1280, 0);
      g.lineTo(1280, 500);
      for (let x = 1280; x >= 0; x -= 5) g.lineTo(x, 448 + 57 * sin(x / 162) + r.range(-3, 3));
      g.closePath();
      g.fillStyle = '#d4b77b';
      g.fill();
      for (let n = 0; n < 10; n++) {
        const y = n * 55;
        for (let x = (-n % 2) * 54; x < 1280; x += 108) {
          if (y > 405 + 55 * sin((x + 54) / 162)) continue;
          g.fillStyle = r.pick(['#ead0a3', '#e8c99a', '#e6c698', '#ebc996']);
          g.fillRect(x, y, 107, 54);
          g.fillStyle = '#f4deae';
          g.fillRect(x, y, 106, 2);
        }
      }
      for (let k = 0; k < 14000; k++) {
        const x = r.int(1280),
          y = r.int(530);
        if (y > 448 + 57 * sin(x / 162)) continue;
        g.fillStyle = r.is(0.52) ? '#fff4cb4f' : '#75432018';
        g.fillRect(x, y, r.range(1, 6), r.range(1, 4));
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const x = i * 116 - 24,
          y = 492 + 54 * cos(i * 0.6);
        g.beginPath();
        g.ellipse(x, y, 52, 32, r.range(-0.27, 0.27), 0, PI * 2);
        g.fillStyle = r.pick(['#c49364', '#d1a76f', '#b98958']);
        g.fill();
        g.strokeStyle = '#755534';
        g.lineWidth = 2;
        g.stroke();
      }
    }
    // Pattern of light passing through the live oaks.
    for (const start of [324, 881]) {
      for (let i = 0; i < 240; i++) {
        const a = r.range(0, PI * 2),
          d = r.range(0, 190);
        g.fillStyle = r.is(0.78) ? '#192b3914' : '#ffeba120';
        g.beginPath();
        g.ellipse(start + d * cos(a), 236 + (d + 64) * sin(a), r.range(8, 36), r.range(6, 25), a, 0, PI * 2);
        g.fill();
      }
    }
  }
  s.floor(g, 12.8, 8, 1);
  s.box(0, -0.233, 1, 12.84, 0.437, 8.04, '#967049');
}

function oak(s, x, z, size) {
  const { r, rod, oval } = s;
  const trunk = '#704126';
  s.shade(x + 0.41, z + 0.03, 2.07 * size, 1.41 * size, 0.27);
  s.shade(x, z, 0.48 * size, 0.44 * size, 0.58);
  rod(x, 0, z, x + 0.11 * size, 1.66 * size, z, 0.174 * size, trunk);
  for (let i = 0; i < 7; i++) {
    const t = i * 2.41,
      dx = cos(t) * size,
      dz = sin(t) * size;
    rod(x + dx * 0.404, 0.023, z + dz * 0.404, x + 0.021, 0.317 * size, z, 0.073 * size, trunk, 6);
    const u = x + dx * 0.68,
      v = z + dz * 0.61,
      m = (1.69 + i * 0.121) * size;
    rod(x + 0.057 * size, (0.839 + i * 0.109) * size, z, u, m, v, 0.074 * size, trunk, 6);
    rod(u, m, v, u + dx * 0.3, m + 0.36 * size, v + dz * 0.34, 0.039 * size, wood, 5);
    for (let j = 0; j < 3; j++) {
      const X = u + size * r.range(-0.47, 0.47),
        Z = v + size * r.range(-0.45, 0.45);
      oval(
        X,
        m + size * (0.44 + 0.13 * j),
        Z,
        size * r.range(1.03, 1.521),
        size * r.range(0.64, 1.14),
        size * 1.38,
        leaves[j + r.int(2)],
        t,
        0,
        0.12,
        7,
      );
      if (j > 0)
        oval(
          X + dx * 0.48,
          m + 0.62 * size,
          Z + dz * 0.536,
          0.81 * size,
          0.57 * size,
          0.75 * size,
          leaves[j + 1],
          t,
          0,
          0,
          6,
        );
    }
  }
}
function bushes(s, x, z, w, h, blossom = false) {
  const { r, oval } = s;
  s.shade(x, z, w * 0.73, h * 0.95, 0.54);
  for (let i = 0; i < Math.ceil(w * 6); i++) {
    const u = x + r.range(-w * 0.493, w * 0.493),
      v = z + r.range(-0.17, 0.17),
      a = r.range(0.16, 0.47) * h;
    oval(u, a, v, h * r.range(0.65, 1.238), h * 0.84, h * 0.817, r.pick(leaves), i, 0, 0.14, 6);
    if (blossom) {
      for (let k = 0; k < 2; k++) {
        oval(
          u + r.range(-0.14, 0.14),
          a + h * 0.293,
          v + 0.165 * h,
          0.116,
          0.112,
          0.118,
          r.pick(flowers),
          i,
          0,
          0,
          5,
        );
      }
    }
  }
}
function pricklyPear(s, x, z, h) {
  const { oval, r } = s;
  s.shade(x, z, 0.48 * h, 0.4 * h);
  oval(x, h * 0.24, z, 0.308 * h, 0.55 * h, 0.118 * h, '#266c46', 0.12, 0, -0.13, 8);
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * h,
      x0 = x + dx * 0.186,
      y = h * (i === 1 ? 0.705 : 0.504),
      z0 = z + r.range(-0.047, 0.05) * h;
    oval(x0, y, z0, 0.277 * h, 0.457 * h, 0.13 * h, i === 1 ? '#589b50' : '#418448', 0.12, 0, 0.75 - i * 0.75, 8);
    for (let k = 0; k < 6; k++) {
      oval(
        x0 + h * r.range(-0.093, 0.092),
        y + h * r.range(-0.13, 0.12),
        z0 + 0.051 * h,
        0.022 * h,
        0.024 * h,
        0.021 * h,
        '#e8d38e',
        0,
        0,
        0,
        4,
      );
    }
    for (let k = 0; k < 2; k++) {
      const u = x0 + (k - 0.5) * 0.098 * h;
      oval(
        u + dx * 0.117,
        y + h * 0.17,
        z0,
        0.068 * h,
        0.09 * h,
        0.067 * h,
        k ? '#df3456' : '#e35858',
        0,
        0,
        -0.35,
        6,
      );
    }
  }
}
function lamp(s, x, z) {
  const { cone, rod, oval } = s;
  s.shade(x, z, 0.335, 0.262, 0.58);
  cone(x, 0.078, z, 0.131, 0.167, 0.155, bronze);
  cone(x, 0.331, z, 0.067, 0.115, 0.386, bronze);
  rod(x, 0.319, z, x, 1.854, z, 0.039, bronze);
  for (const y of [0.55, 1.617, 1.806]) cone(x, y, z, 0.052, 0.064, 0.069, gold);
  cone(x, 1.861, z, 0.151, 0.082, 0.124, bronze, 6);
  cone(x, 2.044, z, 0.146, 0.115, 0.243, 'bulb', 6);
  for (let i = 0; i < 4; i++)
    rod(
      x + 0.103 * cos((i * PI) / 2),
      1.901,
      z + 0.113 * sin((i * PI) / 2),
      x + 0.143 * cos((i * PI) / 2),
      2.181,
      z + 0.143 * sin((i * PI) / 2),
      0.011,
      bronze,
      5,
    );
  cone(x, 2.211, z, 0.036, 0.213, 0.14, bronze, 6);
  oval(x, 2.302, z, 0.082, 0.092, 0.082, gold);
}
function seat(s, x, z) {
  const { box, rod } = s;
  s.shade(x, z, 1.261, 0.52, 0.59);
  for (let i = 0; i < 5; i++) {
    box(x, 0.443, z - 0.167 + i * 0.099, 1.977, 0.049, 0.092, i % 2 ? '#ab592d' : '#bd6932');
    box(x, 0.556 + i * 0.109, z - 0.221 - i * 0.026, 1.952, 0.097, 0.056, i % 2 ? '#b7612b' : '#c97439', 0, -0.203);
  }
  for (const i of [-1, 1]) {
    const u = x + 0.786 * i;
    rod(u, 0.04, z - 0.188, u, 0.4, z - 0.167, 0.029, bronze);
    rod(u, 0.034, z + 0.209, u, 0.4, z + 0.146, 0.029, bronze);
    rod(u, 0.407, z - 0.207, u, 1.037, z - 0.366, 0.029, bronze);
    rod(u, 0.395, z - 0.185, u, 0.4, z + 0.238, 0.031, bronze);
    rod(u, 0.421, z + 0.155, u, 0.691, z + 0.155, 0.026, bronze);
    rod(u, 0.687, z + 0.172, u, 0.69, z - 0.251, 0.03, bronze);
  }
}
function river(s) {
  const { box, r, rod, cone } = s;
  // River with reflected light, under the stone footbridge.
  box(0, -0.313, -5.123, 20.8, 0.098, 4.85, '#297d7c');
  for (let i = 0; i < 192; i++) {
    const x = r.range(-9.6, 9.6),
      z = r.range(-7, -2.998);
    box(
      x,
      -0.261 + i * 0.000012,
      z,
      r.range(0.09, 0.763),
      0.003,
      r.range(0.005, 0.075),
      r.pick(['#318d84', '#48a193', '#58a299', '#287075', '#3b928a', '#e2d493']),
    );
  }
  box(0, -0.313, -9.4, 20.8, 0.58, 4.48, '#6a883f');
  for (const z of [-2.879, -7.223]) {
    box(0, -0.157, z, 20, 0.453, 0.227, '#865239');
    for (let j = 0; j < 2; j++)
      for (let i = -14; i < 14; i++)
        box(
          i * 0.717 + j * 0.359,
          -0.24 + j * 0.223,
          z,
          0.706,
          0.213,
          0.255,
          r.pick(['#ab7149', '#a4623d', '#b6764c']),
        );
    box(0, 0.073, z, 20, 0.087, 0.26, cream);
  }
  // Barrel vault made of courses in the same palette as the river wall.
  const x = -4.16;
  const profile = (t) => 0.8 * sin(t * PI) + 0.071;
  for (let i = 0; i < 18; i++) {
    const t = i / 18,
      u = (i + 1) / 18,
      z = -2.83 - t * 4.4,
      y = profile(t),
      Y = profile(u);
    const roll = Math.atan(((Y - y) * 18) / 4.4);
    box(x, (Y + y) / 2 - 0.148, z - 0.122, 1.517, 0.317, 0.253 / cos(roll), i % 2 ? '#aa6847' : '#bf8452', 0, roll);
    box(x, (Y + y) / 2 + 0.044, z - 0.122, 1.58, 0.091, 0.264 / cos(roll), cream, 0, roll);
    for (const d of [-1, 1]) {
      const a = x + d * 0.68;
      rod(a, y + 0.829, z, a, Y + 0.829, z - 0.245, 0.026, bronze, 6);
      rod(a, y + 0.056, z, a, y + 0.822, z, 0.022, bronze, 6);
    }
  }
  for (let i = -12; i <= 12; i++) {
    if (i === -6 || i === -5 || i === -4) continue;
    const u = i * 0.81;
    rod(u, 0.085, -2.86, u, 0.733, -2.86, 0.041, bronze, 6);
    cone(u, 0.772, -2.86, 0.046, 0.063, 0.097, gold, 8);
    if (i === -7 || i === 12) continue;
    for (const y of [0.312, 0.629]) rod(u, y, -2.86, u + 0.81, y, -2.86, 0.017, bronze, 6);
  }
  // Opposite bank and the observation deck in the distance.
  for (let i = -8; i <= 8; i++) {
    const u = i * 1.575,
      w = r.range(1.091, 1.64),
      h = r.range(1.26, 3.11);
    if (i !== -2) {
      box(u, h / 2, -11.188, w, h, 1.11, r.pick(['#c6956b', '#e2bb88', '#b56340', '#72a3a1']));
      box(u, h, -11.172, w + 0.069, 0.143, 1.147, '#f6dbc1');
      for (let k = 0; k < 4; k++)
        for (let j = 0; j < 3; j++)
          box(u + (j - 1) * 0.365, 0.309 + (k * (h - 0.61)) / 3, -10.625, 0.187, 0.211, 0.061, '#31585f');
    }
    bushes(s, u, -8.7, 1.626, r.range(0.55, 1.401));
  }
  const tower = -2.967;
  cone(tower, 1.761, -12.02, 0.109, 0.154, 3.522, '#997565', 8);
  cone(tower, 3.48, -12.02, 0.483, 0.154, 0.296, '#63504a', 12);
  cone(tower, 3.712, -12.02, 0.471, 0.484, 0.23, '#304a5b', 12);
  cone(tower, 3.847, -12.02, 0.409, 0.513, 0.068, '#c78b50', 12);
  rod(tower, 3.878, -12.02, tower, 4.686, -12.02, 0.029, bronze);
}

function raisedBed(s, x, z, w) {
  const { box, oval, r, rod } = s;
  s.shade(x, z, w * 0.694, 0.617, 0.514);
  box(x, 0.124, z, w, 0.253, 0.654, wood);
  box(x, 0.239, z, w - 0.091, 0.043, 0.613, '#553421');
  for (const d of [-1, 1]) {
    box(x, 0.237, z + d * 0.319, w + 0.084, 0.142, 0.056, '#be7d48');
    box(x + (d * w) / 2, 0.243, z, 0.062, 0.136, 0.711, '#ab6538');
    box(x + d * w * 0.406, 0.179, z + 0.354, 0.117, 0.339, 0.057, wood);
  }
  for (let i = 0; i < Math.ceil(w * 5); i++) {
    const u = x - w * 0.479 + 0.098 + i * 0.188,
      v = z + r.range(-0.16, 0.132),
      h = r.range(0.27, 0.651);
    rod(u, 0.228, v, u, 0.248 + h, v, 0.014, leaves[0], 5);
    for (let k = 0; k < 6; k++) {
      const t = k * 2.41;
      oval(
        u + 0.083 * sin(t),
        0.292 + h * k * 0.157,
        v + 0.08 * cos(t),
        0.138,
        0.248,
        0.055,
        r.pick(leaves),
        t,
        1.146,
        0,
        5,
      );
    }
    for (let k = 0; k < 3; k++) {
      const t = k * 2.1;
      oval(
        u + 0.077 * sin(t),
        0.216 + h - 0.048 * k,
        v + 0.073 * cos(t),
        0.091,
        0.083,
        0.089,
        k === 0 ? '#fb9b2c' : '#e13823',
        0,
        0,
        0,
        6,
      );
    }
  }
}
function garden(s) {
  const { r, rod, box, oval, cone } = s;
  // A row of low houses behind the back fence.
  for (let i = -4; i <= 4; i++) {
    const x = i * 2.274,
      y = r.range(1.677, 2.227);
    box(x, y / 2, -5.513, 2.21, y, 1.98, r.pick(['#ebcc92', '#e7b579', '#8dad94', '#de8763']));
    box(x, y - 0.091, -4.48, 2.236, 0.119, 0.124, '#fff1ca');
    for (const d of [-1, 1]) {
      box(x, y + 0.219, -5.528 + d * 0.531, 2.294, 0.121, 1.256, i % 2 ? '#bf6239' : '#a35631', 0, 0.376 * d);
      box(x + 0.527 * d, y - 0.621, -4.494, 0.507, 0.741, 0.089, cream);
      box(x + 0.527 * d, y - 0.621, -4.439, 0.43, 0.62, 0.051, '#457a78');
    }
    box(x - 0.757, y + 0.367, -5.316, 0.286, 0.668, 0.343, '#995239');
  }
  for (let i = -21; i < 22; i++) {
    const h = r.range(1.327, 1.409);
    box(i * 0.236, h / 2, -2.764, 0.23, h, 0.058, r.pick(['#a96739', '#b87042', '#b06b3b', '#ad6539']));
    if (i < 7 && i > -19)
      box(-4.165, h / 2, 1.713 + i * 0.236, 0.067, h, 0.229, r.pick(['#a56433', '#bf7841', '#ad6539']));
  }
  for (const y of [0.299, 1.152]) {
    box(0, y, -2.724, 10.139, 0.142, 0.064, wood);
    box(-4.145, y, 0.093, 0.087, 0.147, 5.736, wood);
  }
  for (let i = -3; i <= 3; i++) {
    box(i * 1.412, 0.712, -2.657, 0.142, 1.462, 0.132, '#8e532e');
    box(i * 1.412, 1.465, -2.655, 0.188, 0.065, 0.168, cream);
    s.shade(i * 1.412, -2.582, 1.19, 0.416, 0.41);
  }
  oak(s, -3.31, -0.604, 1.084);
  bushes(s, -3.817, 0.912, 0.514, 0.882, true);
  bushes(s, 3.419, -1.844, 1.931, 0.984, true);
  bushes(s, -2.791, -2.291, 1.633, 0.93, true);
  bushes(s, 1.593, -2.081, 1.316, 0.768, true);
  raisedBed(s, -0.714, -1.896, 2.077);
  raisedBed(s, 2.843, -0.914, 1.156);
  pricklyPear(s, -2.638, 0.219, 1.243);
  pricklyPear(s, -2.942, 0.912, 0.794);
  s.plant(-2.215, 0, -1.471, 0.913, '#197374', 'flowers');
  s.plant(1.663, 0, -1.266, 1.231, '#bf572d', 'flowers');
  // A birdhouse with a perch, and a strand of globe bulbs.
  const x = 0.854,
    z = -2.264;
  rod(x, 0, z, x, 1.534, z, 0.047, wood);
  box(x, 1.48, z, 0.419, 0.423, 0.327, '#ce4429');
  for (const d of [-1, 1]) box(x + d * 0.138, 1.722, z, 0.334, 0.048, 0.422, cream, 0, 0, -0.49 * d);
  cone(x, 1.52, z + 0.171, 0.07, 0.07, 0.031, '#3a3023', 12, PI / 2);
  rod(x, 1.346, z + 0.126, x, 1.345, z + 0.29, 0.019, wood);
  for (const d of [-1, 1]) rod(d * 3.12, 0, -2.464, d * 3.12, 2.66, -2.464, 0.039, wood);
  const point = (t) => [t * 3.12, 2.127 + 0.493 * t * t, -2.464];
  for (let i = -10; i < 10; i++) {
    const pt = point(i * 0.1);
    rod(...pt, ...point((i + 1) * 0.1), 0.011, bronze, 5);
    const [u, v, q] = pt;
    rod(u, v, q, u, v - 0.086, q, 0.019, bronze, 5);
    oval(u, v - 0.105, q, 0.091, 0.12, 0.092, 'bulb', 0, 0, 0, 7);
  }
}
function park(s) {
  river(s);
  oak(s, -3.84, 0.047, 1.227);
  oak(s, 3.411, -1.824, 1.044);
  lamp(s, -2.905, -1.779);
  lamp(s, 1.934, -2.169);
  seat(s, -1.626, -1.966);
  seat(s, 3.704, 0.125);
  bushes(s, 0.884, -2.312, 1.961, 0.714, true);
  bushes(s, -3.187, -0.127, 0.557, 0.73, true);
  bushes(s, 2.875, -1.406, 1.167, 0.649, true);
  bushes(s, -2.933, 1.107, 1.114, 0.452, true);
  pricklyPear(s, -2.838, 0.388, 0.812);
  pricklyPear(s, 3.144, 1.149, 0.687);
}
export function outdoors(s, key) {
  ground(s, key === 'park');
  if (key === 'park') park(s);
  else garden(s);
}
