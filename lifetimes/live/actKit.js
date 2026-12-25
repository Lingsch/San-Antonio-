import * as T from '../../engine/three.js';
import { mergeGeometries } from '../../engine/wf/js/gltf/BufferGeometryUtils.js';

// Small, paintable action sets. All pieces under the same pivot become a
// single vertex-colored mesh. No texture downloads or growing material cache.
export const ink = 0x263740,
  pine = 0x1b6457,
  tan = 0xb47242,
  dark = 0x734126,
  gold = 0xf4ab32,
  white = 0xfff2d2,
  blue = 0x346893,
  green = 0x72a84d,
  rust = 0xc24929,
  brass = 0xcc823b,
  steel = 0xbecbcb,
  slate = 0x607680,
  peach = 0xf2bd79;
export const tau = 2 * Math.PI;
const up = new T.Vector3(0, 1, 0);
export function kit(scene, scale = 1) {
  const pieces = new Map(),
    hands = new Set(),
    anim = [],
    placed = [],
    mats = new Set(),
    geos = [];
  function pivot(x = 0, y = 0, z = 0, parent = root) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    pieces.set(g, []);
    return g;
  }
  const root = pivot(0, 0, 0, scene);
  root.name = 'Life action';
  root.scale.setScalar(scale);
  function piece(geo, color, x, y, z, w, h, d, parent, rotation) {
    if (geo.index) {
      const raw = geo;
      geo = raw.toNonIndexed();
      raw.dispose();
    }
    geo.deleteAttribute('uv');
    geo.scale(w, h, d);
    if (rotation)
      geo.applyQuaternion(
        rotation.isQuaternion ? rotation : new T.Quaternion().setFromEuler(new T.Euler(...rotation)),
      );
    geo.translate(x, y, z);
    const count = geo.attributes.position.count,
      c = new T.Color(color);
    const colors = new Float32Array(count * 3);
    for (let n = 0; n < count; n++) c.toArray(colors, n * 3);
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    pieces.get(parent || root).push(geo);
  }
  const box = (col, x, y, z, w, h, d, parent, rot) => piece(new T.BoxGeometry(), col, x, y, z, w, h, d, parent, rot);
  const oval = (col, x, y, z, w, h, d, parent, rot) =>
    piece(new T.SphereGeometry(0.5, 12, 8), col, x, y, z, w, h, d, parent, rot);
  const cyl = (col, x, y, z, r, h, parent, rot, bottom = 1) =>
    piece(new T.CylinderGeometry(1, bottom, 1, 16), col, x, y, z, r, h, r, parent, rot);
  const hoop = (col, x, y, z, r, width, parent, rot) =>
    piece(new T.TorusGeometry(r, width, 6, 22), col, x, y, z, 1, 1, 1, parent, rot);
  const rod = (col, a, b, r, parent) => {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      diff = end.clone().sub(start),
      mid = start.lerp(end, 0.5);
    cyl(
      col,
      mid.x,
      mid.y,
      mid.z,
      r,
      diff.length(),
      parent,
      new T.Quaternion().setFromUnitVectors(up, diff.normalize()),
    );
  };
  function animating(fn) {
    anim.push(fn);
  }
  function contact(x, z, w, d) {
    for (let j = 0; j < 2; j++) {
      const geo = new T.CircleGeometry(0.5, 22);
      geo.rotateX(-Math.PI / 2);
      const mesh = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ color: 0x241d1d, transparent: true, opacity: 0.1 + j * 0.05, depthWrite: false }),
      );
      mesh.scale.set(w * (1 - j * 0.22), 1, d * (1 - j * 0.22));
      mesh.position.set(x, 0.009 + j * 0.001, z);
      root.add(mesh);
      placed.push(mesh);
    }
  }
  function ready() {
    const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    mats.add(mat);
    for (const [group, items] of pieces) {
      if (!items.length) continue;
      const geo = mergeGeometries(items, false);
      for (const child of items) child.dispose();
      const model = new T.Mesh(geo, mat);
      model.castShadow = true;
      model.receiveShadow = true;
      group.add(model);
      geos.push(geo);
    }
    pieces.clear();
  }
  const inv = new T.Matrix4(),
    tmp = new T.Vector3();
  function bind(actor, bone, g, offset = [0, -0.065, 0], turn) {
    const hand = actor?.m?.B?.[bone];
    if (!hand) return;
    hands.add(g);
    anim.push((t) => {
      hand.updateWorldMatrix(true, false);
      tmp.set(...offset).applyMatrix4(hand.matrixWorld);
      g.position.copy(tmp).applyMatrix4(inv);
      turn?.(g, t);
    });
  }
  return {
    held: (g) => hands.add(g),
    set handsVisible(value) {
      for (const g of hands) g.visible = value;
    },
    root,
    pivot,
    box,
    oval,
    cyl,
    hoop,
    rod,
    contact,
    bind,
    ready,
    animating,
    tick(elapsed) {
      root.updateWorldMatrix(true, false);
      inv.copy(root.matrixWorld).invert();
      for (const fn of anim) fn(elapsed);
    },
    dispose() {
      root.removeFromParent();
      for (const geo of geos) geo.dispose();
      for (const mat of mats) mat.dispose();
      for (const mesh of placed) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      anim.length = 0;
      geos.length = 0;
      placed.length = 0;
      mats.clear();
      hands.clear();
    },
  };
}
