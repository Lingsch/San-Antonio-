// The shared heart of both games: what is running (G), what is saved (S), hooks between modules (X), messages (Bus) and repeatable chance (rng).
// G, S and X are the very same objects Wayfarer's modules use, so its people and faces work here unchanged.
import { G, S, X, setState, mulberry32, clamp, lerp, smooth, damp, angDiff, TAU, esc, strSeed, hourOf, dayOf } from './wf/js/core.js';
export { G, S, X, setState, mulberry32, clamp, lerp, smooth, damp, angDiff, TAU, esc, strSeed, hourOf, dayOf };
export const HALF = 29952, SQ = 48, NSQ = 1248;
export const cellOf = (x, z) => { const i = Math.floor((x + HALF) / SQ), j = Math.floor((z + HALF) / SQ); return i < 0 || j < 0 || i >= NSQ || j >= NSQ ? -1 : j * NSQ + i; };
export const cellAt = c => [(c % NSQ) * SQ - HALF, Math.floor(c / NSQ) * SQ - HALF];      // the north-west corner of a square
export const lonlat = (x, z) => [x / 97030 - 98.48614, 29.42597 - z / 110860];
export const fromLonLat = (lon, lat) => [(lon + 98.48614) * 97030, -(lat - 29.42597) * 110860];
const mixH = (h, v) => { h = Math.imul(h ^ v, 0x9E3779B1); return h ^ h >>> 15; };
export const hashOf = (...a) => { let h = 0x1f3d5b79; for (const v of a) h = mixH(h, typeof v === 'string' ? strSeed(v) : v | 0); h = Math.imul(h ^ h >>> 13, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
// repeatable chance: rng(seed, id, salt) gives the same numbers every time. r() is 0..1, with r.range, r.int, r.pick, r.chance, r.weighted
export function rng(seed, id = 0, salt = 0) {
  const f = mulberry32(hashOf(seed, id, salt)); f.range = (a, b) => a + (b - a) * f(); f.int = (a, b) => b === undefined ? Math.floor(f() * a) : Math.floor(a + f() * (b - a + 1)); f.pick = l => l[Math.floor(f() * l.length)]; f.chance = p => f() < p;
  f.weighted = t => { let s = 0; for (const q of t) s += q[1]; let v = f() * s; for (const q of t) { v -= q[1]; if (v <= 0) return q[0]; } return t[t.length - 1][0]; }; f.shuffle = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; return f;
}
// messages. on() gives back a function that stops listening
const L = {}; export const Bus = {
  on(name, fn) { (L[name] = L[name] || []).push(fn); return () => Bus.off(name, fn); },
  off(name, fn) { const l = L[name], i = l ? l.indexOf(fn) : -1; if (i >= 0) l.splice(i, 1); },
  once(name, fn) { const off = Bus.on(name, d => { off(); fn(d); }); return off; },
  emit(name, data) { const l = L[name]; if (l) for (const f of l.slice()) { try { f(data); } catch (e) { console.error('bus ' + name, e); } } }
};
// things that run every step (30 a second) or every picture. order: lower runs first
const steps = [], frames = []; const from = () => { const l = (new Error().stack || '').split('\n').filter(s => /\.js/.test(s)).map(s => s.replace(/^.*\/([^/]+\/[^/]+\.js):(\d+).*$/, '$1:$2')); return l.find(s => !/engine\/(core|contracts)\.js/.test(s)) || '?'; }, add = (l, fn, order) => { l.push({ fn, order, at: from() }); l.sort((a, b) => a.order - b.order); return () => { const i = l.findIndex(q => q.fn === fn); if (i >= 0) l.splice(i, 1); }; };
export const onStep = (fn, order = 50) => add(steps, fn, order), onFrame = (fn, order = 50) => add(frames, fn, order);
// Where the time goes: Meter.on = true, play, Meter.read(). Every entry: who runs (file:line), how often, milliseconds on average and at worst. Meter.worst: the slowest pictures and what was slow in them
export const Meter = { on: false, m: new Map(), worst: [], now: [], note(k, ms) { let q = this.m.get(k); if (!q) this.m.set(k, q = { who: k, n: 0, sum: 0, max: 0 }); q.n++; q.sum += ms; if (ms > q.max) q.max = ms; if (ms > .5) this.now.push([k, ms]); }, picture(ms) { this.note('a whole picture', ms); const l = this.now.sort((a, b) => b[1] - a[1]).slice(0, 5).map(q => q[0] + ' ' + q[1].toFixed(1)); this.now = []; if (this.worst.length < 12 || ms > this.worst[this.worst.length - 1].ms) { this.worst.push({ ms: +ms.toFixed(1), l }); this.worst.sort((a, b) => b.ms - a.ms); this.worst.length = Math.min(12, this.worst.length); } }, clear() { this.m.clear(); this.worst = []; this.now = []; }, read(n = 30) { const N = this.m.get('a whole picture')?.n || 1; return [...this.m.values()].sort((a, b) => b.sum - a.sum).slice(0, n).map(q => q.who.padEnd(34) + (q.sum / N).toFixed(2).padStart(7) + ' ms a picture, ' + q.max.toFixed(1).padStart(6) + ' at worst, ' + q.n + ' times'); } };
const run = (s, dt, a, k) => { if (!Meter.on) return s.fn(dt, a); const t = performance.now(); try { s.fn(dt, a); } finally { Meter.note(s.at + k, performance.now() - t); } };
export const runStep = dt => { for (const s of steps.slice()) { try { run(s, dt, undefined, ' step'); } catch (e) { fail('step', e); } } }, runFrame = (dt, a) => { for (const s of frames.slice()) { try { run(s, dt, a, ''); } catch (e) { fail('frame', e); } } };
const said = new Map(); export function fail(where, e) { const k = where + (e && e.stack || e), n = (said.get(k) || 0) + 1; said.set(k, n); if (n < 3) console.error(where, e); G.errors = (G.errors || 0) + 1; }
export const wrapA = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const turnTo = (a, b, m) => { const d = wrapA(b - a); return a + clamp(d, -m, m); };
export const hyp = (x, z) => Math.sqrt(x * x + z * z);
// the clock: S.clock counts game minutes since day 1, midnight
export const clockText = (c = S.clock) => { const m = Math.floor(c % 1440), h = Math.floor(m / 60), q = m % 60; return ((h + 11) % 12 + 1) + ':' + String(q).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
export const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// a picture that never changes again: its copy in the page's memory goes once the graphics card has it
X.slim = t => { t.onUpdate = () => { const d = t.source.data; if (d && d.data) t.source.data = { width: d.width, height: d.height, depth: d.depth, data: null }; t.onUpdate = null; }; return t; };
