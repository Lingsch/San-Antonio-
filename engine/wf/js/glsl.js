// Wayfarer: the parts of the shader that say how light falls (LUME, worked out in lume.js) and what the ground is made of
// (GROUND, whose pictures come from ground.js). Both are put into the one shader in toon.js.
// How a meadow's colour wanders: drier here, deeper there. The ground and the blades that stand on it ask the same question and so agree.
export const MEADOW = /* glsl */`
uniform sampler2D uNz;
vec3 meadow(vec3 c, vec2 p){ vec4 a = textureLod(uNz, p * .0047, 0.), b = textureLod(uNz, p * .026, 0.); float dry = smoothstep(.44, .68, a.r * .62 + b.g * .38), lush = smoothstep(.46, .70, a.b * .60 + b.r * .40);
  c = mix(c, c * vec3(1.16, .99, .60), dry * .60); return mix(c, c * vec3(.56, .77, .66), lush * .62); }`;

export const LUME = /* glsl */`
#define NL 8
uniform highp sampler2DShadow uSh0, uSh1, uShD; uniform vec4 uShP; uniform sampler2D uPolar; uniform int uNL; uniform vec4 uPL[NL]; uniform vec4 uPLc[NL]; uniform vec3 uBounce; uniform float uWet; uniform sampler2D uLA, uLB; uniform vec4 uLR;
varying vec3 vS0, vS1, vSD; uniform vec4 uCl; uniform highp sampler2D uTop; uniform vec4 uTopP; uniform float uTopY;
float shTap(highp sampler2DShadow m, vec3 p, float t){ p.z = clamp(p.z, 0., .9999); return (texture(m, p + vec3(-t, -t * .4, 0.)) + texture(m, p + vec3(t * .4, -t, 0.)) + texture(m, p + vec3(t, t * .4, 0.)) + texture(m, p + vec3(-t * .4, t, 0.))) * .25; }
// how much of the sun (or moon) gets here: from the sharp map close by, the wide one further off, and the one of whatever moves
float sunFar(){ vec2 e = abs(vS1.xy - .5); float k = max(e.x, e.y); if (k >= .495 || vS1.z > 1.) return 1.; return mix(shTap(uSh1, vS1, uShP.z), 1., smoothstep(.42, .495, k)); }
float sunlit(float want){
  if (uShP.x <= 0. || want <= 0.) return 1.;
  float s; vec2 e = abs(vS0.xy - .5); float k = max(e.x, e.y);
  if (k < .49) { s = shTap(uSh0, vS0, uShP.y); if (k > .43) s = mix(s, sunFar(), smoothstep(.43, .49, k)); } else s = sunFar();
  #ifndef CHAR
    e = abs(vSD.xy - .5); if (max(e.x, e.y) < .49 && s > 0.) s = min(s, shTap(uShD, vSD, uShP.w));
  #endif
  if (uCl.z > 0.) s *= 1. - uCl.z * smoothstep(.50, .68, texture(uNz, vW.xz * uCl.w + uCl.xy).a);      // and the clouds go over
  return mix(1., s, uShP.x);
}
// how much of the open sky stands over a place: under eaves, trees and arches and at the foot of walls there is less of it, and so less light
float openSky(vec3 p){
  vec2 q = (p.xz - uTopP.xy) * uTopP.z, e = abs(q); float k = max(e.x, e.y); if (uTopP.w <= 0. || k > .5) return 1.;
  vec2 m = texture(uTop, vec2(.5 + q.x, .5 - q.y)).xy; float d = m.x - (p.y - uTopY) - .22; if (d <= 0.) return 1.; float v = max(m.y - m.x * m.x, .03);
  return mix(1., v / (v + d * d), uTopP.w * smoothstep(.5, .42, k));
}
float gGloss = 0.; vec3 gV = vec3(0.);
// fires, lamps, spells: each fades with distance, and is stopped by walls, pillars and people that stand in its way
vec3 lamps(vec3 n){
  vec3 o = vec3(0.);
  for (int i = 0; i < NL; i++) { if (i >= uNL) break;
    vec3 d = uPL[i].xyz - vW; float l = length(d), R = max(uPL[i].w, .001), a = 1. - l / R; if (a <= 0.) continue;
    float s = 1.;
    if (uPLc[i].w > 0.) { vec2 h = -d.xz; float r = length(h); if (r > .05) { vec4 q = texture(uPolar, vec2(atan(h.y, h.x) * .15915494 + .5, (float(i) + .5) / float(NL)));
        s = 1. - smoothstep(q.r * R + .10, q.r * R + .55, r);
        float g = q.g * R; if (r > g + .05) { float at = mix(uPL[i].y, vW.y, clamp(g / r, 0., 1.)), top = uPL[i].y - 4. + q.b * 8.; s *= 1. - smoothstep(-.06, .12, top - at) * smoothstep(g + .05, g + .22, r); } } }
    float nl = max(dot(n, d / max(l, .001)), 0.) * .72 + .28;
    o += uPLc[i].rgb * (a * a * 1.15 + a * .12) * nl * s;
    if (gGloss > 0.) o += uPLc[i].rgb * a * s * gGloss * pow(max(dot(n, normalize(d / max(l, .001) + gV)), 0.), 46.) * 2.2;      // a wet floor shows you the torch
  }
  // the city's own lamps, headlights and signs: gathered in one picture of the light round you, seen from above (engine/light.js)
  if (uLR.z > 0.) { vec2 lp = (vW.xz + n.xz * .5 - uLR.xy) * uLR.z + .5, le = abs(lp - .5); if (max(le.x, le.y) < .495) { vec3 la = texture(uLA, lp).rgb, lb = texture(uLB, lp).xyz; float bl = length(lb); vec3 ld = bl > 1e-4 ? lb / bl : vec3(0., 1., 0.); o += la * max(clamp(dot(n, ld) * .72 + .28, 0., 1.), .7 * smoothstep(.5, .9, -n.y)) * (1. - smoothstep(uLR.w + 2.6, uLR.w + 9., vW.y)) * (1. - smoothstep(.41, .495, max(le.x, le.y))); } }
  return o;
}`;

