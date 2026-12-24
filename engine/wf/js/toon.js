// Wayfarer: the shader and everything drawn with it. A lit tone and a shade tone per surface, tinted shadows, a light rim,
// distance haze. What light there is, and what stands in its way, is worked out by lume.js and shared with every material here:
// the sun or moon with the shadows it throws, the sky and the ground giving some of it back, and up to eight fires and lamps.
import { DRAWN } from './drawnface.js';
import * as THREE from './three.js';
import { LUME, LAY, GROUND, DEEPS, MEADOW } from './glsl.js';

export const NL = 8, dmap = n => { const t = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const NOSH = dmap(1), ONE = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); ONE.needsUpdate = true; const one3 = v => { const t = new THREE.DataArrayTexture(new Uint8Array(v), 1, 1, 1); t.format = THREE.RGBAFormat; t.needsUpdate = true; return t; };

const v4 = () => new THREE.Vector4(0, -999, 0, 0);
export const U = {
  uSee: { value: new THREE.Vector4() },
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(.45, .8, .35).normalize() }, uSunCol: { value: new THREE.Color(1.06, 1.02, .94) },
  uShade: { value: new THREE.Color(.6, .63, .82) }, uFogCol: { value: new THREE.Color(.72, .86, 1) }, uFogNear: { value: 110 }, uFogFar: { value: 340 }, uFogMax: { value: .88 },
  uCharDir: { value: new THREE.Vector3(.5, .64, .58).normalize() }, uCharShade: { value: new THREE.Color(.76, .65, .71) },
  uCamPos: { value: new THREE.Vector3() }, uWind: { value: new THREE.Vector3(.11, 0, .08) }, uGlow: { value: 0 }, uArr: { value: null }, uArn: { value: null },
  uPL: { value: Array.from({ length: NL }, v4) }, uPLc: { value: Array.from({ length: NL }, () => new THREE.Vector4()) }, uNL: { value: 0 }, uPolar: { value: ONE },      // the small lights; each has a row in uPolar that says how far it sees, all round
  uSh0: { value: NOSH }, uSh1: { value: NOSH }, uShD: { value: NOSH }, uShM0: { value: new THREE.Matrix4() }, uShM1: { value: new THREE.Matrix4() }, uShMD: { value: new THREE.Matrix4() }, uShP: { value: new THREE.Vector4(0, .001, .001, .001) }, uShOff: { value: .05 },      // shadows: close by, far off, and of whatever moves
  uBounce: { value: new THREE.Color(.94, .95, .9) }, uWet: { value: 0 }, uNz: { value: ONE }, uCl: { value: new THREE.Vector4(0, 0, 0, .0042) }, uTop: { value: ONE }, uTopP: { value: new THREE.Vector4(0, 0, 0, 0) }, uTopY: { value: 0 }, uMist: { value: new THREE.Vector4(0, 0, 5, .016) }, uFoot: { value: new THREE.Vector4(0, -99, 0, .9) },
  uLA: { value: ONE }, uLB: { value: ONE }, uLR: { value: new THREE.Vector4(0, 0, 0, 0) },      // the lamps of the city (engine/light.js)
  uRel: { value: 1 }, uG: { value: one3([128, 128, 128, 128]) }, uGn: { value: one3([128, 128, 255, 255]) }, uGq: { value: new THREE.Vector4(1, 1, 0, 0) },      // the ground (ground.js)
};

