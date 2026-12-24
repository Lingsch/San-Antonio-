// Somebody comes over from Two-One-Oh: the same face, house and trade, and the people they know. The other game leaves a copy in localStorage 'sa.across'.
import { S, hyp } from '../../engine/core.js';
import { City } from '../../engine/contracts.js';
import { homes } from './sites.js';
export function visitor() { try { const a = JSON.parse(localStorage.getItem('sa.across')); return a && a.v === 1 && a.you ? a : null; } catch (e) { return null; } }
// which of the fourteen days fits the work they had. the first that fits wins
const FIT = [[/barge|boat|river/, 'barge'], [/airport|ramp|baggage|airline|pilot|flight/, 'ramp'], [/police|officer|detective|sheriff|security|guard|corrections/, 'police'], [/fire|ems|paramedic/, 'fire'], [/army|air force|soldier|military|base/, 'airman'], [/bus|truck|driver|delivery|taxi|tow|transit/, 'bus'], [/zoo|vet|animal|groom|ranch|farm|garden|landscap/, 'zoo'], [/museum|guide|ranger|tour|mission|church|pastor|priest/, 'alamo'], [/teach|professor|school|college|coach|librar|tutor/, 'prof'], [/nurse|doctor|medic|hospital|clinic|dent|pharm|therap|surg/, 'doc'], [/ride|park|attraction|theme|stage|music|dj|band|cinema|bowling|gym/, 'ride'], [/shoe|cloth|mall|sales|barber|salon|hair|nail|tattoo|jewel|boutique/, 'mall'], [/bank|teller|office|account|insur|agent|lawyer|law|program|software|manager|clerk|call|engineer|real estate|desk/, 'bank'], [/./, 'store']];
export const jobFor = a => { for (const j of a.jobs || []) { const t = `${j.job || ''} ${j.title || ''} ${j.name || ''}`.toLowerCase(); for (const [r, id] of FIT) if (id !== 'store' && r.test(t)) return id; } return 'store'; };
// their own house, or for a flat the nearest house to it
export function homeFor(a) { const h = a.home; if (!h) return null; const b = h.bld !== null && h.bld !== undefined ? City.building(h.bld) : null; if (b && b.kind === 'house' && b.w > 6 && b.d > 6 && b.w < 26 && b.d < 26) return b; const x = b?.x ?? h.x, z = b?.z ?? h.z; return x === undefined || x === null ? null : homes(x, z, 1, 0, 500)[0] || null; }
const g = p => /^f/i.test(p.sex || '') ? 'f' : 'm';
export const lover = a => { const p = (a.family || []).find(q => (q.how === 'spouse' || q.how === 'partner') && !q.child); return p ? { g: g(p), first: p.first, face: p.look || null } : null; };
// grown people they know, who may turn up later. children stay out of it: they are safe with family out of town
export const known = a => [...(a.family || []), ...(a.friends || [])].filter(p => p && !p.child && (p.age || 30) >= 18 && p.first).slice(0, 24).map(p => ({ first: p.first, last: p.last || (p.name || '').split(' ').slice(1).join(' '), g: g(p), age: p.age || 30, how: p.how, face: p.look || null }));
const PANTRY = [[/water_bottle|^water|jug5/, 'water'], [/beans|soup|chili_can|tuna|corn_can|vienna|peaches|fruit_cock|hominy|refried/, 'beans'], [/tortilla|bread|bolillo|buns/, 'tortilla'], [/rice|spaghetti|fideo|ramen|mac_box|oats|cereal/, 'rice']];
export function pantry(a, ITEM) { const o = {}; for (const [k, n] of Object.entries(a.pantry || {})) for (const [r, id] of PANTRY) if (r.test(k) && ITEM[id]) { o[id] = Math.min(14, (o[id] || 0) + n); break; } return o; }
// everything Game.begin needs to know about them
export function bring(a) { const y = a.you; return { g: g(y), first: y.first || (y.name || '').split(' ')[0], last: y.last || (y.name || '').split(' ').slice(1).join(' ') || '', look: y.look ? { face: y.look } : {}, home: homeFor(a), known: known(a), lover: lover(a), across: 1 }; }
// one of them, for this seed, or nobody
export const someone = (r, used) => { const l = S.lf?.known; if (!l?.length) return null; const k = l[Math.floor(r() * l.length * 1.7)]; return k && ![...used].some(u => u.split(' ')[0] === k.first) ? k : null; }; void hyp;
