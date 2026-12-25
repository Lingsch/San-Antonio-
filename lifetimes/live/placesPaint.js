import { sheet } from './placesKit.js';
const { PI, cos, sin } = Math;
function square(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function ellipse(g, x, y, rx, ry, c) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
  g.fill();
}
function polygon(g, p, c) {
  g.fillStyle = c;
  g.beginPath();
  for (const [x, y] of p) g.lineTo(x, y);
  g.closePath();
  g.fill();
}
function grain(g, r, count, thin = false) {
  const { width, height } = g.canvas;
  for (let n = 0; n < count; n++)
    square(
      g,
      r.int(width),
      r.int(height),
      thin ? r.range(1, 12) : 1,
      r.range(0.5, 2),
      r.is(0.5) ? '#2b191510' : '#fff9de18',
    );
}
function fade(g, x, y, x1, y1, a, b) {
  const f = g.createLinearGradient(x, y, x1, y1);
  f.addColorStop(0, a);
  f.addColorStop(1, b);
  return f;
}
function borders(g, w, h) {
  square(g, 0, 0, w, h, fade(g, 0, 0, 0, 84, '#69412177', '#65412600'));
  square(g, 0, 0, w, h, fade(g, 0, 0, 66, 0, '#60412763', '#43171900'));
  square(g, 0, 0, w, h, fade(g, w, 0, w - 48, 0, '#60412742', '#43171900'));
}
// A Saltillo tile edge and a low-pile woven rug, flush with the floor.
function rug(g, x, y, w, h, ink, light) {
  g.save();
  g.translate(x, y);
  g.scale(w / 600, h / 300);
  square(g, -304, -147, 615, 302, '#38201d6b');
  for (let k = -144; k < 145; k += 4) {
    square(g, -307, k, 10, 2, light);
    square(g, 296, k, 10, 2, light);
  }
  square(g, -300, -150, 600, 300, ink);
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side, side);
    for (const [t, c] of [
      [4, light],
      [9, '#c77746'],
      [26, '#d39354'],
      [31, light],
    ]) {
      square(g, -300 + t, -150 + t, 600 - 2 * t, 3, c);
      square(g, -300 + t, -150 + t, 3, 300 - 2 * t, c);
    }
    for (let k = 0; k < 28; k++) {
      const u = -270 + k * 20;
      polygon(
        g,
        [
          [u, -137],
          [u + 8, -125],
          [u - 8, -125],
        ],
        k % 2 === 0 ? light : '#c38143',
      );
    }
    g.restore();
  }
  for (const u of [-198, 0, 198]) {
    for (const [s, c] of [
      [1, '#d89d59'],
      [0.89, light],
      [0.72, '#a54c32'],
      [0.58, ink],
      [0.44, light],
      [0.3, '#579087'],
      [0.18, '#87432b'],
    ]) {
      polygon(
        g,
        [
          [u - s * 93, 0],
          [u, -(u ? 70 : 102) * s],
          [u + s * 93, 0],
          [u, (u ? 70 : 102) * s],
        ],
        c,
      );
    }
  }
  for (let i = -1; i <= 1; i += 2)
    for (let j = -1; j <= 1; j += 2) {
      const u = 108 * i,
        v = 68 * j;
      polygon(
        g,
        [
          [u - 27, v],
          [u, v - 30],
          [u + 27, v],
          [u, v + 30],
        ],
        light,
      );
      polygon(
        g,
        [
          [u - 17, v],
          [u, v - 18],
          [u + 17, v],
          [u, v + 18],
        ],
        '#d1763e',
      );
    }
  for (let k = -148; k < 149; k += 4) square(g, -298, k, 596, 1, '#f5e2d823');
  g.restore();
}
export function boards(s, key) {
  const g = sheet(1024, 640),
    r = s.r;
  if (g) {
    const tiled = ['shop', 'workshop', 'clinic'].includes(key);
    square(g, 0, 0, 1024, 640, '#765139');
    if (tiled) {
      const tint = {
        clinic: ['#dae5de', '#d6e5de', '#d7dcd3'],
        shop: ['#d89263', '#c9794d', '#dd976a'],
        workshop: ['#999890', '#99958b', '#9a9a90'],
      }[key];
      square(g, 0, 0, 1024, 640, key === 'shop' ? '#a56340' : '#78867d');
      for (let y = 0; y < 640; y += 80)
        for (let x = 0; x < 1024; x += 80) {
          square(g, x, y, 79, 79, r.pick(tint));
          square(g, x, y, 79, 1, '#fffff578');
          if (key === 'shop')
            polygon(
              g,
              [
                [x, y - 8],
                [x + 8, y],
                [x, y + 8],
                [x - 8, y],
              ],
              '#2a5959',
            );
        }
    } else {
      const tint =
        key === 'school'
          ? ['#d9ad71', '#d7af75', '#deb376', '#debb87']
          : ['#bb8054', '#c38b5b', '#ca905f', '#c68f58', '#d59c68'];
      for (let y = 0; y < 640; y += 37) {
        for (let x = -r.int(246); x < 1024; x += 246) {
          square(g, x, y, 245, 36, r.pick(tint));
          for (let n = 0; n < 14; n++) {
            const u = r.range(2, 30),
              v = r.range(4, 80);
            square(g, x + v, y + u, r.range(35, 160), r.range(0.5, 1.5), n % 2 ? '#84371317' : '#fff6cd1c');
          }
          if (r.is(0.36)) {
            ellipse(g, x + 105, y + 20, 10, 2.7, '#8642223a');
            ellipse(g, x + 105, y + 20, 5, 1.8, '#86422225');
          }
          square(g, x, y, 245, 1.5, '#fff0cf55');
        }
      }
    }
    if (key === 'home') rug(g, 469, 352, 590, 320, '#34716a', '#efdbac');
    if (key === 'bedroom') rug(g, 490, 352, 580, 370, '#af5839', '#efd3a1');
    if (key === 'office') rug(g, 520, 350, 736, 408, '#476880', '#ddcea1');
    if (key === 'workshop') {
      square(g, 0, 140, 1024, 8, '#efbf49');
      square(g, 0, 548, 1024, 9, '#efbf49');
      for (let x = 0; x < 1024; x += 52)
        polygon(
          g,
          [
            [x, 124],
            [x + 18, 124],
            [x + 7, 139],
            [x - 11, 139],
          ],
          '#252e31',
        );
    }
    const start = key === 'shop' ? 650 : 340;
    for (let i = 0; i < 3; i++) {
      const x = start + i * 65;
      polygon(
        g,
        [
          [x, 46],
          [x + 59, 46],
          [x + 192, 408],
          [x + 178, 448],
        ],
        '#fff2a124',
      );
    }
    borders(g, 1024, 640);
    grain(g, r, 12000, true);
  }
  s.floor(g, 6.6, 4.2, 0.3);
}
export function wall(s, key) {
  const g = sheet(1024, 448),
    r = s.r;
  if (!g) return;
  const [a, b] = {
    home: ['#f8e5c0', '#dba976'],
    bedroom: ['#44918c', '#305959'],
    school: ['#ffe8ae', '#dcaa72'],
    office: ['#a7bcb2', '#8fa796'],
    clinic: ['#f6f8ea', '#b9ded5'],
    workshop: ['#a1adb0', '#797f80'],
    shop: ['#cf7552', '#8d573e'],
  }[key];
  square(g, 0, 0, 1024, 448, fade(g, 0, 0, 0, 448, a, b));
  if (key === 'shop' || key === 'workshop') {
    for (let j = 0; j < 24; j++)
      for (let i = -1; i < 23; i++) {
        const h = key === 'shop' ? 18 : 38,
          w = h * 2.6,
          x = i * w + ((j % 2) * w) / 2;
        square(
          g,
          x,
          j * h,
          w - 1,
          h - 2,
          key === 'shop'
            ? r.pick(['#f8c88042', '#f4c8986d', '#55131f26', '#edb49549'])
            : r.pick(['#23303b16', '#ffffff18']),
        );
        square(g, x, j * h, w - 2, 1, '#eee9e449');
      }
  }
  if (key === 'home') {
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 43; i++) {
        const x = i * 24 + 7,
          y = j * 24 + 155;
        square(g, x - 12, y - 12, 24, 24, '#e8cda0');
        square(g, x - 11, y - 11, 22, 22, '#ffebc7');
        for (const k of [0, 1, 2, 3]) {
          const a = (k * PI) / 2;
          ellipse(g, x + cos(a) * 6, y + sin(a) * 6, 3, 3, (i + j) % 2 ? '#1c6969' : '#376382');
        }
        ellipse(g, x, y, 4, 4, '#e48328');
      }
  }
  if (key === 'bedroom') {
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 23; i++) {
        const x = i * 48 + (j % 2) * 24,
          y = j * 40;
        polygon(
          g,
          [
            [x - 6, y],
            [x, y - 10],
            [x + 6, y],
            [x, y + 10],
          ],
          '#d0efcb20',
        );
      }
  }
  square(g, 0, 0, 1024, 448, fade(g, 0, 0, 120, 0, '#26122545', '#4a141900'));
  square(g, 0, 0, 1024, 448, fade(g, 0, 448, 0, 418, '#41231d66', '#41231d00'));
  grain(g, r, 17000);
  s.panel(g, 0, 1.39, -1.798, 6.6, 2.78);
}
function skyline(g, r, w = 512, h = 384, sunset = false, landmark = true) {
  square(g, 0, 0, w, h, fade(g, 0, 0, 0, h * 0.64, sunset ? '#f89257' : '#5da9ca', '#ffe1ae'));
  if (landmark) ellipse(g, w * 0.713, h * 0.285, w * 0.092, w * 0.092, '#ffecaa');
  for (let i = 0; i < 17; i++)
    ellipse(g, r.int(w), r.range(0.15, 0.43) * h, r.range(18, 72), r.range(3, 14), '#fff2ce70');
  for (let i = 0; i < 38; i++) {
    const x = r.int(w),
      y = h * r.range(0.41, 0.7);
    square(g, x, y, r.range(21, 54), h, r.pick(['#899b9b', '#b2b1a0', '#e3c69b', '#b49b85']));
    for (let s = 0; s < 3; s++)
      for (let j = 0; j < 6; j++) square(g, x + 5 + s * 6, y + 6 + j * 8, 3, 5, '#3f617a87');
  }
  if (landmark) {
    const x = w * 0.344,
      y = h * 0.292;
    square(g, x - 6, y, 12, h, '#6f7977');
    square(g, x - 8, y, 4, h, '#ca9575');
    square(g, x - 2, y - 63, 3, 70, '#485565');
    for (const [d, t, c] of [
      [-12, 24, '#536169'],
      [-8, 28, '#344857'],
      [-4, 28, '#c68a5e'],
      [0, 28, '#293d48'],
      [6, 24, '#49586a'],
      [11, 20, '#625d56'],
      [16, 14, '#665b51'],
    ])
      square(g, x - t, y + d, t * 2, 6, c);
  }
  for (let n = 0; n < 70; n++)
    ellipse(
      g,
      r.range(-16, w + 20),
      h * r.range(0.67, 1.05),
      r.range(30, 88),
      r.range(24, 60),
      r.pick(['#6d9253', '#5c8948', '#4e8059', '#a6b65c', '#37684a']),
    );
}
export function windowPane(s, x, y, w, h) {
  const g = sheet(512, 384);
  if (g) {
    skyline(g, s.r, 512, 384, false, w > 1.125 && (x < 0 || x > 0.5));
    polygon(
      g,
      [
        [124, 0],
        [195, 0],
        [36, 384],
        [-35, 384],
      ],
      '#ffffff30',
    );
    polygon(
      g,
      [
        [208, 0],
        [224, 0],
        [65, 384],
        [49, 384],
      ],
      '#ffffff28',
    );
    s.panel(g, x, y, -1.78, w, h, 0, 0, true);
  }
  for (const t of [-1, 1]) {
    s.box(x + (t * w) / 2, y, -1.73, 0.075, h + 0.105, 0.094, '#f5eada');
    s.box(x, y + (t * h) / 2, -1.73, w + 0.12, 0.065, 0.113, '#fff0d6');
  }
  s.box(x, y, -1.738, 0.037, h, 0.06, '#fdf5da');
  s.box(x, y + h * 0.1, -1.739, w, 0.033, 0.062, '#ffefce');
  s.box(x, y - h / 2 - 0.035, -1.69, w + 0.2, 0.069, 0.24, '#e2b875');
  for (let i = 0; i < 4; i++) s.box(x, y + h / 2 - 0.05 - i * 0.04, -1.673, w, 0.035, 0.054, '#fff6d9', 0, -0.35);
}
export function picture(s, x, y, w, h, kind = 'sun') {
  const g = sheet(512, 384);
  if (!g) return;
  const dark = kind === 'board' || kind === 'menu';
  s.box(x, y, -1.747, w + 0.1, h + 0.1, 0.074, dark ? '#a66d43' : '#724332');
  s.box(x, y, -1.709, w + 0.035, h + 0.035, 0.012, dark ? '#f0cf91' : '#fff5df');
  if (kind === 'sun') skyline(g, s.r, 512, 384, true);
  if (kind === 'menu' || kind === 'board') {
    square(g, 0, 0, 512, 384, '#264848');
    for (let k = 0; k < 300; k++)
      ellipse(g, s.r.int(512), s.r.int(384), s.r.range(10, 47), s.r.range(1, 12), '#ecf0e406');
    g.textAlign = 'center';
    g.fillStyle = '#fff7d8';
    g.font = 'italic bold 49px Georgia,serif';
    g.fillText(kind === 'menu' ? 'Café del Sol' : 'A   B   C     D   E   F', 256, 72);
    square(g, 50, 99, 412, 3, '#eab569');
    g.font = 'italic 39px Georgia,serif';
    if (kind === 'menu') {
      g.fillText('Café de olla     3', 256, 160);
      g.fillText('Horchata     4', 256, 218);
      g.fillText('Pan dulce     2', 256, 278);
      g.fillStyle = '#f9bc61';
      g.fillText('★    ★    ★', 256, 349);
    } else {
      g.fillText('6 × 4 = 24', 166, 183);
      g.fillText('9 + 7 = 16', 158, 266);
      g.strokeStyle = '#edc174';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(305, 274);
      g.lineTo(404, 139);
      g.lineTo(454, 274);
      g.closePath();
      g.stroke();
      g.fillText('A', 400, 135);
      g.fillText('B', 303, 310);
      g.fillText('C', 452, 310);
      for (let i = 0; i < 6; i++) ellipse(g, 68 + i * 40, 326, 10, 13, i % 2 ? '#d96542' : '#93c76c');
    }
  } else if (kind === 'eyes') {
    square(g, 0, 0, 512, 384, '#fdf8e9');
    g.textAlign = 'center';
    g.fillStyle = '#1b342f';
    for (let i = 0; i < 6; i++) {
      g.font = 'bold ' + (80 - 11 * i) + 'px sans-serif';
      g.fillText(['E', 'F  P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P'][i], 256, 87 + i * 73 - i * i * 4);
    }
    square(g, 80, 340, 170, 18, '#4d916c');
    square(g, 262, 340, 170, 18, '#b8543d');
  } else if (kind === 'map') {
    square(g, 0, 0, 512, 384, '#97c8d2');
    for (let i = 0; i < 8; i++) square(g, 0, i * 48, 512, 1, '#e8f4da');
    for (let i = 0; i < 11; i++) square(g, i * 48, 0, 1, 384, '#dfe7de');
    for (const [x, y, rx, ry] of [
      [80, 121, 90, 42],
      [140, 223, 29, 70],
      [300, 196, 56, 68],
      [332, 99, 137, 36],
      [439, 264, 40, 30],
    ]) {
      for (let i = 0; i < 13; i++)
        ellipse(
          g,
          x + s.r.range(-rx * 0.7, rx * 0.7),
          y + s.r.range(-ry * 0.64, ry * 0.6),
          rx * 0.45,
          ry * 0.47,
          s.r.pick(['#7a9e50', '#8aa85b', '#b1ba5e']),
        );
    }
  }
  grain(g, s.r, 3400, true);
  s.panel(g, x, y, -1.7, w, h);
}
