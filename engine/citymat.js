// How the city is painted: walls, roofs, streets, water, glass, leaves. The light is Wayfarer's (wf/js/glsl.js, toon.js): a lit tone and a tinted
// shade tone, sun shadows, open sky, haze. The surfaces come from bake.js, or from pictures in art/tex once Chat 2 has painted them.
import * as THREE from './three.js';
import { U } from './wf/js/toon.js';
import { LUME } from './wf/js/glsl.js';
const dark = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); dark.needsUpdate = true;
export const CU = {
  uAlb: { value: null }, uNrm: { value: null }, uNoise: { value: null }, uSign: { value: dark }, uName: { value: dark }, uLeaf: { value: null },
  uOrg: { value: new THREE.Vector3() }, uNight: { value: 0 }, uLitW: { value: .4 }, uWetC: { value: 0 }, uMud: { value: 0 }, uHeat: { value: 0 }, uBlow: { value: new THREE.Vector4(.8, .3, .35, 0) }, uSkyT: { value: new THREE.Color(.35, .6, .95) },
  uLA: U.uLA ||= { value: dark }, uLB: U.uLB ||= { value: dark }, uLR: U.uLR ||= { value: new THREE.Vector4(0, 0, 0, 0) }, uInA: { value: new THREE.Vector4(0, 0, 1, 0) }, uInB: { value: new THREE.Vector4(0, 0, 0, 0) }, uSeeC: { value: new THREE.Vector4(0, 0, 0, 0) }, uClip: { value: new THREE.Vector4(0, 0, 0, 0) }
};
const VERT = /* glsl */`
uniform mat4 uShM0, uShM1, uShMD; uniform float uShOff, uTime; uniform vec4 uBlow; uniform vec3 uOrg;
attribute vec4 aCol, aNrm; attribute vec2 aIdf; attribute float aBase; flat varying float vB;
#ifdef FARV
attribute vec2 aCell; attribute float aLay; uniform sampler2D uNearM, uTileM; float aLift;
#endif
varying vec3 vW, vN, vC; varying vec2 vUv; varying float vAO, vD, vE; flat varying float vL; flat varying vec2 vI; varying vec3 vS0, vS1, vSD;
void main(){
  #ifdef FARV
    // where the city stands in full, or in a finer version, the coarse one steps aside
    if (texelFetch(uNearM, ivec2(aCell), 0).r > .5
    #ifdef HORIZON
      || texelFetch(uTileM, ivec2(aCell / 8.), 0).r > .5
    #endif
    ) { gl_Position = vec4(2., 2., 2., 1.); return; }
  #endif
  vec4 wp = vec4(position, 1.); vec3 n = aNrm.xyz; vC = aCol.rgb; vE = 1.;
  #ifdef FARV
    aLift = aLay;
  #endif
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp; n = mat3(instanceMatrix) * n;
    #ifdef USE_INSTANCING_COLOR
      if (mod(aIdf.y, 2.) > .5) vC *= instanceColor;
    #endif
  #endif
  wp = modelMatrix * wp; n = normalize(mat3(modelMatrix) * n);
  #ifdef LEAF
    float sw = aCol.a; vec2 w = wp.xz + uOrg.xz; float g = sin(uTime * 1.7 + w.x * .21 + w.y * .13) * .5 + sin(uTime * 2.9 + w.x * .55 - w.y * .4) * .25; wp.xz += uBlow.xy * (.35 + g) * sw * uBlow.z; wp.y -= abs(g) * sw * .05 * uBlow.z; float fl = sin(uTime * 7. + w.x * 3.1 + w.y * 2.3 + wp.y * 4.) * .025 * sw * uBlow.z; wp.x += fl; wp.z -= fl;
    #ifdef USE_INSTANCING_COLOR
      vC = aCol.rgb * instanceColor;
    #endif
  #endif
  vW = wp.xyz; vN = n; vUv = uv; vAO = aNrm.w; vL = floor(aCol.a * 255. + .5); vI = aIdf; vB = aBase;
  { vec4 so = vec4(vW + vN * uShOff, 1.); vS0 = (uShM0 * so).xyz; vSD = (uShMD * so).xyz; vS1 = (uShM1 * vec4(vW + vN * uShOff * 5., 1.)).xyz; }
  vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv;
  #ifdef FARV
    if (mod(floor(aIdf.y / 256.), 2.) > .5) gl_Position.z -= (aLift * 2.4e-6 + 2e-7) * gl_Position.w;
  #endif
  #ifdef GROUNDS
    gl_Position.z -= (1.5e-5 + vAO0) * gl_Position.w;
  #endif
}`;
const HEAD = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray;
uniform vec3 uSunDir, uSunCol, uShade, uFogCol, uCamPos, uOrg, uSkyT; uniform float uFogNear, uFogFar, uFogMax, uTime, uNight, uLitW, uWetC, uMud, uHeat; uniform vec4 uInA, uInB, uMist, uSeeC; uniform sampler2D uNz;
uniform sampler2DArray uAlb, uNrm; uniform sampler2D uNoise, uSign, uName;
varying vec3 vW, vN, vC; varying vec2 vUv; varying float vAO, vD, vE; flat varying float vL; flat varying float vB; flat varying vec2 vI;
${LUME}
vec3 hazed(vec3 c){ vec3 vd = vW - uCamPos; float vl = max(length(vd), .001), hz = (1. - exp(-pow(max(vl - uFogNear, 0.) / uFogFar, 1.15) * 2.3)) * uFogMax; if (uMist.x > 0.) hz = max(hz, uMist.x * (1. - exp(-vl * uMist.w)) * smoothstep(uMist.y + uMist.z, uMist.y, vW.y)); return mix(c, mix(uFogCol, uSunCol, uShP.x * .34 * pow(max(dot(vd / vl, uSunDir), 0.), 5.)), hz); }
vec3 settle(vec3 c){ return min(c, .82) + .18 * (1. - exp(-max(c - .82, 0.) * 4.2)); }
float dit(){ return fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25))) + .125; }
// whatever stands between the lens and you thins out near you
void see(){ if (uSeeC.w <= 0.) return; vec3 sd = uSeeC.xyz - uCamPos; float sl = length(sd); sd /= max(sl, .01); vec3 sr = vW - uCamPos; float st = dot(sr, sd); if (st > 0. && st < sl - .7) { float so = length(sr - sd * st) / (uSeeC.w * (.3 + .7 * st / sl)); if (so < .74 + .5 * dit()) discard; } float cd = length(sr); if (cd < 1.1 && cd < .35 + .9 * dit()) discard; }
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// a room painted behind a pane: g the way the wall faces, y0 its floor. Lit rooms glow after dark
vec3 roomBehind(vec3 g, float wide, float tall, float seed, float shut){ vec3 t = normalize(vec3(g.z, 0., -g.x)), d = normalize(vW - uCamPos), P = vW + uOrg; float s = dot(P, t) / wide, y = (vW.y - vB) / tall; vec2 id = vec2(floor(s), floor(y)); vec2 f = vec2(fract(s), fract(y)); vec3 r = vec3(dot(d, t) / wide, d.y / tall, max(-dot(d, g), .06) / 4.2);
  vec3 k = vec3(((r.x > 0. ? 1. : 0.) - f.x) / (abs(r.x) < 1e-4 ? 1e-4 : r.x), ((r.y > 0. ? 1. : 0.) - f.y) / (abs(r.y) < 1e-4 ? 1e-4 : r.y), 1. / r.z); float m = min(k.x, min(k.y, k.z)); vec3 q = vec3(f, 0.) + r * m; float a = h12(id + seed), b = h12(id * 1.7 + seed + 9.); vec3 wall = mix(mix(vec3(.86, .80, .68), vec3(.62, .72, .74), a), vec3(.82, .66, .56), step(.8, b)), c;
  if (k.y <= m + 1e-4) c = r.y > 0. ? vec3(.90, .88, .82) : mix(vec3(.50, .36, .24), vec3(.52, .50, .48), step(.5, a)); else { c = wall * (k.z <= m + 1e-4 ? 1. : .84); if (k.z <= m + 1e-4) { vec2 u = q.xy - vec2(.3 + .4 * b, .56); c = mix(c, vec3(.32, .26, .22), step(max(abs(u.x) - .11, abs(u.y) - .1), 0.)); c = mix(c, mix(vec3(.3, .5, .56), vec3(.76, .44, .28), a), step(max(abs(u.x) - .09, abs(u.y) - .08), 0.)); float lo = .22 + .2 * a; c = mix(c, vec3(.36, .27, .22) * (.8 + .5 * b), step(q.y, lo) * step(abs(q.x - .5 - .2 * (b - .5)), .3)); } }
  c *= 1. - .35 * q.z; float cur = step(f.x, .09 + .16 * a) + step(1. - .09 - .16 * a, f.x); float on = step(1. - uLitW, h12(id + seed * 3.1 + 5.)) * smoothstep(.25, .6, uNight); vec3 day = c * mix(vec3(.30, .33, .38), vec3(.07, .08, .13), uNight), lit = c * vec3(1.25, 1.0, .66) * (1.05 - .25 * q.z); c = mix(day, lit, on); vec3 cu = mix(vec3(.80, .76, .68), vec3(.60, .42, .36), step(.6, b)); c = mix(c, cu * mix(mix(.55, .13, uNight), .95, on), min(1., cur) * shut); return c; }
