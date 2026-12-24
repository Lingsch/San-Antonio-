// What Two-One-Oh keeps for every player (S.two.p[id]). Nothing in here knows about a screen, so it runs in tests and in a friend's game alike.
import { host, T } from '../../people/host.js';
import { People } from '../../people/maker.js';
export const VERSION = 1;
export const two = () => { const S = host.S; return S.two && S.two.v ? S.two : (S.two = { v: VERSION, p: {}, opts: {}, years: 0, day0: 0 }); };
export const NEEDS = ['food', 'water', 'sleep', 'bathroom', 'clean', 'comfort', 'fun', 'company', 'romance', 'calm', 'purpose'];
export const freshPlayer = () => ({ bg: null, flags: {}, skills: {}, perks: {}, choose: [], needs: Object.fromEntries(NEEDS.map(k => [k, { food: 72, water: 70, sleep: 84, bathroom: 80, clean: 78, comfort: 72, fun: 60, company: 56, romance: 60, calm: 66, purpose: 52 }[k]])), hp: 100, hurts: [],
  cash: 0, bank: { bal: 0, card: 1, log: [] }, credit: 640, debts: [], bills: [], auto: 0, papers: {}, study: {}, homes: [], home: null, jobs: [], past: [], applied: [], leads: [], listings: [], rep: {}, record: [], wanted: null, phone: { have: 1, bat: 84, log: [], unread: 0 }, plans: [], tasks: [], follow: null, story: null, visited: {}, cooked: {}, stats: { shifts: 0, earned: 0, spent: 0, cooked: 0, slept: 0, met: 0 }, kin: [], news: [] });
export function mine(who = 'you') { const t = two(); return t.p[who] ||= freshPlayer(); }
export const body = who => (host.S.players || []).find(p => p.id === who) || host.S.players[0];
export const inv = who => { const p = body(who); if (!p.inv || Array.isArray(p.inv)) p.inv = {}; return p.inv; };
export const has = (who, k, n = 1) => (inv(who)[k] || 0) >= n;
export const now = () => host.S.clock, today = () => T.day(host.S.clock);
// things come and go through the objects chat's own call, so the pack and what lies about agree
export function give(who, k, n = 1) { if (host.Things?.give) return host.Things.give(who, k, n); const i = inv(who); i[k] = (i[k] || 0) + n; if (i[k] <= 0) delete i[k]; return i[k] || 0; }
export const opt = (k, d) => { const s = host.Slider?.get?.(k); return s === undefined ? (two().opts[k] ?? d) : s; };
export const setOpt = (k, v) => { two().opts[k] = v; host.Slider?.set?.(k, v); };
export const tell = t => host.tell ? host.tell(t) : null;
// ---------- the calendar: things that happen to you at a time ----------
// plans: { id, t, k, with, place, ... }; whoever owns the kind answers when it is due
export const due = {}; let nid = 0;
export function plan(who, p) { const m = mine(who); p.id ||= 'pl' + Math.floor(now()) + '.' + (nid++); m.plans.push(p); m.plans.sort((a, b) => a.t - b.t); return p; }
export const unplan = (who, id) => { const m = mine(who); m.plans = m.plans.filter(p => p.id !== id); };
export function runPlans(who) { const m = mine(who); let n = 0; while (m.plans.length && m.plans[0].t <= now() && n++ < 60) { const p = m.plans.shift(), f = due[p.k]; try { f?.(who, p); } catch (e) { console.error('plan ' + p.k, e); } } }
// ---------- what you are after: a short list, each with a place ----------
// { id, title, d, at: { x, z } or { bld }, done, story, by }
export function task(who, o) { const m = mine(who), had = m.tasks.find(t => t.id === o.id); if (had) { Object.assign(had, o); host.emit('tasks', { who }); return had; } m.tasks.push({ t: now(), ...o }); if (!m.follow && o.at) m.follow = o.id; host.emit('tasks', { who, id: o.id }); return o; }
export function finish(who, id, how = 1) { const m = mine(who), t = m.tasks.find(t => t.id === id); if (!t || t.done) return null; t.done = how; t.end = now(); if (m.follow === id) m.follow = m.tasks.find(q => !q.done && q.at)?.id || null; host.emit('tasks', { who, id, done: how }); return t; }
export const taskOf = (who, id) => mine(who).tasks.find(t => t.id === id);
export const placeXZ = at => { if (!at) return null; if (at.bld != null) { const d = at.firm !== undefined && host.storeDoor?.(at.bld, at.firm); if (d) return d; const C = People.C(), k = C?.k(at.bld) ?? -1; if (k >= 0) return { x: C.x(k), z: C.z(k), bld: at.bld }; } if (at.x !== undefined) return at; if (at.id) { const a = People.at?.(at.id); if (a?.bld != null) return placeXZ({ bld: a.bld }); } return null; };
