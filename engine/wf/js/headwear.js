// Fit headwear around the sculpted skull. The open crown and panel gaps make room for crests and feelers.
export function fitHeadwear(gear, P, J, jointNames, originalCount, eyeY, unit, emit) {
  if (!gear) return;
  const section = [], head = jointNames.indexOf('head');
  const browJoints = new Set(['brows','browL','browR'].map(n => jointNames.indexOf(n)));
  let crown = eyeY, back = Infinity, nose = -Infinity;
  for (let i = 0; i < originalCount; i += 3) {
    if (J[i] !== head && !browJoints.has(J[i])) continue;
    const k = 3 * i;
    const y0 = Math.min(P[k+1], P[k+4], P[k+7]), y1 = Math.max(P[k+1], P[k+4], P[k+7]);
    if (y1 <= eyeY) continue;
    section.push({k, y0, y1});
    if (J[i] !== head) continue;
    crown = Math.max(crown, y1);
    back = Math.min(back, P[k+2], P[k+5], P[k+8]);
    nose = Math.max(nose, P[k+2], P[k+5], P[k+8]);
  }
  if (!section.length) return;
  const type = gear.type, metal = ['helm', 'kettle', 'crown'].includes(type);
  const dy = crown - eyeY, z0 = (back + nose) / 2, bevel = Math.max(.004, .14 * unit);
  const rgb = [16, 8, 0].map(n => ((gear.col ?? 0x999999) >> n & 255) / 255);
  const segments = 24;
  // Cross each triangle with the horizontal ring and intersect its resulting segment with the radial ray.
  function ring(h, lift = 0) {
    const y = eyeY + Math.min(dy*.94, Math.max(unit * 1.18, dy * .30) + h * dy);
    const cuts = [];
    for (const {k, y0, y1} of section) {
      if (y < y0 || y >= y1) continue;
      const pts = [];
      for (let n = 0; n < 3; n++) {
        const a = k + n * 3, b = k + (n + 1) % 3 * 3, ay = P[a+1], by = P[b+1];
        if ((y >= ay) === (y >= by)) continue;
        const t = (y-ay)/(by-ay);
        pts.push([P[a]+t*(P[b]-P[a]), P[a+2]+t*(P[b+2]-P[a+2])-z0]);
      }
      if (pts.length === 2) cuts.push(pts);
    }
    return Array.from({length:segments}, (_, i) => {
      const angle = 2*Math.PI*i/segments, x = Math.sin(angle), z = Math.cos(angle);
      let radius = 0;
      for (const [[ax,az],[bx,bz]] of cuts) {
        const dx = bx-ax, dz = bz-az, den = x*dz-z*dx;
        if (Math.abs(den) < 1e-8) continue;
        const along = (ax*z-az*x)/den;
        if (along >= 0 && along <= 1) radius = Math.max(radius, (ax*dz-az*dx)/den);
      }
      radius += bevel * 2 + lift;
      return [x*radius, y, z0+z*radius];
    });
  }
  function strip(lower, upper, tint, skip) {
    const col = rgb.map(v => Math.min(1, v*tint));
    for (let i = 0; i < segments; i++) {
      if (skip?.(i)) continue;
      const j = (i+1)%segments;
      emit(lower[i], lower[j], upper[i], col);
      emit(lower[j], upper[j], upper[i], col);
    }
  }
  const brim = ['straw','kettle'].includes(type) ? unit*.9 : type === 'cap' ? unit*.3 : 0;
  const base = ring(0), seam = ring(.05,brim), brow = ring(.14);
  strip(base,seam,.65);
  strip(seam,brow,1.08);
  if (type === 'scarf') return;
  const ridge = ring(type === 'crown' ? .32 : .29, bevel);
  const gap = i => (i+1)%6 === 0;
  strip(brow,ridge,.92,metal ? gap : null);
  if (type === 'crown') return;
  const top = ring(.41);
  strip(ridge,top,metal ? 1.14 : .86,gap);
}
