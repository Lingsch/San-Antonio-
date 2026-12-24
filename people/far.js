// People further off. Close by everybody has a face and hands (engine/folk.js); from about 28 meters on they are figures from the crowd maker
// (combat/view.js), where everybody of one shape is drawn in one go, so a full street costs little. Same skin, hair and clothes, so nobody changes
// when they come closer. Needs an import map for 'three' on the page; without it everybody simply keeps the full body and fewer are out.
import * as THREE from '../engine/three.js';
import { G, X, fail } from '../engine/core.js';
import { U } from '../engine/wf/js/toon.js';
import { LUME } from '../engine/wf/js/glsl.js';
let V = null, clips = null, bodies = null, free = [], discs = null, nd = 0;
export const Far = { ready: false, drawn: 0, view: () => V };
// the crowd's own shader, lit by the engine: the same sun, shade, clouds, street lamps
export const LIGHT = { vert: 'uniform mat4 uShM0, uShM1, uShMD; uniform float uShOff; varying vec3 vS0, vS1, vSD;', vmain: '{ vec4 so = vec4(vW + vN * uShOff, 1.); vS0 = (uShM0 * so).xyz; vSD = (uShMD * so).xyz; vS1 = (uShM1 * vec4(vW + vN * uShOff * 5., 1.)).xyz; }', frag: '#define CHAR\nuniform sampler2D uNz;\n' + LUME };
const blob = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { k: { value: .42 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xz * 2.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float k; varying vec2 v; void main(){ float d = length(v); if (d > 1.) discard; gl_FragColor = vec4(.04, .05, .10, k * (1. - smoothstep(.25, 1., d))); }' });
Far.load = async (cap = 640) => { if (V) return true; try { const [view, body, rig] = await Promise.all([import('../combat/view.js'), import('../combat/body.js'), import('../combat/rig.js')]); view.setLight(LIGHT, U); clips = rig.CLIPS; bodies = body.BODIES; V = new view.CrowdView({ cap, live: 1, lod: [24, 50] }); free = Array.from({ length: cap }, (_, i) => cap - 1 - i); const g = Far.group = new THREE.Group(); g.name = 'far people'; g.userData.noShade = 1; V.group.traverse(o => { o.userData.noShade = 1; }); discs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blob(), cap); discs.frustumCulled = false; discs.userData.noShade = 1; discs.renderOrder = 2; discs.count = 0; g.add(V.group, discs); G.fx.add(g); Far.PACE = rig.PACE; Far.ready = true; } catch (e) { Far.why = e.message; if (G.test) console.log('far people: ' + e.message); } return Far.ready; };
// ---------- which figure ----------
const LONG = /buttonup|western|workshirt|longsleeve|blouse|sweater|guayabera|chefcoat|uniformshirt|camo|labcoat|jacket|hoodie|bomber|suitjacket|denimjacket/, DRESS = /dress/, SHORT = /shorts|skirt/, HATS = { cowboyhat: 'cowboy', strawhat: 'cowboy', sunhat: 'cowboy', cap: 'cap', patrolcap: 'cap', hardhat: 'hard', cookcap: 'chef', bandana: 'beanie', beanie: 'beanie' };
const CUTS = { crop: 'short', swept: 'side', quiff: 'side', mop: 'curly', spiky: 'short', curlshort: 'curly', lowtail: 'pony', longback: 'long', ridge: 'buzz', afro: 'curly', ropes: 'long', curls: 'curly', longhair: 'long', waves: 'long', ponytail: 'pony', bob: 'bob', halfup: 'long', bun: 'bun', lowbun: 'bun', curllong: 'curly', pixie: 'short', braided: 'pony', twinplaits: 'pony' };
const is = (w, re) => w && re.test(w.k);
export function figure(p, wear) {
  const f = p.sex === 'f', kid = p.age < 15, top = wear.over && !is(wear.over, /apron|vest|suspenders/) ? wear.over : wear.top, long = is(wear.top, LONG) || is(top, LONG), dress = is(wear.top, DRESS), short = is(wear.bottom, SHORT), hat = wear.hat && HATS[wear.hat.k.slice(5)], style = p.look?.styles?.[0], hair = hat ? 'buzz' : CUTS[style] || (f ? 'long' : 'thin'), ex = [];
  if (is(wear.over, /apron/)) ex.push('apron'); else if (is(wear.over, /hivis/)) ex.push('vest'); if (is(wear.face, /^wear_glasses/)) ex.push('glasses');
  const key = ['p', f ? 'f' : 'm', dress ? 'd' : short ? 's' : 'l', long ? 'l' : 't', hair, hat || '', ex.join('+'), kid ? 'k' : ''].join('_'); if (!bodies[key]) { const q = { untuck: 1, hair, kid: 1 }; if (f) q.f = 1; if (long) q.sleeve = .92; if (dress) q.dress = is(wear.top, /long/) ? .28 : .46; else if (short) q.shorts = .52; if (hat) q.hat = hat; if (ex.length) q.ex = ex; bodies[key] = q; }
  // far off, only the outline matters: fewer shapes, fewer draws
  const cut = ['long', 'pony', 'bob'].includes(hair) ? 'long' : 'short', k2 = ['q', f ? 'f' : 'm', dress ? 'd' : short ? 's' : 'l', cut].join('_'); if (!bodies[k2]) { const q = { untuck: 1, hair: cut, kid: 1 }; if (f) q.f = 1; if (dress) q.dress = .46; else if (short) q.shorts = .52; bodies[k2] = q; }
  const c = p.look?.col || {}, L = { skin: c.skin ?? 0xc98a5e, hair: c.hair ?? 0x241813, iris: c.iris ?? 0x3a302c, top: top?.c ?? 0x5a6472, tp: is(top, /western|guayabera/) ? 1 : is(top, /scrub/) ? 5 : is(top, /hoodie/) ? 6 : is(top, /camo/) ? 8 : is(top, /suitjacket/) ? 4 : is(top, /sundress/) ? 10 : is(top, /polo/) ? 13 : is(top, /buttonup|workshirt|blouse/) ? 1 : is(top, /jersey/) ? 11 : 0, top2: top?.c2 ?? 0xe8e0d0, pants: wear.bottom?.c ?? (dress ? c.skin : 0x34507a), lp: is(wear.bottom, /jeans/) ? 0 : is(wear.bottom, /camo/) ? 2 : is(wear.bottom, /track/) ? 3 : 1, shoes: wear.shoes?.c ?? 0x3a3230, acc: wear.over?.c ?? 0xd8a83a, hat: wear.hat?.c ?? 0x2a2c34, beard: p.look?.styles?.[1] ? 2 : 0, age: p.age > 62 ? .8 : p.age > 48 ? .4 : 0, lips: f ? 0xb0585a : 0xa0604e, lipk: f ? .7 : .35 };
  return { body: key, plain: k2, L, tall: (f && p.age > 14 ? 1.63 : 1.74) * (p.look?.h || 1) / 1.79, wide: 1 + (p.look?.body?.fat || 0) * .07 };
}
export function take(p, wear) { if (!V || !free.length) return null; const f = figure(p, wear); f.row = free.pop(); V.look(f.row, f.L); f.u = Math.random(); f.clip = 'idle'; return f; }
export function give(f) { if (f && f.row >= 0) { free.push(f.row); f.row = -1; } }
// ---------- one picture ----------
const m4 = new THREE.Matrix4();
export function begin() { if (!V) return; V.begin(); nd = 0; V.org.set(G.org.x, 0, G.org.z); Far.group.position.set(G.org.x, 0, G.org.z); }
// clip: a motion; rate 1 is its own speed
export function put(f, x, y, z, yaw, clip, rate, dt, d2, fade = 0) { const q = V.at[clip] || V.at.idle; if (f.clip !== clip) { f.clip = clip; } f.u = (f.u + dt * rate / q.dur) % 1; const lod = d2 > 2500 ? 2 : 1, k = f.u * q.n, b = Math.floor(k); V.put(lod === 2 ? f.plain : f.body, lod, x, y, z, yaw, q.at + Math.min(q.n - 1, b), q.at + (b + 1) % q.n, lod < 2 ? k - b : 0, f.row, 0, 0, 0, 0, f.tall, 0, f.wide, fade); if (d2 < 6400 && nd < discs.instanceMatrix.count) { m4.makeScale(.85, 1, .85).setPosition(x - G.org.x, y + .035, z - G.org.z); discs.setMatrixAt(nd++, m4); } }
export function end() { if (!V) return; V.end(); Far.drawn = V.drawn; discs.count = nd; discs.instanceMatrix.needsUpdate = true; discs.material.uniforms.k.value = .12 + .30 * (G.env?.sunny ?? 1); for (const o of V.group.children) o.userData.noShade = 1; }
// is there such a motion for people drawn from afar?
export const has = n => !!V?.at?.[n];
