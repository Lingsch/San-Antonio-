// "Days out" on the phone: what there is to do on a day off, how far, what it costs, and whether it's on right now. A tap shows it on the map or takes you there.
import { X, hyp, esc } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { People } from '../../people/index.js';
import { placeOf } from '../../people/maker.js';
import { T } from '../../people/host.js';
import { OUT } from '../../people/data/daysout.js';
import { mine, now, placeXZ } from './state.js';
import { SCREEN, APPS, row, go, mark } from './phone.js';
import { money } from './money.js';
import { icon, $, css } from './ui.js';
css(`#phone .outk{font:800 13px var(--font);letter-spacing:.04em;text-transform:uppercase;color:#6a6f6c;padding:12px 2px 4px}#phone .oute{display:grid;grid-template-columns:40px 1fr;gap:10px;align-items:start}#phone .oute>i{width:40px;height:40px;border-radius:11px;display:grid;place-items:center;color:#fff}#phone .oute>i svg{width:26px;height:26px}#phone .oute small{display:block;line-height:1.35}#phone .oute em{font-style:normal;font-weight:700;color:#8a4a1c}#phone .oute.on em{color:#1c6a4a}`);
const KINDS = { water: ['On the water', '#2f7f9a'], play: ['Play', '#c04a6a'], sights: ['See something', '#8a5fb0'], night: ['At night', '#b0741c'] }, DOW = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const nearTrade = (trade, i = 0) => { const k = placeOf(trade, P.x, P.z, i), C = People.C(); return k >= 0 ? C.id(k) : null; }; X.nearTrade = nearTrade;
X.exactAt = (x, z) => OUT.find(q => q.at && hyp(q.at[0] - x, q.at[1] - z) < 4) || null; export const whereIs = q => { if (q.at) return { x: q.at[0], z: q.at[1], n: q.n }; const b = nearTrade(q.trade), at = b != null && placeXZ({ bld: b }); return at ? { ...at, n: People.placeName(b, Math.max(0, People.firms(b).findIndex(f => f.trade === q.trade))), bld: b } : null; };
// is it on? gives back [true or false, the word for it]. year: from which day to which day of the year (0..112), it may run over New Year's
const inYear = (q, c) => { const y = T.season(c) * 28 + Math.floor(c / 1440) % 28; return !q.year || (q.year[0] <= q.year[1] ? y >= q.year[0] && y < q.year[1] : y >= q.year[0] || y < q.year[1]); };
export function status(q, c = now()) { if (q.first && T.dayOfSeason(c) > (T.dow(c) === 4 ? 7 : 5)) return [false, q.off]; if (!inYear(q, c)) return [false, q.off || 'Not this time of year']; const h = T.hour(c), d = T.dow(c); if (!q.hours && !q.dow) return [true, 'Any time']; const H = q.hours || [0, 24], late = h < 4 && H[1] > 24, hh = late ? h + 24 : h, day = late ? (d + 6) % 7 : d, ok = !q.dow || q.dow.includes(day); if (ok && hh >= H[0] && hh < H[1]) return [true, H[1] - H[0] >= 24 ? 'Open' : `Until ${T.clock(H[1] % 24 * 60)}`]; for (let i = 0; i < 8; i++) { const e = (d + i) % 7; if (q.dow && !q.dow.includes(e) || i === 0 && h >= H[0]) continue; return [false, `${i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DOW[e]} at ${T.clock(H[0] * 60)}`]; } return [false, '']; }
SCREEN.out = (b, arg, title) => { title('Days out'); if (SCREEN.trails) row(b, `<div class="oute on"><i style="background:#4f7f3f">${icon('hill')}</i><div><b>The trails</b><small>Two hundred and eighteen named paths, along the creeks and over the hills.</small><small><em>${X.trails?.count() || 0} walked</em></small></div></div>`, () => go('trails')); const L = OUT.map(q => ({ q, s: status(q) })); for (const k in KINDS) { $(`<div class="outk">${KINDS[k][0]}</div>`, b); for (const { q, s } of L.filter(z => z.q.kind === k)) { row(b, `<div class="oute ${s[0] ? 'on' : ''}"><i style="background:${KINDS[k][1]}">${icon(q.icon)}</i><div><b>${esc(q.n)}</b><small>${esc(q.d)}</small><small><em>${esc(s[1])}</em>${q.cost ? ` · ${money(q.cost)}` : ''}</small></div></div>`, () => { const w = whereIs(q); if (!w) return; mark(w.x, w.z, w.n || q.n); go('map', { x: w.x, z: w.z, n: q.n, s: .2 }); }); } } };
{ const i = APPS.findIndex(a => a[0] === 'ride'); if (!APPS.some(a => a[0] === 'out')) APPS.splice(i < 0 ? APPS.length : i, 0, ['out', 'Days out', 'ferris', '#c04a6a']); }
void hyp; void mine;
