// art/seasons.js (Chat 2): the four seasons of San Antonio. Trees and shrubs take the colors of the season or stand bare (index.js, land.js), lawns and fields change with it, bluebonnets bloom in spring only, wild flowers until fall.
//   X.season() -> 'winter' | 'spring' | 'summer' | 'fall'     Bus 'season' with 0 winter, 1 spring, 2 summer, 3 fall when it changes
// It goes by the game's own clock: a season is 28 days, day 1 is the first of winter (people/host.js). Last Flight Out counts from the outbreak, which is in Fiesta week, in April. X.artSeason = 'fall' for a picture
import { S, X, Bus, onFrame } from '../engine/core.js';
export const NAMES = ['winter', 'spring', 'summer', 'fall']; const LONG = 28 * 1440, FIESTA = LONG + 15 * 1440;
// 0 to 4 round the year: which season, and how far it has come
const year = () => { if (typeof X.artSeason === 'string') return Math.max(0, NAMES.indexOf(X.artSeason)) + .5; const c = S?.clock; return Number.isFinite(c) && (S.lf || S.two) ? (((c + (S.lf ? FIESTA : 0)) / LONG) % 4 + 4) % 4 : 1.5; };
export const season = X.season = () => NAMES[Math.floor(year()) % 4];
// the average color of what grows on the ground (the city's own layers)
const LAWN = [{ grass: [.62, .565, .49], drygrass: [.64, .575, .50], brush: [.47, .425, .345], crops: [.52, .44, .35] }, { grass: [.35, .455, .20], drygrass: [.54, .54, .32], brush: [.42, .41, .22], crops: [.39, .45, .20] }, { grass: [.42, .465, .21], drygrass: [.61, .55, .34], brush: [.44, .40, .23], crops: [.47, .46, .22] }, { grass: [.43, .43, .22], drygrass: [.58, .51, .33], brush: [.43, .37, .22], crops: [.56, .47, .28] }];
// what the cards of leaves do: x how dry the grass is, y bluebonnets gone, z how many flowers are gone, w how dry the corn is (above 1.5: harvested)
const GROWS = [[.80, 1, 1, 2], [0, 0, 0, 0], [.30, 1, 0, .25], [.42, 1, .3, 1]]; export const GROW = { value: [0, 0, 0, 0] };
// and those of the trees in the distance: x how far their leaves have turned, y how bare they are, z crape myrtles in bloom
const TREES = [[1, 1, 0], [0, 0, 0], [0, 0, 1], [.75, 0, .1]]; export const TURN = { value: [0, 0, 0] };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), ss = t => t * t * (3 - 2 * t);
// now: { grass: [r, g, b], ... } for repaint() in tex.js. The change takes the last six days of a season
export function lawn() { const y = year(), i = Math.floor(y) % 4, j = (i + 1) % 4, k = ss(Math.max(0, Math.min(1, (y - Math.floor(y) - .78) / .22))), o = {}, set = (u, L, keep) => { const v = mix(L[i], L[j], k); if (keep >= 0) v[keep] = L[i][keep]; for (let e = 0; e < v.length; e++) u.value[e] = v[e]; }; for (const n in LAWN[i]) o[n] = mix(LAWN[i][n], LAWN[j][n], k).map(v => Math.round(v * 200) / 200); set(GROW, GROWS, 1); set(TURN, TREES); return o; }
let was = '', is = 'spring', wait = 0, hand = null; const look = () => { const s = season(), l = lawn(), k = JSON.stringify(l); let done = null; if (hand && k !== was) { was = k; done = hand(l); } if (s !== is) { is = s; Bus.emit('season', NAMES.indexOf(s)); } return done; };
// paint(colors): lays the lawns anew; laid: the colors they have
export function follow(paint, laid = lawn()) { was = JSON.stringify(laid); hand = paint; onFrame(dt => { if ((wait -= dt) > 0) return; wait = 2; look(); }, 97); }
// by hand: await X.turnSeason('winter'), and X.turnSeason(null) goes back to the calendar
X.turnSeason = s => { X.artSeason = s || undefined; return Promise.resolve(look()); };
