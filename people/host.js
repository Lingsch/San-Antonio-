// Where people and Two-One-Oh meet the engine (Chat 1). Nothing in people/ imports the engine by name: it asks this file. Until the real parts are
// plugged in with host.attach({ Bus, S, City, Act, ... }), small stand-ins answer, so the same code runs in the browser, in a test and in Node.
const heard = new Map();
export const Bus = { on(name, fn) { let l = heard.get(name); if (!l) heard.set(name, l = []); l.push(fn); return () => { const i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); }; }, emit(name, data) { for (const fn of (heard.get(name) || []).slice()) { try { fn(data); } catch (e) { console.error('bus', name, e); } } } };
export const newState = (seed = 210) => ({ seed, clock: 7 * 60, players: [{ id: 'you' }], people: null, two: null });
export const host = {
  S: newState(), Bus, City: null, Act: null, Things: null, Cars: null, Combat: null, Cam: null, Input: null, Slider: null, Save: null, Art: null, Body: null,
  attach(parts) { for (const k in parts) if (parts[k] != null) { if (k === 'Bus') { for (const [n, l] of heard) for (const fn of l) parts.Bus.on(n, fn); } host[k] = parts[k]; } return host; },
  on: (n, fn) => host.Bus.on(n, fn), emit: (n, d) => host.Bus.emit(n, d),
};
// time: S.clock counts game minutes since day 1, midnight. Day 1 is a Monday. A season is 28 days, a year is four of them.
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], SEASONS = ['Winter', 'Spring', 'Summer', 'Fall'];
export const T = { day: c => Math.floor(c / 1440) + 1, hour: c => (c % 1440) / 60, min: c => c % 1440, dow: c => Math.floor(c / 1440) % 7, week: c => Math.floor(c / 10080) + 1, season: c => Math.floor(c / 40320) % 4, year: c => Math.floor(c / 161280) + 1, dayOfSeason: c => Math.floor(c / 1440) % 28 + 1,
  at: (day, h, m = 0) => (day - 1) * 1440 + h * 60 + m, clock: c => { const m = Math.floor(c % 1440), h = Math.floor(m / 60), a = h < 12 ? 'am' : 'pm'; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${a}`; }, date: c => `${DAYS[T.dow(c)]}, ${SEASONS[T.season(c)]} ${T.dayOfSeason(c)}` };
// what a player is good at, and getting better at it. Two-One-Oh fills these in; in Last Flight Out everybody is about as good at talking as anybody
host.skill = () => 20; host.learn = () => {}; host.perk = () => 0;
