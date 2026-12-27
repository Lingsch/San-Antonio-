// Pure rules. The save contains only numbers, IDs and a copy of each approach.
// "left" includes live attackers as well as reinforcements. Reloads and distant
// despawns can put attackers back in the queue but cannot win a wave.
export const prices = { rally: 8, gate: 4, wall: 2, metal: 5, turret: 10, spikes: 3, wire: 3, snare: 4, crusher: 7, arc: 8, sentry: 16, scatter: 13 };
export function newDistrict(quick = false) {
  return { phase: 'build', quick, credit: quick ? 50 : 0, held: 0, best: 0,
    kills: 0, waves: 0, losses: 0, left: 0, breaches: 0, lanes: [], away: 0 };
}
export const defending = s => s?.phase === 'fight' || s?.phase === 'warning';
export const active = s => defending(s) || s?.phase === 'rest';
export const waveSize = (n, scale = 1) => Math.max(5, Math.ceil((8 + 4 * n + Math.floor(n / 3) * 3) * scale));
export function enemy(n, i) {
  if (n >= 5 && i % Math.max(6, 19 - n) === 0) return 'brute';
  if (n >= 4 && i % 8 === 3) return 'soldier';
  if (n >= 3 && i % 11 === 4) return 'bloat';
  if (n >= 3 && i % 13 === 2) return 'scream';
  if (n > 1 && i % (n < 6 ? 5 : 3) === 1) return 'run';
  return i % 13 === 8 ? 'crawl' : 'walk';
}
export function approach(post, gate) {
  const dx = gate.x - post.x, dz = gate.z - post.z, d = Math.hypot(dx, dz);
  const a = Math.atan2(dx, dz), names = ['South', 'Southeast', 'East', 'Northeast', 'North', 'Northwest', 'West', 'Southwest'];
  return { id: gate.id, x: gate.x, z: gate.z, y: gate.y, ux: dx / (d || 1), uz: dz / (d || 1),
    name: names[(Math.round(a * 4 / Math.PI) + 8) % 8] };
}
export function prepare(s, post, gates, scale) {
  // A breached approach remains open until the player builds a replacement gate.
  if (s.post !== post.id) { s.lanes = []; s.held = 0; s.kills = 0; s.breaches = 0; }
  const lanes = s.lanes.map(q => ({...q}));
  for (const o of gates) {
    const d = Math.hypot(post.x - o.x, post.z - o.z);
    if (d < 6 || d > 30 || Math.abs(post.y - o.y) > 7) continue;
    const i = lanes.findIndex(q => q.id === o.id || Math.hypot(q.x - o.x, q.z - o.z) < 3);
    if (i >= 0) lanes[i] = approach(post, o);
    else if (lanes.length < 6) lanes.push(approach(post, o));
  }
  if (!lanes.length) return false;
  s.post = post.id; s.lanes = lanes; s.wave = s.held + 1;
  s.size = s.left = waveSize(s.wave, scale);
  s.eta = s.held ? 8 : 18; s.away = 0; s.phase = 'warning';
  s.first = (s.wave - 1) % lanes.length;
  s.fronts = Math.min(lanes.length, 1 + Math.floor(s.wave / 2));
  return true;
}
export function held(s) {
  if (s.phase !== 'fight' || s.left > 0) return 0;
  s.held++; s.waves++; s.best = Math.max(s.best, s.held);
  s.phase = 'rest'; s.eta = 45;
  const payment = 7 + Math.min(10, s.held);
  if (s.quick) s.credit += payment;
  return payment;
}
export function end(s, lost) {
  if (lost) s.losses++;
  s.phase = lost ? 'lost' : 'build'; s.left = 0; s.eta = 0; s.away = 0;
}