const VERT = /* glsl */`
uniform float uTime; uniform vec3 uWind;
#ifdef SWAY
uniform vec2 uReach; uniform vec4 uFoot; uniform vec4 uCl; ${MEADOW}
#endif
varying vec3 vCol; varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying float vD;
#include <skinning_pars_vertex>
#ifdef USE_SKINNING
uniform vec4 uCloth;
#endif
#ifdef FACEPAINT
attribute vec2 aPt; varying vec2 vPt;
#endif
#ifdef USE_FX
attribute vec3 aFx; varying vec3 vFx;
#endif
#ifdef TERRAIN
attribute vec4 aW0; attribute vec4 aW1; attribute vec3 aDirt; attribute vec2 aRut; varying vec4 vW0; varying vec3 vDirt; varying float vWood; varying vec2 vRut; flat varying vec2 vKind;
#endif
#ifdef DEEP
attribute vec2 aEdge; varying vec2 vEdge;
#endif
uniform mat4 uShM0, uShM1, uShMD; uniform float uShOff; varying vec3 vS0, vS1, vSD;
#ifdef HOLD
uniform vec4 uHold; varying float vHy;
#endif
void main(){
  vec4 wp = vec4(position, 1.); vec3 n = normal;
  #ifdef USE_SKINNING
    mat4 bm = bindMatrixInverse * getBoneMatrix(skinIndex.x) * bindMatrix; vec4 wq = bm * wp; vec3 nq = mat3(bm) * n;      // every vertex belongs to one bone
    if (skinWeight.z > 0.) { mat4 b2 = bindMatrixInverse * getBoneMatrix(skinIndex.y) * bindMatrix; wq = mix(wq, b2 * wp, skinWeight.z); nq = mix(nq, mat3(b2) * n, skinWeight.z); }
    #ifdef FACEPAINT
    if (skinWeight.w > 0.) { mat4 b3 = bindMatrixInverse * getBoneMatrix(skinIndex.z) * bindMatrix; wq = mix(wq, b3 * wp, skinWeight.w); }      // the corners of a mouth
    vPt = aPt;
    #endif
        // clothes and armour lean a little on a second, so elbows, waists and robes bend
    wp = wq; n = nq;
  #endif
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp; n = mat3(instanceMatrix) * n;
  #endif
  wp = modelMatrix * wp; vN = normalize(mat3(modelMatrix) * n);
  #ifdef USE_SKINNING
    { float cw = skinWeight.y; if (cw > 0.) { float ph = uTime * 5.2 + wp.y * 7. + wp.x * 2.3 + wp.z * 1.7; wp.xyz -= uCloth.xyz * cw; wp.x += sin(ph) * cw * uCloth.w; wp.z += cos(ph * 1.3) * cw * uCloth.w; } }      // skirts, cloaks and hair trail behind and stir
  #endif
  #ifdef USE_FX
    vFx = aFx;
    if (aFx.y > 0.) { float ph = uTime * 1.6 + wp.x * .31 + wp.z * .23; wp.x += sin(ph) * aFx.y * uWind.x; wp.z += cos(ph * .83) * aFx.y * uWind.z; wp.y += sin(ph * 1.3) * aFx.y * .02; }
  #endif
  #ifdef SWAY
    float ph2 = uTime * 2.1 + wp.x * .6 + wp.z * .5; float k = position.y * position.y * 1.6 + position.y * .25; float gust = smoothstep(.42, .72, textureLod(uNz, wp.xz * .011 + uCl.xy * 9., 0.).g);      // gusts run over the grass in waves, light on the backs of the blades
    wp.x += (sin(ph2) * .8 + gust * 2.6) * k * uWind.x * 2.4; wp.z += (cos(ph2 * .9) * .8 + gust * 2.6) * k * uWind.z * 2.4; vN = normalize(mix(vN, vec3(0., 1., 0.), .82));
    #ifdef USE_INSTANCING
      vec3 root = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float up = smoothstep(1.2, 2.8, distance(root, cameraPosition));      // a tuft against the lens ducks, so one blade never fills the screen
      if (uReach.x != 0.) { float pri = fract(sin(dot(floor(root.xz * 16.), vec2(12.9898, 78.233))) * 43758.5453), far = abs(uReach.x) * (1. - uReach.y * pri); up *= 1. - smoothstep(far * .80, far, distance(root.xz, uFoot.xz)); }      // thinner and lower towards the edge of what is drawn, so that nothing springs up
      vec2 fw = root.xz - uFoot.xz; float fl = length(fw), fk = (1. - smoothstep(.15, uFoot.w, fl)) * step(abs(root.y - uFoot.y), .9); wp.xz += fw / max(fl, .05) * fk * position.y * 1.1; up *= 1. - .55 * fk;      // and it parts round your feet
      wp.y = mix(root.y, wp.y, up); if (up <= .001) wp.xyz = root;
    #endif
  #endif
  #ifdef HOLD
    #ifdef USE_INSTANCING
      vHy = position.y;
    #else
      vHy = position.y + uHold.z;
    #endif
  #endif
  vW = wp.xyz; vUv = uv; vCol = vec3(1.);
  #ifdef USE_COLOR
    vCol = color;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vCol *= instanceColor;
  #endif
  #if defined(SWAY) && defined(USE_INSTANCING)
    if (uReach.x > 0.) vCol = meadow(vCol, root.xz); vCol *= 1. + gust * position.y * .55;
  #endif
  #ifdef DEEP
    vEdge = aEdge;
  #endif
  #ifdef TERRAIN
    vW0 = aW0; vRut = aRut; vDirt = aDirt; vWood = aW1.x / 255.; vKind = aW1.yz;
  #endif
  { vec4 so = vec4(vW + vN * uShOff, 1.); vS0 = (uShM0 * so).xyz; vSD = (uShMD * so).xyz; vS1 = (uShM1 * vec4(vW + vN * uShOff * 5., 1.)).xyz; }
  vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;

// ---------- what a ruin does to a town it holds (cityhold.js): x which, y how far it has got, z added to the height of anything that is not one of many, w the hour's glow ----------
const HELD = /* glsl */`
#ifdef HOLD
uniform vec4 uHold; varying float vHy; vec3 heldE = vec3(0.);
float hh(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float hn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1., 0.)), f.x), mix(hh(i + vec2(0., 1.)), hh(i + vec2(1., 1.)), f.x), f.y); }
vec3 heldBase(vec3 b, vec3 n, float ground){
  float a = uHold.y, up = max(ground, smoothstep(.42, .8, n.y)), wall = 1. - up; vec2 q = up > .5 ? vW.xz : vec2(dot(vW.xz, normalize(vec2(-n.z, n.x) + 1e-4)), vW.y) + floor(n.xz * 2.5) * 7.;
  float f = hn(q * .55) * .6 + hn(q * 1.9) * .4, g = dot(b, vec3(.3, .59, .11));
  if (uHold.x < 1.5) {      // the Dead Fleet: the colour drained out, salt on every ledge, and a tide line with weed below it
    b = mix(b, vec3(g) * vec3(.70, .86, .93), .66 * a) * (1. - .26 * a);
    float t = smoothstep(1.55 + f * 1.1, 1.25 + f * 1.1, vHy) * wall * a; b = mix(b, mix(vec3(.10, .16, .15), vec3(.16, .27, .21), hn(q * 4.)), t * .82);
    b = mix(b, vec3(.70, .80, .82), up * (1. - ground * .55) * smoothstep(.46, .62, f) * .62 * a); b = mix(b, b * vec3(.62, .70, .74), ground * smoothstep(.62, .40, f) * .8 * a);
  } else if (uHold.x < 2.5) {      // the Combine: dust on top, mud along the bottom, everything the one colour
    b = mix(b, vec3(g) * vec3(1.22, 1.0, .70), .52 * a); b = mix(b, mix(vec3(.80, .62, .36), vec3(.62, .45, .25), hn(q * 1.3)), up * smoothstep(.24, .58, f) * (.72 - .1 * ground) * a);
    float t = smoothstep(1.25 + f * 1.3, .35 + f, vHy) * wall * a; b = mix(b, vec3(.40, .27, .15) * (.8 + .5 * hn(q * 3.)), t * .8);
  } else if (uHold.x < 3.5) {      // the Overgrowth: moss on every top and climbing every wall, with flowers in it
    float hi = 1.2 + 5.4 * a * hn(q * .33 + 3.), pt = hn(q * .19 + 21.), m = max(up * smoothstep(.40, .50, f + .16 * a - (1. - pt) * mix(.10, .30, ground)), wall * smoothstep(hi, hi - 1.1, vHy + 1.6 * (.5 - f)) * smoothstep(.20, .34, f + .06)) * step(.02, a);
    vec3 moss = mix(vec3(.12, .20, .06), vec3(.36, .44, .15), hn(q * 5.5) * .65 + .35 * hn(q * 13.)) * (.80 + .45 * pt); b = mix(b * mix(vec3(1.), vec3(.90, 1.0, .84), a), moss, m * min(.94, .45 + a * .5));
    vec2 c = floor(q * 2.6), o = q * 2.6 - c - .5 - (vec2(hh(c), hh(c + 9.)) - .5) * .5; float k = hh(c + 3.); if (k > .93 && m > .6) { float d = length(o); b = mix(b, k > .978 ? vec3(.96, .95, .90) : k > .955 ? vec3(.93, .42, .66) : vec3(.97, .80, .28), smoothstep(.24, .18, d)); b = mix(b, vec3(.98, .84, .2), smoothstep(.09, .06, d)); }
  } else {      // the Brood: burnt from the top down, ash lying on it, and cracks with fire in them
    float c = smoothstep(.40, .56, f + .16 * smoothstep(1., 8., vHy) * wall); b = mix(b, vec3(g) * vec3(.36, .29, .28), .84 * a * c * (1. - .35 * ground)); b = mix(b, vec3(.60, .565, .55) * (.86 + .28 * hn(q * 3.4)), up * smoothstep(.30, .50, hn(q * .8 + 5.) * .7 + f * .4) * .80 * a); b *= 1. - .10 * a;
    float w = hn(q * .23 + 11.), v = abs(hn(q * 1.15 + 7.) - .5) + .3 * abs(hn(q * 3.1) - .5); float l = smoothstep(.055, .012, v) * smoothstep(.60, .68, w) * a * (ground > .5 ? 1. : smoothstep(5., 2., vHy)); b = mix(b, vec3(.10, .05, .04), smoothstep(.13, .05, v) * smoothstep(.58, .66, w) * a * .8);
    heldE = vec3(1., .36, .07) * l * (1.05 + .25 * sin(uHold.w * 1.7 + vW.x * .7 + vW.z * .5));
  }
  return b; }
