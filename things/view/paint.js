// The painted look for rooms and things: a lit tone and a shade tone, soft light from sun and lamps, the touch of the material close up.
// It shares the engine's sun, sky, haze and lamps when the engine hands them over: linkLight(U) with Wayfarer's names (toon.js).
import * as THREE from '../three.js';
import { surfaces, spans, LAYERS } from './surf.js';
export const NL = 12;
const v4 = () => new THREE.Vector4(0, -999, 0, 0);
export const L = {
  uSunDir: { value: new THREE.Vector3(.42, .78, .46).normalize() }, uSunCol: { value: new THREE.Color(1.06, 1.01, .93) }, uShade: { value: new THREE.Color(.62, .64, .78) }, uFogCol: { value: new THREE.Color(.74, .85, .95) }, uFogNear: { value: 200 }, uFogFar: { value: 900 }, uFogMax: { value: .9 }, uCamPos: { value: new THREE.Vector3() }, uTime: { value: 0 },
  uLamp: { value: Array.from({ length: NL }, v4) }, uLampC: { value: Array.from({ length: NL }, () => new THREE.Vector4()) }, uNL: { value: 0 }, uIn: { value: new THREE.Vector4(.55, .5, .47, 1) } /* the light inside a room: r g b, and how much of it */, uGlow: { value: 1 } };
