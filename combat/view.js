// Draws everybody a crowd holds. One shape is one draw call however many wear it; every motion sits in one texture that the graphics card reads, so
// eight hundred of the dead cost about as much as eight people. What is on a body (face, seams, buttons, wounds) is painted by the shader from the place
// it has on a person standing still, so it is sharp at any distance and needs no pictures.
import * as THREE from './three.js';
import { BONES, BI, NB, bake, pointOf } from './rig.js';
import { makeBody, BODIES } from './body.js';
THREE.ColorManagement.enabled = false;               // colors are used as written, like Wayfarer

export const LIVE = 1 << 20, PATTERN = { tee: 0, shirt: 1, stripe: 2, plaid: 3, suit: 4, scrubs: 5, hoodie: 6, print: 7, camo: 8, cop: 9, floral: 10, jersey: 11, charro: 12, polo: 13, ringer: 14, dress: 15 }, LEGS = { jeans: 0, slacks: 1, camo: 2, track: 3, cargo: 4 };
const AW = 1440;                                     // texels in a row of the motion texture

export const dmap = n => { const t = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
// ---------- light. the engine hands its own over with setLight(); until then this simple sun does ----------
export const U = { uSunDir: { value: new THREE.Vector3(.45, .8, .35).normalize() }, uSunCol: { value: new THREE.Color(1.08, 1.02, .92) }, uShade: { value: new THREE.Color(.60, .63, .80) }, uCharDir: { value: new THREE.Vector3(.5, .64, .58).normalize() }, uCharShade: { value: new THREE.Color(.72, .64, .72) }, uFogCol: { value: new THREE.Color(.78, .86, .94) }, uFogNear: { value: 70 }, uFogFar: { value: 260 }, uFogMax: { value: .85 }, uCamPos: { value: new THREE.Vector3() }, uTime: { value: 0 },
  uShMap: { value: dmap(1) }, uShMat: { value: new THREE.Matrix4() }, uShOn: { value: 0 }, uNL: { value: 0 }, uPL: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -99, 0, 0)) }, uPLc: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) } };
export const PLAINLIGHT = {
  vert: 'uniform mat4 uShMat; varying vec4 vSh;', vmain: 'vSh = uShMat * vec4(vW + vN * .04, 1.);',
  frag: `uniform highp sampler2DShadow uShMap; uniform float uShOn; varying vec4 vSh; uniform int uNL; uniform vec4 uPL[8]; uniform vec4 uPLc[8];
float sunlit(float w){ if (uShOn < .5 || w <= 0.) return 1.; vec3 p = vSh.xyz; vec2 e = abs(p.xy - .5); if (max(e.x, e.y) > .49 || p.z > 1.) return 1.; float t = .0006, s = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -t : t, (i == 1 || i == 2) ? t : -t); s += texture(uShMap, vec3(p.xy + o, p.z - .0009)); } return s * .25; }
float openSky(vec3 p){ return 1.; }
vec3 lamps(vec3 n){ vec3 o = vec3(0.); for (int i = 0; i < 8; i++) { if (i >= uNL) break; vec3 d = uPL[i].xyz - vW; float l = length(d), a = 1. - l / max(uPL[i].w, .001); if (a <= 0.) continue; o += uPLc[i].rgb * (a * a * 1.15 + a * .12) * (max(dot(n, d / max(l, .001)), 0.) * .72 + .28); } return o; }`
};
let light = PLAINLIGHT, uni = U; const mats = [];
export function setLight(l, u) { light = l; uni = { ...U, ...u }; for (const m of mats) m.rebuild(); }

