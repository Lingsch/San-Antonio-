// Saves lie in the browser's own database, one row each: what it is called, when, a small picture, and the whole state. A file can be written out and read in again.
import { S, G } from '../../engine/core.js';
const open = () => new Promise((r, n) => { const q = indexedDB.open('lastflight3d', 1); q.onupgradeneeded = () => { q.result.createObjectStore('saves', { keyPath: 'id' }); q.result.createObjectStore('bits'); }; q.onsuccess = () => r(q.result); q.onerror = () => n(q.error); });
let db = null; const mem = new Map(); const tx = async (store, mode, f) => { try { db ||= await open(); } catch (e) { db = null; } if (!db) return null; return new Promise((r, n) => { const t = db.transaction(store, mode), q = f(t.objectStore(store)); t.oncomplete = () => r(q?.result); t.onerror = () => n(t.error); }); };
export const Saves = {
  async put(row) { row.at = Date.now(); mem.set(row.id, row); try { await tx('saves', 'readwrite', s => s.put(row)); } catch (e) { console.error('save', e); return false; } return true; },
  async get(id) { let r = null; try { r = await tx('saves', 'readonly', s => s.get(id)); } catch (e) { } return r || mem.get(id) || null; },
  async list() { let l = null; try { l = await tx('saves', 'readonly', s => s.getAll()); } catch (e) { } return (l || [...mem.values()]).sort((a, b) => b.at - a.at); },
  async drop(id) { mem.delete(id); try { await tx('saves', 'readwrite', s => s.delete(id)); } catch (e) { } },
  // what belongs to you and not to one run: medals, which jobs you have seen
  async bit(k, v) { if (v === undefined) { try { return await tx('bits', 'readonly', s => s.get(k)); } catch (e) { return null; } } try { await tx('bits', 'readwrite', s => s.put(v, k)); } catch (e) { } },
  // a small picture of what is on the screen right now
  shot() { try { const c = document.createElement('canvas'); c.width = 240; c.height = 136; c.getContext('2d').drawImage(G.renderer.domElement, 0, 0, 240, 136); return c.toDataURL('image/jpeg', .7); } catch (e) { return ''; } },
  file(row) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(row)], { type: 'application/json' })); a.download = 'last-flight-out.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); },
  async read(f) { const r = JSON.parse(await f.text()); if (!r?.data?.lf) throw Error('not a save of this game'); r.id = 'f' + Date.now(); await this.put(r); return r; }
};
