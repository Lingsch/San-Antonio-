// Starts everything: the picture, the city, you in it, and the clock. A game calls start({ ... }) once and builds on what it gets back.
import * as THREE from './three.js';
import { Meter, G, S, X, Bus, runStep, runFrame, onFrame, onStep, fail, clamp, lerp, wrapA, setState } from './core.js';
import { FLAGS } from './flags.js';
import { City, Ents, Slider, Save, Act, Cam, Input } from './contracts.js';
import * as SM from './citymat.js';
import { bakeMaterials, paintLeaves } from './bake.js';
import { openStream, follow, settled, landSquares, patch, Stream, Squares, setWorld } from './stream.js';
import { loadCity, openCity, K } from './city.js';
import { light, lightAgain, Shadow } from './light.js';
import { Sky } from './sky.js';
import { startInput, inputDone, pictureDone, In } from './input.js';
import { cam } from './cam.js';
import { P, teleport, setBody } from './walk.js';
import { U } from './wf/js/toon.js';
import { UI } from './ui.js';
import { openFar, farBusy, farTick } from './far.js';
import './presets.js';
import { Doors } from './doors.js';
import './cars.js';
import './glow.js';
import './craft.js';
import './under.js';
import './weather.js';
import { Work, work, bite } from './work.js';
import './map.js';
import { putCars } from './save.js';
import { startNoise } from './noise.js';
import { Traffic } from './traffic.js';
import './faraway.js';
import './inner.js';
import './speed.js';
import './citylights.js';
import './trail.js';
import './thumbs.js';
import './home.js';
import { warm } from './warm.js';
import { Cars } from './contracts.js';
import './mats.js';
import { loadParts, Parts } from './parts.js';
G.eye = { x: 0, y: 2, z: 0 }; G.org = { x: 0, z: 0 }; G.built = 0; Bus.on('square', () => { G.built++; }); Bus.on('gone', () => { G.built++; });
const grp = n => { const g = new THREE.Group(); g.name = n; return g; };
export async function start(o = {}) {
  if (o.signs === undefined && /\/twooneoh\//.test(location.pathname)) o.signs = '../people/firms.js'; const cv = o.canvas || document.querySelector('canvas'), low = !!o.low || /iPhone|iPad|Android/i.test(navigator.userAgent); G.low = low; UI.load('Waking up', .02);
  const R = G.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !G.noAA, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: !!o.test }); R.info.autoReset = true; R.setClearColor(0x9fc4e6, 1); G.scene = new THREE.Scene(); G.root = grp('root'); G.scene.add(G.root); for (const n of ['near', 'props', 'still', 'moving', 'fx']) { G[n] = grp(n); G.root.add(G[n]); } G.near.matrixAutoUpdate = false; G.props.matrixAutoUpdate = false;
  G.scene.add(G.props); G.cam = new THREE.PerspectiveCamera(62, 1, .16, 9000); G.root.add(G.cam); const size = () => { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, G.maxDpr || 2) * (G.scaleBy || 1)); R.setSize(w, h, false); cv.style.width = '100%'; cv.style.height = '100%'; G.cam.aspect = w / h; G.cam.updateProjectionMatrix(); X.sized?.(w, h); }; addEventListener('resize', size); X.resize = size; X.presetNow?.(); size();
  const parts = loadParts(); UI.load('Mixing asphalt', .06); await tick(); const T = SM.CU, ts = o.tex || (low ? 512 : 1024), b = bakeMaterials(R, ts, low ? 256 : Math.min(512, ts), o.paint ?? 1); T.uAlb.value = b.alb; T.uNrm.value = b.nrm; T.uNoise.value = b.noise; T.uLeaf.value = X.slim(paintLeaves(low ? 1024 : 2048));
  UI.load('Fetching the map of San Antonio', .12); const [sa, ba, la] = await loadCity(n => UI.load('Fetching the map of San Antonio', .12 + .4 * Math.min(1, n / 16.4e6))); UI.load('Unfolding the map', .55); Bus.emit('fetched', 1); await tick(); const w = openStream(sa.slice(0), ba.slice(0), { signs: o.signs, shells: FLAGS.art && FLAGS.shells, rooms: FLAGS.rooms, past: o.past ?? 1, stage: o.stage || 0, sign: low ? 1024 : 2048 }, la && la.slice(0)); if (o.oneWorker === undefined) o.oneWorker = low; const fa = o.oneWorker ? null : sa.slice(0), fb = o.oneWorker ? null : ba.slice(0), fc = o.oneWorker ? null : la && la.slice(0); await openCity(sa, ba, la, o.signs); await w;
  if (!S.players) { setState({ v: 1, seed: o.seed ?? 210, clock: o.clock ?? 9 * 60 + 20, players: [{ id: 'you', name: 'You', hp: 100, inv: {} }], opts: { ...(S.opts || {}) } }); Bus.emit('fresh', S); }
  await parts; startInput(cv); UI.start(); const at = o.at || { x: S.players[0].x ?? -34, z: S.players[0].z ?? 40, yaw: S.players[0].yaw ?? 2.4 }; UI.load('Walking the streets', .66); await arrive(at.x, at.z, at.yaw, n => UI.load('Walking the streets', .66 + .3 * n)); openFar(fa, fb, o, fc); setBody(o.look, o.wear); wake(); await warm(n => UI.load('Mixing the last colors', .96 + .03 * n)); UI.load('Here we are', 1); if (o.keep) G.hold = true; else UI.loaded(); G.ready = true; startNoise(); window.READY = 1; Bus.emit('ready', G); if (!o.still) loop(); return { G, S, X, City, P, cam };
}
const tick = () => new Promise(r => setTimeout(r, 0));
// go somewhere and wait until the ground is there. The running loop looks there too meanwhile (a title camera somewhere else would throw the new squares away again) and draws nothing: that time goes into loading
let going = null; onFrame(() => { if (going) { G.eye.x = going.x; G.eye.z = going.z; G.eye.y = X.hill(going.x, going.z) + 2; } }, 31);
// o.quick: don't wait for the rooms (a title picture)
// One stream follows one position. Interleaving two distant trips causes each to
// discard the other's outstanding squares, even when the worker answers promptly.
// Give each call its own turn, including the room pass, and release it on errors.
let tail = null;
export async function arrive(x, z, yaw, on, o) {
  const prev = tail;
  let release;
  const turn = tail = new Promise(resolve => { release = resolve; });
  if (prev) await prev;
  going = { x, z };
  try {
    shift(x, z); G.eye.x = x; G.eye.z = z; G.eye.y = X.hill(x, z) + 2;
    const t = performance.now();
    let warned = false;
    do {
      follow(x, z); landSquares(12); patch();
      on?.(clamp(Squares.size / (Math.PI * Stream.near ** 2), 0, 1));
      await tick();
      if (!warned && !settled() && performance.now() - t > 8000) {
        warned = true;
        console.warn('Slow arrival', x, z, JSON.stringify(Stream.pending()));
      }
    } while (!settled() && performance.now() - t < 60000);
    teleport(x, z, yaw); lightAgain();
    if (!o?.quick) await hurry();
  } finally {
    going = null;
    if (tail === turn) tail = null;
    release();
  }
}
// what else has to stand before anybody looks: X.hurry holds functions (ms) => still busy? (the rooms of the house you are in)
async function hurry(most = 12000) { if (!G.ready || !X.hurry) return; const t = performance.now(); let n = 0; G.eye.x = P.x; G.eye.z = P.z; G.eye.y = P.y + 1.7; for (;;) { let more = false; bite(20); for (const f of X.hurry) try { if (f(30)) more = true; } catch (e) { fail('hurry', e); } if (!more && ++n > 1 || performance.now() - t > most) return; await tick(); } }
// you and your cars the way the save has them
function wake() { putCars(); const p = S.players?.[0]; if (!p) return; if (p.y !== undefined && Math.abs(p.y - P.y) < 60 && Math.hypot(p.x - P.x, p.z - P.z) < 2) { P.y = P.py = p.y + .02; } if (p.car && Cars.get(p.car)) Cars.enter('you', p.car, p.seat || 0); }
// the running city once more from S (after a save is loaded)
X.again = async () => { G.menuRuns = false; const m = G.menu; G.menu = 'loading'; if (P.car) Cars.leave('you', true); for (const c of Cars.all()) Cars.remove(c.id); Traffic.clear?.(); setWorld({}); Bus.emit('loaded', S); const p = S.players[0]; await arrive(p.x ?? P.x, p.z ?? P.z, p.yaw ?? P.yaw); wake(); G.menu = m === 'loading' ? null : m; Bus.emit('again', S); };
X.drawNow = () => draw();
X.moved = () => { shift(P.x, P.z); lightAgain(); };
// the moving origin: everything hangs in G.root at its true place on the map, and G.root is moved so that you are never far from 0, 0
export function shift(x, z) { const ox = Math.round(x / 512) * 512, oz = Math.round(z / 512) * 512; if (ox === G.org.x && oz === G.org.z && G.shifted) return; G.shifted = true; G.org.x = ox; G.org.z = oz; G.root.position.set(-ox, 0, -oz); G.root.updateMatrix(); SM.CU.uOrg.value.set(ox, 0, oz); G.root.updateMatrixWorld(true); lightAgain(); X.refill?.(); Bus.emit('origin', G.org); }
// ---------- the clock ----------
export const Time = { rate: 1, step: 1 / 30, acc: 0, scale: 1 };      // rate: game minutes for every real 2 seconds at 1 (a 48-minute day)
Slider.add({ id: 'day', group: 'World', name: 'Minutes in a day', min: 12, max: 240, step: 6, value: 48 });
let lastHour = -1, lastDay = -1; onStep(dt => { if (G.menu || !S.clock && S.clock !== 0) return; S.clock += dt * 1440 / ((Slider.get('day') || 48) * 60) * Time.rate; const h = Math.floor(S.clock / 60), d = Math.floor(S.clock / 1440); if (h !== lastHour) { if (lastHour >= 0) Bus.emit('hour', h % 24); lastHour = h; } if (d !== lastDay) { if (lastDay >= 0) Bus.emit('day', d + 1); lastDay = d; } }, 5);
// nothing may ever be nowhere: a place that is not a number would make every loop over the map endless and take the whole page down. Whatever got lost goes back to where it last was
const good = { x: 0, y: 0, z: 0 }; let goodT = 0; onStep(dt => { const c = P.car, ok = v => Math.abs(v) < 1e5; if (c && !(ok(c.x) && ok(c.y) && ok(c.z) && Number.isFinite(c.yaw + c.vx + c.vz))) { fail('lost', Error('the car you sit in is nowhere: ' + c.model)); Cars.leave('you', true); Cars.remove(c.id); P.x = P.y = P.z = NaN; } if (ok(P.x) && ok(P.y) && ok(P.z)) { if ((goodT -= dt) < 0) { goodT = 1; good.x = P.x; good.y = P.y; good.z = P.z; } } else { fail('lost', Error('you were nowhere')); teleport(good.x, good.z, Number.isFinite(P.yaw) ? P.yaw : 0); P.vx = P.vz = P.vy = 0; } if (!Number.isFinite(cam.yaw)) cam.yaw = 0; if (!Number.isFinite(cam.pitch)) cam.pitch = .1; for (const q of Cars.all()) if (!(ok(q.x) && ok(q.y) && ok(q.z))) { fail('lost', Error('a car was nowhere: ' + q.model)); Cars.remove(q.id); } }, 98);
let was = 0; const stat = G.stat = { fps: 60, ms: 16, draw: 0, tri: 0, cpu: 0 };
// keep: the game has more to load. Nothing runs and nothing is drawn behind the loading screen until it calls UI.loaded(): a busy picture loop makes every import wait
{ const l = UI.loaded; UI.loaded = () => { G.hold = false; was = performance.now(); l.call(UI); }; }
function loop() { requestAnimationFrame(loop); if (G.hold) return; const now = performance.now(); if (G.capFps && now - was < 1000 / G.capFps - 2) return; const dt = clamp((now - was) / 1000, .001, .1); was = now; stat.ms += (dt * 1000 - stat.ms) * .06; stat.fps = 1000 / stat.ms; frame(dt); }
export function frame(dt) {
  const t0 = performance.now(); G.dt = dt; G.time += dt; if (!G.menu || G.menuRuns) { Time.acc += dt * Time.scale; let n = 0; while (Time.acc >= Time.step && n++ < 5) { Time.acc -= Time.step; for (const e of Ents.all.values()) { e.px = e.x; e.py = e.y; e.pz = e.z; e.pyaw = e.yaw; } runStep(Time.step); inputDone(); } if (n >= 5) Time.acc = 0; }
  const a = G.menu ? 1 : clamp(Time.acc / Time.step, 0, 1); for (const e of Ents.all.values()) if (e.obj && !e.manual && e.px !== undefined) { e.obj.position.set(lerp(e.px, e.x, a), lerp(e.py, e.y, a), lerp(e.pz, e.z, a)); e.obj.rotation.y = e.pyaw + wrapA(e.yaw - e.pyaw) * a; }
  G.inFrame = true; runFrame(dt, a); G.inFrame = false; if (!(Math.abs(G.eye.x) < 1e5 && Math.abs(G.eye.y) < 1e5 && Math.abs(G.eye.z) < 1e5)) { fail('lost', Error('the camera was nowhere' + (cam.scene ? ' (in a scene: ' + JSON.stringify(cam.scene).slice(0, 200) + ')' : ''))); G.eye.x = P.x; G.eye.y = P.y + 1.7; G.eye.z = P.z; G.cam.position.set(G.eye.x, G.eye.y, G.eye.z); G.cam.quaternion.set(0, 0, 0, 1); } pictureDone(!!G.menu && !G.menuRuns); if (going) shift(going.x, going.z); else shift(P.x, P.z); const v = P.car ? 14 : 2, dx = Math.sin(cam.yaw), dz = Math.cos(cam.yaw); { const t = Meter.on ? performance.now() : 0; if (going) follow(going.x, going.z); else follow(G.eye.x, G.eye.z, dx, dz); if (t) Meter.note('(which squares)', performance.now() - t); } { const t = Meter.on ? performance.now() : 0; if (!going || !G.ready) draw(); if (t) { Meter.note('(drawing)', performance.now() - t); Meter.picture(performance.now() - t0); } } stat.cpu += (performance.now() - t0 - stat.cpu) * .06;
}
export function draw() { const R = G.renderer; G.cam.updateMatrixWorld(true); U.uCamPos.value.setFromMatrixPosition(G.cam.matrixWorld); light(); X.before?.(); R.setRenderTarget(null); R.render(G.scene, G.cam); stat.draw = R.info.render.calls; stat.tri = R.info.render.triangles; }
// for tests: go(x, z, yaw, hour) then look at the picture
// runs the world on without drawing it (tests): seconds, and what to do before every step
function sim(sec, fn) { const n = Math.round(sec / Time.step); for (let i = 0; i < n; i++) { fn?.(i); G.time += Time.step; for (const e of Ents.all.values()) { e.px = e.x; e.py = e.y; e.pz = e.z; e.pyaw = e.yaw; } runStep(Time.step); inputDone(); } G.eye.x = P.x; G.eye.z = P.z; return n; }
window.sa = { ...(window.sa || {}), Meter, Work, work, bite, Parts, UI, sim, Cars, Traffic, Doors, farBusy, G, S, X, City, P, cam, Sky, Stream, Squares, Shadow, Time, Slider, Save, Act, Cam, Input, In, Ents, frame, draw, arrive, teleport, get K() { return K; }, async go(x, z, yaw = 0, o = {}) { if (o.hour !== undefined) S.clock = Math.floor(S.clock / 1440) * 1440 + o.hour * 60; await arrive(x, z, yaw); cam.pitch = o.pitch ?? .12; if (o.dist) { cam.want = cam.d = o.dist; } if (o.far) { const t = performance.now(); while (farBusy() && performance.now() - t < o.far * 1000) { farTick(); await new Promise(r => setTimeout(r, 30)); } } for (let i = 0; i < (o.n || 6); i++) { frame(1 / 30); landSquares(20); } return [stat.draw, stat.tri, Squares.size]; } };
