// One repeat of the block is instanced at either side of the action. Moving
// all tiles together keeps the wheels, lane markers and passing windows in sync.
import * as T from '../../engine/three.js';
import { sheet } from './placesKit.js';

const iron = '#26454b',
  cream = '#f4e2bb',
  brick = '#bc532f',
  teal = '#197670';
const block = 10.8;
function pavement(s, flight) {
  const g = sheet(1080, 800),
    r = s.r;
  if (g) {
    const f = g.createLinearGradient(0, 0, 0, 800);
    f.addColorStop(0, '#364552');
    f.addColorStop(0.5, '#606269');
    f.addColorStop(1, '#4c5658');
    g.fillStyle = f;
    g.fillRect(0, 0, 1080, 800);
    g.fillStyle = flight ? '#ebede6' : '#edcc66';
    if (flight) {
      for (const y of [126, 620]) g.fillRect(0, y, 1080, 12);
      for (const x of [93, 633]) g.fillRect(x, 389, 278, 12);
    } else {
      g.fillRect(0, 410, 1080, 5);
      g.fillRect(0, 421, 1080, 5);
      g.fillStyle = '#f1eacc';
      for (const y of [112, 617]) for (let x = 48; x < 1080; x += 270) g.fillRect(x, y, 152, 5);
      // Sandstone sidewalk with a painted curb.
      g.fillStyle = '#66543f';
      g.fillRect(0, 0, 1080, 101);
      for (let i = 0; i < 20; i++) {
        g.fillStyle = r.pick(['#e1c79b', '#d6bc94', '#d9c199']);
        g.fillRect(i * 54, 0, 53, 79);
        g.fillStyle = i % 6 === 3 ? '#e9954f' : '#ba7552';
        g.fillRect(i * 54, 80, 53, 16);
      }
      const shade = g.createLinearGradient(0, 0, 0, 83);
      shade.addColorStop(0, '#40212e77');
      shade.addColorStop(1, '#38192900');
      g.fillStyle = shade;
      g.fillRect(0, 0, 1080, 84);
    }
    for (let k = 0; k < 23000; k++) {
      g.fillStyle = r.is(0.49) ? '#fff9d61c' : '#18172c29';
      g.fillRect(r.int(1080), r.int(800), r.range(1, 5), r.range(1, 2.7));
    }
    for (let k = 0; k < 96; k++) {
      g.fillStyle = '#3025381a';
      g.fillRect(r.int(1020), r.range(142, 500), r.range(30, 126), r.range(0.5, 4));
    }
  }
  s.floor(g, block, 8, 0.95);
  s.box(0, -0.091, 0.95, block, 0.14, 8.01, '#545051');
}

