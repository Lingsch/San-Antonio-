import * as THREE from '../../engine/three.js';
import { U } from '../../engine/wf/js/toon.js';
import { makePlace } from './places.js';
import { company } from './company.js';

// The close camera stays available on phones and when the city is offline.
export function studio(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: true, powerPreference: 'low-power' });
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(34, 1, 0.06, 80);
  const cast = company(),
    rooms = new Map();
  const light = new THREE.DirectionalLight(0xffedd8, 1.7),
    sky = new THREE.HemisphereLight(0xfffaea, 0xffebd7, 1.85);
  light.position.set(2, 6, 3);
  scene.add(light, sky, cast.root);
  scene.background = new THREE.Color(0xa5dcd7);
  let room,
    key,
    kind = 'idle',
    width,
    height,
    age = 20,
    t = 0,
    drag = null,
    yaw = 0.395,
    taller = 0,
    zoom = 1,
    loaded = 0;
  canvas.addEventListener('pointerdown', (e) => {
    drag = [e.clientX, e.clientY, yaw, taller];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    yaw = THREE.MathUtils.clamp(drag[2] + (drag[0] - e.clientX) * 0.006, -0.38, 0.94);
    taller = THREE.MathUtils.clamp(drag[3] + (e.clientY - drag[1]) * 0.005, -0.2, 0.37);
  });
  canvas.addEventListener('lostpointercapture', () => (drag = null));
  canvas.addEventListener('dblclick', () => {
    zoom = zoom === 1 ? 1.32 : 1;
    yaw = 0.395;
    taller = 0;
  });
  async function set(data) {
    const n = ++loaded;
    await cast.set(data);
    if (n !== loaded) return;
    key = data.job.kind === 'pilot' ? 'airfield' : data.job.place;
    kind = data.job.kind;
    age = data.lead.age;
    room?.removeFromParent();
    if (!rooms.has(key)) rooms.set(key, makePlace(key));
    room = rooms.get(key);
    scene.add(room);
    t = 0;
    draw(0, data.minute);
  }
  function draw(dt, minute) {
    if (!room || !canvas.clientWidth || !canvas.clientHeight) return;
    t += dt;
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8, Math.sqrt(1400000 / (width * height))));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    const night = THREE.MathUtils.clamp(Math.abs(minute / 60 - 13) - 5, 0, 2) / 2;
    room.userData.daylight?.(night, minute);
    room.userData.travel?.(kind, t);
    scene.background.setHex(0xb2dfde).lerp(new THREE.Color(0x394e66), night * 0.84);
    sky.color.setHex(0xfffaea).lerp(new THREE.Color(0x87afda), night * 0.78);
    light.color.setHex(0xffedd8).lerp(new THREE.Color(0xffbc80), night * 0.66);
    sky.intensity = 1.93 - night * 0.36;
    cast.root.position.set(0, 0, 0);
    cast.root.rotation.y = 0;
    const moving = ['walk', 'jog', 'cycle'].includes(kind);
    if (moving) {
      const a = t * (kind === 'walk' ? 0.82 : 1.42) - 0.7;
      cast.root.position.set(1.69 * Math.sin(a), 0, 0.92 * Math.cos(a) + 0.14);
      cast.root.rotation.y = Math.atan2(1.69 * Math.cos(a), -0.92 * Math.sin(a)) - (kind === 'cycle' ? 1.68 : 0.15);
    }
    const size = age < 4 ? 0.82 : age < 13 ? 0.89 : 1;
    const close = kind === 'sleep' || kind === 'play' || kind === 'exercise' || kind === 'swim';
    const dist = (Math.max(5.76, 6.8 / Math.max(0.67, camera.aspect)) * size) / zoom;
    const x = cast.root.position.x * 0.68,
      z = cast.root.position.z * 0.72;
    const center = close ? 0.59 : kind === 'baby' ? 1.05 : 0.91 * size;
    const a = yaw + 0.026 * Math.sin(t * 0.29),
      pitch = (close ? 0.508 : 0.352) + taller;
    camera.position.set(
      x + Math.sin(a) * Math.cos(pitch) * dist,
      center + Math.sin(pitch) * dist,
      z + Math.cos(a) * Math.cos(pitch) * dist,
    );
    camera.lookAt(x, center, z);
    U.uCamPos.value.copy(camera.position);
    U.uTime.value += dt;
    cast.tick(dt, t);
    renderer.render(scene, camera);
  }
  return { set, draw };
}
