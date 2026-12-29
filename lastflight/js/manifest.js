// The same IDs are used for the seat picker, deck, end save and Monday.
export const passengerId = e => String(e.key ?? e.id);
export const atPad = (e, h) => !e.hidden && !e.car && !e.downT && (e.hp ?? 1) > 0 &&
  Math.hypot(e.x - h.x, e.z - h.z) <= 24 && Math.abs((e.y ?? h.y ?? 0) - (h.y ?? e.y ?? 0)) <= 2.4;

export function roster(first, followers, h) {
  const people = [{ id: 'you', n: first + ' (you)' }];
  const seen = new Set(['you']);
  for (const e of followers) {
    if (!e.alive || e.dead || e.gone || e.animal || (e.key ?? e.id) == null) continue;
    const id = passengerId(e);
    if (seen.has(id)) continue;
    seen.add(id);
    people.push({ id, n: (e.name || 'Survivor ' + people.length).split(',')[0],
      ...(e.kid && { kid: true }), ...(!atPad(e, h) && { away: true }) });
  }
  return people;
}

// Reject stale choices, duplicate IDs (even across trips) and empty flights.
export function manifest(people, flights, fuel, capacity = 5) {
  if (!flights.length || flights.length > (fuel ? 2 : 1)) return null;
  const ready = new Set(people.filter(p => !p.away).map(p => p.id));
  const aboard = [];
  for (const trip of flights) {
    if (!trip.length || trip.length > Math.min(5, capacity)) return null;
    for (const id of trip) {
      if (!ready.delete(id)) return null;
      aboard.push(id);
    }
  }
  const waiting = people.filter(p => !aboard.includes(p.id)).map(p => p.id);
  return { people, flights, waiting, aboard, left: waiting.length,
    gave: +waiting.includes('you'), all: +!waiting.length, returnTrip: +(flights.length > 1) };
}

export function monday(F, how) {
  if (how !== 'stayed' && F.seats_?.waiting) return F.seats_.waiting.filter(id => id !== 'you');
  // Older saves have only a first-flight list and the story flags.
  const ids = [...new Set(['kin', ...(F.mates || [])])];
  if (how === 'stayed') return ids;
  return how === 'all' ? [] : ids.filter(id => !(F.aboard || []).includes(id));
}