function facade(s, x, base, trim) {
  const { box, rod, oval } = s;
  const z = -3.016;
  box(x, 1.567, z - 1.066, 3.59, 3.204, 2.107, base);
  box(x, 0.212, z, 3.581, 0.414, 0.117, trim);
  box(x, 3.102, z, 3.65, 0.14, 0.34, cream);
  box(x, 2.541, z, 3.6, 0.066, 0.286, trim);
  for (const side of [-1, 1]) {
    box(x + 1.699 * side, 1.46, z, 0.146, 2.986, 0.164, cream);
    box(x + 1.699 * side, 2.842, z, 0.212, 0.229, 0.202, trim);
  }
  box(x - 0.933, 1.073, z, 0.883, 2.15, 0.104, cream);
  box(x - 0.933, 1.026, z + 0.068, 0.767, 2.052, 0.063, trim);
  box(x - 0.933, 1.326, z + 0.108, 0.636, 1.149, 0.055, iron);
  box(x - 0.934, 0.42, z + 0.117, 0.597, 0.49, 0.067, base);
  oval(x - 0.654, 0.795, z + 0.169, 0.071, 0.076, 0.107, '#f6ae5a');
  const u = x + 0.539;
  box(u, 1.247, z, 1.761, 1.571, 0.154, cream);
  box(u, 1.254, z + 0.082, 1.612, 1.437, 0.041, iron);
  for (let i = -1; i <= 1; i++) {
    const a = u + 0.523 * i;
    box(a, 1.254, z + 0.123, 0.489, 1.418, 0.021, '#49817d');
    box(a, 1.252, z + 0.14, 0.124, 1.407, 0.008, '#649799', 0, 0, -0.212);
    box(a, 1.682, z + 0.149, 0.521, 0.037, 0.033, cream);
    box(a, 1.14, z + 0.143, 0.507, 0.039, 0.098, iron);
    for (let j = 0; j < 2; j++) {
      const h = s.r.range(0.126, 0.331);
      box(a - 0.098 + j * 0.197, 1.161 + h / 2, z + 0.151, 0.166, h, 0.039, s.r.pick(s.colors));
    }
  }
  // Striped canvas sunshades and a wrought iron support.
  for (let j = 0; j < 15; j++) {
    const v = x + (j - 7) * 0.215,
      c = j % 2 === 0 ? trim : cream;
    box(v, 2.247, z + 0.323, 0.215, 0.056, 0.814, c, 0, 0.433);
    box(v, 2.027, z + 0.677, 0.215, 0.127, 0.072, c);
    oval(v, 1.964, z + 0.68, 0.215, 0.121, 0.063, c, 0, 0, 0, 7);
  }
  for (const side of [-1, 1]) rod(x + 1.425 * side, 1.788, z, x + 1.425 * side, 2.04, z + 0.664, 0.016, iron, 6);
}
function shops(s) {
  const { cone, box, rod, oval } = s;
  facade(s, -3.6, '#fab958', '#137067');
  facade(s, 0, '#6fab97', brick);
  facade(s, 3.6, '#d86f4c', '#314b63');
  const x = -1.824,
    z = -2.285;
  s.shade(x, z, 0.399, 0.281);
  cone(x, 0.228, z, 0.08, 0.129, 0.459, iron);
  rod(x, 0, z, x, 2.192, z, 0.034, iron);
  cone(x, 2.136, z, 0.16, 0.061, 0.141, iron);
  oval(x, 2.341, z, 0.347, 0.354, 0.347, 'bulb');
  cone(x, 2.541, z, 0.027, 0.189, 0.157, iron);
  box(x, 1.847, z, 0.962, 0.262, 0.059, cream);
  const sign = sheet(384, 104);
  if (sign) {
    sign.fillStyle = teal;
    sign.fillRect(0, 0, 384, 104);
    sign.textAlign = 'center';
    sign.font = 'bold 53px sans-serif';
    sign.fillStyle = '#fff5ce';
    sign.fillText('HOUSTON ST', 192, 72);
    s.panel(sign, x, 1.847, z + 0.038, 0.921, 0.221);
  }
  s.plant(-3.416, 0, -2.62, 0.872, '#ae592f', 'cactus');
  s.plant(1.803, 0, -2.463, 1.244, '#c07542', 'flowers');
  s.plant(4.883, 0, -2.482, 1.173, '#8d4d38');
  // Fire hydrant.
  for (const [y, h, d, c] of [
    [0.037, 0.071, 0.169, iron],
    [0.291, 0.516, 0.116, brick],
    [0.526, 0.066, 0.155, brick],
  ]) {
    cone(2.984, y, -2.249, d, d, h, c);
  }
  oval(2.984, 0.567, -2.249, 0.244, 0.172, 0.246, '#ed822c');
  rod(2.817, 0.369, -2.249, 3.151, 0.369, -2.249, 0.069, '#ed822c');
}

function runway(s) {
  const { box, cone, rod } = s;
  box(0, -0.089, -5.547, block, 0.16, 5.066, '#9ba659');
  for (let k = -4; k <= 4; k++) {
    const x = 1.2 * k;
    box(x, 0.058, -2.989, 0.163, 0.116, 0.144, '#dd923c');
    box(x, 0.131, -2.989, 0.094, 0.046, 0.094, 'bulb');
    rod(x, 0, -4.313, x, 0.709, -4.313, 0.024, iron);
  }
  for (let y = 0.21; y < 0.803; y += 0.247) box(0, y, -4.313, block, 0.025, 0.024, '#8f8a79');
  for (const x of [-3.502, 0.35]) {
    box(x, 0.783, -6.761, 3.656, 1.583, 1.991, '#929d9c');
    box(x, 1.616, -6.756, 3.792, 0.144, 2.117, '#e3cfac');
    box(x, 0.65, -5.747, 2.908, 1.246, 0.05, '#4b666c');
    for (let i = -6; i <= 6; i++) box(x + i * 0.213, 0.617, -5.709, 0.016, 1.152, 0.044, '#a8a89c');
    box(x, 1.409, -5.731, 3.744, 0.128, 0.167, brick);
  }
  cone(3.834, 1.168, -6.455, 0.334, 0.414, 2.351, '#cebfa2', 8);
  cone(3.834, 2.352, -6.455, 0.755, 0.428, 0.431, '#646b69', 8);
  cone(3.834, 2.73, -6.455, 0.779, 0.736, 0.396, iron, 8);
  cone(3.834, 2.959, -6.455, 0.503, 0.829, 0.134, '#e7d4b3', 8);
  rod(3.834, 2.92, -6.455, 3.834, 3.568, -6.455, 0.022, iron, 6);
}
export function roadway(s, flight) {
  pavement(s, flight);
  if (flight) runway(s);
  else shops(s);
  const root = s.finish(),
    transform = new T.Matrix4();
  for (const mesh of [...root.children]) {
    const tiles = new T.InstancedMesh(mesh.geometry, mesh.material, 5);
    mesh.updateMatrix();
    for (let i = 0; i < 5; i++) {
      transform.makeTranslation((i - 2) * block, 0, 0).multiply(mesh.matrix);
      tiles.setMatrixAt(i, transform);
    }
    root.remove(mesh);
    root.add(tiles);
  }
  root.userData.travel = (kind, t) => {
    root.position.x =
      kind === 'drive' || kind === 'pilot' ? block / 2 - ((block / 2 + t * (flight ? 4.15 : 2.047)) % block) : 0;
  };
  return root;
}
