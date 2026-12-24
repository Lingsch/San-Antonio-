// Power: which lamps burn. People switch their lights on when it gets dark and off when they go to bed; shops are lit while they are open.
// What a player has switched stays the way it was left.
import { G, X } from '../../engine/core.js';
import { KIND } from '../kinds/index.js';
import { hashOf } from '../plans/rand.js';
import { roomOn, socket } from './grid.js';
import { db } from './state.js';
const DAYROOM = /^(living|kitchen|dining|office|hall|family|library|sunroom|gameroom|music|playroom|gym|sewing)/, FLAME = /candle|veladora|fireplace|lantern|torch|campfire|fire_pit/;
export function burns(h, P, t) {
  const st = t.st, d = KIND[t.k], dim = X.dimLamp?.(h, P.rooms[t.room || 0], t); if (dim !== undefined && (!st || st.on === undefined || st.on)) return roomOn(h.id, P, P.rooms[t.room || 0]) ? dim : 0; if (FLAME.test(t.k) || d.batt && !d.pow) return st?.on ? 1 : 0; if (/exit_sign/.test(t.k)) return 1; if (!roomOn(h.id, P, P.rooms[t.room || 0]) || d.plug && db().ch[t.id]?.at && !socket(t)) return 0; if (st && st.on !== undefined) return st.on ? 1 : 0; const hour = G.env?.hour ?? 12, dark = (G.env?.night ?? 0) > .25, q = P.rooms[t.room], main = d.ceil || d.fix === 'ceil' || /ceiling|chandelier/.test(t.k);
  if (P.home) { const k = hashOf(h.id, 9) % 100 / 100, bed = 21.5 + k * 3, up = 5.5 + k * 1.6, awake = hour > up && hour < bed || bed > 24 && hour < bed - 24, room = hashOf(h.id, t.room, Math.floor(hour)) % 100; if (!dark && awake && main && q && !q.wins?.length && !q.sky && DAYROOM.test(q.kind)) return room < 80 ? 1 : 0; if (!dark || !awake) return dark && /night|alarm/.test(t.k) ? 1 : /tv/.test(t.k) && awake && DAYROOM.test(q?.kind) && room < 24 ? 1 : 0; const used = DAYROOM.test(q?.kind) ? room < 74 : room < 34; if (!used) return 0; return main || t.seed % 3 ? 1 : 0; }
  if (/neon|vending|cooler|freezer|fridge/.test(t.k)) return 1; const o = openHours(h.rec.kind); return hour >= o[0] && hour < o[1] ? 1 : main && t.seed % 7 === 0 ? .5 : 0;
}
const LATE = /bar|pub|club|inn|motel|lodge|hospital|hwing|gas|fuel|station|firehouse/; export const openHours = k => LATE.test(k) ? [0, 24] : /diner|taqueria|cafe|fastfood|bakery/.test(k) ? [6, 22] : /cine|stage|theater/.test(k) ? [10, 24] : /school|class|campus|office|bank|clinic/.test(k) ? [7, 18] : [8, 21];