#endif
`;
const FRAG = /* glsl */`
precision highp float; precision mediump sampler2DArray;
uniform vec3 uSunDir, uSunCol, uShade, uFogCol, uCamPos, uTint, uCharDir, uCharShade; uniform float uFogNear, uFogFar, uFogMax, uBand, uSoft, uRim, uFlash, uAlpha, uGlow, uLit;
#ifdef USE_ARR
uniform highp sampler2DArray uArr, uArn; uniform float uRel;
#endif
uniform vec4 uSee;
#ifdef USE_MAP2
uniform sampler2D uMap; uniform vec4 uUvT;
#ifdef EYES
uniform vec4 uEyeP; uniform vec2 uEye, uPup; uniform vec3 uIris;
#endif
#endif
varying vec3 vCol; varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying float vD;
#ifdef FACEPAINT
${DRAWN}
#endif
${MEADOW}
uniform vec4 uMist;
${LUME}
${HELD}
#ifdef USE_FX
varying vec3 vFx;
#endif
#if defined(TERRAIN) || defined(DEEP)
${LAY}
#endif
#ifdef TERRAIN
${GROUND}
#endif
#ifdef DEEP
${DEEPS}
#endif
void main(){
  #if !defined(TERRAIN) && !defined(CHAR)
    // whatever is right against the lens thins out instead of filling the screen (a dither, so nothing needs sorting): leaves from further off than trunks and stone
    { float cd = distance(vW, uCamPos), far = 2.2, near = .9; bool leaf = false;      // floors and decks (anything facing up) are left whole
    #ifdef USE_FX
      if (vFx.y > 0.) { far = 3.6; near = 1.4; leaf = true; }
    #endif
      if (cd < far && (leaf || abs(vN.y) < .75 || (uSee.w > 0. && vW.y > uSee.y - .7)) && (cd - near) / (far - near) < fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)))) discard;
      if (leaf && uSee.w < 0.) { vec3 ld = uSee.xyz - uCamPos; float ll = length(ld); ld /= ll; vec3 lr = vW - uCamPos; float lt = dot(lr, ld);      // out of doors only leaves open, so a bough never hides you
        if (lt > 0. && lt < ll - .5 && length(lr - ld * lt) / (-uSee.w * (.35 + .65 * lt / ll)) < .72 + .5 * fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)))) discard; } }
    if (uSee.w > 0. && (abs(vN.y) < .75 || vW.y > uSee.y - .7)) { vec3 sd = uSee.xyz - uCamPos; float sl = length(sd); sd /= sl; vec3 sr = vW - uCamPos; float st = dot(sr, sd);      // underground, a wall between the lens and you opens in a ragged hole
      if (st > 0. && st < sl - .9) { float so = length(sr - sd * st) / (uSee.w * (.3 + .7 * st / sl)); if (so < .78 + .4 * fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)))) discard; } }
  #endif
  vec3 base = vCol * uTint;
  #if defined(DEEP)
    Gd gd = deepHere(vCol); base = gd.c; gV = normalize(uCamPos - vW);
  #elif defined(TERRAIN)
    Gd gd = groundHere(vCol); base = gd.c;
  #else
    #if defined(USE_ARR) && defined(USE_FX)
      vec3 rel = vec3(0.); { vec3 px = dFdx(vW), py = dFdy(vW); vec2 ua = dFdx(vUv), ub = dFdy(vUv); if (vFx.x > -.5) { vec3 at = vec3(vUv, floor(vFx.x + .5)); base *= textureGrad(uArr, at, ua, ub).rgb * 2.;      // what it is covered with: stone, boards, tiles, straw (ground.js), and how that leans at every point, whichever way the surface is turned
        if (uRel > 0.) { vec2 t = textureGrad(uArn, at, ua, ub).rg * 2. - 1.; float dt = ua.x * ub.y - ua.y * ub.x; if (abs(dt) > 1e-14) { float s = sign(dt); rel = (normalize((px * ub.y - py * ua.y) * s) * t.x + normalize((py * ua.x - px * ub.x) * s) * t.y) * uRel; } } } }
    #endif
  #endif
  #if defined(HOLD) && !defined(CHAR)
    #ifdef TERRAIN
      base = heldBase(base, normalize(vN), 1.);
    #else
      if (vFx.z < .5) base = heldBase(base, normalize(vN), 0.);
    #endif
  #endif
  #ifdef USE_MAP2
    vec4 t = texture2D(uMap, vUv * uUvT.zw + uUvT.xy); if (t.a < .5) discard;
    #ifdef EYES
    { float em = clamp((1. - t.a) * 4., 0., 1.); if (em > .01) { float sx = vUv.x < .5 ? -1. : 1.; vec2 q = vUv - vec2(.5 + sx * uEyeP.x, uEyeP.y) - uEye;
        vec3 ec = mix(uIris, vec3(1.), smoothstep(.9, 1.02, length(q / uEyeP.zw)));
        ec = mix(vec3(.086, .063, .055), ec, smoothstep(.88, 1.06, length((q + vec2(0., .008)) / (uEyeP.zw * uPup))));
        ec = mix(vec3(1.), ec, smoothstep(.8, 1.05, length((q - vec2(-.41, .49) * uEyeP.zw) / (uEyeP.z * .32))));
        t.rgb = mix(t.rgb, ec, em); } }
    #endif
    base *= t.rgb;
  #endif
  float ink = 0.;
  #ifdef FACEPAINT
    if (vPt.x > 2.4) base = plainBody(base, vPt); else if (vPt.x > .1) base = paintedFace(base, vPt - vec2(.5, 0.), ink);      // folk.js: what is drawn on a body and a face
  #endif
  vec3 n = normalize(vN);
  #ifndef SWAY
    if (!gl_FrontFacing) n = -n;      // blades of grass are lit alike from both sides
  #endif
  float sky = openSky(vW + vN * mix(.75, .05, abs(vN.y)));
  #ifdef DEEP
    n = normalize(n + gd.n); vec3 c = base * mix(uShade, uSunCol, uLit * (.72 + .56 * max(dot(n, uSunDir), 0.)));
  #elif defined(CHAR)
    float lit = max(smoothstep(uBand - uSoft, uBand + uSoft, dot(n, uCharDir)) * (.25 + .75 * sunlit(1.)), uLit);
    vec3 shd = uCharShade * mix(.74, 1., sky);
    #ifdef FACEPAINT
      shd = mix(shd, vec3(max(shd.r, max(shd.g, shd.b))), min(1., ink * .55));      // the white of an eye stays white in the shade
    #endif
    vec3 c = base * mix(shd, uSunCol, lit);
  #else
    #ifdef TERRAIN
      n = normalize(n + gd.n); float lit = smoothstep(-.12, .98, dot(n, uSunDir)) * sunlit(1.);
    #else
      float lit = smoothstep(uBand - uSoft, uBand + uSoft, dot(n, uSunDir)); if (uLit < .01) lit *= sunlit(lit); lit = max(lit, uLit);
      #if defined(USE_ARR) && defined(USE_FX)
        base *= 1. + clamp(dot(rel, uSunDir + vec3(0., .35, 0.)), -.65, .65) * (.36 + .34 * lit); n = normalize(n + rel);
      #endif
    #endif
    vec3 c = base * mix(uShade * mix(uBounce, vec3(1.), .5 + .5 * n.y) * mix(.56, 1., sky), uSunCol * mix(.86, 1., sky), lit);
  #endif
  c += base * lamps(n);
  if (ink > 1.) c = mix(c, base * 1.05, min(1., ink - 1.));      // eyes that shine by themselves
  #ifdef RIM
    vec3 v = normalize(uCamPos - vW); float rim = smoothstep(.6, .68, 1. - max(dot(n, v), 0.));
    c += uRim * rim * lit * uSunCol * (base * .5 + .12);
  #endif
  #ifdef USE_FX
    if (vFx.z > 2.5) c = base * 1.24; else if (vFx.z > .5) c = mix(c * .5 + vec3(.05, .09, .15), base * vec3(1.55, 1.25, .7), vFx.z > 1.5 ? 1. : uGlow);
  #endif
  #ifdef TERRAIN
    c += gd.e;
  #endif
  #ifdef HOLD
    c += heldE;
  #endif
  #ifdef FACEPAINT
    c = min(c, .93) + .07 * (1. - exp(-max(c - .93, 0.) * 9.));      // flat clear colours: they keep their hue until they are nearly white
  #else
  c = min(c, .82) + .18 * (1. - exp(-max(c - .82, 0.) * 4.2));      // bright light settles into the colour instead of burning it white
  #endif
  c = mix(c, vec3(1.), uFlash);
  { vec3 vd = vW - uCamPos; float vl = max(length(vd), .001), hz = smoothstep(uFogNear, uFogFar, vD) * uFogMax; if (uMist.x > 0.) hz = max(hz, uMist.x * (1. - exp(-vl * uMist.w)) * smoothstep(uMist.y + uMist.z, uMist.y, vW.y));      // haze with distance, mist in the hollows at dawn, and both of them bright towards the sun
    c = mix(c, mix(uFogCol, uSunCol, uShP.x * .40 * pow(max(dot(vd / vl, uSunDir), 0.), 5.)), hz); }
  gl_FragColor = vec4(c, uAlpha);
}`;

export const DEPTH = () => new THREE.ShaderMaterial({ uniforms: { ...U, uCloth: { value: new THREE.Vector4() } }, vertexShader: VERT, fragmentShader: 'precision mediump float; void main(){ gl_FragColor = vec4(1.); }', defines: { USE_FX: 1 }, side: THREE.DoubleSide, vertexColors: false });      // what a thing looks like to the sun: only how far off it is
export const isToon = m => m.isShaderMaterial && m.fragmentShader === FRAG;
// o: { arr, fx, terrain, sway, rim, map, band, soft, tint, side, transparent, vc, lit }
export function toonMat(o = {}) {
  const defines = {};
  if (o.arr) defines.USE_ARR = 1; if (o.fx) defines.USE_FX = 1; if (o.terrain) defines.TERRAIN = 1; if (o.sway) defines.SWAY = 1; if (o.rim) defines.RIM = 1; if (o.map) defines.USE_MAP2 = 1; if (o.char) defines.CHAR = 1; if (o.eyes) defines.EYES = 1; if (o.deep) defines.DEEP = 1;
  const uniforms = { ...U, uBand: { value: o.band ?? .1 }, uSoft: { value: o.soft ?? .025 }, uRim: { value: o.rim ?? 0 }, uTint: { value: new THREE.Color(o.tint ?? 0xffffff) },
    uFlash: { value: 0 }, uAlpha: { value: o.alpha ?? 1 }, uLit: { value: o.lit ?? 0 }, uReach: { value: new THREE.Vector2(...(o.reach || [0, 0])) }, uMap: { value: o.map || null }, uUvT: { value: new THREE.Vector4(0, 0, 1, 1) } };
  if (o.char) uniforms.uCloth = { value: new THREE.Vector4(0, 0, 0, .008) };
  if (o.paint) { const p = o.paint, vec = a => a.length === 4 ? new THREE.Vector4(...a) : a.length === 3 ? new THREE.Vector3(...a) : new THREE.Vector2(...a); defines.FACEPAINT = 1; for (const [k, v] of [['uPb', p.b], ['uPc', p.c], ['uPd', p.d]]) uniforms[k] = { value: v }; for (const [k, v] of [['uPt', p.t], ['uWa', p.w], ['uSh', p.sh], ['uSc', p.sc], ['uBe', p.be], ['uUa', p.ua], ['uUb', p.ub], ...Object.entries(p.c3), ...Object.entries(p.look)]) uniforms[k] = { value: vec(v) }; }
  if (o.eyes) { uniforms.uEyeP = { value: new THREE.Vector4(...o.eyes.p) }; uniforms.uEye = { value: new THREE.Vector2() }; uniforms.uPup = { value: new THREE.Vector2(...o.eyes.pup) }; uniforms.uIris = { value: new THREE.Color(o.eyes.iris) }; }
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, defines, vertexColors: o.vc !== false, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent });
  if (o.transparent) m.depthWrite = o.depthWrite ?? true; if (o.paint) m.defaultAttributeValues = { ...m.defaultAttributeValues, aPt: [0, 0] };      // clothes have no face to paint
  return m;
}
// people and creatures are lit from over the camera's right shoulder, whatever the hour: the edge between light and shade
// then runs down one side of a face, as it does in a cartoon, and never straight across it. Their shade is warmer than the world's.
const _f = new THREE.Vector3(), _warm = new THREE.Color(.86, .68, .7);
export function charLight(cam) { _f.set(0, 0, -1).applyQuaternion(cam.quaternion); _f.y = 0; if (_f.lengthSq() < 1e-6) _f.set(0, 0, -1); _f.normalize();
  U.uCharDir.value.set(-_f.x * .5 - _f.z * .52, .62, -_f.z * .5 + _f.x * .52).normalize(); U.uCharShade.value.copy(U.uSunCol.value).multiply(_warm).lerp(U.uShade.value, .42); }
// the shared materials
export const M = {};
export function initMaterials(arr) {
  U.uArr.value = arr[0]; U.uArn.value = arr[1];
  M.world = toonMat({ arr: 1, fx: 1, band: .12, soft: .03 });                  // buildings, trees, rocks, props (texture layer per vertex)
  M.worldIn = toonMat({ arr: 1, fx: 1, band: .12, soft: .03, lit: .55 });      // interiors: walls face inward, softly lit
  M.terrain = toonMat({ terrain: 1 });
  M.deep = toonMat({ deep: 1, lit: .5 }); Object.assign(M.deep.uniforms, { uG: { value: U.uG.value }, uGn: { value: U.uGn.value }, uDp: { value: new THREE.Vector4(4, 4, 1, .3) }, uDust: { value: new THREE.Color(.4, .35, .3) } });      // the floors underground (ground.js, dungeonart.js)
  M.char = toonMat({ char: 1, rim: .55, band: .08, soft: .02 });                        // people and creatures (vertex colour only)
  M.grass = toonMat({ sway: 1, band: -.3, soft: .5, side: THREE.DoubleSide }); M.turf = toonMat({ sway: 1, band: -.3, soft: .5, side: THREE.DoubleSide, reach: [20, .7] }); M.tall = toonMat({ sway: 1, band: -.3, soft: .5, side: THREE.DoubleSide, reach: [44, .5] }); M.bloom = toonMat({ sway: 1, band: -.3, soft: .5, side: THREE.DoubleSide, reach: [-44, .5] });      // farsky's own, the meadow close by, its taller tufts, and flowers (which keep their own colours)
  M.flat = toonMat({ band: -1, soft: .01 });                                   // always lit (signs, small glowing things)
}
// the same materials for a town that a ruin holds: made the first time one is come to
export const HOLD = { value: new THREE.Vector4(0, 0, 0, 0) }; let HM = null;
export function heldMats() { if (HM) return HM; HM = new Map(); const add = (m, n) => { n.defines.HOLD = 1; n.uniforms.uHold = HOLD; HM.set(m, n); }; add(M.world, toonMat({ arr: 1, fx: 1, band: .12, soft: .03 })); add(M.worldIn, toonMat({ arr: 1, fx: 1, band: .12, soft: .03, lit: .55 })); add(M.terrain, toonMat({ terrain: 1 })); for (const [a, b] of HM) for (const k in a.uniforms) b.uniforms[k] = a.uniforms[k]; return HM; }
// a material of its own for one character (so it can flash white, fade, or be tinted like a ghost)
export const charMat = (o = {}) => toonMat({ char: 1, rim: o.rim ?? .55, band: o.band ?? .08, soft: o.soft ?? .02, tint: o.tint, transparent: o.transparent, alpha: o.alpha, lit: o.lit, paint: o.paint });
export const faceMat = (tex, o = {}) => toonMat({ char: 1, map: tex, eyes: tex.eyes, rim: o.rim ?? .55, band: .08, soft: .02, vc: false, tint: o.tint, transparent: o.transparent, alpha: o.alpha, lit: o.lit });

// ---------- water ----------
export function waterMat() {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uDeep: { value: new THREE.Color('#1560c8') }, uShallow: { value: new THREE.Color('#38b4ea') }, uFoam: { value: new THREE.Color('#f4fbff') } },
    vertexShader: /* glsl */`attribute float aDepth; varying float vDepth; varying vec3 vW; varying float vD;
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; vDepth = aDepth; vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`precision highp float;
      uniform float uTime, uFogNear, uFogFar, uFogMax; uniform vec3 uDeep, uShallow, uFoam, uFogCol, uSunCol, uShade, uSunDir;
      varying float vDepth; varying vec3 vW; varying float vD;
      vec2 hash(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      float voro(vec2 x){ vec2 n = floor(x), f = fract(x); float m1 = 8., m2 = 8.;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 o = hash(n + g); o = .5 + .5 * sin(uTime * .7 + 6.2831 * o); float d = length(g + o - f); if (d < m1) { m2 = m1; m1 = d; } else if (d < m2) m2 = d; }
        return m2 - m1; }
      void main(){
        float e = voro(vW.xz * .62 + vec2(uTime * .05, uTime * .02));
        float pch = sin(vW.x * .11 + uTime * .13) * sin(vW.z * .09 - uTime * .08) + sin(vW.x * .037 - vW.z * .051 + uTime * .05) * .6;
        float line = (1. - smoothstep(.012, .04, e)) * smoothstep(.25, .7, pch);
        vec3 c = mix(uShallow, uDeep, smoothstep(.1, 3.2, vDepth));
        // A local current in the Salt Coast. Fade to the existing lake shader outside it.
        float coast = 1. - smoothstep(195., 340., length(vW.xz - vec2(0.,-1060.)));
        if(coast > .001) {
          float phase = vW.z * 1.84 + uTime * 1.17 + sin(vW.x * .56 + uTime * .38);
          float swell = sin(phase) * .55 + sin(.82 * vW.x - 1.23 * vW.z + uTime * .81) * .45;
          float glint = smoothstep(.76,.96,swell) * smoothstep(.02,.42,e+.18*pch) * (1. - smoothstep(75.,175.,vD));
          float shoal = smoothstep(.26,7.,vDepth + .26 * swell);
          vec3 tide = mix(vec3(.28,.75,.72),vec3(.085,.29,.42),shoal);
          tide *= 1. + .09 * swell + .055 * pch;
          float breaker = 1. - smoothstep(.025,.19,abs(vDepth - .74 - .18*sin(phase*.64)));
          tide = mix(tide, uFoam, max(.62 * breaker, .67 * glint));
          c = mix(c,tide,coast);
        }
        c *= 1. + .035 * sin(vW.x * .35 + vW.z * .22 + uTime * .8);
        c = mix(c, uFoam, line * .75 * smoothstep(.25, 1.4, vDepth));
        float fo = 1. - smoothstep(0., .3, vDepth - .1 - .09 * sin(uTime * 1.5 + vW.x * .8 + vW.z * .6));
        c = mix(c, uFoam, clamp(fo, 0., 1.) * .92);
        float day = clamp(uSunDir.y * 3. + .35, 0., 1.);
        c *= mix(uShade * 1.05, uSunCol, day * .85 + .15);
        c = mix(c, uFogCol, smoothstep(uFogNear, uFogFar, vD) * uFogMax);
        gl_FragColor = vec4(c, .93);
      }`,
    transparent: true, depthWrite: false,
  });
}

