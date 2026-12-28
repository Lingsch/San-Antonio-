// What the parts of the game share while it runs. What is saved lies in S.lf (see game.js).
import { S } from '../../engine/core.js';
export const L = { on: false, job: null, weekend: null, others: [], F: {}, site: null, home: null, base: 'randolph', hero: { g: 'm', first: 'Gil', last: 'Garza', look: {} }, kin: { g: 'f', first: '' }, stage: null, teller: null, world: { past: 1, stage: 0 }, hot: false };
export const BASE = { randolph: 'Randolph', lackland: 'Lackland' };
// the words in curly braces
export function words(t) {
  const h = L.hero, k = L.kin, m = h.g !== 'f', K = L.job?.kin, spouse = K && K.f === -1, n = L.met; const W = { m: m ? 'mijo' : 'mija', P: m ? 'primo' : 'prima', you: h.first, last: h.last, S: k.first || 'my family', K: k.first || 'your family', B: BASE[L.base], wife: K?.id === 'partner' ? 'partner' : m ? 'wife' : 'husband', hero: n ? n.first : 'They', store: L.site?.name.replace(', ', ' ') || 'H-E-B', nando: 'Nando', picked: String(L.F.picked || 'Eleven'), noise0: K?.noise?.[0] || 'Stop the noise', noise1: K?.noise?.[1] || 'Quiet!' };
  return String(t ?? '').replace(/\{(\w+)\}/g, (a, w, i, all) => { let v = w === 'spillEnd' ? (L.site?.frame?.dept?.('Pharmacy') ? 'pharmacy counter' : 'dairy case') : L.sub?.[w] ?? W[w]; if (v === undefined) return a; v = String(v); if (v && (i === 0 || /[.!?…]['"”]?\s+$/.test(all.slice(0, i)))) v = v[0].toUpperCase() + v.slice(1); return v; });
}
export const day = () => Math.floor((S.clock || 0) / 1440) + 1, hourNow = () => (S.clock || 0) / 60 % 24;

// the calendar: the first day is the Thursday of Fiesta week, April 23
export const dateNow = () => new Date(2026, 3, 22 + day());
