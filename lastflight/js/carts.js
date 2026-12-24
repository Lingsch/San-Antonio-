// Shopping carts in people's hands. Whoever moves with the clips push and pushidle has one, the nearest dozen are drawn; when somebody lets go and runs, the cart stays where it was.
import { G, X, onFrame, lerp, wrapA } from '../../engine/core.js';
import { FLAGS } from '../../engine/flags.js';
import { Crowd } from '../../combat/index.js';
import { L } from './state.js';
const live = new Map(), left = []; let Live = null, asked = 0, n = 0;
const MOST = () => (G.low ? 6 : 14), FAR = 26 * 26, pushing = e => !e.gone && e.alive && !e.dead && (e.clip === 'push' || e.clip === 'pushidle');
async function ask() { if (asked) return; asked = 1; if (!FLAGS.rooms) return; try { Live = (await import('../../things/use/live.js')).Live; } catch { asked = 2; } }
// a store has shopping carts, a hospital has its own, an airport too
const CART = { hospital: 'medical_cart', airport: 'luggage_cart' }, kindOf = () => (!L.place || L.place === 'work') && CART[L.site?.set] || 'shopping_cart';
function hold(e) { const t = { id: 'cart' + ++n, k: kindOf(), x: e.x, y: e.y, z: e.z, yaw: e.yaw, st: {} }; const c = { t, o: new Live(t, { parent: G.moving }) }; live.set(e, c); return c; }
const drop = c => c.o.drop();
export function clear() { for (const c of live.values()) drop(c); live.clear(); for (const c of left.splice(0)) drop(c); }
onFrame((dt, a) => { if (!L.on) { if (live.size || left.length) clear(); return; } if (!Live) { ask(); return; } const E = G.eye, near = []; for (const e of Crowd.L) if (pushing(e)) { const d = (e.x - E.x) ** 2 + (e.z - E.z) ** 2; if (d < FAR && Math.abs(e.y - E.y) < 5) near.push([d, e]); } near.sort((p, q) => p[0] - q[0]); near.length = Math.min(near.length, MOST()); const now = new Set(near.map(q => q[1]));
  for (const [e, c] of live) if (!now.has(e)) { live.delete(e); if (!e.gone && (e.state === 'flee' || e.state === 'turning' || e.dead) && (e.x - E.x) ** 2 + (e.z - E.z) ** 2 < FAR) { e.push = 0; left.push(c); if (left.length > MOST()) drop(left.shift()); } else drop(c); }
  for (const [, e] of near) { const c = live.get(e) || hold(e), k = e.look?.tall || 1, x = lerp(e.px ?? e.x, e.x, a), y = lerp(e.py ?? e.y, e.y, a), z = lerp(e.pz ?? e.z, e.z, a), yaw = (e.pyaw ?? e.yaw) + wrapA(e.yaw - (e.pyaw ?? e.yaw)) * a, r = .42 * k + .47; Object.assign(c.t, { x: x + Math.sin(yaw) * r, y, z: z + Math.cos(yaw) * r, yaw: yaw + X.cartTurn }); c.o.put(); c.o.shade(c.t); }
  for (let i = left.length - 1; i >= 0; i--) { const q = left[i]; if ((q.t.x - E.x) ** 2 + (q.t.z - E.z) ** 2 > FAR * 4) { drop(q); left.splice(i, 1); } else q.o.shade(q.t); } }, 62);
X.cartTurn ??= 0;
