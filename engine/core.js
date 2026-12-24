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
const steps = [], frames = []; const add = (l, fn, order) => { l.push({ fn, order }); l.sort((a, b) => a.order - b.order); return () => { const i = l.findIndex(q => q.fn === fn); if (i >= 0) l.splice(i, 1); }; };
export const onStep = (fn, order = 50) => add(steps, fn, order), onFrame = (fn, order = 50) => add(frames, fn, order);
export const runStep = dt => { for (const s of steps.slice()) { try { s.fn(dt); } catch (e) { fail('step', e); } } }, runFrame = (dt, a) => { for (const s of frames.slice()) { try { s.fn(dt, a); } catch (e) { fail('frame', e); } } };
const said = new Map(); export function fail(where, e) { const k = where + (e && e.stack || e), n = (said.get(k) || 0) + 1; said.set(k, n); if (n < 3) console.error(where, e); G.errors = (G.errors || 0) + 1; }
export const wrapA = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const turnTo = (a, b, m) => { const d = wrapA(b - a); return a + clamp(d, -m, m); };
export const hyp = (x, z) => Math.sqrt(x * x + z * z);
// the clock: S.clock counts game minutes since day 1, midnight
export const clockText = (c = S.clock) => { const m = Math.floor(c % 1440), h = Math.floor(m / 60), q = m % 60; return ((h + 11) % 12 + 1) + ':' + String(q).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
export const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// a picture that never changes again: its copy in the page's memory goes once the graphics card has it
X.slim = t => { t.onUpdate = () => { const d = t.source.data; if (d && d.data) t.source.data = { width: d.width, height: d.height, depth: d.depth, data: null }; t.onUpdate = null; }; return t; };
