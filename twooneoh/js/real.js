// The objects chat's world, joined to this life: what things give you, whose they are, time that goes by, food that is really in the fridge, a till that rings.
import { G, S, X, Bus, onStep, clamp } from '../../engine/core.js';
import { Act, Player, Things } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { KIND } from '../../things/kinds/index.js';
import { floors, inside, mark, destroy, get, bagOf } from '../../things/use/state.js';
import { roomFor } from '../../things/use/place.js';
import { People } from '../../people/index.js';
import './roomlight.js';
import { host, T } from '../../people/host.js';
import { NEEDS, mine, tell, inv, now } from './state.js';
import { eat, shift as needShift } from './needs.js';
import { learn, level } from './skills.js';
import { cutOff, pay, can, money } from './money.js';
import { homeOf, isMine } from './homes.js';
import { skip } from './time.js';
import { sleep, guest } from './life.js';
import { pass, choose } from './ui.js';
import { basket, here, browse, checkout, drink, dueSum } from './shop.js';
import { shelves, priceOf, adultOnly } from './goods.js';
import { roomsOn } from './spots.js';
const live = who => S.two?.p?.[who]?.bg;
// ---------- what it gives ----------
// who has a key: you, for your own homes, for a place that is yours or that you help to run, for your partner's door, and for one that somebody lent you
X.hasKey = (d, who) => { const b = d?.bid; if (b == null || !live(who)) return false; const m = mine(who); if (isMine(who, b) || m.firms?.some(f => f.bld === b) || m.jobs.some(j => j.bld === b && (j.rank || 0) > 0) || m.keys?.[b]) return true; const L = S.people?.love?.[who] || {}; for (const id in L) if (['together', 'engaged', 'married'].includes(L[id].k) && +String(People.get(id)?.home ?? '').split('.')[0] === b) return true; return false; };
// something was off about it: raw, spoiled, or from a tap that ran brown
const poor = (who, n) => { const m = mine(who), had = m.hurts.find(h => h.k === 'stomach' && h.till > now()), k = clamp(n, 0, 30); if (k < 4) return; if (had) { had.till = Math.min(had.till + k * 30, now() + 2880); return; } m.hurts.push({ k: 'stomach', n: 'Something you ate', slow: clamp(k / 90, .05, .28), t: now(), till: now() + 60 * clamp(k * 1.4, 4, 40) }); needShift(who, 'bathroom', -k * 1.6); needShift(who, 'comfort', -k * 1.2); needShift(who, 'calm', -k * .4); if (who === 'you') tell(k > 15 ? 'Your stomach turns all the way over.' : 'That wasn\'t right. You can feel it.'); };
X.gain = (who, g) => { if (!live(who)) return; if (g.ill) poor(who, g.ill); if (g.food || g.water) eat(who, { fill: g.food || 0, water: g.water || 0, joy: g.fun || 1.5 }); for (const k in g) if (NEEDS.includes(k) && k !== 'food' && k !== 'water' && !(k === 'fun' && (g.food || g.water)) && typeof g[k] === 'number') needShift(who, k, g[k]); for (const k in g.skill || {}) learn(who, HANDS[k] || k, clamp(g.skill[k] * 5, 2, 40), 60); };
// what the objects ask about your hands, and what they tell you that you've learned
const HANDS = { repair: 'appliance', wood: 'woodwork', lock: 'locks' }; X.skillOf = (who, k) => (live(who) ? level(who, HANDS[k] || k) : 0);
X.sleep = (who, hours, t) => { if (t && t.bld != null && !guest(who, t.bld)) { tell('That\'s somebody\'s bed.'); return false; } const m = isMine(who, t?.bld) ? homeOf(who)?.bedq || .85 : /cot|sofa|floor|bench/.test(t?.k || '') ? .55 : .72; sleep(who, { quality: m }); return true; };
const cut = (t, k) => { const h = t?.bld != null && isMine('you', t.bld); return !(h && !h.allIn && cutOff('you', k, h.id)); }; X.powered = t => cut(t, 'power') && !X.dark?.(t); X.water = t => cut(t, 'water');
// every use takes the time it takes
const MIN = { bathe: 13, toilet: 4, eat: 5, drink: 1.5, wash: 1.5, groom: 3, write: 6, type: 10, play: 8, sing: 5, pray: 6, clean: 8, treat: 3 }; Bus.on('use', ({ who, thing, verb, skill, hours }) => { if (!live(who)) return; if (MIN[verb]) S.clock += MIN[verb]; if (verb === 'toilet') host.emit('toilet', { who }); if (verb === 'bathe') host.emit('washed', { who }); if (verb === 'drink' && thing && adultOnly(thing.k)) drink(who, /whiskey|tequila/.test(thing.k) ? 1.4 : 1); if (verb === 'eat' && thing) { const q = mine(who).plates?.[thing.k]; if (q) needShift(who, 'fun', (q - 50) * .1); } if (verb === 'read' && skill) study(who, thing, skill, hours); if (verb === 'clean') { const h = thing?.bld != null && isMine(who, thing.bld); if (h) h.clean = Math.min(100, (h.clean || 60) + 12); } });
let reading = 0; async function study(who, t, skill) { if (reading || who !== 'you') return; reading = 1; const v = await choose(KIND[t.k].n, 'It\'s going to take a while to get through.', [{ t: 'Read for half an hour', v: 30 }, { t: 'Read for two hours', v: 120 }, { t: 'Only look at it', v: 0 }]); if (v) { await pass(v, 'Reading', d => skip(who, d, { sitting: 1, alone: 1 })); learn(who, skill, v, 30, 1); learn(who, 'reading', v * .5, 25, 1); needShift(who, 'calm', v * .08); } reading = 0; }
// ---------- shops: what you take off the shelf isn't yours yet ----------
const storeOf = bld => { if (bld == null || People.isHome(bld)) return null; const H = here(); return H && H.bld === bld && shelves(H.trade, H.name).length ? H : null; };
Bus.on('take', ({ who, thing, owner, verb }) => { if (!live(who) || typeof owner !== 'number' || !thing || verb === 'drag') return; if (isMine(who, owner)) return; if (People.isHome(owner)) { host.emit('tookhome', { who, bld: owner, k: thing.k, p: KIND[thing.k].price || 0 }); return; } const H = storeOf(owner); if (!H) { host.emit('tookwork', { who, bld: owner, k: thing.k, p: KIND[thing.k].price || 0 }); return; } const b = basket(who); if (b.bld !== H.bld) { b.bld = H.bld; b.firm = H.firm; b.name = H.name; b.trade = H.trade; b.it = {}; b.hid = {}; b.phys = {}; } const o = (b.phys ||= {})[thing.k] ||= { n: 0, p: priceOf(thing.k, H.trade) }; o.n++; });
Bus.on('put', ({ who, thing, owner }) => { const b = live(who) && basket(who); if (!b?.phys || !thing || G.indoors?.id !== b.bld) return; const o = b.phys[thing.k]; if (o) { if (--o.n <= 0) delete b.phys[thing.k]; } void owner; });
const payHere = (who, t) => { const H = here(); if (!H) { tell('Nobody\'s at the register.'); return false; } checkout(who, H).then(v => { if (v === false && !Object.keys(basket(who).phys || {}).length) tell('There\'s nothing to pay for.'); }); void t; return true; };
// what the button at the register says: everything you owe, whether you took it off a shelf, out of the window or have it in a cart
const payLabel = (t, who = 'you') => { const H = here(), b = basket(who); if (!H) return 'Check out'; const c = { it: b.bld === H.bld ? b.it : {}, phys: b.bld === H.bld ? { ...(b.phys || {}) } : {} }, cart = X.cartHere(who, H.bld); for (const k in cart) { const o = c.phys[k]; c.phys[k] = { n: (o?.n || 0) + cart[k].n, p: o?.p ?? cart[k].p }; } let n = 0; for (const L of [c.it, c.phys]) for (const k in L) n += L[k].n; void t; return n ? 'Pay ' + money(dueSum(c)) : 'Check out'; };
// the rooms of the objects chat are loaded after this file and bring a register of their own, which doesn't know your basket: this one stays
const ours = () => { if (X.payHere !== payHere) X.payHere = payHere; if (X.payLabel !== payLabel) X.payLabel = payLabel; }; ours(); onStep(ours, 56);
X.buyFrom = (who, t) => { const L = inside(t), q = L[Math.floor(Math.random() * L.length)], k = q?.k || (/soda/.test(t.k) ? 'soda_can' : 'potato_chips'); if (!pay(who, 2, 'Vending machine')) { tell('You don\'t have two dollars.'); return false; } const i = inv(who); i[k] = (i[k] || 0) + 1; if (q) destroy(q, 'sold'); tell(`${KIND[k].n}. It drops.`); return true; };
// whatever else asks for money or a price in a store asks here: vending machines, gas pumps, self-checkout
X.wallet = { can: (who, v) => live(who) ? can(who, v) : (Player(who).cash ?? 0) >= v, pay: (who, v, what, bld) => pay(who, v, what || (bld != null ? People.placeName(bld, 0) : 'Store')) };
X.priceOf = (k, bld) => { const t = bld != null && !People.isHome(bld) ? (here()?.bld === bld ? here().trade : People.firms(bld)[0]?.trade) : null; return KIND[k] ? priceOf(k, t) : 0; };
// what lies in a cart beside you is paid with the rest, and then all of it is yours, for the shelves' own list as well
X.cartHere = (who, bld) => { const o = {}; try { const T0 = Things.tab(who, bld), b = Things.bill(who, bld); for (const q of b.list || []) { const n = q.n - (T0[q.k] || 0); if (n > 0) o[q.k] = { n, p: q.price }; } } catch { /* no carts yet */ } return o; };
X.settled = (who, bld) => { const w0 = X.wallet, t0 = X.tell; X.wallet = { can: () => true, pay() {} }; X.tell = () => {}; try { if (Things.bill(who, bld).n) Things.pay(who, bld); } catch { /* nothing to settle */ } X.wallet = w0; X.tell = t0; };
let outAt = null; Bus.on('walkedout', e => { outAt = { bld: e.bld, t: G.time }; }); Bus.on('crime', e => { if (e?.what !== 'shoplifting' || !live(e.who) || e.c) return; if (outAt && outAt.bld === e.to && G.time - outAt.t < 40) return; const it = {}; for (const q of e.for || []) it[q.k] = { n: q.n, p: priceOf(q.k, People.firms(e.to)[0]?.trade) }; host.emit('walkedout', { who: e.who, bld: e.to, firm: 0, trade: People.firms(e.to)[0]?.trade, name: People.placeName(e.to, 0), open: e.sum, hid: 0, it, h: {} }); });
X.bank = () => { setTimeout(() => X.phoneGo?.('bank'), 60); };
const look0 = X.lookIn; X.lookIn = t => { const H = storeOf(t?.bld); if (H && KIND[t.k].tags.some(q => q === 'shelfing' || q === 'cooler')) { const S0 = shelves(H.trade, H.name), n = {}; for (const q of inside(t).slice(0, 60)) for (const s of S0) if (s.L.includes(q.k)) n[s.id] = (n[s.id] || 0) + 1; const s = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; browse('you', H, s?.[0] || (/cooler|freez/.test(t.k) ? 'cold' : undefined)); return; } look0?.(t); };
// ---------- food that is really there ----------
const isFood = k => !!KIND[k]?.food, partsOf = k => KIND[k].food?.parts || 1; export const amountOf = t => (t.st?.left ?? partsOf(t.k)) / partsOf(t.k);
// everything to eat in a home: on the counter, in the fridge, in the cabinets
export function foodIn(bld) { const out = []; if (!roomsOn() || bld == null) return out; const go = t => { if (t.gone) return; if (isFood(t.k) && KIND[t.k].food.kind !== 'pet' && !t.st?.bad) out.push(t); if (KIND[t.k].in && !KIND[t.k].food) for (const q of inside(t)) go(q); }; for (const P of floors(bld)) { const kit = new Set(P.rooms.filter(r => /kitchen|dining|pantry|living|studio/.test(r.kind)).map(r => r.id)); for (const t of P.things) if (kit.size ? kit.has(t.room) || /fridge|pantry/.test(t.k) : true) go(t); } return out; }
export const roomyFor = (bld, k) => { for (const P of floors(bld)) { const L = P.things.filter(t => !t.gone && KIND[t.k].in && (KIND[k].tags.includes('cold') || KIND[k].food?.kind === 'dish' ? /fridge/.test(t.k) : /cabinet|pantry|counter|shelf|fridge/.test(t.k))).sort((a, b) => /fridge/.test(b.k) - /fridge/.test(a.k)); for (const t of L) if (roomFor(t, { k })) return t; } return null; };
export function stowFood(who, bld, only, quiet) { let n = 0, left = 0; const i = inv(who); for (const k of Object.keys(i)) { if (!isFood(k) || only && k !== only) continue; for (let q = i[k]; q > 0; q--) { const b = roomyFor(bld, k); if (!b) { left++; break; } if (Act.do(who, 'putin', { id: b.id, what: k }) === false) break; n++; if (n > 80) break; } } for (const t of bagOf(who)) if (isFood(t.k) && (!only || t.k === only)) { const b = roomyFor(bld, t.k); if (b) { Act.do(who, 'putin', { id: b.id, what: t.id }); n++; } } if (!quiet) tell(!n ? 'There\'s no room left in there.' : left ? 'The rest doesn\'t fit.' : 'It\'s all put away.'); return n; }
export function spend(t, a) { const parts = partsOf(t.k), left = (t.st?.left ?? parts) - a * parts; if (left <= .04 * parts) destroy(t, 'used'); else mark(t, { left: Math.round(left * 100) / 100 }); }
// ---------- a chair you are sitting on ----------
onStep(() => { if (P.rest && !P.pose?.sit && P.rest.kind === 'seat') P.pose = P.pose || { sit: 1, speed: 0 }; }, 19);
// who lives there, for whoever furnishes it
export { get, Player, T, People, roomFor };
// small offers of the house that would otherwise be the first thing a newcomer reads: an outlet says nothing while the power's on
const dull = r => /^Check the outlet/.test(r?.label || '') && !X.powerOut?.(), hush = () => { const O = X.offers; if (!O) return; for (let i = 0; i < O.length; i++) { const f = O[i]; if (f.hushed) continue; const g = (...a) => { const r = f(...a); if (Array.isArray(r)) { const l = r.filter(q => !dull(q)); return l.length ? l : null; } return dull(r) ? null : r; }; Object.assign(g, f); g.hushed = 1; O[i] = g; } }; hush(); Bus.on('ready', hush); { let n = 0; const iv = setInterval(() => { hush(); if (++n > 40) clearInterval(iv); }, 1500); }
// the first morning before sunrise: the lamp of the room you wake up in is on, so that nobody starts in the dark
X.lampsOn = async (bld, id, who = 'you') => { try { const { setOn } = await import('../../things/use/verbs.js'); /* loaded late, as it was: whoever loads it first changes the order of everything */ for (const F of floors(bld)) { const bed = F.things.find(q => q.id === id); if (!bed) continue; const L = F.things.filter(q => !q.gone && q.room === bed.room && KIND[q.k].lamp && !/candle|lantern|exit|neon|tv|night|alarm|heater/.test(q.k)), main = L.filter(q => KIND[q.k].ceil || /ceiling|fan|chandelier|pendant/.test(q.k)), on = (main.length ? main : L).slice(0, 2); for (const t of on) setOn(who, t, 1); return on.length; } } catch (e) { console.warn('lamp: ' + e.message); } return 0; };