vec3 skyIn(vec3 r){ float u = clamp(r.y, 0., 1.); return mix(uFogCol, uSkyT, pow(u, .55)); }
`;
const FRAG = HEAD + /* glsl */`
float tsz(float L){ return L == 2. ? 3. : L == 5. ? 2. : L == 1. ? 6. : L == 28. ? 12. : 4.; }
vec3 water(){ vec2 w = vW.xz + uOrg.xz; float t = uTime; vec2 a = texture(uNoise, w * .085 + vec2(.013, .021) * t).rg - .5, b = texture(uNoise, w * .19 - vec2(.027, .012) * t).ba - .5; vec2 n2 = a * .5 + b * .6; vec3 N = normalize(vec3(n2.x * .5, 1., n2.y * .5)), V = normalize(uCamPos - vW); float e = abs(vUv.x), dp = smoothstep(1., .3, e); vec3 deep = mix(vec3(.17, .33, .33), vec3(.34, .27, .18), uMud), shal = mix(vec3(.38, .47, .37), vec3(.46, .38, .26), uMud); float sh = sunlit(1.);
  vec3 c = mix(shal, deep, dp) * (1. + .35 * (a.x + b.y)) * mix(uShade, uSunCol, sh * .8 + .1); float fr = .08 + .72 * pow(clamp(1. - dot(N, V), 0., 1.), 3.); c = mix(c, skyIn(reflect(-V, N)) * mix(.8, 1., sh), fr); vec3 H = normalize(V + uSunDir); c += uSunCol * uShP.x * sh * smoothstep(.985, .995, dot(N, H)) * .55; c += lamps(N) * .35;
  float fo = smoothstep(.82, .97, e + (texture(uNoise, w * .3 + t * .02).r - .5) * .16), ln = smoothstep(.58, .66, texture(uNoise, w * .32 + vec2(t * .05, -t * .03)).g) * .5; return mix(c, mix(uShade, uSunCol, sh) * vec3(.86, .93, .9), clamp(fo * .5 + ln * .25, 0., .6)); }
