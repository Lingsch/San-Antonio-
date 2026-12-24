// art/gloss.js (Chat 2): car paint and chrome. Takes a painted material (toonMat with fx) and gives one that also holds the sky, the ground and the sun.
//   const M_gloss = glossy(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 }))
// aFx.x says which corners shine: -2 car paint, -3 chrome. Everything else on the model stays as it is.
// signs: aFx.z = .6 is painted by day and lit by night (a lamp's glass, 1, is dull by day). Every material of ours goes through this
export function signed(m) { const cut = 'if (vFx.z > 2.5) c = base * 1.24;'; if (!m.fragmentShader.includes(cut)) { console.warn('art: this painted material has changed, signs stay dark'); return m; } m.fragmentShader = m.fragmentShader.replace(cut, LIT + ROOM + ' else if (vFx.z > .5 && vFx.z < .8) c = mix(c, base * 1.22 + .02, uGlow); else ' + cut); m.needsUpdate = true; return m; }
// aFx.z = .35: indoors under electric light (zone 249), the same by day and by night: the sun does not come in here
const ROOM = ' if (vFx.z > .2 && vFx.z < .5) c = mix(c, base * vec3(1.03, .97, .87) * (.84 + .12 * n.y + .05 * n.x), .86);';
// the painted fronts (surface 34 a glass wall, 35 a wall with windows): each square of the picture is one room, and after dark about half of them have somebody in
const LIT = /* glsl */` if (uGlow > .01 && vFx.x > 33.5 && vFx.x < 35.5) { vec2 ce = floor(vUv), f = fract(vUv); float r1 = fract(sin(dot(ce, vec2(12.9898, 78.233))) * 43758.5453), r2 = fract(r1 * 57.31), on = vFx.x > 34.5 ? step(.295, f.x) * step(f.x, .705) * step(.28, f.y) * step(f.y, .82) * step(.018, abs(f.x - .5)) * step(.015, abs(f.y - .54)) : step(.28, f.y) * step(f.y, .97) * step(.035, abs(f.x - .5)) * step(.035, f.x) * step(f.x, .965); c = mix(c, mix(vec3(1.02, .80, .46), vec3(.80, .92, 1.), step(.72, r2)) * (.55 + .5 * r2) * (.8 + .25 * f.y), uGlow * on * step(r1, .44)); }`;
export function glossy(m) { signed(m); const S = m.fragmentShader, cut = '  c += base * lamps(n);'; if (!S.includes(cut)) { console.warn('art: this painted material has changed, cars stay matt'); return m; }
  m.fragmentShader = S.replace(cut, cut + /* glsl */`
  #ifdef USE_FX
    if (vFx.x < -1.5) { vec3 gv0 = normalize(vW - uCamPos), gr = reflect(gv0, n); float ch = step(vFx.x, -2.5), fr = mix(.05 + .55 * pow(1. - max(dot(-gv0, n), 0.), 4.), .86, ch), sun_ = sunlit(1.);
      float hz = gr.y + .035 * sin(gr.x * 9. + gr.z * 7.) + .02 * sin(gr.x * 23. - gr.z * 15.); vec3 up_ = mix(uFogCol, uFogCol * vec3(.46, .68, 1.02), smoothstep(.05, .75, gr.y)), dn = mix(uShade, uSunCol, .45) * vec3(.42, .40, .36), sk = mix(dn, up_, mix(smoothstep(-.42, .42, gr.y), smoothstep(-.03, .03, hz), ch)) * mix(.8, 1., sky);
      c = mix(c, sk * mix(vec3(1.), base * 1.5 + .12, ch * .5), fr); c = mix(c, c * 1.12 + .02, (1. - ch) * smoothstep(-.3, .25, gr.y) * smoothstep(.9, .1, gr.y) * .7);
      float sp = dot(gr, normalize(uSunDir)); c += uSunCol * uShP.x * sun_ * mix(smoothstep(.955, .998, sp) * .55, smoothstep(.98, .99, sp), ch); }
  #endif`); m.isGlossy = true; m.needsUpdate = true; return m; }
// for the car you sit in: nothing of it thins out near the lens or opens so that you can be seen
export function whole(m) { for (const [a, b] of [['float cd = distance(vW, uCamPos)', 'float cd = 99. + distance(vW, uCamPos)'], ['if (uSee.w > 0. && (abs(vN.y)', 'if (uSee.w > 1e9 && (abs(vN.y)']]) { if (!m.fragmentShader.includes(a)) console.warn('art: the painted material has changed, your own car may thin out'); m.fragmentShader = m.fragmentShader.replace(a, b); } m.needsUpdate = true; return m; }
