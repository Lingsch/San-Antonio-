// What you carry, anywhere: with pictures, and what each thing is good for. Tab or I, a button on the phone's screen, and a tap on a need that's low.
import { G, X, onFrame } from '../../engine/core.js';
import { Act, Input, Player } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { KIND } from '../../things/kinds/index.js';
import { openBox } from '../../things/use/panel.js';
import { usesOf, nameOf } from '../../things/use/verbs.js';
import { bagOf } from '../../things/use/state.js';
import { S } from '../../engine/core.js';
import { inv, give, tell, mine } from './state.js';
import { eatKind } from './shop.js';
import { edible } from './cook.js';
import { eat as eatNeed } from './needs.js';
import { Screen, root } from './ui.js';
const who = 'you', low = s => s[0].toLowerCase() + s.slice(1), drinkable = k => KIND[k]?.food?.kind === 'drink' || (KIND[k]?.food?.wet || 0) > 30 && !(KIND[k]?.food?.fill > 12);
const order = k => (edible(k) ? (drinkable(k) ? 1 : 0) : KIND[k].med ? 2 : KIND[k].food ? 3 : 4);
// one bite after the other: a gesture, and the need goes up
function eatIt(q) { const k = q.k, d = drinkable(k); P.pose = { clip: d ? 'drink' : 'eat' }; setTimeout(() => { if (P.pose?.clip === 'drink' || P.pose?.clip === 'eat') P.pose = null; }, G.test ? 0 : 1700); S.clock += d ? 2 : 9; if (q.t) { const v = usesOf(q.t).find(v => /^(eat|drink)$/.test(v.id)); if (v) { Act.do(who, 'use', { id: q.t.id, verb: v.id }); return; } } if (!q.t) give(who, k, -1); eatKind(who, k, mine(who).plates?.[k] ?? 55); }
const list = () => { const L = Object.entries(inv(who)).filter(([k, n]) => n > 0 && KIND[k]).map(([k, n]) => ({ k, n })); for (const t of bagOf(who)) if (!t.gone && !S.things?.ch?.[t.id]?.worn) L.push({ k: t.k, n: 1, t }); return L.sort((a, b) => order(a.k) - order(b.k) || KIND[a.k].n.localeCompare(KIND[b.k].n)); };
function pick(q) { const d = KIND[q.k], n = q.t ? nameOf(q.t) : d.n, L = []; if (edible(q.k)) L.push({ label: `${drinkable(q.k) ? 'Drink' : 'Eat'} ${/s$/.test(n) ? 'some' : 'it'}`, icon: drinkable(q.k) ? 'drink' : 'eat', go: () => { eatIt(q); if (list().length) setTimeout(open, G.test ? 0 : 500); } }); L.push({ label: 'Take it in your hand', icon: 'grab', go: () => { Act.do(who, 'draw', q.t ? { id: q.t.id } : { k: q.k }); } }); if (q.t) for (const v of usesOf(q.t).filter(v => /read|wear|treat|play|open/.test(v.id)).slice(0, 3)) L.push({ label: v.label(q.t, who), icon: v.icon, go: () => Act.do(who, 'use', { id: q.t.id, verb: v.id }) }); L.push({ label: 'Leave it in the bag', icon: 'bag', go: () => open() }); X.pickFrom(n, L); }
export function open(only) { if (!X.live || G.menu || Screen.on || P.frozen > 0) return; const L = list().filter(q => only !== 'food' || edible(q.k)); if (only === 'food' && !L.length) { tell('There\'s nothing to eat or drink on you.'); return; } openBox({ title: only === 'food' ? 'To eat and drink, on you' : 'What you carry', rows: L.map(q => ({ k: q.k, label: q.t ? nameOf(q.t) : KIND[q.k].n, note: `${q.n > 1 ? q.n + '. ' : ''}${edible(q.k) ? (drinkable(q.k) ? 'To drink' : 'To eat') : KIND[q.k].med ? 'For a hurt' : ''}`.trim(), go: () => setTimeout(() => pick(q), 0) })) }); }
X.openBag = open; void Player; void low; void eatNeed;
Input.map('bag', ['KeyI', 'pad8', 'tBag']); onFrame(() => { if (!X.live || G.menu || Screen.on || X.busy || G.player?.car) return; if (Input.hit('bag')) open(); else if (Input.hit('tab')) open(); }, 92.6);
// a need that is low is a button, too: hunger and thirst open the bag at what helps
document.addEventListener('click', e => { const d = e.target.closest?.('#hneeds [data-n]'); if (d && /food|water/.test(d.dataset.n)) open('food'); }); void root;