void main(){
  int fl = int(vI.y + .5); float L = vL; if (L > 199.5 && L < 200.5) { gl_FragColor = vec4(hazed(settle(water())), 1.); return; }
  bool sg = L > 200.5, gnd = (fl & 256) != 0, bl = (fl & 2048) != 0, pane = (fl & 32) != 0; if (!gnd) see();
  vec3 G = normalize(vN); if (!gl_FrontFacing) G = -G;
  // where you stand in a house with rooms, they bring their own walls and ceilings: the bare inside of the shell gives way (engine/inner.js)
  if (uInB.x > 0. && !gnd && !pane && G.y < .5 && vW.y < uInB.w && (vW.y > uInB.z || G.y < -.5 && vW.y > uInB.w - .9)) { vec2 q = vW.xz - uInA.xy, l = abs(vec2(q.x * uInA.z - q.y * uInA.w, q.x * uInA.w + q.y * uInA.z)); if (l.x < uInB.x && l.y < uInB.y) discard; }
  vec3 uvl = vec3(vUv, sg ? 0. : L); float bw = 0.; if (bl) uvl.xy /= tsz(L); vec4 A = texture(uAlb, uvl), Mm = texture(uNrm, uvl); vec2 wn = vW.xz + uOrg.xz;
  if (bl) { float L2 = vI.x - 1.; vec3 u2 = vec3(vUv / tsz(L2), L2); vec4 A2 = texture(uAlb, u2), M2 = texture(uNrm, u2); bw = smoothstep(.36, .64, vAO + (A2.a - A.a) * .22 + (texture(uNoise, wn * .13).g - .5) * .55); A = mix(A, A2, bw); Mm = mix(Mm, M2, bw); }
  if (sg) A = vec4((L > 201.5 ? texture(uName, vUv) : texture(uSign, vUv)).rgb, .5);
  vec3 base = A.rgb * vC, rel = vec3(0.); float ao = (bl ? 1. : clamp(vAO, 0., 1.)) * mix(1., Mm.w, .7);
  if (!sg && !pane && vD < 90.) { vec3 d1 = dFdx(vW), d2 = dFdy(vW); vec2 u1 = dFdx(vUv), u2 = dFdy(vUv); vec3 q2 = cross(d2, G), q1 = cross(G, d1); vec3 T = q2 * u1.x + q1 * u2.x, B = q2 * u1.y + q1 * u2.y; float im = max(dot(T, T), dot(B, B)); if (im > 1e-16) { im = inversesqrt(im); vec2 m = Mm.xy * 2. - 1.; rel = (T * im * m.x + B * im * m.y) * smoothstep(90., 40., vD) * (gnd ? .62 : L == 8. ? .34 : .6); } }
  if (gnd) { vec4 n1 = texture(uNoise, wn * .0117), n2 = texture(uNoise, wn * .0031 + .37); float k = n1.r * .6 + n2.g * .4; base *= mix(.82, 1.16, k); if (L == 3. && bw < .5) base = mix(base, base * vec3(1.16, 1.02, .76), smoothstep(.45, .75, n2.b * .6 + n1.b * .4) * .8); if (L == 1.) base *= 1. - .14 * smoothstep(.62, .8, texture(uNoise, wn * .043).b); }
  vec3 V = normalize(uCamPos - vW), c; float lit, sky = openSky(vW + vN * mix(.75, .05, abs(vN.y)));
  float wet = 0.; if (uWetC > .01) { float up = smoothstep(.55, .95, G.y); wet = uWetC * (.35 + .65 * up) * mix(.25, 1., sky); base *= 1. - .30 * wet; if (gnd && L < 24. && L != 3.) { float pd = smoothstep(.56, .64, texture(uNoise, wn * .036).a) * uWetC; wet = max(wet, pd * 1.6); base *= 1. - .22 * pd; } }
  if (gnd) lit = smoothstep(-.12, .98, dot(normalize(G + rel), uSunDir)) * sunlit(1.); else { lit = smoothstep(.09, .15, dot(G, uSunDir)); lit *= sunlit(lit); }
  base *= 1. + clamp(dot(rel, uSunDir + vec3(0., .35, 0.)), -.65, .65) * (.36 + .34 * lit);
  base *= mix(.66, 1., ao); vec3 n = normalize(G + rel);
  vec3 shd = uShade * mix(uBounce, vec3(1.), .5 + .5 * n.y) * mix(.62, 1., sky); if (sky < .5) shd = mix(shd, vec3(dot(shd, vec3(.33))) * vec3(1.06, 1., .92), (.5 - sky) * 1.6); c = base * mix(shd, uSunCol * mix(.86, 1., sky), lit);      // indoors the shade is warm, not blue
  
  if (uHeat > .02 && gnd && (L < 1.5 || L == 2.) && vD > 45.) { float g0 = dot(V, vec3(0., 1., 0.)), mw = texture(uNoise, vec2(wn.x * .011 + wn.y * .003, uTime * .05)).r - .5; float mi = smoothstep(.042 + mw * .018, .018, g0) * smoothstep(45., 110., vD) * uHeat; c = mix(c, skyIn(vec3(-V.x, abs(V.y) + .02 + mw * .05, -V.z)), mi * .8); }
  if (wet > 0.) { vec3 R = reflect(-V, normalize(vec3(rel.x * .4, 1., rel.z * .4))); float fr = pow(1. - max(dot(V, G), 0.), 4.) * min(1., wet) * smoothstep(.5, .9, G.y) * (gnd && (L == 3. || L == 4.) ? .22 : 1.); c = mix(c, skyIn(R) * mix(.55, .9, sky), fr * .75); }
  if ((fl & 8) != 0) { vec3 R = reflect(-V, n); c = mix(c, c * .6 + skyIn(R) * .45, .45) + uSunCol * lit * smoothstep(.9, .97, dot(R, uSunDir)) * .4; }
  float fres = .10 + .62 * pow(1. - max(dot(V, G), 0.), 3.);
  #ifdef GLASSY
    float alpha = 1.;
    if ((fl & 4096) != 0 && vD < 62.) { vec3 R = reflect(-V, G); float k = smoothstep(44., 62., vD); c = skyIn(R) * mix(.7, 1.02, lit) + uSunCol * lit * smoothstep(.965, .985, dot(R, uSunDir)) * .9; alpha = clamp(fres * 1.15 + .04, .06, .9); if (k > 0.) { vec3 in_ = roomBehind(G, 3.4, 2.9, mod(vI.x, 97.), 1.); c = mix(c, mix(in_, c, fres), k); alpha = mix(alpha, 1., k); } gl_FragColor = vec4(hazed(settle(c)), alpha); return; }
  #endif
  if (pane) { vec3 R = reflect(-V, G); vec3 in_ = vI.x > .5 && abs(G.y) < .3 ? roomBehind(G, 3.4, 2.9, mod(vI.x, 97.), 1.) : base * mix(uShade, uSunCol, lit * .5) * .8; c = mix(in_, skyIn(R) * mix(.7, 1.02, lit), fres) + uSunCol * lit * smoothstep(.965, .985, dot(R, uSunDir)) * .7; }
  else if ((L == 18. || L == 17.) && vD > 0.) { float win_ = L == 17. ? smoothstep(.62, .5, A.a) : smoothstep(.46, .34, A.a); if (win_ > .02 && abs(G.y) < .3) { vec3 R = reflect(-V, G); vec3 in_ = roomBehind(G, L == 17. ? 3. : 1.7, 3.4, mod(vI.x, 97.), L == 17. ? 0. : 1.); c = mix(c, mix(in_, skyIn(R) * mix(.7, 1.02, lit), fres + (L == 17. ? .22 : 0.)), win_); } }
  c += base * lamps(n);
  if ((fl & 2) != 0) c = base * vE * 1.35; if ((fl & 512) != 0) c = mix(c, base * vec3(1.5, 1.32, .95), uNight * vE);
  gl_FragColor = vec4(hazed(settle(c)), 1.);
}`;
const LEAFF = HEAD + /* glsl */`
uniform sampler2D uLeaf;
void main(){ vec4 t = texture(uLeaf, vUv); if (t.a < .45) discard; see(); { float cd = distance(vW, uCamPos); if (cd < 2.4 && (cd - .8) / 1.6 < dit()) discard; }
  vec3 N = normalize(vN), V = normalize(uCamPos - vW), base = t.rgb * vC * (.86 + .28 * texture(uNoise, (vW.xz + uOrg.xz) * .05).r); float ao = clamp(vAO, 0., 1.), nd = dot(N, uSunDir); float lit = smoothstep(-.05, .22, nd) * sunlit(1.); float back = pow(max(dot(-V, uSunDir), 0.), 2.) * .5 * lit;
  vec3 c = base * mix(uShade * mix(uBounce, vec3(1.), .5 + .5 * N.y) * mix(.62, 1., ao), uSunCol * mix(.9, 1.12, smoothstep(.2, .9, nd)), lit); c += base * vec3(1.1, 1.15, .5) * back; c += base * lamps(N); if (uWetC > .01) c *= 1. - .14 * uWetC; gl_FragColor = vec4(hazed(settle(c)), 1.); }`;
const uni = () => ({ ...U, ...CU });
const base = (o = {}) => new THREE.ShaderMaterial({ uniforms: uni(), vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, ...o });
export const cityMat = base(), leafMat = base({ fragmentShader: LEAFF, defines: { LEAF: 1 } });
// the ground is drawn first, in its own order: every layer is pulled a hair towards the lens, so that paint lies on asphalt and asphalt on dirt
export const groundMat = base({ vertexShader: VERT.replace('attribute vec2 aIdf;', 'attribute vec2 aIdf; attribute float aLay;').replace('(1.5e-5 + vAO0)', '(aLay * 2.6e-7)').replace('#ifdef FARV\n    aLift = aLay;', 'wp.y += (aLay - 160.) * 1.6e-4;      // each layer a hair above the one below: a real height, so that it holds at every angle\n  #ifdef FARV\n    aLift = aLay;'), defines: { GROUNDS: 1 } }); groundMat.vertexShader = groundMat.vertexShader; cityMat.vertexShader = VERT.replace('(1.5e-5 + vAO0)', '0.'); leafMat.vertexShader = cityMat.vertexShader;
CU.uNearM = { value: dark }; CU.uTileM = { value: dark };
const farOf = (m, d) => { const f = new THREE.ShaderMaterial({ uniforms: uni(), vertexShader: cityMat.vertexShader, fragmentShader: m.fragmentShader, side: THREE.DoubleSide, defines: { ...m.defines, FARV: 1, ...d } }); return f; };
export const farMat = farOf(cityMat, {}), farLeafMat = farOf(leafMat, {}), horizonMat = farOf(cityMat, { HORIZON: 1 });
// panes are drawn after everything solid: clear ones near you, painted rooms behind the rest
export const glassMat = new THREE.ShaderMaterial({ uniforms: uni(), vertexShader: cityMat.vertexShader, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true, defines: { GLASSY: 1 } });
for (const m of [cityMat, leafMat, groundMat]) m.isCity = true;
// what throws a shadow, as the sun sees it
const DV = 'varying vec2 vUv; void main(){ vUv = uv; vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * p; }';
export const depthCity = new THREE.ShaderMaterial({ vertexShader: DV, fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }', side: THREE.DoubleSide });
export const depthLeaf = new THREE.ShaderMaterial({ uniforms: { uLeaf: CU.uLeaf }, vertexShader: DV, fragmentShader: 'uniform sampler2D uLeaf; varying vec2 vUv; void main(){ if (texture2D(uLeaf, vUv).a < .4) discard; gl_FragColor = vec4(1.); }', side: THREE.DoubleSide });
