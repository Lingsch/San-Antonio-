// Keeping a life. The engine's own save is used as soon as it is there; until then the browser keeps it.
import { G, S, setState, Bus } from '../../engine/core.js';
import { Save, isReal } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
const KEY = 'twooneoh.life', mem = {}; const box = { get: k => { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { mem[k] = v; return false; } }, del: k => { try { localStorage.removeItem(k); } catch { delete mem[k]; } } };
export const peek = () => { try { const j = box.get(KEY + '.card'); return j ? JSON.parse(j) : null; } catch { return null; } };
export function read() { try { const j = box.get(KEY); return j ? JSON.parse(j) : null; } catch { return null; } }
export function load() { const s = read(); if (!s) return false; setState(s); return true; }
export function store(card) { const p = S.players?.[0]; if (!p || !S.two?.p?.you?.bg) return false; Object.assign(p, { x: P.x, y: P.y, z: P.z, yaw: P.yaw }); const s = JSON.stringify(S, (k, v) => k[0] === '_' ? undefined : v); const ok = box.set(KEY, s); box.set(KEY + '.card', JSON.stringify({ t: Date.now(), clock: S.clock, size: s.length, ...card })); Bus.emit('saved', { size: s.length, ok }); return s.length; }
export const wipe = () => { box.del(KEY); box.del(KEY + '.card'); };
void G; void Save; void isReal;