// The ground: pictures of real grass, earth and stone (Blender, seen from above), each laid at its true size, tinted with the colour the
// land has there, and fitted into its neighbours by height, so that grass grows out between the stones of a road's edge.
export const LAY = /* glsl */`
uniform highp sampler2DArray uG, uGn; uniform vec4 uGq;
struct Gd { vec3 c; vec3 n; float h; vec3 e; };
vec2 dA, dB;      // how fast the ground runs past from one pixel to the next: said outright, because each picture is only looked up where it is wanted
Gd lay(float L, vec2 p, float m, vec3 tint, float k){ vec2 uv = p / m, x = dA / m, y = dB / m; vec4 a = textureGrad(uG, vec3(uv, L), x, y); vec3 q = vec3(0.); if (uGq.x > .5) { vec2 t = textureGrad(uGn, vec3(uv, L), x, y).rg * 2. - 1.; q = vec3(t.x, 0., -t.y) * k; } return Gd(a.rgb * 2. * tint, q, a.a, vec3(0.)); }
void over(inout Gd g, float w, Gd t, float s){ float m = smoothstep(.5 - s, .5 + s, w + (t.h - g.h) * .42 * (1. - abs(w * 2. - 1.))); if (w >= .99) m = 1.; g.c = mix(g.c, t.c, m); g.n = mix(g.n, t.n, m); g.h = mix(g.h, t.h, m); g.e = mix(g.e, t.e, m); }
`;
// The floors of the places underground: one picture for what was built and one for what has gathered on it since, thickest along the walls
export const DEEPS = /* glsl */`
varying vec2 vEdge; uniform vec4 uDp; uniform vec3 uDust;
Gd deepHere(vec3 tint){ vec2 P = vUv; dA = dFdx(P); dB = dFdy(P); vec4 na = texture(uNz, P * .0171 + .3), nb = texture(uNz, P * .071 + .2); Gd g = lay(0., P, uDp.x, tint * mix(vec3(1.08, 1.02, .92), vec3(.88, .95, 1.06), smoothstep(.36, .64, na.g)) * (.80 + .40 * na.r), 1.); float w = vEdge.x * .95 + (nb.r - .5) * 1.7 + (na.b - .5) * .9;
  float d = smoothstep(.42, 1.0, w) * uDp.z; if (d > .015) over(g, d, lay(1., P, uDp.y, uDust * (.85 + .3 * na.b), .8), .20); float wet = smoothstep(.56, .70, na.a * .6 + nb.g * .4) * (1. - smoothstep(.35, .75, g.h)) * (1. - d); g.c *= 1. - .30 * wet * uDp.w; g.n *= 1. - .6 * wet * uDp.w; gGloss = uDp.w * (.22 + .78 * wet) * (1. - d * .8);
  g.c *= 1. - .40 * vEdge.x * vEdge.x; return g; }`;
