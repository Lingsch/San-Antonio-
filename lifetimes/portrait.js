import { rng } from '../people/rng.js';

// Layered portraits. People keep their own face through each life stage.
export function portrait(face, sex, age = 22) {
  const r = rng(face, sex, 'portrait'),
    girl = sex === 'f',
    baby = age < 3;
  const skin = r.pick(['#efb68c', '#c67c4e', '#894932', '#e19b68', '#f6c7a4', '#ad6745', '#9a5438']);
  const shirt = r.pick(['#156964', '#d25832', '#315b80', '#edaa33', '#813e56', '#347d72']);
  const hair =
    age > 70
      ? '#ebe4d6'
      : age > 54
        ? '#89857b'
        : r.pick(['#392428', '#27242a', '#80422b', '#442828', '#362421', '#bb6932', '#241d22']);
  const bg = r.pick(['#ffe6a6', '#b4dfca', '#ffbf89', '#c2d9eb', '#f9d7bc']);
  const style = r.int(4),
    glasses = r.is(0.24) || age > 58,
    beard = r.is(0.36);
  const w = r.among(26, 31),
    iris = r.pick(['#352224', '#243c38', '#573229']);
  let p = '<svg viewBox="0 0 100 100" aria-hidden="true" class="face" xmlns="http://www.w3.org/2000/svg">';
  const path = (d, fill, stroke = '', s = 2, opacity = 1) => {
    p +=
      '<path d="' +
      d +
      '" fill="' +
      fill +
      '" stroke="' +
      (stroke || 'none') +
      '" stroke-width="' +
      s +
      '" stroke-linecap="round" stroke-linejoin="round" opacity="' +
      opacity +
      '"/>';
  };
  const oval = (x, y, rx, ry, fill, o = 1) => {
    p +=
      '<ellipse cx="' +
      x +
      '" cy="' +
      y +
      '" rx="' +
      rx +
      '" ry="' +
      ry +
      '" fill="' +
      fill +
      '" opacity="' +
      o +
      '"/>';
  };
  const line = (d, c = '#5c3429', w = 2) => path(d, 'none', c, w);
  oval(50, 50, 50, 50, bg);
  if (!baby && girl) {
    if (style === 2) oval(49, 17, 21, 16, hair);
    path('M14 80 Q13 9 49 11 Q91 8 86 81 Q58 97 14 80', hair);
  }
  path('M8 106 Q15 77 43 77 L57 77 Q88 79 92 106', shirt);
  path('M35 79 Q49 101 65 79 L55 74 H44Z', '#fff1d5');
  path('M40 67 L40 80 Q50 90 60 80 L60 67Z', skin);
  oval(50, 74, 10, 5, '#77372c', 0.26);
  if (age < 13) p += '<g transform="translate(-3 -1) scale(1.06)">';
  const y = baby ? 51 : 46;
  for (const x of [50 - w, 50 + w]) oval(x, 52, 6, 8, skin);
  oval(50, y, baby ? 31 : w, baby ? 28 : 33, skin);
  if (!baby) {
    if (style === 0 || (girl && style === 3))
      path('M18 47 Q8 11 46 9 Q86 5 82 48 L73 37 Q61 36 52 23 Q44 37 26 36 L20 49Z', hair);
    else if (style === 1) {
      for (let i = -3; i < 4; i++) oval(50 + i * 9, 18 + 1.9 * i * i, 10, 12, hair);
    } else if (style === 2) path('M19 46 Q14 14 44 12 Q62 11 73 6 Q88 12 80 44 L73 30 Q48 39 29 30Z', hair);
    else path('M19 47 Q10 13 48 12 Q88 10 80 47 L73 29 Q49 20 28 30Z', hair);
  } else line('M46 27 C40 15 62 16 55 25 Q50 29 50 22', hair, 3);
  for (const x of [37, 63]) {
    oval(x, 59, 6, 3, '#d05b43', 0.29);
    oval(x, 50, baby ? 3.9 : 3.2, 4.4, iris);
    oval(x + 1, 48.5, 1, 1, 'white');
    if (!baby) line('M' + (x - 5) + ' 42q5 -3 10 0', hair, 2.4);
    if (age > 48) line('M' + (x - 4) + ' 56q4 2 8 0', '#885338', 1);
  }
  if (!girl && age >= 21 && beard)
    path('M23 51 Q31 70 39 62 Q50 57 61 62 Q70 70 77 51 Q75 81 50 81 Q24 80 23 51', hair, '', 0, 0.85);
  if (glasses && age >= 8) {
    for (const x of [37, 63])
      p += '<circle cx="' + x + '" cy="50" r="10" fill="none" stroke="#263b39" stroke-width="2.5"/>';
    line('M47 49q3 -3 6 0M27 49l-5 -2M73 49l5 -2', '#263b39', 2.5);
  }
  path('M50 51l-3 6 5 1', 'none', '#6b3523', 1.5, 0.55);
  path('M42 63 Q50 67 58 63 Q50 76 42 63', '#763735');
  path('M44 64 Q50 66 56 64 Q50 69 44 64', '#fff3d9');
  if (age < 13) p += '</g>';
  return p + '</svg>';
}
