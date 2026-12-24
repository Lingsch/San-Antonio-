// Keeping a life: the engine's saves (engine/save.js), with slots, pictures, autosave and sync between phone and PC. Nothing is saved while the title is up.
import { S, Bus } from '../../engine/core.js';
import { Save } from '../../engine/contracts.js';
export const GAME = 'twooneoh';
let last = null; export const open = async () => { Save.hold?.add('title'); try { const s = await Save.open?.(GAME); last = await Save.latest?.() || null; return s || null; } catch (e) { console.warn('saves', e.message); return null; } };
export const peek = () => last, refresh = async () => { last = await Save.latest?.() || null; return last; };
export const live = on => { if (on) Save.hold?.delete('title'); else Save.hold?.add('title'); };
export const load = slot => Save.load(slot);
export async function store(card, slot) { if (!S.two?.p?.you?.bg) return false; const ok = await Save.store(slot, card); await refresh(); Bus.emit('kept', { ok }); return ok; }
