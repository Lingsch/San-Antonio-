// The city and these cutaways use the same metre scale and Three instance.
// Bake directional colour and ambient occlusion into one mesh per room, with
// separate paint layers for the floor, wall murals and windows. No extra lights.
import * as T from '../../engine/three.js';
import { rng } from '../../people/rng.js';

const { PI, cos, sin, max, min } = Math;
const shapes = new Map();
function shape(key, build) {
  if (!shapes.has(key)) shapes.set(key, build());
  return shapes.get(key);
}
const white = '#fffaf0';
const wood = '#975b37';
const colors = ['#a84431', '#13706e', '#d39c42', '#2b575b', '#d96746', '#e5c77a', '#6c8050', '#754142'];

export function sheet(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d');
}

export function studio(key) {
  const r = rng(44129, key, 'woodwork');
  const root = new T.Group();
  root.name = 'Two-One-Oh · ' + key;
  const outside = ['garden', 'park', 'street', 'airfield'].includes(key);
  const daylight = [];
  function tint(mesh, window = false) {
    const color = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material).color;
    const [red, green, blue] = window
      ? [0.938, 0.879, 0.715]
      : outside
        ? [0.768, 0.652, 0.452]
        : [0.076, 0.227, 0.364];
    daylight.push((t) => color.setRGB(1 - t * red, 1 - t * green, 1 - t * blue));
    root.add(mesh);
  }
  root.userData.daylight = (t, minute) => {
    for (const adjust of daylight) adjust(t, minute);
  };
  const pos = [],
    col = [],
    ix = [],
    lit = [];
  const M = new T.Matrix4(),
    N = new T.Matrix3(),
    v = new T.Vector3(),
    d = new T.Vector3(),
    location = new T.Vector3(),
    eul = new T.Euler(),
    quat = new T.Quaternion(),
    dims = new T.Vector3(),
    paint = new T.Color();
  // (x,y,z) is the centre. Colours stay reproducible at any quality setting.
  function put(geo, c, x, y, z, w, h, a, rx = 0, ry = 0, rz = 0) {
    const bulb = c === 'bulb';
    if (bulb) c = '#fff3ae';
    const p = geo.attributes.position,
      n = geo.attributes.normal;
    const first = pos.length / 3;
    eul.set(rx, ry, rz, 'YXZ');
    M.compose(location.set(x, y, z), quat.setFromEuler(eul), dims.set(w, h, a));
    N.getNormalMatrix(M);
    // The shared engine disables colour management. Supply linear values to
    // this pass explicitly, so the paint and its canvas swatches agree.
    paint.set(c).convertSRGBToLinear();
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(M);
      d.fromBufferAttribute(n, j).applyMatrix3(N).normalize();
      pos.push(v.x, v.y, v.z);
      const direct = max(0, -0.4 * d.x + 0.81 * d.y + 0.43 * d.z);
      const ao = min(1, 0.67 + max(0, v.y) * 1.94) * (outside ? 1 : min(1, 0.75 + max(0, v.z + 1.82) * 1.3));
      const light = (0.73 + 0.25 * d.y + 0.42 * direct + 0.12 * d.z - 0.067 * d.x) * ao;
      col.push(paint.r * light, paint.g * light * (0.99 + 0.01 * d.y), paint.b * light * (1 - 0.056 * direct));
    }
    const index = bulb ? lit : ix;
    if (geo.index) {
      for (const i of geo.index.array) index.push(i + first);
    } else for (let i = 0; i < p.count; i++) index.push(i + first);
  }
  const box = (x, y, z, w, h, a, c, ry = 0, rx = 0, rz = 0) =>
    put(
      shape('box', () => new T.BoxGeometry()),
      c,
      x,
      y,
      z,
      w,
      h,
      a,
      rx,
      ry,
      rz,
    );
  const oval = (x, y, z, w, h, a, c, ry = 0, rx = 0, rz = 0, detail = 10) =>
    put(
      shape('orb' + detail, () => new T.SphereGeometry(0.5, detail, Math.ceil(detail * 0.6))),
      c,
      x,
      y,
      z,
      w,
      h,
      a,
      rx,
      ry,
      rz,
    );
  const cone = (x, y, z, top, base, h, c, n = 12, rx = 0, rz = 0) => {
    const ratio = Math.round((100 * top) / base) / 100;
    put(
      shape('cone' + ratio + ':' + n, () => new T.CylinderGeometry(ratio, 1, 1, n)),
      c,
      x,
      y,
      z,
      base,
      h,
      base,
      rx,
      0,
      rz,
    );
  };
  function rod(x, y, z, X, Y, Z, radius, c, n = 8) {
    const dx = X - x,
      dy = Y - y,
      dz = Z - z;
    const l = Math.hypot(dx, dy, dz);
    if (l < 1e-6) return;
    // local +y rotates onto the requested span
    const azimuth = Math.atan2(dx, dz),
      tilt = Math.acos(max(-1, min(1, dy / l)));
    put(
      shape('cyl' + n, () => new T.CylinderGeometry(1, 1, 1, n)),
      c,
      (x + X) / 2,
      (y + Y) / 2,
      (z + Z) / 2,
      radius,
      l,
      radius,
      tilt,
      azimuth,
    );
  }
  function panel(ctx, x, y, z, w, h, ry = 0, rx = 0, window = false) {
    if (!ctx) return;
    const texture = new T.CanvasTexture(ctx.canvas);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture }));
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, 0, 'YXZ');
    tint(mesh, window);
  }
  let surface, a, b, step;
  function floor(ctx, width, length, centerZ) {
    surface = ctx;
    if (!ctx) return;
    panel(ctx, 0, 0, centerZ, width, length, 0, -PI / 2);
    a = width / 2;
    b = length / 2 - centerZ;
    step = ctx.canvas.width / width;
    ctx.setTransform(step, 0, 0, ctx.canvas.height / length, step * a, (b * ctx.canvas.height) / length);
  }
  function shade(x, z, w, l, opacity = 0.42, rotate = 0) {
    if (!surface) return;
    const g = surface;
    g.save();
    g.translate(x, z);
    g.rotate(rotate);
    g.scale(w, l);
    const s = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    s.addColorStop(0, 'rgba(39,25,33,' + opacity + ')');
    s.addColorStop(0.46, 'rgba(48,25,23,' + opacity * 0.76 + ')');
    s.addColorStop(1, 'rgba(55,32,23,0)');
    g.fillStyle = s;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  function finish() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute(
      'color',
      new T.Uint8BufferAttribute(
        col.map((x) => Math.round(min(1, max(0, x)) * 255)),
        3,
        true,
      ),
    );
    const matte = new T.MeshBasicMaterial({ vertexColors: true });
    let mat = matte;
    if (lit.length) {
      mat = [matte, new T.MeshBasicMaterial({ vertexColors: true })];
      geo.addGroup(0, ix.length, 0);
      geo.addGroup(ix.length, lit.length, 1);
    }
    geo.setIndex(ix.concat(lit));
    const mesh = new T.Mesh(geo, mat);
    tint(mesh);
    return root;
  }

  function plant(x, y, z, s = 1, pot = '#c66737', type = 'fern') {
    if (y === 0) shade(x, z, 0.34 * s, 0.31 * s);
    cone(x, y + 0.135 * s, z, s * 0.166, s * 0.122, s * 0.27, pot);
    cone(x, y + 0.252 * s, z, s * 0.179, s * 0.173, s * 0.055, pot);
    cone(x, y + 0.2 * s, z, s * 0.16, s * 0.157, s * 0.021, '#f1c078');
    cone(x, y + 0.282 * s, z, s * 0.154, s * 0.154, s * 0.012, '#513629');
    if (type === 'cactus') {
      cone(x, y + 0.5 * s, z, 0.097 * s, 0.079 * s, 0.41 * s, '#39834d');
      oval(x, y + 0.69 * s, z, 0.196 * s, 0.18 * s, 0.196 * s, '#489055');
      for (const side of [-1, 1]) {
        const u = x + side * 0.17 * s,
          high = side < 0 ? 0.56 : 0.66;
        rod(x, y + 0.44 * s, z, u, y + 0.47 * s, z, 0.044 * s, '#428b53');
        rod(u, y + 0.47 * s, z, u, y + high * s, z, 0.045 * s, '#519b58');
        oval(u, y + high * s, z, 0.094 * s, 0.08 * s, 0.094 * s, '#67ae55');
      }
      oval(x, y + 0.78 * s, z, 0.085 * s, 0.079 * s, 0.085 * s, '#ec6954');
      return;
    }
    const flower = type === 'flowers';
    for (let i = 0; i < (flower ? 12 : 15); i++) {
      const az = 2.4 * i;
      const tilt = (flower ? 0.09 : 0.32) + i * 0.073;
      const h = y + 0.28 * s,
        w = s * (flower ? 0.24 : r.range(0.43, 0.75)),
        u = s * (flower ? 0.23 : 0.27) * sin(tilt);
      const x0 = x + sin(az) * u,
        z0 = z + cos(az) * u;
      const green = r.pick(['#41815b', '#659845', '#7fa844', '#387456', '#256548']);
      oval(x0, h + w * 0.43 * cos(tilt), z0, s * 0.128, w, s * 0.054, green, az, tilt, 0, 6);
      if (flower) {
        const hh = h + s * r.range(0.22, 0.43);
        rod(x, h, z, x0, hh, z0, 0.009 * s, green, 5);
        oval(
          x0,
          hh,
          z0,
          s * 0.135,
          s * 0.105,
          s * 0.14,
          r.pick(['#fa7c23', '#fec745', '#e04b34', '#ffae39']),
          0,
          0,
          0,
          7,
        );
      }
    }
  }
  function books(x, y, z, length, tall = 0.25) {
    for (let u = 0.035; u < length - 0.035; ) {
      const w = r.range(0.033, 0.068),
        h = tall * r.range(0.76, 1.07),
        a = 0.18 * r.range(0.86, 1.04);
      const where = x - length / 2 + u;
      box(where, y + h / 2, z, w, h, a, r.pick(colors));
      box(where, y + h * 0.76, z + a / 2, w * 0.73, 0.009, 0.004, '#e7c98d');
      u += w + 0.005;
    }
  }
  function shelf(x, z, w = 1, h = 2.1, c = wood) {
    const step = (h - 0.1) / 6;
    shade(x, z + 0.07, w * 0.84, 0.41);
    box(x, h / 2, z - 0.144, w, h, 0.028, '#4b342c');
    for (const side of [-1, 1]) box(x + (side * (w - 0.04)) / 2, h / 2, z, 0.04, h, 0.32, c);
    for (let i = 0; i < 7; i++) {
      const y = 0.08 + i * step;
      box(x, y, z, w, 0.04, 0.35, c);
      if ([0, 1, 2, 4].includes(i)) books(x, y + 0.021, z + 0.032, w - 0.128, step * 0.84);
    }
    for (let k = 0; k < 3; k++) {
      box(x + w * 0.18, 0.13 + step * 3 + 0.05 * k, z, 0.26, 0.044, 0.182, colors[k]);
      box(x + w * 0.18, 0.13 + step * 3 + 0.05 * k, z + 0.005, 0.26, 0.034, 0.182, '#e8d4af');
    }
    plant(x - w * 0.22, 0.1 + 3 * step, z + 0.02, step * 1.093, '#eda83d', 'cactus');
    plant(x + w * 0.24, 0.1 + 5 * step, z + 0.02, step * 0.807, '#508e79');
    for (let k = 0; k < 2; k++) box(x - w * 0.25 + k * 0.086, 0.218 + 5 * step, z, 0.08, 0.23, 0.214, colors[k + 2]);
  }
  function mug(x, y, z, c) {
    cone(x, y + 0.052, z, 0.051, 0.046, 0.104, c, 14);
    cone(x, y + 0.105, z, 0.042, 0.042, 0.005, '#573320');
    oval(x + 0.051, y + 0.063, z, 0.06, 0.066, 0.026, c);
  }
  function clock(x, y, z) {
    cone(x, y, z, 0.214, 0.214, 0.062, '#273f41', 32, PI / 2);
    cone(x, y, z + 0.032, 0.183, 0.183, 0.02, white, 32, PI / 2);
    for (let i = 0; i < 12; i++) {
      const a = (PI * i) / 6;
      box(x + 0.155 * sin(a), y + 0.155 * cos(a), z + 0.044, 0.012, 0.024, 0.007, '#344141', 0, 0, -a);
    }
    function hand(length, width, period, depth) {
      const geo = shape('hand' + period, () => new T.BoxGeometry(width, length, 0.01).translate(0, length / 2, 0));
      const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color('#26353a').convertSRGBToLinear() }));
      mesh.position.set(x, y, z + depth);
      root.add(mesh);
      daylight.push((t, minute = 610) => {
        mesh.rotation.z = (-2 * PI * minute) / period;
      });
    }
    hand(0.139, 0.014, 60, 0.054);
    hand(0.096, 0.022, 720, 0.065);
    oval(x, y, z + 0.059, 0.032, 0.032, 0.015, '#cb4b29');
  }
  return { box, oval, cone, rod, panel, floor, shade, plant, books, shelf, mug, clock, finish, r, colors };
}