const VERT = /* glsl */`
precision highp float; precision highp int;
in vec3 position; in vec3 normal; in vec4 color; in vec2 uv;
#ifdef USE_INSTANCING
in mat4 instanceMatrix;
#endif
#ifdef TINTS
in vec4 aT1; in vec4 aT2;      // the two paints of this one, rgb as a factor; w of the first: how bright its lights are, w of the second: how dirty or wet it is
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec4 uT1, uT2;
out vec3 vC, vN, vW, vP, vM; out float vG, vD, vDirt; flat out float vS;
void main() {
  vec4 p = vec4(position, 1.); vec3 n = normal; vP = position; vM = abs(normal); vec4 t1 = uT1, t2 = uT2;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  #ifdef TINTS
    t1 = aT1; t2 = aT2;
  #endif
  #ifdef WORLDUV
    vP = p.xyz; vM = abs(n);
  #endif
  p = modelMatrix * p; vN = normalize(mat3(modelMatrix) * n); vW = p.xyz; vS = floor(uv.x + .5); float ch = floor(uv.y + .5);
  vC = color.rgb * (ch > 1.5 ? t2.rgb : ch > .5 ? t1.rgb : vec3(1.)); vG = color.a * t1.w; vDirt = t2.w; vec4 mv = viewMatrix * p; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray;
uniform vec3 uSunDir, uSunCol, uShade, uFogCol, uCamPos; uniform float uFogNear, uFogFar, uFogMax, uGlow, uAlpha, uFlash, uSun; uniform vec4 uIn; uniform int uNL; uniform vec4 uLamp[${NL}]; uniform vec4 uLampC[${NL}]; uniform sampler2DArray uSurf; uniform float uSpan[${LAYERS}]; uniform vec3 uMark;
in vec3 vC, vN, vW, vP, vM; in float vG, vD, vDirt; flat in float vS; out vec4 o;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 b = vC;
  if (vS > .5 && vD < 26.) { int l = int(vS + .5); float k = uSpan[l]; vec3 m = vM; vec2 q; bool way = l == 2; if (m.y >= m.x && m.y >= m.z) q = l == 3 ? vP.zx : vP.xz; else if (m.x > m.z) q = l == 3 ? vP.zy : l == 2 ? vP.zy : vP.zy; else q = vP.xy; vec3 t = texture(uSurf, vec3(q * k, float(l))).rgb * 2.; b *= mix(t, vec3(1.), smoothstep(10., 26., vD)); }
  b = mix(b, b * vec3(.62, .55, .46), vDirt * .7);
  float s = dot(n, uSunDir), lit = smoothstep(-.14, .96, s) * uSun; vec3 v = normalize(uCamPos - vW);
  vec3 sky = mix(vec3(.74, .70, .66), vec3(1.05, 1.06, 1.1), n.y * .5 + .5), c = b * mix(uShade * sky, uSunCol, lit) * (1. - uIn.w) + b * uIn.rgb * (.80 + .30 * n.y + .12 * n.z) * 1.35 * uIn.w;
  vec3 e = vec3(0.); for (int i = 0; i < ${NL}; i++) { if (i >= uNL) break; vec3 d = uLamp[i].xyz - vW; float r = length(d), a = 1. - r / max(.001, uLamp[i].w); if (a <= 0.) continue; float nl = max(dot(n, d / max(r, .001)), 0.) * .74 + .26; e += uLampC[i].rgb * (a * a * 1.1 + a * .14) * nl; float sp = pow(max(dot(n, normalize(d / max(r, .001) + v)), 0.), 40.) * a; if (vS > 4.5 && vS < 5.5) e += uLampC[i].rgb * sp * .5; }
  c += b * e;
  float f = 1. - max(dot(n, v), 0.); c += b * smoothstep(.58, .98, f) * .10 * (uSunCol * lit + uIn.rgb * uIn.w);
  if (vS > 4.5 && vS < 5.5) c += (.10 * smoothstep(.55, .95, n.y * .5 + .5) + .07 * smoothstep(.2, .9, f)) * (uIn.rgb + uSunCol * lit) * .6;
  if (vG > .5) c = mix(c * .6, b * 1.3, clamp(uGlow * min(1., vG), 0., 1.)); 
  c = min(c, .82) + .18 * (1. - exp(-max(c - .82, 0.) * 4.2)); c = mix(c, uMark, uFlash);
  c = mix(c, uFogCol, smoothstep(uFogNear, uFogFar, vD) * uFogMax); o = vec4(c, uAlpha);
  #ifdef GLASS
    float g = pow(f, 2.2); o = vec4(mix(c, vec3(.92, .97, 1.), .35 + .3 * g), uAlpha * (.55 + .9 * g));
  #endif
}`;
export function linkLight(U) { for (const k of ['uSunDir', 'uSunCol', 'uShade', 'uFogCol', 'uFogNear', 'uFogFar', 'uFogMax', 'uCamPos', 'uTime']) if (U[k]) L[k] = U[k]; for (const m of ALL) for (const k in L) if (m.uniforms[k]) m.uniforms[k] = L[k]; }
const ALL = new Set();
// o: tints (one color set per instance), glass, world (surface laid on by place in the room, not on the thing), sun 0..1, side
export function paint(o = {}) { const defines = {}; if (o.tints) defines.TINTS = 1; if (o.glass) defines.GLASS = 1; if (o.world) defines.WORLDUV = 1;
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, defines, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...L, uSurf: { value: surfaces() }, uSpan: { value: spans() }, uT1: { value: new THREE.Vector4(1, 1, 1, 1) }, uT2: { value: new THREE.Vector4(1, 1, 1, 0) }, uAlpha: { value: o.alpha ?? (o.glass ? .42 : 1) }, uFlash: { value: 0 }, uMark: { value: new THREE.Color(1, .85, .35) }, uSun: { value: o.sun ?? 1 } }, side: o.side ?? (o.glass ? THREE.DoubleSide : THREE.FrontSide), transparent: !!o.glass || !!o.transparent, depthWrite: !o.glass }); ALL.add(m); return m; }
// the lamps nearest to the eye. call begin, then lamp() for every light that is on, then end
let LL = []; export const lampsBegin = () => { LL.length = 0; }, lamp = (x, y, z, r, c, k) => { LL.push([x, y, z, r, c, k]); }, lampsEnd = (cx, cy, cz) => { LL.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy, a[2] - cz) - a[3] - Math.hypot(b[0] - cx, b[1] - cy, b[2] - cz) + b[3]); const n = Math.min(NL, LL.length); for (let i = 0; i < n; i++) { const [x, y, z, r, c, k] = LL[i]; L.uLamp.value[i].set(x, y, z, r); L.uLampC.value[i].set((c >> 16 & 255) / 255 * k, (c >> 8 & 255) / 255 * k, (c & 255) / 255 * k, 1); } L.uNL.value = n; };