const VERT = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
in vec4 aBone; in vec4 aTone; in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iD;
uniform sampler2D uAnim, uLive, uPal;
out vec3 vR; out vec3 vN; out vec3 vW; out vec3 vCol; out float vSh0; out float vD; flat out int vSlot; flat out int vTag; flat out int vLimb; flat out vec4 vI; flat out int vRow;
LIGHTVERT
vec4 tx(int f, int k){ if (f >= ${LIVE}) return texelFetch(uLive, ivec2(k, f - ${LIVE}), 0); int i = f * 45 + k; return texelFetch(uAnim, ivec2(i % ${AW}, i / ${AW}), 0); }
void bm(int f, int b, out vec4 a, out vec4 c, out vec4 d){ int k = b * 3; a = tx(f, k); c = tx(f, k + 1); d = tx(f, k + 2); }
void at(int f, vec4 p, vec3 n, out vec3 q, out vec3 m){ vec4 a, b, c; int b0 = int(aBone.x + .5); bm(f, b0, a, b, c); q = vec3(dot(a, p), dot(b, p), dot(c, p)); m = vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n)); float w = aBone.z / 255.; if (w > .004) { bm(f, int(aBone.y + .5), a, b, c); q = mix(q, vec3(dot(a, p), dot(b, p), dot(c, p)), w); m = mix(m, vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n)), w); } }
void main(){
  int limb = int(aBone.w + .5), only = int(aTone.z + .5), mask = int(iC.z + .5); bool gone = ((mask >> limb) & 1) == 1; if (only >= 100 && only < 255) gone = gone || ((mask >> (only - 100)) & 1) == 0; else if (only < 255) gone = gone || ((mask >> only) & 1) == 0;
  vec4 p = vec4(position, 1.); vec3 q, m, q2, m2; int f0 = int(iB.x + .5); at(f0, p, normal, q, m);
  if (iB.z > .01) { at(int(iB.y + .5), p, normal, q2, m2); q = mix(q, q2, iB.z); m = mix(m, m2, iB.z); }
  if (iC.y > .01) { at(int(iC.x + .5), p, normal, q2, m2); q = mix(q, q2, iC.y); m = mix(m, m2, iC.y); }
  q *= vec3(iD.x * iD.z, iD.x, iD.x * iD.z); float s = sin(iA.w), c = cos(iA.w); q = vec3(q.x * c + q.z * s, q.y, -q.x * s + q.z * c); vN = normalize(vec3(m.x * c + m.z * s, m.y, -m.x * s + m.z * c)); vW = (modelMatrix * vec4(q + iA.xyz, 1.)).xyz;
  vR = position; vSlot = int(aTone.x + .5); vTag = int(aTone.w + .5); vLimb = limb; vSh0 = aTone.y / 255.; vRow = int(iB.w + .5); vI = vec4(iC.w, iD.y, iD.w, float(vRow)); vCol = texelFetch(uPal, ivec2(vSlot, vRow), 0).rgb;
  LIGHTVMAIN
  vec4 mv = viewMatrix * vec4(vW, 1.); vD = -mv.z; gl_Position = gone ? vec4(2., 2., 2., 1.) : projectionMatrix * mv; if (gone) vR = position;
}`;
const PAINT = /* glsl */`
float h1(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float ns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec4 pal(int s){ return texelFetch(uPal, ivec2(s, vRow), 0); }
float ln(float d, float w, float a){ return 1. - smoothstep(w, w + a, abs(d)); }                      // a drawn line
float in2(vec2 p, vec2 c, vec2 h, float a){ vec2 d = abs(p - c) - h; return 1. - smoothstep(0., a, max(d.x, d.y)); }    // a filled box
float el(vec2 p, vec2 c, vec2 r, float a){ float d = length((p - c) / r); return 1. - smoothstep(1. - a / min(r.x, r.y), 1. + a / min(r.x, r.y), d); }
vec3 paint(float far){
  vec3 r = vR, b = vCol; float a = clamp(fwidth(r.y) + fwidth(r.x), .0007, .02), fz = step(0., r.z), ax = abs(r.x), sd = vI.w * 3.17, fine = 1. - smoothstep(.006, .014, a), dead = pal(0).a; vec3 dk = b * .62;
  if (vSlot == 0) {      // skin
    if (dead > .02) { float n = ns(r * 9. + sd), v = 1. - smoothstep(.015, .06, abs(ns(r * vec3(16., 10., 16.) + sd * 2.) - .5)); b = mix(b, b * vec3(.72, .70, .80), smoothstep(.42, .75, n) * .75 * dead); b = mix(b, vec3(.30, .26, .36), v * .38 * dead * fine); b = mix(b, vec3(.42, .40, .30), smoothstep(.62, .86, ns(r * 15. - sd)) * .5 * dead); }
    if (vTag == 1 && fine > .01) {      // the face
      vec4 hair = pal(4), eye = pal(10), lip = pal(11); float sx = sign(r.x), ex = ax - .0335, ey = r.y - 1.640, front = smoothstep(.030, .055, r.z); int beard = int(hair.a * 15. + .5); vec3 hc = hair.rgb * .82;
      if (beard > 0) { float jaw = smoothstep(1.592, 1.578, r.y + ax * -.35) * smoothstep(1.500, 1.520, r.y), side = smoothstep(.052, .064, ax) * smoothstep(1.66, 1.60, r.y) * smoothstep(1.52, 1.54, r.y) * smoothstep(-.03, .01, r.z), mus = el(vec2(ax, r.y), vec2(.014, 1.5765), vec2(.021, .0085), a) * front, chin = el(r.xy, vec2(0., 1.528), vec2(.024, .020), a) * front; float m = beard == 1 ? max(jaw, side) * .30 : beard == 2 ? mus : beard == 3 ? max(max(jaw, side), mus) : beard == 4 ? max(mus, chin) : max(jaw * .22, max(mus, chin) * .3); if (beard == 3) m *= 1. - el(r.xy, vec2(0., 1.558), vec2(.020, .008), a); b = mix(b, hc, m * (.80 + .20 * ns(r * 240.))); }
      b = mix(b, b * vec3(1.05, .80, .76), el(vec2(ax, r.y), vec2(.047, 1.600), vec2(.020, .016), .012) * .35 * (1. - dead) * front);      // cheeks
      float sock = el(vec2(ex, ey), vec2(0., .001), vec2(.026, .019), .008) * front; b = mix(b, mix(b * vec3(.86, .78, .78), vec3(.24, .17, .20), dead), sock * mix(.45, .80, dead));
      float shut = eye.a, wh = el(vec2(ex, ey), vec2(0.), vec2(.0165, .0082 * mix(1., .72, dead)), a) * front * (1. - shut); b = mix(b, mix(vec3(.96, .95, .92), vec3(.86, .82, .58), dead), wh);
      float ir = el(vec2(ex + .0015 * sx, ey), vec2(0.), vec2(mix(.0074, .0062, dead)), a) * wh; b = mix(b, eye.rgb, ir); b = mix(b, vec3(.05, .04, .04), el(vec2(ex + .0015 * sx, ey), vec2(0.), vec2(mix(.0036, .0022, dead)), a) * wh); b = mix(b, vec3(1.), el(vec2(r.x - sx * .0335, ey), vec2(-.0026, .0030), vec2(.0016), a) * wh * (1. - dead));
      float lid = ln(ey - .0082 * sqrt(max(0., 1. - pow(ex / .0175, 2.))) * (1. - shut), .0011, a) * step(abs(ex), .0178) * front; b = mix(b, vec3(.12, .08, .07), lid * .9);
      float bry = ey - .0205 + ex * mix(.10, -.32, dead * .7) - .10 * ex * ex * 40.; b = mix(b, hc * .75, ln(bry, .0024, a) * smoothstep(.022, .018, abs(ex - .001)) * front * .92);
      b = mix(b, b * .70, el(vec2(ax, r.y), vec2(.0062, 1.5945), vec2(.0036, .0024), a) * front);      // nostrils
      float my = r.y - 1.5585 - (dead > .5 ? 0. : .0022 * cos(r.x * 90.)); if (dead > .5) { float mo = el(vec2(r.x, my), vec2(0., -.004), vec2(.0215, .0125), a) * front; b = mix(b, vec3(.10, .02, .03), mo); float te = in2(vec2(r.x, my), vec2(0., .0035), vec2(.016, .0026), a) * mo; b = mix(b, vec3(.80, .74, .58) * (.75 + .25 * step(.25, fract(r.x * 210.))), te); } else { b = mix(b, lip.rgb, el(vec2(r.x, my), vec2(0., -.0008), vec2(.0185, .0056), a) * front * lip.a); b = mix(b, vec3(.30, .12, .11), ln(my, .0009, a) * smoothstep(.021, .017, ax) * front * .85); }
      float age = pal(5).a; if (age > .05) { b = mix(b, b * .78, (ln(ax - .030 - (1.60 - r.y) * .30, .0010, a) * step(1.558, r.y) * step(r.y, 1.60) + ln(r.y - 1.690, .0008, a) * step(ax, .04) + ln(r.y - 1.700, .0008, a) * step(ax, .035) + ln(length(vec2(ex, ey + .004)) - .024, .0008, a) * step(ey, -.006)) * front * age); }
    }
  } else if (vSlot == 1) {      // what is worn on top
    vec4 c1 = pal(1), c2 = pal(2); int pt = int(c1.a * 31. + .5); bool body = vLimb == 0; float an = atan(r.x, r.z), co = body ? smoothstep(1.462, 1.468, r.y) : 0.; vec3 s2 = c2.rgb;
    if (pt == 2) b = mix(b, s2, smoothstep(.5 - a * 11., .5 + a * 11., abs(fract(r.y * 11.) - .5) * 2.)); else if (pt == 3) { float u = body ? an * .16 : r.z, x = smoothstep(.62, .70, fract(u * 17.)), y = smoothstep(.62, .70, fract(r.y * 17.)); b = mix(b, s2, (x + y) * .42 * fine + (1. - fine) * .28); b = mix(b, b * .6, x * y * .6 * fine); }
    else if (pt == 8) { float n = ns(r * 13. + 4.), k = ns(r * 19. - 7.); b = mix(b, s2, smoothstep(.52, .56, n)); b = mix(b, s2 * .45, smoothstep(.60, .64, k)); }
    if (body && far > .01) {
      float bt = 0., pk = 0.; vec2 q = vec2(r.x, r.y);
      if (pt == 1 || pt == 3 || pt == 9 || pt == 8) { b = mix(b, dk, (ln(r.x - .013, .0010, a) + ln(r.x + .013, .0010, a) * .5) * fz * .55 * step(r.y, 1.44)); bt = el(vec2(r.x, (fract(r.y / .082) - .5) * .082), vec2(0.), vec2(.0052), a) * fz * step(r.y, 1.44); float v = step(1.405, r.y) * fz * smoothstep((r.y - 1.405) * .62 + a, (r.y - 1.405) * .62, ax); b = mix(b, pt == 8 ? s2 * .5 : pal(0).rgb * .92, v); b = mix(b, dk, ln(ax - (r.y - 1.405) * .62 - .020, .0014, a) * step(1.40, r.y) * fz * .8); pk = in2(q, vec2(.076, 1.292), vec2(.031, .036), .001) - in2(q, vec2(.076, 1.292), vec2(.029, .034), .001) + ln(r.y - 1.316, .001, a) * step(abs(r.x - .076), .031); b = mix(b, dk, clamp(pk, 0., 1.) * fz * .6); b = mix(b, mix(vec3(.92, .90, .84), vec3(.85, .68, .28), float(pt == 9)), bt); }
      if (pt == 9) { b = mix(b, vec3(.90, .72, .30), el(q, vec2(.074, 1.345), vec2(.019, .023), a) * fz); b = mix(b, vec3(.70, .52, .18), el(q, vec2(.074, 1.345), vec2(.009, .011), a) * fz); b = mix(b, vec3(.90, .84, .62), in2(q, vec2(-.076, 1.336), vec2(.027, .006), a) * fz); }
      if (pt == 4) { float vv = (r.y - 1.13) * .33, v = step(1.13, r.y) * fz * smoothstep(vv + a, vv, ax); b = mix(b, vec3(.94, .93, .90), v); float tie = .010 + max(0., 1.44 - r.y) * .040; b = mix(b, s2, v * smoothstep(tie + a, tie, ax) * step(r.y, 1.452)); b = mix(b, dk, ln(ax - vv - .022 - .018 * smoothstep(1.24, 1.36, r.y), .0014, a) * step(1.13, r.y) * step(r.y, 1.44) * fz * .85); b = mix(b, dk * .8, el(q, vec2(0., 1.10), vec2(.0062), a) * fz); b = mix(b, vec3(.94, .93, .90), in2(q, vec2(.086, 1.312), vec2(.016, .0035), a) * fz); }
      if (pt == 5) { float vv = (r.y - 1.372) * .62; b = mix(b, pal(0).rgb * .92, step(1.372, r.y) * fz * smoothstep(vv + a, vv, ax)); b = mix(b, dk, ln(ax - vv - .009, .0014, a) * step(1.36, r.y) * fz * .8); pk = in2(q, vec2(.070, 1.27), vec2(.034, .040), .001) - in2(q, vec2(.070, 1.27), vec2(.032, .038), .001); b = mix(b, dk, clamp(pk, 0., 1.) * fz * .7); b = mix(b, vec3(.96, .96, .94), in2(q, vec2(-.068, 1.30), vec2(.018, .026), a) * fz); b = mix(b, vec3(.30, .52, .74), in2(q, vec2(-.068, 1.312), vec2(.018, .008), a) * fz); }
      if (pt == 6) { pk = in2(q, vec2(0., 1.035), vec2(.115 - (r.y - .98) * .30, .066), .001) - in2(q, vec2(0., 1.035), vec2(.112 - (r.y - .98) * .30, .063), .001); b = mix(b, dk, clamp(pk, 0., 1.) * fz * .8); b = mix(b, vec3(.92, .90, .86), (ln(ax - .024, .0022, a) * step(1.29, r.y) * step(r.y, 1.43)) * fz); b = mix(b, dk, step(1.425, r.y) * .45); }
      if (pt == 7) { float k = fract(sd * .37); vec2 o = q - vec2(0., 1.285); float g = k < .25 ? el(o, vec2(0.), vec2(.058), a) - el(o, vec2(0.), vec2(.036), a) : k < .5 ? max(in2(o, vec2(0., .02), vec2(.070, .011), a), in2(o, vec2(0., -.016), vec2(.052, .009), a)) : k < .75 ? el(o, vec2(0., .01), vec2(.050, .034), a) + in2(o, vec2(0., -.044), vec2(.056, .006), a) : step(abs(o.x) * .9 + abs(o.y), .056); b = mix(b, s2, clamp(g, 0., 1.) * fz); }
      if (pt == 11) { float g = in2(q, vec2(-.030, 1.262), vec2(.021, .050), a) - in2(q, vec2(-.030, 1.262), vec2(.009, .036), a) * step(.5, fract(sd * .7)) + in2(q, vec2(.032, 1.262), vec2(.008 + .013 * step(.4, fract(sd * .31)), .050), a); b = mix(b, s2, clamp(g, 0., 1.)); b = mix(b, s2, ln(ax - .150, .008, a)); }
      if (pt == 12) { float op = (1.44 - r.y) * .10 + .030; b = mix(b, vec3(.95, .93, .88), fz * smoothstep(op + a, op, ax) * step(1.0, r.y)); b = mix(b, s2, (ln(ax - op - .012, .0036, a) + el(vec2(ax - op - .012, (fract(r.y / .050) - .5) * .050), vec2(0.), vec2(.0085), a)) * fz * step(1.0, r.y)); b = mix(b, pal(6).rgb, (el(vec2(ax, r.y), vec2(.026, 1.440), vec2(.026, .016), a) + el(q, vec2(0., 1.44), vec2(.009), a)) * fz); }
      if (pt == 13) { b = mix(b, s2, step(1.448, r.y)); b = mix(b, dk, ln(ax - .010, .0010, a) * step(1.34, r.y) * fz * .7); b = mix(b, vec3(.94), el(vec2(r.x, (fract(r.y / .040) - .5) * .040), vec2(0.), vec2(.0044), a) * step(1.35, r.y) * step(r.y, 1.44) * fz); b = mix(b, s2, el(q, vec2(.074, 1.345), vec2(.012), a) * fz); }
      if (pt == 14) co = max(co, 0.) ; if (pt == 0 || pt == 2 || pt == 7 || pt == 11 || pt == 14) { b = mix(b, pt == 14 ? s2 : dk * 1.15, step(1.452, r.y) * .85); } b = mix(b, dk, ln(r.y - .902, .0011, a) * .5);
    }
    if (pt == 10 || pt == 15) { vec2 g = vec2(an * .165, r.y) * 21.; vec2 c = floor(g), o = fract(g) - .5; float k = h1(vec3(c, 3.)); vec3 fc = k < .4 ? s2 : k < .7 ? pal(6).rgb : vec3(.97, .92, .80); b = mix(b, fc, step(.38, h1(vec3(c, 9.))) * smoothstep(.30, .22, length(o + (k - .5) * .3)) * mix(.5, 1., fine)); if (pt == 15) { float e = r.y - .46; b = e < .30 && vLimb == 0 ? mix(b, abs(fract(e * 11.) - .5) < .30 ? (mod(floor(e * 11.), 3.) < 1. ? s2 : mod(floor(e * 11.), 3.) < 2. ? pal(6).rgb : vec3(.98, .95, .88)) : b, .92) : b; } }
    if (!body && (vLimb == 2 || vLimb == 4) && (pt == 14 || pt == 11)) b = mix(b, s2, step(r.y, 1.262)); if ((vLimb == 3 || vLimb == 5)) b = mix(b, dk, ln(r.y - .945, .0014, a) * .7);
    if (pt == 9 && (vLimb == 2 || vLimb == 4)) b = mix(b, vec3(.86, .70, .30), el(vec2(r.z, r.y), vec2(0., 1.36), vec2(.024, .028), a) * .9 * step(.2, ax));
  } else if (vSlot == 3) {      // legs
    vec4 c3 = pal(3); int pt = int(c3.a * 31. + .5); float lx = ax - .093;
    if (pt == 0) { b = mix(b, b * 1.30 + .03, smoothstep(.060, .0, abs(lx)) * fz * smoothstep(.50, .66, r.y) * smoothstep(.92, .78, r.y) * .75); b = mix(b, b * 1.18, smoothstep(.035, .0, abs(r.y - .50)) * fz * .6); b = mix(b, dk, ln(r.z + .002, .0016, a) * step(0., lx) * .8); b = mix(b, mix(b, vec3(.78, .56, .28), .7), (ln(r.x - .012, .0008, a) * step(.885, r.y) + ln(length(vec2(ax - .165, r.y - .985)) - .060, .0009, a) * step(r.y, .99)) * fz * fine * .85); b *= .96 + .08 * ns(r * vec3(90., 26., 90.)); }
    if (pt == 1) { b = mix(b, b * 1.16, ln(lx, .0014, a * 1.5) * fz * step(r.y, .86)); b = mix(b, dk, ln(lx - .006, .0014, a * 1.5) * fz * step(r.y, .86) * .5); }
    if (pt == 2) { float n = ns(r * 13. + 9.), k = ns(r * 19. - 3.); vec3 s2 = pal(2).rgb; b = mix(b, s2, smoothstep(.52, .56, n)); b = mix(b, s2 * .45, smoothstep(.60, .64, k)); }
    if (pt == 3) b = mix(b, vec3(.94), (ln(r.z - .008, .0036, a) + ln(r.z + .008, .0036, a)) * step(0., lx)); if (pt == 4) { float k = in2(vec2(r.z, r.y), vec2(0., .665), vec2(.036, .050), .001) - in2(vec2(r.z, r.y), vec2(0., .665), vec2(.033, .047), .001) + ln(r.y - .695, .0012, a) * step(abs(r.z), .036); b = mix(b, dk, clamp(k, 0., 1.) * step(0., lx) * .8); }
    b = mix(b, pal(5).rgb * .7, step(.968, r.y) * step(r.y, .998)); b = mix(b, vec3(.80, .72, .50), in2(r.xy, vec2(0., .983), vec2(.016, .010), a) * fz * step(.96, r.y));
  } else if (vSlot == 4) { float an = atan(r.x, r.z); b *= .90 + .16 * sin(an * 34. + r.y * 40. + ns(r * 30.) * 5.) * fine; }
  else if (vSlot == 5) { b = mix(b, vec3(.90, .88, .82) * mix(.35, 1., step(.5, fract(sd * .23))), smoothstep(.020, .016, r.y)); b = mix(b, vec3(.9), ln(fract(r.z * 60.) - .5, .16, .1) * step(ax - .093 < .012 && ax - .093 > -.012 ? .035 : 9., r.z) * step(r.z, .10) * step(.045, r.y) * .6 * fine); }
  else if (vSlot == 6) { if (vTag == 6) b = mix(b, vec3(.88, .92, .80), max(ln(r.y - 1.105, .016, a), max(ln(r.y - 1.255, .016, a), ln(ax - .095, .013, a) * step(1.255, r.y)))); if (vTag == 7) { b = mix(b, dk, (ln(fract(r.y * 26.) - .5, .10, a * 26.) * .55) * step(r.y, 1.36)); float n = ns(r * 14.); b = mix(b, b * .72, smoothstep(.56, .60, n)); } if (vTag == 8) { b = mix(b, dk, (ln(ax - .012, .0008, a) * step(r.y, .92)) * .5); b = mix(b, vec3(.95), in2(r.xy, vec2(.045, 1.272), vec2(.024, .010), a)); } if (vTag == 5) { float an = atan(r.x, r.z); float k = h1(vec3(floor(an * 2.9), 1., vI.w)); b = k < .25 ? vec3(.86, .16, .36) : k < .5 ? vec3(.96, .74, .18) : k < .75 ? vec3(.98, .94, .86) : vec3(.18, .56, .62); b *= .85 + .3 * abs(sin(an * 4.5)); } if (vTag == 9) b = mix(b, dk, ln(r.y - 1.25, .003, a)); }
  else if (vSlot == 7) { if (vTag == 4) { float n = ns(r * 16.); b = mix(b, b * .70, smoothstep(.55, .59, n)); } if (vTag == 3) b = mix(b, pal(6).rgb, ln(r.y - 1.706, .0075, a) * step(length(r.xz), .118) * step(.5, pal(7).a)); }
  if (vSlot != 0 && vSlot != 4 && vSlot != 9) b *= .955 + .09 * smoothstep(.35, .65, ns(r * vec3(11., 5., 11.) + sd));      // folds
  // blood: round the mouth and the hands of the dead, and wherever they were hit
  float bl = vI.x; if (bl > .01 && vSlot != 9) { float n = ns(r * 26. + sd), m = 0.; if (dead > .5) { m = max(m, smoothstep(.043, .038, length((r - vec3(0., 1.545, .085)) * vec3(1., .80, .7)) + (n - .5) * .045 + (.5 - min(bl, .5)) * .05)); m = max(m, smoothstep(.074, .066, length(vec2(r.x * 1.15, (r.y - 1.425) * .55)) + (n - .5) * .075 + (.5 - min(bl, .5)) * .10) * fz * (vLimb == 0 ? 1. : 0.)); if (vLimb == 3 || vLimb == 5) m = max(m, smoothstep(.905, .895, r.y + (n - .5) * .12 + (.5 - min(bl, .5)) * .20)); } m = max(m, smoothstep(1.00 - bl * .40, 1.015 - bl * .40, ns(r * 6.5 + sd * 1.7) * .70 + n * .30 + .12)); b = mix(b, mix(pal(9).rgb, pal(9).rgb * .62, n), clamp(m, 0., 1.) * min(1., bl * 4.)); }
  return b;
}`;
const FRAG = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler2D;
uniform sampler2D uPal; uniform vec3 uSunDir, uSunCol, uShade, uFogCol, uCamPos, uCharDir, uCharShade; uniform float uFogNear, uFogFar, uFogMax, uTime;
in vec3 vR; in vec3 vN; in vec3 vW; in vec3 vCol; in float vSh0; in float vD; flat in int vSlot; flat in int vTag; flat in int vLimb; flat in vec4 vI; flat in int vRow; out vec4 oC;
LIGHTFRAG
${PAINT}
void main(){
  if (vI.z > 0. && fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25))) < vI.z) discard; { float cd = distance(vW, uCamPos); if (cd < .8 && (cd - .35) / .45 < fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)))) discard; }
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float far = 1. - smoothstep(42., 60., vD); vec3 base = paint(far) * mix(.62, 1., vSh0);
  float sky = openSky(vW + n * .3), lit = smoothstep(.06, .10, dot(n, uCharDir)) * (.25 + .75 * sunlit(1.)); vec3 c = base * mix(uCharShade * mix(.74, 1., sky), uSunCol, lit); c += base * lamps(n);
  vec3 v = normalize(uCamPos - vW); float rim = smoothstep(.62, .70, 1. - max(dot(n, v), 0.)); c += .42 * rim * lit * uSunCol * (base * .5 + .10); if (vSlot == 9) c += vec3(.05, 0., 0.) * smoothstep(.5, .9, dot(n, v));
  c = min(c, .90) + .10 * (1. - exp(-max(c - .90, 0.) * 6.)); c = mix(c, vec3(1., .93, .88), vI.y);
  c = mix(c, uFogCol, smoothstep(uFogNear, uFogFar, vD) * uFogMax); oC = vec4(c, 1.);
}`;
const DFRAG = 'precision highp float; precision highp int; in vec3 vR; flat in vec4 vI; out vec4 oC; void main(){ if (vI.z > .5) discard; oC = vec4(1.); }';

// ---------- the drawing ----------
const tex = (d, w, h, type, fmt = THREE.RGBAFormat) => { const t = new THREE.DataTexture(d, w, h, fmt, type); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
// the motions as one table: every crowd with the same clips shares it (7.5 MB), and the picture is the table itself
let common = null; const motions = clips => { if (!clips && common) return common; const B = bake(clips), H = Math.ceil(B.frames * 45 / AW), D = new Float32Array(AW * H * 4); D.set(B.data); B.data = D; const S = { B, anim: tex(D, AW, H, THREE.FloatType), moved: 0 }; if (!clips) common = S; return S; };
export class CrowdView {
  constructor(o = {}) {
    this.cap = o.cap || 1024; this.liveN = o.live || 32; this.group = new THREE.Group(); this.group.name = 'crowd'; this.org = new THREE.Vector3(); const S1 = motions(o.clips); this.B = S1.B; this.anim = S1.anim; Object.defineProperty(this, 'moved', { get: () => S1.moved, set: v => { S1.moved = v; } }); this.at = this.B.at; this.liveD = new Float32Array(45 * this.liveN * 4); this.live = tex(this.liveD, 45, this.liveN, THREE.FloatType); this.liveUsed = 0; this.palD = new Uint8Array(16 * this.cap * 4); this.pal = tex(this.palD, 16, this.cap, THREE.UnsignedByteType);
    this.buckets = new Map(); this.lodAt = o.lod || [16, 46]; this.unis = { uAnim: { value: this.anim }, uLive: { value: this.live }, uPal: { value: this.pal } }; this.ox = this.oz = 0; this.mat = this.make(FRAG); this.dmat = this.make(DFRAG); this.drawn = 0;
  }
  make(frag) { const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: {}, vertexShader: '', fragmentShader: '' }), me = this; m.rebuild = () => { m.uniforms = { ...uni, ...me.unis }; const plain = frag === DFRAG; const pre = 'uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; in vec3 position; in vec3 normal;\n'; m.vertexShader = VERT.replace('precision highp float;', 'precision highp float; ' + pre).replace('LIGHTVERT', plain ? '' : light.vert.replace(/\bvarying\b/g, 'out')).replace('LIGHTVMAIN', plain ? '' : light.vmain); m.fragmentShader = frag.replace('LIGHTFRAG', () => light.frag.replace(/\bvarying\b/g, 'in')); m.needsUpdate = true; }; m.rebuild(); m.isCrowd = true; mats.push(m); return m; }
  bucket(name, lod) { const k = name + '|' + lod; let b = this.buckets.get(k); if (b) return b; const g0 = makeBody(name, lod), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(g0.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(g0.nor, 3)); g.setAttribute('aBone', new THREE.BufferAttribute(g0.bone, 4)); g.setAttribute('aTone', new THREE.BufferAttribute(g0.tone, 4)); g.setIndex(new THREE.BufferAttribute(g0.idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    b = { g, n: 0, size: 0, tris: g0.tris, A: [] }; const mesh = b.mesh = new THREE.Mesh(g, this.mat); mesh.customDepthMaterial = this.dmat; mesh.userData.depthMat = this.dmat; mesh.userData.depth = this.dmat; mesh.frustumCulled = false; mesh.castShadow = lod < 2; mesh.name = 'crowd ' + k; this.group.add(mesh); this.grow(b, 16); this.buckets.set(k, b); return b; }
  grow(b, n) { const old = b.A; b.size = n; b.A = ['iA', 'iB', 'iC', 'iD'].map((k, i) => { const a = new Float32Array(n * 4); if (old[i]) a.set(old[i]); const t = new THREE.InstancedBufferAttribute(a, 4); t.setUsage(THREE.DynamicDrawUsage); b.g.setAttribute(k, t); return a; }); b.g._maxInstanceCount = undefined; }
  // colors and patterns of one person. L: { skin, dead, top, tp, top2, pants, lp, hair, beard, shoes, age, acc, hat, band, iris, lips }
  look(row, L) { const D = this.palD, o = row * 64, put = (i, c, a = 0) => { D[o + i * 4] = c >> 16 & 255; D[o + i * 4 + 1] = c >> 8 & 255; D[o + i * 4 + 2] = c & 255; D[o + i * 4 + 3] = Math.max(0, Math.min(255, Math.round(a * 255))); }, v = (x, d) => x === undefined || x === null ? d : x; put(0, v(L.skin, 0xc88f66), L.dead || 0); put(1, v(L.top, 0x4f6f9f), (L.tp || 0) / 31); put(2, v(L.top2, 0xe8e0d0), 0); put(3, v(L.pants, 0x34507a), (L.lp || 0) / 31); put(4, v(L.hair, 0x2a1c14), (L.beard || 0) / 15); put(5, v(L.shoes, 0x3a3230), L.age || 0); put(6, v(L.acc, 0xd8a83a), 0); put(7, v(L.hat, 0x2a2c34), L.band ? 1 : 0); put(8, 0xf2eee2, 0); put(9, v(L.blood, 0x4a0d10), 0); put(10, v(L.iris, 0x4a3020), L.shut || 0); put(11, v(L.lips, 0xa85a50), v(L.lipk, .5)); this.pal.needsUpdate = true; }
  // ox, oz: where the group hangs. everybody is written down from there, so that far from the middle of the map nothing trembles
  begin(ox = 0, oz = 0) { this.ox = ox; this.oz = oz; this.group.position.set(ox, 0, oz); for (const b of this.buckets.values()) b.n = 0; this.liveUsed = 0; this.drawn = 0; }
  // a pose of somebody's own for this frame: the finished matrices go in, the frame number to show comes out
  ownPose(skin) { if (this.liveUsed >= this.liveN) return -1; this.liveD.set(skin, this.liveUsed * 180); this.live.needsUpdate = true; return LIVE + this.liveUsed++; }
  // body, how far off, where, which frames, and what is missing
  put(body, lod, x, y, z, yaw, f0, f1, t, row, fp, wp, mask, blood, scale, flash, wide, fade) { const L = this.lens; if (L && row !== this.you) { const dx = x - L.x, dz = z - L.z, q = dx * dx + dz * dz, R = this.lensR ?? 1; if (q < (R + .3) * (R + .3) && L.y > y - .3 && L.y < y + 2.2) { fade = Math.max(fade || 0, 1 - (Math.sqrt(q) - R) / .3); if (fade >= 1) return; } const H = this.hero; /* hero: whoever stands between the lens and you thins out, so that a crowd never hides you */ if (H && L.y > y - .3 && L.y < y + 2.8) { const hx = H.x - L.x, hz = H.z - L.z, l = Math.hypot(hx, hz) || 1, k = (dx * hx + dz * hz) / l, s = Math.abs(dx * hz - dz * hx) / l; if (k > 0 && k < l - .5 && s < .8) { fade = Math.max(fade || 0, Math.min(1, (.8 - s) / .3)); if (fade >= 1) return; } } } /* whoever stands right at the lens is not drawn: half a head over your buttons helps nobody */ const b = this.bucket(body, lod); if (b.n >= b.size) this.grow(b, b.size * 2); const o = b.n++ * 4, A = b.A; let q = A[0]; q[o] = x - this.ox; q[o + 1] = y; q[o + 2] = z - this.oz; q[o + 3] = yaw; q = A[1]; q[o] = f0; q[o + 1] = f1; q[o + 2] = t; q[o + 3] = row; q = A[2]; q[o] = fp; q[o + 1] = wp; q[o + 2] = mask; q[o + 3] = blood; q = A[3]; q[o] = scale; q[o + 1] = flash; q[o + 2] = wide; q[o + 3] = fade; this.drawn++; }
  end() { let tris = 0, calls = 0; for (const b of this.buckets.values()) { b.mesh.visible = b.n > 0; b.g.instanceCount = b.n; if (!b.n) continue; calls++; tris += b.n * b.tris; for (const k of ['iA', 'iB', 'iC', 'iD']) { const a = b.g.attributes[k]; a.clearUpdateRanges ? (a.clearUpdateRanges(), a.addUpdateRange(0, b.n * 4)) : (a.updateRange.offset = 0, a.updateRange.count = b.n * 4); a.needsUpdate = true; } } this.tris = tris; this.calls = calls; }
  // where a bone is in the world at a frame: for what a hand holds, for a muzzle, for a wound. out: 12 numbers, three rows
  boneAt(f, bone, x, y, z, yaw, scale, out) { const D = f >= LIVE ? this.liveD : this.B.data, o = (f >= LIVE ? (f - LIVE) : f) * 180 + bone * 12, s = Math.sin(yaw), c = Math.cos(yaw), g = this.restG[bone]; for (let j = 0; j < 4; j++) { const add = j === 3; let a = D[o + j], b = D[o + 4 + j], d = D[o + 8 + j]; if (add) { a += D[o] * g[0] + D[o + 1] * g[1] + D[o + 2] * g[2]; b += D[o + 4] * g[0] + D[o + 5] * g[1] + D[o + 6] * g[2]; d += D[o + 8] * g[0] + D[o + 9] * g[1] + D[o + 10] * g[2]; a *= scale; b *= scale; d *= scale; } out[j] = a * c + d * s + (add ? x : 0); out[4 + j] = b + (add ? y : 0); out[8 + j] = -a * s + d * c + (add ? z : 0); } return out; }
}
import { RESTG } from './rig.js'; CrowdView.prototype.restG = RESTG;

// ---------- a plain painted material for whatever else a stand-in needs: weapons, walls, crates ----------
const PV = `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; in vec3 normal; in vec3 color;
#ifdef USE_INSTANCING
in mat4 instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
in vec3 instanceColor;
#endif
out vec3 vN; out vec3 vW; out vec3 vCol; out float vD;
LIGHTVERT
void main(){ mat4 m = modelMatrix;
#ifdef USE_INSTANCING
m = modelMatrix * instanceMatrix;
#endif
vec4 w = m * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(m) * normal); vCol = color;
#ifdef USE_INSTANCING_COLOR
vCol *= instanceColor;
#endif
LIGHTVMAIN
vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`, PF = `precision highp float; precision highp int; precision highp sampler2DShadow; uniform vec3 uSunDir, uSunCol, uShade, uFogCol, uCamPos, uTint; uniform float uFogNear, uFogFar, uFogMax, uBand, uLit, uSpeck, uThin; in vec3 vN; in vec3 vW; in vec3 vCol; in float vD; out vec4 oC;
LIGHTFRAG
float h2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
void main(){ if (uThin > 0.) { float cd = distance(vW, uCamPos); if (cd < 1.05 && (cd - .5) / .5 < fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)))) discard; } vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 b = vCol * uTint; if (uSpeck > 0.) { vec2 q = abs(n.y) > .5 ? vW.xz : vec2(dot(vW.xz, normalize(vec2(-n.z, n.x) + 1e-4)), vW.y); b *= 1. + (n2(q * .35) * .5 + n2(q * 1.7) * .3 + n2(q * 7.) * .2 - .5) * uSpeck; } float lit = max(smoothstep(uBand - .05, uBand + .05, dot(n, uSunDir)) * sunlit(1.), uLit); vec3 c = b * mix(uShade * mix(vec3(.94, .95, .9), vec3(1.), .5 + .5 * n.y), uSunCol, lit); c += b * lamps(n); c = min(c, .84) + .16 * (1. - exp(-max(c - .84, 0.) * 4.2)); c = mix(c, uFogCol, smoothstep(uFogNear, uFogFar, vD) * uFogMax); oC = vec4(c, 1.); }`;
export function toon(o = {}) { const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: {}, vertexShader: '', fragmentShader: '', side: o.side ?? THREE.FrontSide }), own = { uTint: { value: new THREE.Color(o.tint ?? 0xffffff) }, uBand: { value: o.band ?? .1 }, uLit: { value: o.lit ?? 0 }, uSpeck: { value: o.speck ?? 0 }, uThin: { value: 0 } }; m.rebuild = () => { m.uniforms = { ...uni, ...own }; m.vertexShader = PV.replace('LIGHTVERT', light.vert.replace(/\bvarying\b/g, 'out')).replace('LIGHTVMAIN', light.vmain); m.fragmentShader = PF.replace('LIGHTFRAG', () => light.frag.replace(/\bvarying\b/g, 'in')); m.needsUpdate = true; }; m.rebuild(); mats.push(m); return m; }