export const GROUND = /* glsl */`
varying vec4 vW0; varying vec3 vDirt; varying float vWood; varying vec2 vRut; flat varying vec2 vKind;
float gsz(float L){ return L < 3.5 ? 4. : L < 5.5 ? 5. : L < 6.5 ? 6. : L < 7.5 ? 4. : L < 8.5 ? 5. : 4.; }      // metres each picture covers: grass, litter, dirt, sand 4; red earth, ash 5; rock 6; cobble 4, flags 5, plaza, columns 4
// what nature lays down: on better devices the picture is laid twice, the second time turned and at another size, and the two are let through each other in patches, so that no eye finds where it repeats
Gd wild(float L, vec2 P, float m, vec3 tint, float k, float mb){ Gd g = lay(L, P, m, tint, k); if (uGq.y > .5) { mat2 r = mat2(.8, -.6, .6, .8); vec2 kA = dA, kB = dB; dA = r * dA; dB = r * dB; Gd b = lay(L, r * P + 1.3, m * 1.37, tint, k * .9); dA = kA; dB = kB; b.n.xz = b.n.xz * r; float t = smoothstep(.40, .60, mb + (b.h - g.h) * .3); g.c = mix(g.c, b.c, t); g.n = mix(g.n, b.n, t); g.h = mix(g.h, b.h, t); } return g; }
Gd groundHere(vec3 tint){
  vec2 P = vW.xz; dA = dFdx(P); dB = dFdy(P); vec3 wx = dFdx(vW), wy = dFdy(vW); float pv = vW0.x, tr = vW0.y * (1. - pv), rk = vW0.z, ea = vW0.w; Gd g = Gd(tint, vec3(0.), .5, vec3(0.)); vec4 na = texture(uNz, P * .0131), nb = texture(uNz, P * .057 + .2); float mac = na.r * .6 + nb.g * .4, mb = nb.r;
  float rut = 0.; if (tr > .03 && vRut.y > .01) { float x = abs(vRut.x) * 4. + (nb.b - .5) * .7; rut = exp(-(x - .78) * (x - .78) / .034) * vRut.y; tr *= 1. - smoothstep(.46, .10, x) * vRut.y * smoothstep(.36, .60, nb.a) * .8; }      // carts have cut two tracks into every road, and grass holds on between them
  if (pv < .985) {
    if (rk < .985) {
      if (ea < .985) { vec3 mt = meadow(tint, P); if (vWood < .985) g = wild(0., P, 4., mt, 1., mb);
        if (vWood > .015) { Gd t = wild(1., P, 4., mix(tint, mt, .5), 1., mb); if (vWood < .985) over(g, vWood, t, .3); else g = t; } }
      if (ea > .015) { float L = vKind.x > 7.5 ? vKind.x - 8. : vKind.x; Gd t = wild(L, P, gsz(L), (vKind.x == 3. ? vec3(.90, .83, .62) : tint) * (.84 + .32 * na.b), .9, mb); if (ea < .985) over(g, ea, t, .22); else g = t; }
      if (tr > .015) { Gd t = wild(2., P, 4., vDirt * (.86 + .28 * na.g), .9, mb); t.c *= 1. - .30 * rut; t.h -= .35 * rut; t.c = mix(t.c, uShade * .92, rut * uWet * .55); over(g, tr, t, .16); }
    }
    if (rk > .015) {      // a cliff is looked at from the side, so its beds lie level and nothing is dragged down it
      vec3 an = abs(vN); bool zx = an.x > an.z; float sg = zx ? sign(vN.x) : sign(vN.z); vec2 uv = vec2(zx ? -vW.z * sg : vW.x * sg, -vW.y) / 6., x = vec2(zx ? -wx.z * sg : wx.x * sg, -wx.y) / 6., y = vec2(zx ? -wy.z * sg : wy.x * sg, -wy.y) / 6.; vec4 a = textureGrad(uG, vec3(uv, 6.), x, y), b = textureGrad(uG, vec3(uv * .27 + .4, 6.), x * .27, y * .27); a = vec4(a.rgb * (.66 + .68 * b.a), a.a * .7 + b.a * .3); vec3 q = vec3(0.);
      if (uGq.x > .5) { vec2 m = textureGrad(uGn, vec3(uv, 6.), x, y).rg * 2. - 1. + (textureGrad(uGn, vec3(uv * .27 + .4, 6.), x * .27, y * .27).rg * 2. - 1.) * .9; q = (zx ? vec3(0., 0., -sg) : vec3(sg, 0., 0.)) * m.x + vec3(0., 1., 0.) * m.y; }
      vec3 rc = vKind.x > 7.5 ? mix(tint, vec3(dot(tint, vec3(.36, .38, .26))) * vec3(1.02, .98, .94), .55) : vKind.x == 4. ? vec3(.71, .41, .28) : vKind.x == 5. ? tint * .95 : vKind.x == 2. ? vec3(.62, .62, .55) : vec3(.67, .67, .69);      // bare rock: grey in the Vale and the north, red in the Reach, and further off whatever that country is made of
      Gd t = Gd(a.rgb * 2. * rc * (.84 + .32 * na.b), q * 1.2, a.a, vec3(0.)); if (rk < .985) over(g, rk, t, .2); else g = t; }
  }
  if (pv > .015) { float st = vKind.y, L = st < .5 ? 7. : st < 1.5 ? 8. : st < 2.5 ? 2. : st < 3.5 ? 9. : 10.; vec3 pc = st < .5 ? vec3(.71, .675, .61) : st < 1.5 ? vec3(.73, .745, .765) : st < 2.5 ? vec3(.80, .56, .35) : st < 3.5 ? vec3(.58, .62, .49) : vec3(.27, .27, .31);
    Gd t = lay(L, P, gsz(L), pc * mix(vec3(1.10, 1.04, .94), vec3(.86, .92, 1.), smoothstep(.36, .64, na.g)) * (.88 + .24 * nb.b), 1.); if (st < 1.5) t.c = mix(t.c, vec3(.34, .46, .20) * (.6 + .9 * t.h), smoothstep(.50, .66, na.b * .6 + nb.a * .4) * smoothstep(.40, .12, t.h) * .85); if (st > 3.5) t.e = vec3(1., .42, .08) * smoothstep(.30, .06, t.h) * .85; if (pv < .985) over(g, pv, t, .16); else g = t; }
  g.c *= .80 + .40 * mac; float wet = uWet * (.55 + .45 * (1. - g.h)); g.c *= 1. - .34 * wet; g.n *= 1. - .5 * wet * (1. - g.h);
  if (vW.y < 0.) g.c = mix(g.c, g.c * vec3(.55, .78, .88), smoothstep(0., -1.6, vW.y));
  return g;
}`;
