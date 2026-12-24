// A timeout, seen from the seat you bought. The camera and people belong to this scene only.
// Like a courtroom, this goes up over the current location. Nothing is added to the street.
import { G, S } from '../../engine/core.js';
import { Cam } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { CrowdView } from '../../combat/view.js';
import { howMany, looks } from '../../people/throng.js';
import { rng } from '../../people/rng.js';
import { alone } from './sets.js';
import { THREE, bench } from './bench.js';
import { css } from './ui.js';
import { arenaSeats, rise, rows, tread, stands, pitch, timeoutScore } from './seats.js';

const teal = '#006c72', ink = '#122839', gold = '#f5b453', paper = '#fff5e4';
const views = { floor: [3, 1.58, 8.9, 1, 1.65, -4], middle: [-3, 5.3, 14.3, 0, 1.25, -2], upper: [0, 10.6, 20, 0, 1, -1] };
css(`
#bench.arena{cursor:auto}
#bench.arena .out{display:none}
#bench.arena .top{width:96%;left:50%;align-items:center;transform:translateX(-50%)}
#bench.arena .top b{background:#0c2131ef;border-bottom:3px solid #efaf53;font-variant-numeric:tabular-nums;font-size:clamp(15px,2.6vw,21px)}
#bench.arena .top span{background:#0c2131ef;font-size:14px}
#bench.arena .btm{width:max-content;max-width:96vw;justify-content:center;gap:5px}
#bench.arena .btm button{background:#102638f5;color:#fff5e4;border-color:#8ca6ad;font-size:clamp(14px,2.5vw,16px)}
#bench.arena .btm button:first-child{background:#006c72;border-color:#71ddd6}
@media(max-width:510px){#bench.arena .btm button{padding:7px 10px}}
`);

function painted(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = G.low ? 2 : 8;
  return map;
}

function hardwood(c) {
  const r = rng(210, 'boards');
  c.scale(64, 64);
  c.translate(16, 9);
  c.fillStyle = ink;
  c.fillRect(-16, -9, 32, 18);
  c.save();
  c.beginPath();
  c.rect(-14, -7.5, 28, 15);
  c.clip();
  c.fillStyle = '#d79b62';
  c.fillRect(-14, -7.5, 28, 15);
  for (let y = -7.5; y < 7.5; y += .19) {
    for (let x = -17 + r() * 3; x < 14; x += 3) {
      c.fillStyle = r.pick(['#e5b678', '#edc38d', '#dba66e', '#e9be84', '#e6b782']);
      c.fillRect(x, y, 2.986, .178);
    }
  }
  c.restore();
  c.strokeStyle = paper; c.lineWidth = .066;
  c.strokeRect(-14, -7.5, 28, 15);
  c.beginPath(); c.moveTo(0, -7.5); c.lineTo(0, 7.5); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const s of [-1, 1]) {
    c.save();
    if (s < 0) c.rotate(Math.PI);
    c.fillStyle = teal; c.fillRect(-14, -2.42, 5.8, 4.84);
    c.strokeRect(-14, -2.42, 5.8, 4.84);
    c.beginPath(); c.arc(-8.2, 0, 1.8, 0, 2 * Math.PI); c.stroke();
    c.beginPath(); c.moveTo(-14, -6.7); c.lineTo(-11.6, -6.7);
    c.arc(-12.45, 0, 6.75, -1.44, 1.44); c.lineTo(-14, 6.7); c.stroke();
    c.beginPath(); c.arc(-12.45, 0, 1.22, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.translate(-15, 0); c.rotate(-Math.PI / 2);
    c.fillStyle = paper; c.font = '900 1px sans-serif'; c.fillText('SAN ANTONIO', 0, 0);
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, 1.84, 0, Math.PI * 2);
  c.fillStyle = ink; c.fill(); c.lineWidth = .11; c.stroke();
  c.fillStyle = paper; c.font = '900 .65px sans-serif'; c.fillText('DROVERS', 0, 0);
  c.fillStyle = gold; c.font = '800 .42px sans-serif'; c.fillText('2 1 0', 0, .56);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const { x, z } = huddle(side, i);
    const shade = c.createRadialGradient(x, z, 0, x, z, .56);
    shade.addColorStop(0, 'rgba(45,16,5,.55)'); shade.addColorStop(1, 'rgba(45,16,5,0)');
    c.fillStyle = shade; c.fillRect(x - .56, z - .56, 1.12, 1.12);
  }
}

