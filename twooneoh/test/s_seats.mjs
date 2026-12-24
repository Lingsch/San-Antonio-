// node twooneoh/test/run.mjs s_seats
import { gate, arenaSeats, congregation, service, entry, forSale, listings, boxOffice, timeoutScore } from '../js/seats.js';
import { LM, into } from '../../art/landmarks.js';
import { season } from '../../people/data/team.js';
import { KIND } from '../../things/kinds/index.js';

export default async ({ ok, T }) => {
  const [x, z] = into(LM.arena, gate.x, gate.z);
  ok('the entrance is on the plaza beyond the arena walls', Math.abs(x) < 2 && z < 70 &&
    !LM.arena.cols.some(([a,b,w,d]) => Math.abs(x-a) <= w/2 && Math.abs(z-b) <= d/2));

  const seed = 210, g = listings(seed, T.at(84, 9))[0], start = T.at(g.day, g.hour);
  ok('a home game goes on sale before its season. Sales end when the doors close',
    g.home && g.day >= 85 && forSale(g, start - 300) && !entry(g, start - 121) &&
    entry(g, start - 120) && entry(g, start + 71) && !entry(g, start + 72) &&
    !listings(seed, start + 72).some(q => q.day === g.day) && !forSale({ ...g, home: false }, start));
  ok('the box office honors an advance ticket for this date with no second charge',
    boxOffice(g, [g.day])[0].price === 0 && boxOffice(g, [g.day]).length === 1 &&
    boxOffice(g, [g.day + 1]).map(q => q.price).join() === '24,68,260' &&
    !boxOffice({ ...g, home: false }, [g.day]).length);
  const games = Array.from({ length: 20 }, (_, i) => season(seed, i).games).flat();
  ok('each timeout score can reach the published score, including overtime', games.some(q => q.ot) && games.every(q => {
    const s = timeoutScore(q);
    return s.us <= q.us && s.them <= q.them && s.us > 0 && s.them > 0 && (!q.ot || s.us === s.them);
  }));

  const seats = n => arenaSeats(seed, g.day, n).filter(q => q.filled);
  const full = seats(1.6), normal = seats(1), low = seats(.4);
  ok('seats are separate and face the court', full.length > 500 && full.every((q, i) =>
    q.x * Math.sin(q.yaw) + q.z * Math.cos(q.yaw) < -9 &&
    full.slice(i + 1).every(p => (p.x - q.x) ** 2 + (p.z - q.z) ** 2 > .64 ** 2)));
  ok('turning down crowds keeps the same spectators in fewer seats', seats(0).length === 0 &&
    normal.length > low.length * 2 && low.length > 100 && low.every(q => normal.some(p => p.h === q.h)));

  const sunday = T.at(7, 10);
  const pews = ['a','b','c','d'].map(id => ({ id, kind: KIND.pew, k: 'pew' }));
  const things = { broken: id => id === 'a', taken: id => id === 'b',
    spot: (id, k, i) => ({ x: KIND.pew.seat[i][0], foot: 3, z: id === 'c' ? 0 : 2, yaw: Math.PI }) };
  const actors = KIND.pew.seat.map(([x]) => ({ x, y: 3, z: 0 }));
  const collect = (clock, n = 10) => [...congregation(pews, things, actors, seed, clock, 1.6, n).values()];
  const listeners = collect(sunday);
  ok('listeners avoid broken pews, reserved places and people, leaving a free end',
    listeners.length === KIND.pew.seat.length - 1 && listeners.every(q => q.z === 2 && q.y === 3 && q.yaw === Math.PI) &&
    collect(sunday, 1).length === 1);
  ok('listeners only sit on Sunday morning and leave before lotería',
    service(T.at(7, 8.5)) && !collect(T.at(7, 12.5)).length && !collect(T.at(6, 10)).length);
};
