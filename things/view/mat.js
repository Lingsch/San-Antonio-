// The city's own light on rooms and things: Wayfarer's sun, shade, open sky, haze and lamps (engine/wf/js/glsl.js), with the touch of the material on top.
//   roomMat({ glass, far }) for whole rooms put into one mesh (pile.js), liveMat({ glass }) for a single thing that moves, open: under the open sky
// Indoors the light comes from the room's own picture (glow.js); far away every room has one color of light
import * as THREE from '../three.js';
import { U } from '../../engine/wf/js/toon.js';
import { LUME } from '../../engine/wf/js/glsl.js';
import { CU } from '../../engine/citymat.js';
import { surfaces, spans, LAYERS } from './surf.js';
export const ROOMS = 32;                    // rooms one mesh can tell apart, each with its own light
const VERT = /* glsl */`
uniform mat4 uShM0, uShM1, uShMD; uniform float uShOff; attribute vec4 aKind;
#ifdef PILED
attribute vec4 aLoc;
#else
uniform vec4 uTint1, uTint2, uState; uniform mat4 uToB;
#endif
#ifdef FARM
uniform vec4 uRoomL[${ROOMS}];
#endif
uniform vec4 uLmT;
varying vec3 vC, vN, vW, vP; varying float vD, vG, vDirt; flat varying vec2 vS; varying vec4 vRL; varying vec2 vLu; varying vec3 vS0, vS1, vSD;
void main(){
  vec4 p = vec4(position, 1.); vec3 n = normal; float ax;
  #ifdef PILED
    vP = aLoc.xyz * (1. / 256.); ax = aLoc.w; vC = color.rgb; vG = color.a * aKind.y * (1. / 255.); vDirt = aKind.z * (1. / 255.); 
    vRL = vec4(0.);
    #ifdef FARM
      vRL = uRoomL[int(aKind.w + .5)];
    #endif
    vLu = position.xz * uLmT.xy + uLmT.zw;
  #else
    vP = position; vec3 m = abs(normal); ax = m.y >= m.x && m.y >= m.z ? 1. : m.x > m.z ? 0. : 2.; vC = color.rgb * (aKind.y > 1.5 ? uTint2.rgb : aKind.y > .5 ? uTint1.rgb : vec3(1.)); vG = color.a * uState.x; vDirt = uState.y; vRL = vec4(0.); vLu = (uToB * modelMatrix * vec4(position, 1.)).xz * uLmT.xy + uLmT.zw;
  #endif
  vS = vec2(floor(aKind.x + .5), ax); p = modelMatrix * p; vW = p.xyz; vN = normalize(mat3(modelMatrix) * n);
  { vec4 so = vec4(vW + vN * uShOff, 1.); vS0 = (uShM0 * so).xyz; vSD = (uShMD * so).xyz; vS1 = (uShM1 * vec4(vW + vN * uShOff * 5., 1.)).xyz; }
  vec4 mv = viewMatrix * p; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray;
uniform vec3 uSunDir, uSunCol, uShade, uFogCol, uCamPos; uniform float uFogNear, uFogFar, uFogMax, uTime; uniform vec4 uMist, uSeeC; uniform sampler2D uNz; uniform sampler2DArray uSurf; uniform float uSpan[${LAYERS}]; uniform float uAlpha; uniform vec4 uMark; uniform vec4 uPool, uBed; uniform sampler2D uPic; uniform sampler2D uLm; uniform vec4 uLmC;
varying vec3 vC, vN, vW, vP; varying float vD, vG, vDirt; flat varying vec2 vS; varying vec4 vRL; varying vec2 vLu;
${LUME}
vec3 hazed(vec3 c){ vec3 vd = vW - uCamPos; float vl = max(length(vd), .001), hz = (1. - exp(-pow(max(vl - uFogNear, 0.) / uFogFar, 1.15) * 2.3)) * uFogMax; return mix(c, uFogCol, hz); }
vec3 settle(vec3 c){ return min(c, .82) + .18 * (1. - exp(-max(c - .82, 0.) * 4.2)); }
float dit(){ return fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25))) + .125; }
void see(){ if (uSeeC.w <= 0.) return; vec3 sd = uSeeC.xyz - uCamPos; float sl = length(sd); sd /= max(sl, .01); vec3 sr = vW - uCamPos; float st = dot(sr, sd); if (st > 0. && st < sl - .7) { float so = length(sr - sd * st) / (uSeeC.w * (.3 + .7 * st / sl)); if (so < .74 + .5 * dit()) discard; } }
#ifdef POOL
  /* the net of light on the floor of a pool: the edges between slowly wandering cells */
  float net(vec2 p, float t){ vec2 c = floor(p), f = p - c; float a = 9., b = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), k = c + g, h = fract(sin(vec2(dot(k, vec2(41.3, 289.1)), dot(k, vec2(173.7, 97.9)))) * 24634.63), q = g + .5 + .4 * sin(t * (.6 + .7 * h) + 6.283 * h.yx) - f; float d = dot(q, q); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return smoothstep(.2, 0., sqrt(b) - sqrt(a)); }
#endif
void main(){
  see(); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 b = vC;
  #ifdef PIC
    b = texture2D(uPic, vC.xy).rgb;
  #endif
  float pale = 0.; if (vS.x > 23.5 && n.y > .7) { pale = smoothstep(.45, .85, dot(b, vec3(.33))); b *= 1. - .14 * pale; }      // a pale floor under many lamps stays a floor and not a blank sheet
  if (vS.x > .5 && vD < 26.) { int l = int(vS.x + .5); float k = uSpan[l]; vec2 q = vS.y > 1.5 ? vP.xy : vS.y > .5 ? (l == 3 ? vP.zx : vP.xz) : vP.zy; vec3 t = texture(uSurf, vec3(q * k, float(l))).rgb * 2.; t = mix(t, vec3(1.), smoothstep(.5, .85, dot(b, vec3(.33))) * mix(.72, .2, pale)); b *= mix(t, vec3(1.), smoothstep(9., 26., vD)); }
  b = mix(b, b * vec3(.62, .55, .46), vDirt * .7);
  float form = .84 + .20 * n.y + .10 * n.z + .05 * n.x;
  #ifndef OPENAIR
    form = mix(form, .93, smoothstep(.5, .9, -n.y));
  #endif
                                    // which way a face looks, so that a table has a top and a side even in the shade
  float lit = smoothstep(.04, .2, dot(n, uSunDir)); lit *= sunlit(lit); vec3 shd, el, c;
  #ifdef OPENAIR
    float sky = openSky(vW + vN * mix(.4, .05, abs(vN.y))); shd = uShade * mix(uBounce, vec3(1.), .5 + .5 * n.y) * mix(.62, 1., sky) * mix(1., form, .6); el = lamps(n); c = b * mix(shd, uSunCol * mix(.86, 1., sky), lit) + b * el;
  #else
    #ifdef FARM
      vec4 lm = vRL;
    #else
      vec4 lm = texture2D(uLm, clamp(vLu, uLmC.xy, uLmC.zw)); lm = vec4(lm.rgb * 1.9922, lm.a * 1.275);
    #endif
    float grey = dot(uShade, vec3(.33)); vec3 seep = mix(uShade, vec3(grey) * vec3(1.10, 1., .88), .8) * .5, day = mix(vec3(grey), uSunCol, .5) * lm.a * 1.45; shd = (seep + day) * form; el = lm.rgb * mix(1., form, .6) * 1.25 + lamps(n) * .5; float top = max(shd.r + el.r, max(shd.g + el.g, shd.b + el.b)); if (top > .7) { float k = (.7 + (top - .7) / (1. + (top - .7) * 2.9)) / top; shd *= k; el *= k; } c = b * mix(shd, max(shd, uSunCol * .96), lit * smoothstep(.02, .1, lm.a)) + b * el;
  #endif
  vec3 v = normalize(uCamPos - vW); float f = 1. - max(dot(n, v), 0.); c += b * smoothstep(.6, .98, f) * .07 * (shd + el);
  if (vS.x > 4.5 && vS.x < 5.5) { float hi = pow(max(dot(reflect(-v, n), normalize(vec3(.2, 1., .3))), 0.), 14.); c += (.16 * hi + .05 * smoothstep(.2, .9, f)) * (shd + el); }
  c = mix(c, b * 1.32, clamp(vG, 0., 1.)); c = mix(c, uMark.rgb, uMark.a);
  #ifdef POOL
    { /* the water of a pool: you see the floor through it, with the net of light on it, and the sky in it. uPool: green, lamp, bubbles, warm. uBed: half as long, shallow, deep, round */
    vec2 w = vP.xz; float t = uTime * (1. + uPool.z * 2.5), wv = .5 + uPool.z * 1.6; vec2 na = texture(uNz, w * .16 + vec2(.017, .023) * t).rg - .5, nb = texture(uNz, w * .37 - vec2(.031, .014) * t).ba - .5; vec3 N = normalize(vec3((na.x * .8 + nb.x * .7) * wv, 1., (na.y * .8 + nb.y * .7) * wv)), V = normalize(uCamPos - vW); float up = V.y > 0. ? 1. : -1.; V *= up; float fr = .03 + .97 * pow(1. - clamp(dot(N, V), 0., 1.), 5.);
    float dp = uBed.w > .5 ? uBed.y : mix(uBed.y, uBed.z, smoothstep(-uBed.x * .5, uBed.x * .55, w.x)), len = dp / max(V.y, .34); vec2 fl = w - V.xz * len * .72 + N.xz * dp * .5; float ca = net(fl * 1.7, t * 1.1) * .8 + net(fl * 2.6 + 7.3, t * 1.5) * .45;
    float sk = openSky(vW + vec3(0., .4, 0.)), sun = lit; vec3 li = uShade * mix(.7, 1.1, sk) + uSunCol * sun * .62, blue = mix(vec3(.58, .93, .95), vec3(.13, .58, .73), 1. - exp(-len * .4)), c1 = mix(blue, vec3(.16, .25, .08), uPool.x) * li; c1 += mix(blue, vec3(1.), .4) * uSunCol * sun * min(ca, 1.3) * .34 * (1. - uPool.x); vec3 lp = vec3(uBed.x, 0., 0.) - vec3(fl.x, 0., fl.y); c1 += vec3(.30, .92, 1.) * uPool.y * (.30 + 1.3 / (1. + dot(lp, lp) * .35)) * (.8 + .3 * ca) * (1. - uPool.x * .8); c1 += b * lamps(vec3(0., 1., 0.)) * .5;
    vec3 sky = uFogCol * .7 + uShade * .45; c1 = mix(c1, sky, fr * (up > 0. ? .85 : .25)); c1 += uSunCol * sun * pow(max(dot(reflect(-V, N), uSunDir), 0.), 160.) * 1.6; float bub = uPool.z * smoothstep(.52, .72, texture(uNz, w * 1.1 + vec2(.13, -.09) * uTime).r * .6 + texture(uNz, w * 2.3 - vec2(.11, .17) * uTime).g * .5); c1 = mix(c1, li * 1.05, bub * .8);
    float al = clamp(mix(.36, .7, 1. - exp(-len * .5)) + fr * .6 + bub * .5 + uPool.x * .6 + uPool.y * .12, 0., .97); gl_FragColor = vec4(hazed(settle(c1)), al); return; }
  #endif
  #ifdef GLASS
    float g = pow(f, 2.2); gl_FragColor = vec4(hazed(settle(mix(c, vec3(.92, .97, 1.) * (shd + el + .06), .3 + .3 * g))), uAlpha * (.5 + .9 * g)); return;
  #endif
  gl_FragColor = vec4(hazed(settle(c)), 1.);
}`;
const v4s = () => Array.from({ length: ROOMS }, () => new THREE.Vector4(0, 0, 0, 1));
const none = new THREE.DataTexture(new Uint8Array([90, 86, 78, 120]), 1, 1); none.needsUpdate = true;
const make = (piled, o) => { const defines = {}; if (piled) defines.PILED = 1; if (o.far) defines.FARM = 1; if (o.open) defines.OPENAIR = 1; if (o.glass) defines.GLASS = 1; if (o.pool) defines.POOL = 1; if (o.pic) defines.PIC = 1; return new THREE.ShaderMaterial({ defines, vertexColors: true, vertexShader: VERT.replace('attribute vec4 aKind;', 'attribute vec4 aKind;').replace(/#include[^\n]*/g, ''), fragmentShader: FRAG, uniforms: { ...U, uSeeC: CU.uSeeC, uSurf: { value: surfaces() }, uSpan: { value: spans() }, uAlpha: { value: o.alpha ?? .42 }, uMark: { value: new THREE.Vector4(1, .85, .35, 0) }, ...(o.pic ? { uPic: { value: null } } : {}), ...(o.pool ? { uPool: { value: new THREE.Vector4() }, uBed: { value: new THREE.Vector4(4, 1, 2, 0) } } : {}), uLm: { value: none }, uLmT: { value: new THREE.Vector4(0, 0, .5, .5) }, uLmC: { value: new THREE.Vector4(0, 0, 1, 1) }, ...(o.far ? { uRoomL: { value: v4s() } } : {}), ...(piled ? {} : { uToB: { value: new THREE.Matrix4() }, uTint1: { value: new THREE.Vector4(1, 1, 1, 1) }, uTint2: { value: new THREE.Vector4(1, 1, 1, 1) }, uState: { value: new THREE.Vector4(0, 0, 0, 0) } }) }, side: o.glass ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.glass, depthWrite: !o.glass }); };
const made = {}; export const roomMat = (o = {}) => made[(o.pool ? 'p' : '') + (o.glass ? 'g' : 's') + (o.far ? 'f' : o.open ? 'o' : 'n')] ||= make(true, o); export const liveMat = (o = {}) => make(false, o);
// every mesh brings its room's light. near: { tex, map: [scale and offset, edges] }, far: { list: [Vector4 of each room] }
export function lightOf(mesh, L) { mesh.userData.light = L; mesh.onBeforeRender = (r, s, c, g, m) => { const u = m.uniforms, l = mesh.userData.light; if (!u || !u.uLm) return; if (l.list) { if (u.uRoomL) u.uRoomL.value = l.list; } else { u.uLm.value = l.tex; u.uLmT.value = l.map[0]; u.uLmC.value = l.map[1]; if (u.uToB && l.toB) u.uToB.value = l.toB; } mesh.userData.set?.(u); m.uniformsNeedUpdate = true; }; return mesh; }
export { U };
