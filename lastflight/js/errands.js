// Supply runs use absolute campaign minutes. Only plain data lives in the save.
export const options = { food: 'Food and water', medicine: 'Medicine', ammo: 'Ammunition', parts: 'Parts and materials' };
export const groups = {
  food: ['water', 'beans', 'rice', 'jerky', 'soup'],
  medicine: ['bandage', 'medkit', 'antibio', 'pills', 'alcohol'],
  ammo: ['a9', 'a12', 'a556'],
  parts: ['parts', 'scrap', 'wood', 'fuel', 'battery', 'tape', 'cloth']
};
const shelves = {
  grocery: { water: 14, beans: 10, rice: 7, soup: 8, jerky: 4, bandage: 3, pills: 2, battery: 3, tape: 2 },
  mall: { water: 9, beans: 3, jerky: 4, cloth: 8, parts: 5, battery: 4, medkit: 2, bandage: 4, a9: 24, a12: 10, a556: 18 },
  pharmacy: { water: 4, bandage: 8, pills: 6, medkit: 3, antibio: 3, alcohol: 4, battery: 2 },
  hardware: { parts: 10, wood: 10, scrap: 8, tape: 5, battery: 5, fuel: 3, a12: 8 },
  gas: { water: 4, jerky: 3, fuel: 9, parts: 3, bandage: 2, a9: 8 },
  store: { beans: 3, water: 5, soup: 2, bandage: 2, scrap: 2, cloth: 2, battery: 2 }
};
export function stockFor(kind, seed) {
  const stock = {};
  let n = 17;
  for (const c of String(seed)) n = Math.imul(n, 31) + c.charCodeAt(0);
  for (const [id, qty] of Object.entries(shelves[kind] || shelves.store)) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    stock[id] = Math.round(qty * (.65 + .7 * n / 4294967296));
  }
  return stock;
}

// Fill spare room from other aisles once the selected one runs dry.
export function withdraw(site, priority, capacity) {
  const stock = site.stock, bag = {};
  let room = Math.floor(capacity);
  for (const group of [priority, ...Object.keys(groups).filter(k => k !== priority)]) {
    let found = true;
    while (room > 0 && found) {
      found = false;
      for (const id of groups[group] || []) {
        if (!(stock[id] > 0)) continue;
        const n = Math.min(stock[id], group === 'ammo' ? 6 : 1);
        bag[id] = (bag[id] || 0) + n;
        if (!(stock[id] -= n)) delete stock[id];
        found = true;
        if (--room === 0) break;
      }
    }
  }
  return bag;
}
const hazards = { danger: 65, quiet: 39, drawn: 12, low: 8, cleared: 3 };
const trades = { food: ['cook', 'farmer'], medicine: ['nurse'], ammo: ['soldier', 'hunter'], parts: ['carpenter', 'mechanic', 'electrician'] };
const has = (crew, ...roles) => crew.some(r => roles.includes(r.role));
function plan(site, crew, priority, distance, threat) {
  const pair = crew.length === 2, courier = has(crew, 'courier'), specialist = has(crew, ...(trades[priority] || []));
  const leg = Math.max(1, Math.ceil(distance / (courier ? 92 : 72)));
  const search = (site.kind === 'mall' ? 34 : site.kind === 'grocery' ? 24 : 16) - (specialist ? 6 : 0);
  const exposure = (hazards[threat] ?? hazards.quiet) + Math.min(18, distance / 500);
  const safety = (pair ? .72 : 1) * (has(crew, 'hunter', 'soldier') ? .72 : 1) * (crew.some(r => r.hold) ? .87 : 1);
  const risk = Math.max(1, Math.round(exposure * safety));
  const capacity = crew.length * 6 + (courier ? 3 : 0) + (specialist ? 2 : 0);
  return { minutes: 2 * leg + search, leg, risk, capacity };
}
export function preview(site, crew, priority, distance, threat) {
  const { minutes, risk } = plan(site, crew, priority, distance, threat);
  return { minutes, risk };
}
export function start(book, site, crew, priority, distance, threat, now) {
  if (site?.id == null || !book.sites.some(s => s.id === site.id) || !Object.values(site.stock || {}).some(n => n > 0) ||
      !Object.hasOwn(options, priority) || !Number.isFinite(now) || !Number.isFinite(distance) || distance < 0 ||
      crew.length < 1 || crew.length > 2 || crew.some(r => r?.id == null || r.st !== 'home' || r.errand || r.hp <= 40)) return null;
  const ids = crew.map(r => r.id);
  if (new Set(ids).size !== ids.length || book.jobs.some(j => j.siteId === site.id || j.ids.some(id => ids.includes(id)))) return null;
  const { minutes, leg, risk } = plan(site, crew, priority, distance, threat);
  const job = { id: ++book.seq, siteId: site.id, ids, priority, distance, started: now, pickup: now + minutes - leg,
    eta: now + minutes, risk, threat, recalled: false };
  for (const r of crew) { r.st = 'out'; r.trip = site.name; r.errand = job.id; }
  book.jobs.push(job);
  return job;
}
export function recall(job, now) {
  if (!job || job.recalled || job.haul || !Number.isFinite(now) || now < job.started || now >= job.pickup) return false;
  const leg = job.eta - job.pickup;
  job.eta = now + Math.max(1, Math.min(leg, now - job.started));
  job.recalled = true;
  return true;
}
const label = { a9: '9 mm rounds', a12: 'shells', a556: '5.56 rounds', antibio: 'antibiotics', bandage: 'bandages', medkit: 'first aid kits', battery: 'batteries' };
const name = r => r.first || r.n || r.id;

export function settle(book, allCrew, now, threatFn, put, rng = Math.random) {
  const messages = [];
  if (!Number.isFinite(now)) return messages;
  for (const job of [...book.jobs].sort((a, b) => a.eta - b.eta)) {
    if (now < job.eta && (job.recalled || job.haul || now < job.pickup)) continue;
    const site = book.sites.find(s => s.id === job.siteId);
    const assigned = allCrew.filter(r => job.ids.includes(r.id) && r.errand === job.id);
    const crew = assigned.filter(r => r.st === 'out');
    if (!job.recalled && !job.haul) {
      job.haul = {};
      if (site && crew.length) {
        job.threat = threatFn(site);
        const { risk, capacity } = plan(site, crew, job.priority, job.distance, job.threat);
        job.risk = risk;
        if (rng() * 100 < risk) {
          const hurt = crew[Math.floor(rng() * crew.length)];
          hurt.hp = Math.max(1, hurt.hp - (has(crew, 'nurse') ? 10 : 20));
          job.hurt = name(hurt);
        }
        job.haul = withdraw(site, job.priority, job.hurt ? Math.floor(capacity / 2) : capacity);
      }
    }
    if (now < job.eta) continue;
    book.jobs.splice(book.jobs.indexOf(job), 1);
    for (const r of assigned) {
      if (r.st === 'out') r.st = 'home';
      delete r.errand;
      delete r.trip;
    }
    if (!crew.length) continue;
    const items = Object.entries(job.haul || {});
    for (const [id, n] of items) put(id, n);
    const goods = items.map(([id, n]) => n + ' x ' + (label[id] || id)).join(', ');
    const result = job.recalled ? 'recalled before loading' : goods || 'nothing left to bring back';
    const msg = crew.map(name).join(' and ') + ' returned from ' + (site?.name || 'a supply run') + ' / ' + result + '.' +
      (job.hurt ? ' ' + job.hurt + ' was hurt.' : '');
    messages.push(msg);
    book.log.unshift(msg);
    if (book.log.length > 6) book.log.length = 6;
  }
  return messages;
}