function huddle(side, i) {
  const a = i * Math.PI / 3;
  return { x: side * 5.2 + Math.sin(a) * 1.14, z: -4.2 - Math.cos(a) * 1.14, yaw: -a };
}

function build(b, seats, resources) {
  const create = (geometry, material, x, y, z, rx = 0) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z); m.rotation.x = rx;
    m.userData.noShade = 1;
    b.inner.add(m);
    resources.push(m);
    return m;
  };
  const plane = (w, h, map, y, z, flat = false) => create(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, fog: false }), 0, y, z, flat ? -Math.PI / 2 : 0);
  create(new THREE.BoxGeometry(58, 30, 55), new THREE.MeshBasicMaterial({ color: 0x02050b, side: THREE.BackSide, fog: false }), 0, 14.9, 0);
  plane(32, 18, painted(2048, 1152, hardwood), 0, 0, true);
  const ribbon = painted(2048, 96, c => {
    c.fillStyle = teal; c.fillRect(0, 0, 2048, 96);
    c.fillStyle = gold; c.fillRect(0, 0, 2048, 6); c.fillRect(0, 90, 2048, 6);
    c.fillStyle = paper; c.textAlign = 'center'; c.font = '900 64px sans-serif';
    for (const i of [1, 3, 5, 7]) c.fillText('DROVERS', i * 256, 72);
  });
  plane(35, 1.4, ribbon, 5.55, -17.35);
  // Tiers, stairs, padded seats and roof lights in one draw call.
  const parts = [];
  const box = (x, y, z, w, h, d, color, yaw = 0) => parts.push({ x, y, z, w, h, d, color, yaw });
  box(0, -.11, 0, 56, .2, 52, 0x080e16);
  for (const bank of stands) {
    const { x, z, yaw, cols } = bank, c = Math.cos(yaw), s = Math.sin(yaw);
    const at = (u, height, v, w, h, d, color) => box(x + c * u + s * v, height, z - s * u + c * v, w, h, d, color, yaw);
    for (let r = 0; r < rows; r++) {
      const h = .22 + rise * r, v = .23 - r * tread;
      at(0, h / 2, v, cols * pitch + .2, h, tread, 0x0f1927);
      for (const side of [-1, 1]) {
        const u = side * (cols === 48 ? 14 : 8) * pitch;
        at(u, h + .01, v, 1.25, .02, tread, 0x313d4b);
        at(u, h + .015, v + .45, 1.25, .04, .05, 0xeda746);
      }
    }
    at(0, 5.8, -6.73, cols * pitch + .2, 4.7, .2, 0x09121d);
    for (let i = -3; i <= 3; i++) at(i * cols * pitch / 7.4, 7.25, -6.34, 1.87, .24, .42, 0xffedc1);
  }
  for (const q of seats) {
    const s = Math.sin(q.yaw), c = Math.cos(q.yaw);
    box(q.x, q.y + .38, q.z, .55, .11, .41, 0x1d3046, q.yaw);
    box(q.x - .19 * s, q.y + .67, q.z - .19 * c, .55, .6, .08, 0x152940, q.yaw);
  }
  for (const side of [-1, 1]) {
    const x = 12.86 * side;
    b.prop('basketball_hoop', x, 0, { yaw: -side * Math.PI / 2, scale: 1.22, shadow: 0 });
    box(14.8 * side, .72, 0, 1.26, 1.44, 1.12, 0x052c35);
    box(14 * side, 2.3, 0, 2.16, .17, .22, 0x0c1721);
    box(14.8 * side, 1.72, 0, .23, 1.17, .23, 0x0c1721);
  }
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial({ fog: false }), parts.length);
  const o = new THREE.Object3D(), color = new THREE.Color();
  for (const [i, p] of parts.entries()) {
    o.position.set(p.x, p.y, p.z); o.rotation.y = p.yaw; o.scale.set(p.w, p.h, p.d); o.updateMatrix();
    m.setMatrixAt(i, o.matrix); m.setColorAt(i, color.set(p.color));
  }
  m.userData.noShade = 1;
  b.inner.add(m);
  resources.push(m);
}

