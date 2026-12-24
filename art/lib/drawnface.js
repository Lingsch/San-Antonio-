// Wayfarer: faces drawn flat on the skin (Build 16.48). Rod: "Let's go back to a Wind Waker style face". The heads are smooth; eyes, brows, mouth, cheeks,
// make-up, markings, stubble, freckles, lines, paint and scars are all drawings, made in the shader for every point of the skin, so they stay sharp
// however near the lens comes, and move by a change of numbers. (toon.js puts this in under FACEPAINT; folk.js, lookOf and paintOf, gives the numbers.)
export const DRAWN = `
uniform sampler2D uPb, uPc, uPd; uniform vec4 uPt, uWa, uSh, uBe, uUa, uUb; uniform vec3 uCa, uCb, uCc, uRoot, uSt, uFr, uAg, uSr; uniform vec2 uSc; varying vec2 vPt;
uniform vec4 uE1, uE2, uE3, uE4, uE5, uE6, uE7, uB1, uB2, uM1, uM2, uM3, uF1; uniform vec3 uEi, uEw, uEk, uEt, uBc, uMk, uMl, uFb;
float crisp(float v){ float w = max(fwidth(v), .02) * .7; return smoothstep(.5 - w, .5 + w, v); }
float dEdge(float d){ float w = max(fwidth(d), 1e-5) * .75; return smoothstep(-w, w, d); }
// the two lids of an eye at x (-1 the inner corner, 1 the outer): how high the opening goes, how low, and where the upper lid is when it is wide open
vec3 lids(float x){ float xc = clamp(x, -1., 1.), ch = mix(uE2.y, uE2.z, (xc + 1.) * .5), sk = xc - uE7.x * (1. - xc * xc), up = ch + (1. - ch * .55) * pow(max(0., 1. - pow(abs(sk), 2.5)), uE7.z), sl = xc + uE7.y * (1. - xc * xc), lo = ch - (1. + ch * .55) * pow(max(0., 1. - pow(abs(sl), 2.2)), uE7.w);
  float lo2 = mix(lo, up, uE3.x), top = mix(lo2 - .02, up, uE2.w); top = min(top, mix(9., uE3.y > 0. ? .95 - uE3.y * (1. - (xc + 1.) * .5) * 1.3 : .95 + uE3.y * (xc + 1.) * .5 * 1.2, step(.001, abs(uE3.y)))); return vec3(max(top, lo2 - .02), lo2, up); }
vec3 drawnFace(vec3 base, vec2 uv, out float ink){ ink = 0.;
  float X = (uv.x - .5) * 4.9 * .335, Y = uv.y * 1.15 - .13, sd = X < 0. ? -1. : 1., ax = abs(X); vec3 skin = base;
  // cheeks: one flat, faint patch
  { vec2 q = (vec2(ax, Y) - uF1.xy) / uF1.z; float d = 1. - length(q * vec2(1., 1.45)); base = mix(base, base * uFb, dEdge(d) * uF1.w); }
  // the brow: one stroke, blunt at the inner end and running out to a point
  { float t = (ax - uB1.x) / uB1.z, c = uB1.y + uB2.x * 4. * t * (1. - t) + uB2.y * (t - .35), h = uB1.w * min(1., .55 + t * 5.) * pow(max(0., 1. - pow(max(t, 0.), uB2.z)), .8);
    float d = min(h - abs(Y - c), min(t, 1. - t) * uB1.z + uB2.w); float k = dEdge(d) * step(-.1, t) * step(t, 1.05) * step(.0005, uB1.w); base = mix(base, uBc, k); ink = max(ink, k); }
  // the eye
  vec2 e = vec2(ax, Y) - uE1.xy; { float c = cos(uE2.x), s = sin(uE2.x); e = mat2(c, -s, s, c) * e; } vec2 q = e / uE1.zw; float x = q.x;
  { float near = step(abs(x), 1.6) * step(abs(q.y), 2.); vec3 l3 = lids(x); float top = l3.x, lo2 = l3.y, up = l3.z;
    // colour on the lid
    if (uSh.a > .001) { float es = min((up + .46 * (1. - x * x * .72) - q.y) * uE1.w, (q.y - lo2) * uE1.w); es = min(es, (1.12 - abs(x - .06)) * uE1.z); base = mix(base, uSh.rgb, dEdge(es) * near * uSh.a); }
    // the dark edge all round, for those who have one: a slightly larger eye behind the eye; and a line where such an eye is shut
    if (uE6.x > .0005) { vec2 big = uE1.zw + uE6.x, Q = e / big; vec3 L3 = lids(Q.x); float r = min(min(L3.x - Q.y, Q.y - L3.y) * big.y, (1. - abs(Q.x)) * big.x * 1.6), k = dEdge(r) * near; base = mix(base, uEk, k); ink = max(ink, k); }
    if (uE2.w < .3 && uE3.z < .0005) { float o = max(uE6.x, .0065), k = dEdge(min(o - abs(q.y - lo2) * uE1.w, (1. - abs(x)) * uE1.z)) * near; base = mix(base, uE6.x > .0005 ? uEk : uEw, k); ink = max(ink, k * (1. + uE6.w)); }
    float inside = min(min(top - q.y, q.y - lo2) * uE1.w, (1. - abs(x)) * uE1.z * 1.6);
    float k = dEdge(inside) * near; { vec3 c = uEw; float under = (top - q.y) * uE1.w; c = mix(c * mix(vec3(.80, .83, .92), vec3(1.), uE6.w), c, dEdge(under - .024));      // the white, with the lid's shadow on it
      vec2 g = vec2(e.x * sd, e.y) - uE5.xy - vec2(-.10 * uE1.z * sd * (1. - step(.0005, uE6.x)), .02 * uE1.w); float r = length(g / uE4.xy); vec3 ir = mix(uEi * mix(.55, 1., uE6.z), uEi, dEdge(1. - length((g + vec2(0., uE4.y * .62)) / (uE4.xy * vec2(1.25, 1.12))))); ir = mix(ir, uEt, uE6.z * dEdge(1. - length((g + vec2(0., uE4.y * 1.05)) / (uE4.xy * vec2(1.15, .95))))); ir = mix(mix(uEi * .30, ir, uE6.z), ir, dEdge((.90 - r) * uE4.x)); c = mix(c, ir, dEdge((1. - r) * uE4.x) * step(.0005, uE4.x));
      c = mix(c, uEk, dEdge((1. - length(g / (uE4.xy * max(uE4.zw, vec2(.001))))) * uE4.x * uE4.z) * step(.01, uE4.z)); vec2 gm = max(uE4.xy, uE1.zw * .62), gl = g - vec2(.34, .40) * gm; c = mix(c, vec3(1.), dEdge((1. - length(gl / uE5.z)) * uE5.z)); vec2 g2 = g + vec2(.30, .46) * gm; c = mix(c, vec3(1.), dEdge((1. - length(g2 / max(uE6.y, .0001))) * uE6.y) * step(.0005, uE6.y)); base = mix(base, c, k); ink = max(ink, k * (1. + uE6.w)); }
    // the heavy line along the upper lid: thin at the nose, thick over the pupil, and out past the corner to a point
    float wx = 1. + uE3.w, wt = clamp((x - 1.) / max(uE3.w, .001), 0., 1.), th = uE3.z / uE1.w * (.40 + .80 * smoothstep(-1., .55, x)) * (x > 1. ? pow(1. - wt, .8) * .80 : 1. - .20 * smoothstep(.55, 1., x)), mid = top + (x > 1. ? (x - 1.) * 1.15 : 0.);
    float lash = min(mid + th - q.y, q.y - (mid - .025 - .10 * wt * th)) * uE1.w; lash = min(lash, min(x + 1.03, wx - x) * uE1.z);
    // a thin line below, on the outer half
    float ln = min(q.y - (lo2 - uE5.w / uE1.w), lo2 - q.y) * uE1.w; ln = min(ln, min((x + .45) * .2, (.96 - x) * .2)); base = mix(base, mix(skin * .55, uEk, .35), dEdge(ln) * step(.0001, uE5.w) * near);
    float l = dEdge(lash) * near * step(.0005, uE3.z); base = mix(base, uEk, l); ink = max(ink, l); }
  // the mouth: a line; open, a dark shape with a tongue in it; or a row of lamps
  { float t = X / max(uM1.y, .001), a = abs(t), y0 = uM1.x + uM1.z * a * a + uM2.w * t, h = uM2.x * (1. - pow(a, 4.) * .75), op = uM1.w * pow(max(0., 1. - a * a), .6), on = step(.0005, uM1.y);
    if (uM3.x > .5) { float c = floor(t * 2. + .5) * .5, r = uM2.x * 1.25; if (abs(c) < 1.1) { vec2 p = vec2(X - c * uM1.y, Y - uM1.x - uM1.z * c * c + op * .5); float k = dEdge(r - length(p * vec2(1., .72 / (1. + op * 12.)))) * on; base = mix(base, uMk, k); ink = max(ink, k * 2.); } }
    else { if (uM2.y > 0.) { float lu = .017 * pow(max(0., 1. - pow(a / .86, 2.)), .6) - .004 * exp(-pow(a / .13, 2.)), ll = .022 * pow(max(0., 1. - pow(a / .74, 2.)), .7); float d = min(y0 + lu - Y, Y - (y0 - op - ll)); d = min(d, (.9 - a) * uM1.y); base = mix(base, uMl, dEdge(d) * uM2.y * on); }
      float d = min(y0 + h - Y, Y - (y0 - h - op)); d = min(d, (1. - a) * uM1.y); float k = dEdge(d) * on; vec3 mc = uMk; if (op > .004) { mc = mix(mc, vec3(.86, .42, .42), dEdge((y0 - op * .62) - Y)); mc = mix(mc, vec3(.97, .96, .93), dEdge(min(Y - (y0 - .016 * uM2.z), y0 + h * .2 - Y)) * step(.01, uM2.z)); } base = mix(base, mc, k); ink = max(ink, k); } }
  return base; }
// the body: a pale front for those who have one, and the plain vest and drawers that are left when the clothes are off (p.x: under 3.8 an arm, over 4 how far to the front; p.y: how high on the plain body)
vec3 plainBody(vec3 base, vec2 p){ float w = max(fwidth(p.y), .0006) * .75, wf = max(fwidth(p.x), .003) * .75, f = p.x - 4., trunk = smoothstep(-.2 - wf, -.2 + wf, f);
  base = mix(base, uBe.rgb, smoothstep(.22 - wf, .22 + wf, f) * smoothstep(.700, .704, p.y) * uBe.a);
  float neck = 1.172 - .055 * smoothstep(.05, .45, f), la = step(1.5, uUa.a), lb = step(1.5, uUb.a);      // (2: all of the arms, all of the legs, until the clothes have come)
  base = mix(base, uUb.rgb, max(trunk * smoothstep(.850 - w, .850 + w, p.y) * (1. - smoothstep(neck - w, neck + w, p.y)), (1. - trunk) * lb) * min(uUb.a, 1.));
  base = mix(base, uUa.rgb * mix(1., .42 + .58 * smoothstep(.100 - w, .100 + w, p.y), la), trunk * max(smoothstep(.560 - w, .560 + w, p.y), la) * (1. - smoothstep(.862 - w, .862 + w, p.y)) * min(uUa.a, 1.)); return base; }
// first the markings of the people, the roots of the hair, stubble, freckles, lines, paint and scars; then the features over them
vec3 paintedFace(vec3 base, vec2 pt, out float ink){ vec4 b = texture2D(uPb, pt), cc = texture2D(uPc, pt), d = texture2D(uPd, pt);
  base = mix(base, uCa, cc.r * uSc.y); base = mix(base, uCb, cc.g * uSc.y); base = mix(base, uCc, cc.b * uSc.y);
  base = mix(base, uFr, crisp(b.g) * uPt.y); base = mix(base, uSt, crisp(b.r) * uPt.x); base = mix(base, uAg, crisp(b.b) * uPt.z); base = mix(base, uRoot, crisp(b.a) * uPt.w);
  base = mix(base, uSr, crisp(d.g) * uSc.x); base = mix(base, uWa.rgb, crisp(d.r) * uWa.a);
  return drawnFace(base, pt, ink); }`;
