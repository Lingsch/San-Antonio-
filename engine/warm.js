// Every shader is built before the curtain goes up, so that the first rain, car or living room does not stop the picture for a tenth of a second or more.
// Materials made later are built in the quiet moments after. X.warm = [{ mat, skin, inst }] adds special cases.
import * as THREE from './three.js';
import { MADE } from './wf/js/warmlist.js';
import { G, X, onFrame } from './core.js';
import { FLAGS } from './flags.js';
import { Folk } from './folk.js';
const done = new WeakSet(); let cam = null, scene = null, rt = null, geo3 = null, geo4 = null;
const geo = n => { const g = new THREE.BufferGeometry(), a = (k, s, C = Float32Array) => g.setAttribute(k, new THREE.BufferAttribute(new C(3 * s), s)); a('position', 3); a('normal', 3); a('uv', 2); a('color', n); a('skinIndex', 4, Uint16Array); a('skinWeight', 4); return g; };
function stand(m, skin, inst) { const g = m.defines && 'PILED' in m.defines || m.uniforms?.uSpan ? geo4 : geo3; let o; if (skin) { o = new THREE.SkinnedMesh(g, m); const b = new THREE.Bone(); o.add(b); o.bind(new THREE.Skeleton([b])); } else o = inst ? new THREE.InstancedMesh(g, m, 1) : new THREE.Mesh(g, m); o.frustumCulled = false; return o; }
const kind = m => { const d = m.defines || {}, v = m.vertexShader || ''; return { skin: 'CHAR' in d || /skinning_vertex|bindMatrix|USE_SKINNING/.test(v) && !/USE_INSTANCING/.test(v), inst: /instanceMatrix|USE_INSTANCING/.test(v) && !('CHAR' in d) }; };
function build(m, depth) { const k = kind(m), R = G.renderer, L = []; if (k.skin) L.push(stand(m, 1)); if (k.inst) L.push(stand(m, 0, 1)); L.push(stand(m)); for (const o of L) { scene.clear(); scene.add(o); const was = R.getRenderTarget(); if (depth) R.setRenderTarget(rt); try { R.compile(scene, cam); } catch (e) { /* it will be built when it is drawn */ } if (depth) R.setRenderTarget(was); scene.clear(); } done.add(m); m.userData.warmed = 1; }
// one of each kind that would only be made when the first room or person is
const rooms = async () => { if (!FLAGS.rooms) return; const { roomMat, liveMat } = await import('../things/view/mat.js'); for (const o of [{}, { far: 1 }, { glass: 1 }, { far: 1, glass: 1 }]) roomMat(o); liveMat({}); liveMat({ glass: 1 }); };
const folk = () => { if (!FLAGS.people || !Folk.make) return; const f = Folk.make('warm', { height: 1.7 }, {}); if (f?.root?.isObject3D) { start(); scene.add(f.root); G.renderer.compile(scene, cam); scene.remove(f.root); } f?.dispose?.(); };
const start = () => { if (scene) return; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(); rt = new THREE.WebGLRenderTarget(4, 4); geo3 = geo(3); geo4 = geo(4); };
const depths = () => { const s = new Set(X.depthMats || []); G.scene?.traverse(o => { const d = o.userData?.depth; if (d && d.isMaterial) s.add(d); }); return s; };
const left = () => { const D = depths(), l = []; for (const m of MADE) if (!done.has(m) && !m.userData.cold) l.push([m, D.has(m)]); return l; };
// all: build them all now, a few at a time so that the page breathes
export async function warm(on) { const R = G.renderer; if (!R) return; start(); for (const f of [...(X.prepare || []), rooms, folk]) try { await f(); } catch (e) { console.warn('warm-up:', e.message); } const l = left(); let i = 0; for (const [m, d] of l) { build(m, d); on?.(++i / l.length); if (i % 3 === 0) await new Promise(r => setTimeout(r, 0)); } const t = performance.now(), P = R.info.programs || []; while (performance.now() - t < 5000 && P.some(p => p.isReady && !p.isReady())) await new Promise(r => setTimeout(r, 20)); return l.length; }
let t = 4; onFrame(dt => { if (!G.ready || (t -= dt) > 0) return; t = .5; start(); const l = left(); if (l.length) build(...l[0]); }, 97);
X.warmUp = warm;
