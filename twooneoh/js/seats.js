// Schedules and seat choices live here so the phone, door and scene use the same rules.
import { LM, outof } from '../../art/landmarks.js';
import { T } from '../../people/host.js';
import { hash } from '../../people/rng.js';
import { gameOn } from '../../people/data/team.js';

// Several blocks separate the middle of the Coliseum neighborhood from the arena.
// Use the plaza in front of the south doors, outside the building's solid shell.
const [x, z] = outof(LM.arena, 0, 61);
export const gate = { x, z };
export const forSale = (g, clock) => !!g?.home && clock < T.at(g.day, g.hour + 1.2);
export const entry = (g, clock) => forSale(g, clock) && clock >= T.at(g.day, g.hour - 2);
export function listings(seed, clock) {
  const games = [];
  for (let d = T.day(clock); d <= T.day(clock) + 24 && games.length < 4; d++) {
    const g = gameOn(seed, d);
    if (forSale(g, clock)) games.push(g);
  }
  return games;
}
export function boxOffice(g, tix) {
  if (!g?.home) return [];
  if (tix?.includes(g.day)) return [{ tier: 'middle', label: 'Show the tickets on your phone', price: 0 }];
  return [['upper', 'All the way up', 24], ['middle', 'Halfway', 68], ['floor', 'On the floor', 260]]
    .map(([tier, label, price]) => ({ tier, label, price: price * (g.round ? 1.8 : 1) }));
}

// Clock stopped during a late timeout. The score still has to add up to the game in the paper.
// Before overtime, the lower of the two final scores is the tie at the end of regulation.
export function timeoutScore(g) {
  if (g.ot) return { us: Math.min(g.us, g.them), them: Math.min(g.us, g.them), clock: '0:40' };
  const close = Math.abs(g.us - g.them) < 8, r = hash('timeout', g.day, g.vs);
  const left = n => close ? 2 + n % 4 : 10 + n % 8;
  return { us: g.us - left(r), them: g.them - left(r >>> 8), clock: close ? '0:40' : '6:00' };
}

// With the camera on the near sideline we see three banks of seats. Leave stairs between blocks.
export const rise = .47, tread = .96, pitch = .67;
export const stands = [{ x: 0, z: -10.8, yaw: 0, cols: 48 }, ...[-1, 1].map(s => ({ x: 17 * s, z: 0, yaw: -s * Math.PI / 2, cols: 28 }))];
export const rows = 7;
export function arenaSeats(seed, day, amount) {
  const out = [];
  for (const bank of stands) {
    const c = Math.cos(bank.yaw), s = Math.sin(bank.yaw);
    for (let r = 0; r < rows; r++) for (let i = 0; i < bank.cols; i++) {
      const col = i - (bank.cols - 1) / 2;
      if (Math.abs(Math.abs(col) - (bank.cols === 48 ? 14 : 8)) < 1) continue;
      const u = col * pitch, v = -r * tread, h = hash(seed, day, bank.x, r, i);
      out.push({ x: bank.x + u * c + v * s, y: r * rise + .22, z: bank.z - u * s + v * c,
        yaw: bank.yaw, h, filled: h / 4294967296 < .80 * amount });
    }
  }
  return out;
}

export const service = clock => T.dow(clock) === 6 && T.hour(clock) >= 8.5 && T.hour(clock) < 12.5;

// The owner of an actual chair (a player or a talkable person) always takes precedence.
// Reserve an end of every pew, and leave the aisle completely clear.
export function congregation(pews, things, people, seed, clock, amount, limit) {
  const seats = new Map();
  if (!service(clock) || amount <= 0) return seats;
  for (const t of pews) {
    if (t.k !== 'pew' || t.st?.broken || things.broken?.(t.id)) continue;
    const n = t.kind.seat.length, free = hash(t.id) % 2 ? 0 : n - 1;
    for (let i = 0; i < n; i++) {
      const key = t.id + ':seat' + i;
      if (i === free || hash(key, seed, T.day(clock)) / 4294967296 >= .78 * amount || things.taken(t.id, 'seat', i)) continue;
      const p = things.spot(t.id, 'seat', i);
      if (!p || people.some(a => Math.abs(a.y - p.foot) < 1.5 && (a.x - p.x) ** 2 + (a.z - p.z) ** 2 < .36)) continue;
      seats.set(key, { x: p.x, y: p.foot, z: p.z, yaw: p.yaw, clip: 'sit' });
      if (seats.size >= limit) return seats;
    }
  }
  return seats;
}
