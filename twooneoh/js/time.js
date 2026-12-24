// Days: the weather, the hours going by, and letting them go by faster (sleep, a shift done the quick way, a bus ride).
import { host, T } from '../../people/host.js';
import { rng } from '../../people/rng.js';
import { two, mine, runPlans, now, today } from './state.js';
import { pass } from './needs.js';
import { dailyBills } from './money.js';
// ---------- weather: worked out from the date, the same for everybody ----------
//            hi  lo  rain  how much it swings
const CLIME = [[64, 42, .17, 13], [81, 59, .26, 9], [96, 75, .13, 4], [81, 59, .20, 10]];
const days = new Map(); export function weather(d = today()) { const key = d + ':' + (host.S.seed || 210); let w = days.get(key); if (w) return w; const c = (d - 1) * 1440, s = T.season(c), p = (T.dayOfSeason(c) - 1) / 28, n = (s + 1) % 4, L = i => { const a = CLIME[s][i], b = CLIME[n][i]; return p > .7 ? a + (b - a) * (p - .7) / .6 : a; }, r = rng(host.S.seed || 210, 'sky', d), f = rng(host.S.seed || 210, 'front', Math.floor(d / 5)), front = f() < (s === 0 ? .5 : s === 2 ? .06 : .26) ? (f() < .5 && s === 0 ? -24 : -12) * (1 - Math.abs(d % 5 - 2) / 3) : s === 2 && f() < .3 ? 6 : 0, wet = r() < L(2) + (f() < .16 ? .4 : 0), hi = Math.round(L(0) + front + r.bell(0, L(3)) - (wet ? 7 : 0)), lo = Math.round(Math.min(hi - 9, L(1) + front + r.bell(0, L(3) * .6)));
  const a = wet ? r.range(6, 20) : 0; w = { d, hi, lo, rain: wet ? r() < .34 ? .9 : .3 + r() * .4 : 0, from: a, to: a + (wet ? r.range(1.5, 6) : 0), cloud: wet ? .85 : r() < .3 ? .6 : r() * .35, storm: wet && s !== 0 && r() < .4, wind: r() * (front ? 1 : .5), humid: s === 2 ? .7 : .5, word: '' }; w.word = w.storm ? 'Storms' : w.rain > .6 ? 'Heavy rain' : wet ? 'Rain' : hi > 99 ? 'Very hot' : hi > 92 ? 'Hot' : hi < 40 ? 'Freezing' : hi < 55 ? 'Cold' : w.cloud > .55 ? 'Cloudy' : 'Clear'; days.set(key, w); if (days.size > 60) days.delete(days.keys().next().value); return w; }
export function hourWeather(c = now()) { const w = weather(T.day(c)), h = T.hour(c), warm = Math.max(0, Math.sin((h - 6.5) / 24 * Math.PI * 2 - .55) * .5 + .5), raining = h >= w.from && h < w.to; return { temp: Math.round(w.lo + (w.hi - w.lo) * warm - (raining ? 6 : 0)), rain: raining ? w.rain : 0, cloud: raining ? .95 : w.cloud, storm: raining && w.storm, wind: w.wind, word: raining ? w.word : w.cloud > .55 ? 'Cloudy' : 'Clear' }; }
host.env = () => hourWeather(); host.weather = weather;
// ---------- the hours ----------
export const doing = {};      // what each player is doing that matters to their needs: { sitting, working, asleep, alone }
let last = null; export const reset = () => { last = null; };
// call it as often as you like; it settles everything since the last time in steps of ten minutes
export function settle() { const c = now(); if (last === null || c < last) { last = c; return 0; } let left = c - last; if (left < .5) return 0; const players = Object.keys(two().p); while (left > 0) { const d = Math.min(10, left), a = last; last += d; left -= d; for (const who of players) pass(who, d, typeof doing[who] === 'function' ? doing[who]() : doing[who] || {}); if (Math.floor(last / 60) !== Math.floor(a / 60)) host.emit('ownhour', { clock: last }); if (T.day(last) !== T.day(a)) { for (const who of players) dailyBills(who); host.emit('ownday', { day: T.day(last) }); } } for (const who of players) runPlans(who); return 1; }
// jump ahead, everything on the way still happening. st: what you are doing meanwhile. stop() can end it early; gives back the minutes that went by
export function skip(who, min, st = {}, stop) { settle(); const was = doing[who]; doing[who] = st; let gone = 0; while (gone < min) { const d = Math.min(10, min - gone); host.S.clock += d; gone += d; settle(); if (stop?.(gone)) break; } doing[who] = was; host.emit('skipped', { who, min: gone }); return gone; }
export const untilHour = h => { const m = now() % 1440, t = h * 60; return t > m ? t - m : t + 1440 - m; };
void mine;