// Share the motion texture with the street, but use a separate batch so no bystanders leak into the arena.
let batch;
function spectators(b, seats, day) {
  const view = batch ||= new CrowdView({ cap: 768, live: 1 });
  view.mat.uniforms.uSunCol = { value: new THREE.Color(1.1, 1.05, .97) };
  view.mat.uniforms.uCharShade = { value: new THREE.Color(.81, .83, .89) };
  b.inner.add(view.group);
  const cast = [];
  for (const q of seats) if (q.filled) {
    const f = looks(q.h, { kids: 0 });
    if (q.h % 5 < 2) Object.assign(f.L, { top: q.h & 8 ? 0x16858a : 0xf4efdf, top2: 0x142a39, tp: 11 });
    view.look(cast.length, f.L);
    const up = q.h % 11 === 0;
    const step = up ? .39 : .045;
    cast.push({ ...q, x: q.x + step * Math.sin(q.yaw), z: q.z + step * Math.cos(q.yaw),
      clip: up ? 'cheer' : q.h % 13 ? 'sit' : 'sitphone', body: f.body, scale: f.tall, lod: G.low || q.y > 1.4 ? 2 : 1 });
  }
  // Two five-player huddles with a coach in each gap.
  const r = rng(S.seed, 'timeout', day);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const coach = i === 0, h = r.int(1e8), color = side < 0 ? 0x008b93 : 0xe85d39;
    const L = looks(h, { kids: 0 }).L;
    view.look(cast.length, { ...L, top: coach ? 0x283143 : color, top2: 0xfdf6e8, tp: coach ? 4 : 11, pants: coach ? 0x283143 : color, shoes: 0xfafafa });
    cast.push({ ...huddle(side, i), y: 0, h,
      clip: coach ? 'talk' : i % 2 ? 'hips' : 'idle2', body: coach ? 'm_suit' : i % 2 ? 'm_tee2' : 'm_big', lod: G.low ? 1 : 0, scale: coach ? 1 : r.range(1.07, 1.16) });
  }
  b.tick(() => {
    view.begin();
    for (const [i, q] of cast.entries()) {
      const anim = view.at[q.clip], at = (b.t * (.88 + .024 * (q.h % 12)) / anim.dur + (q.h % 257) / 257) % 1 * anim.n;
      const k = Math.floor(at);
      view.put(q.body, q.lod, q.x, q.y, q.z, q.yaw, anim.at + k, anim.at + (k + 1) % anim.n, at - k, i, 0, 0, 0, 0, q.scale, 0, 1, 0);
    }
    view.end();
  });
}

export async function timeout(who, game, tier) {
  if (who !== 'you' || !game.home) return null;
  const score = timeoutScore(game);
  const b = await bench({ title: 'Drovers ' + score.us + '   ·   ' + game.vs + ' ' + score.them,
    table: null, at: { x: P.x, y: P.y, z: P.z, yaw: 0 }, kinds: ['basketball_hoop'] });
  try {
    alone(b);
    b.el.classList.add('arena');
    b.hint('4th quarter · ' + score.clock + ' · Timeout');
    const [x, y, z, a, h, d] = views[tier] || views.middle;
    b.reaim = () => Cam.mode('bench', { at: { x: P.x + x, y: P.y + y, z: P.z + z }, to: { x: P.x + a, y: P.y + h, z: P.z + d } });
    b.reaim();
    const seats = arenaSeats(S.seed, game.day, howMany());
    const resources = [];
    const stop = b.stop;
    b.stop = () => {
      if (b.gone) return;
      batch?.group.removeFromParent();
      for (const m of resources) { m.dispose?.(); m.material.map?.dispose(); m.geometry.dispose(); }
      stop();
    };
    build(b, seats, resources);
    spectators(b, seats, game.day);
    b.buttons(['Stand up', 'Sit on your hands', 'Look at the floor'].map((t, i) => ({ t, fn: () => b.end(i + 1) })));
    return await b.done || 2;
  } finally { if (!b.gone) b.end(0); }
}
