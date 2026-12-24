// Saves go through the engine (engine/save.js): slots with pictures, kept in the browser and carried between phone and PC. Here is only what this game adds:
// what the last quiet moment was called, and the few things that belong to you and not to one run.
import { Save } from '../../engine/contracts.js';
import { G, Bus } from '../../engine/core.js';
import { SPEC } from '../../engine/cars.js';
export const Saves = {
  open: () => Save.open?.('lastflight'),
  async list() { try { return (await Save.list()).map(r => ({ ...r, id: r.slot, at: r.t, img: r.pic })); } catch (e) { return []; } },
  put: (slot, name, note) => Save.store(slot, { name, note }), drop: slot => Save.remove(slot), file: slot => Save.file(slot), take: f => Save.take(f), load: slot => Save.load(slot),
  bit(k, v) { try { const o = JSON.parse(localStorage.getItem('lf.bits') || '{}'); if (v === undefined) return o[k]; o[k] = v; localStorage.setItem('lf.bits', JSON.stringify(o)); } catch (e) { } return v; }
};
// a car's speed is worked out by the car itself: a saved one would stop it from standing up again
Bus.on('loaded', S => { for (const c of S.city?.cars || []) if (!SPEC[c.model]?.craft) delete c.v; });
