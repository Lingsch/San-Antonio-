// art/gloss.js (Chat 2): car paint and chrome. Takes a painted material (toonMat with fx) and gives one that also holds the sky, the ground and the sun.
//   const M_gloss = glossy(toonMat({ arr: 1, fx: 1, band: .12, soft: .03 }))
// aFx.x says which corners shine: -2 car paint, -3 chrome. Everything else on the model stays as it is.
export function glossy(m) { const S = m.fragmentShader, cut = '  c += base * lamps(n);'; if (!S.includes(cut)) { console.warn('art: this painted material has changed, cars stay matt'); return m; }
  m.fragmentShader = S.replace(cut, cut + /* glsl */`
  #ifdef USE_FX
    if (vFx.x < -1.5) { vec3 gv0 = normalize(vW - uCamPos), gr = reflect(gv0, n); float ch = step(vFx.x, -2.5), fr = mix(.05 + .55 * pow(1. - max(dot(-gv0, n), 0.), 4.), .86, ch), sun_ = sunlit(1.);
      float hz = gr.y + .035 * sin(gr.x * 9. + gr.z * 7.) + .02 * sin(gr.x * 23. - gr.z * 15.); vec3 up_ = mix(uFogCol, uFogCol * vec3(.46, .68, 1.02), smoothstep(.05, .75, gr.y)), dn = mix(uShade, uSunCol, .45) * vec3(.42, .40, .36), sk = mix(dn, up_, mix(smoothstep(-.42, .42, gr.y), smoothstep(-.03, .03, hz), ch)) * mix(.8, 1., sky);
      c = mix(c, sk * mix(vec3(1.), base * 1.5 + .12, ch * .5), fr); c = mix(c, c * 1.12 + .02, (1. - ch) * smoothstep(-.3, .25, gr.y) * smoothstep(.9, .1, gr.y) * .7);
      float sp = dot(gr, normalize(uSunDir)); c += uSunCol * uShP.x * sun_ * mix(smoothstep(.955, .998, sp) * .55, smoothstep(.98, .99, sp), ch); }
  #endif`); m.isGlossy = true; m.needsUpdate = true; return m; }