// ---------- sky ----------
export const SKY = { uTop: { value: new THREE.Color('#2f7fe8') }, uMid: { value: new THREE.Color('#7cc4f6') }, uBot: { value: new THREE.Color('#d4efff') }, uSunC: { value: new THREE.Color('#fff6c8') },
  uMoonDir: { value: new THREE.Vector3(-.4, .6, -.5).normalize() }, uStars: { value: 0 }, uMoonC: { value: new THREE.Color('#e8f0ff') } };
export function skyMesh() {
  const m = new THREE.ShaderMaterial({ uniforms: { ...SKY, uSunDir: U.uSunDir, uTime: U.uTime }, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`precision highp float; uniform vec3 uTop, uMid, uBot, uSunC, uSunDir, uMoonDir, uMoonC; uniform float uStars, uTime; varying vec3 vDir;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ vec3 d = normalize(vDir); float h = d.y;
        vec3 c = mix(uMid, uTop, smoothstep(.02, .62, h)); c = mix(uBot, c, smoothstep(-.1, .16, h));
        float sd = dot(d, uSunDir);
        c += uSunC * pow(max(sd, 0.), 24.) * .22;
        c = mix(c, uSunC, smoothstep(.9989, .9993, sd));
        float ring = smoothstep(.9965, .9972, sd) * (1. - smoothstep(.9976, .9982, sd)); c = mix(c, uSunC, ring * .35);
        float md = dot(d, uMoonDir); float moon = smoothstep(.9984, .9988, md);
        vec3 mc = uMoonC; float scar = smoothstep(.99955, .99975, dot(d, normalize(uMoonDir + vec3(.012, .006, 0.)))); mc = mix(mc, mc * vec3(.62, .66, .86), scar);
        c = mix(c, mc, moon * (uStars * .75 + .25));
        if (uStars > .01 && h > 0.) { vec2 g = d.xz / (d.y + .35) * 46.; vec2 id = floor(g); float s = h21(id); vec2 f = fract(g) - .5 - (vec2(h21(id + 3.1), h21(id + 7.7)) - .5) * .6;
          float st = step(.93, s) * smoothstep(.09, .02, length(f)) * (.6 + .4 * sin(uTime * 2. + s * 60.)); c += vec3(st) * uStars * (1. - moon); }
        gl_FragColor = vec4(c, 1.); }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), m); mesh.frustumCulled = false; mesh.renderOrder = -10; return mesh;
}

// ---------- particles: one instanced batch of camera-facing sprites ----------
export class Particles {
  constructor(tex, max = 420) {
    this.max = max; this.n = 0; this.p = [];
    const g = new THREE.InstancedBufferGeometry(); const q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    this.aPos = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); this.aPar = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    for (const a of [this.aPos, this.aPar, this.aCol]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iPos', this.aPos); g.setAttribute('iPar', this.aPar); g.setAttribute('iCol', this.aCol);
    const m = new THREE.ShaderMaterial({ uniforms: { uMap: { value: tex }, uFogCol: U.uFogCol, uFogNear: U.uFogNear, uFogFar: U.uFogFar }, transparent: true, depthWrite: false,
      vertexShader: /* glsl */`attribute vec3 iPos; attribute vec4 iPar; attribute vec3 iCol; varying vec2 vUv; varying vec4 vC; varying float vD;
        void main(){ float fr = floor(iPar.z + .5); vec2 cell = vec2(mod(fr, 4.), 3. - floor(fr / 4.)); vUv = (uv + cell) * .25;
          float s = sin(iPar.y), c = cos(iPar.y); vec2 q = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * iPar.x;
          vec4 mv = viewMatrix * vec4(iPos, 1.); mv.xy += q; vD = -mv.z; vC = vec4(iCol, iPar.w); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`precision highp float; uniform sampler2D uMap; uniform vec3 uFogCol; uniform float uFogNear, uFogFar; varying vec2 vUv; varying vec4 vC; varying float vD;
        void main(){ vec4 t = texture2D(uMap, vUv); float a = t.a * vC.a; if (a < .02) discard; vec3 c = t.rgb * vC.rgb; c = mix(c, uFogCol, smoothstep(uFogNear, uFogFar, vD) * .7); gl_FragColor = vec4(c, a); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; g.instanceCount = 0;
  }
  // o: {x,y,z, vx,vy,vz, life, size, grow, frame, col:[r,g,b], rot, spin, grav, fade (0..1 start of fade), drag}
  add(o) { if (this.p.length >= this.max) this.p.shift(); this.p.push({ vx: 0, vy: 0, vz: 0, life: .6, size: .5, grow: 0, frame: 0, col: [1, 1, 1], rot: 0, spin: 0, grav: 0, fade: .5, drag: 0, a: 1, ...o, t: 0 }); }
  update(dt) {
    const P = this.p, pos = this.aPos.array, par = this.aPar.array, col = this.aCol.array; let n = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i]; p.t += dt; if (p.t >= p.life) continue;
      p.vy -= p.grav * dt; if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.vz *= k; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.spin * dt;
      const u = p.t / p.life, a = (u > p.fade ? 1 - (u - p.fade) / (1 - p.fade) : 1) * p.a;
      pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = p.z; par[n * 4] = p.size + p.grow * u; par[n * 4 + 1] = p.rot; par[n * 4 + 2] = p.frame; par[n * 4 + 3] = a;
      col[n * 3] = p.col[0]; col[n * 3 + 1] = p.col[1]; col[n * 3 + 2] = p.col[2]; P[n++] = p; }
    P.length = n; this.mesh.geometry.instanceCount = n; this.aPos.needsUpdate = this.aPar.needsUpdate = this.aCol.needsUpdate = true;
  }
}
// small lights: call clearLights() each frame, then addLight for the nearest few
let nPL = 0;
export function clearLights() { nPL = 0; U.uNL.value = 0; }
export function addLight(x, y, z, r, cr, cg, cb) { if (nPL >= NL) return; U.uPL.value[nPL].set(x, y, z, r); U.uPLc.value[nPL].set(cr, cg, cb, 0); U.uNL.value = ++nPL; }
