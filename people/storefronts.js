// One assignment for the shop on the street, the indoor counter and the route to its door.
// Also used in the city worker, so keep this file independent of the engine and page.
export function frontUnits(units) {
  const z1 = Math.max(...units.map(u => u.z1));
  // A few very narrow stalls still have their own door onto the street.
  return units.filter(u => u.z1 > z1 - 1.4 && !/bath|officer|lobby/.test(u.k)
    && (u.x1 - u.x0 > 2.2 || u.doors?.some(d => d[1] > u.z1 - 1)))
    .sort((a, b) => a.x0 - b.x0);
}
export const SUIT = { taqueria: ['restaurant', 'fastfood', 'cafe'], diner: ['restaurant', 'cafe', 'fastfood'], fastfood: ['fastfood', 'restaurant', 'cafe'], cafe: ['cafe', 'bakery', 'restaurant'], bakery: ['bakery', 'cafe', 'florist'], bar: ['bar', 'restaurant'], pub: ['bar', 'restaurant'], store: ['corner', 'grocery', 'shop', 'bakery', 'florist'], shopr: ['shop', 'florist', 'tailor', 'barber', 'corner', 'locksmith'], mallr: ['shop', 'florist', 'tailor'], pharmacy: ['pharmacy', 'corner', 'grocery', 'shop'], clinic: ['clinic', 'dentist', 'vet', 'barber'], office: ['office', 'realty', 'lawoffice', 'clinic', 'dentist'], laundry: ['laundry', 'tailor'], pawn: ['pawn', 'shop', 'locksmith'], gymr: ['gym'], fuelshop: ['gas', 'corner'], autoshop: ['garage', 'bodyshop'] };
// U: the kinds of the rooms from left to right. F: the businesses. gives back which business each room has, and which room each business has
export function match(U, F) { const f = U.map(() => -1), used = new Set(), of = new Map(), take = (j, i) => { f[j] = i; used.add(i); of.set(F[i].i, j); }; const named = F.filter(q => q.real).length; if (named > 1 && U.length === F.length) U.forEach((_, j) => take(j, j)); else { if (named) for (let i = 0; i < named && i < U.length; i++) take(i, i);
    for (let r = 0; r < 6; r++) U.forEach((k, j) => { if (f[j] >= 0) return; const want = SUIT[k]?.[r], i = want ? F.findIndex((q, n) => q.trade === want && !used.has(n)) : -1; if (i >= 0) take(j, i); }); U.forEach((k, j) => { if (f[j] >= 0) return; const i = F.findIndex((q, n) => !used.has(n)); if (i >= 0) take(j, i); else f[j] = j % F.length; }); }
  F.forEach((q, i) => { if (of.has(q.i)) return; let b = i % U.length, br = 9; U.forEach((k, j) => { const r = SUIT[k]?.indexOf(q.trade) ?? -1; if (r >= 0 && r < br) { br = r; b = j; } }); of.set(q.i, b); }); return { f: f.map(i => F[i].i), of }; }
