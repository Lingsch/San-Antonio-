// Opt-in, one-way bridge. Do not import engine/save.js here. Opening a game
// through that API creates a database, runs sync and starts autosaving.
import { areaNamed, nearestArea, MIX, mixAt } from '../../people/area.js';
import { SKILLS } from '../../people/data/skills.js';
import { WRITTEN } from '../../people/data/written.js';
import { firstName, lastName, isKnown } from '../../people/names.js';
import { hash, rng } from '../../people/rng.js';
import { CATALOG } from '../careerCatalog.js';
import { newLife, roots, unlock } from '../life.js';
import { initHome, settle } from '../household.js';
import { initRecord } from '../legacy.js';
import { interests } from '../kinScenes.js';
import { clamp, log } from '../kit.js';
import { prepare } from './director.js';

const database = 'san-antonio-3d';
const prefix = 'twooneoh/';
const validId = (id) => typeof id === 'string' && id.startsWith(prefix) && id.length > prefix.length;
const clean = (v, size = 80) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f]/g, '')
        .trim()
        .slice(0, size)
    : '';
const list = (x) => (Array.isArray(x) ? x : []);
const num = (n, def = 0) => (Number.isFinite(n) ? n : def);
const amount = (n) => Math.round(clamp(num(n), 0, Number.MAX_SAFE_INTEGER));
const score = (n, def) => Math.round(clamp(num(n, def)));

// Inspect names before open() because an ordinary IndexedDB open can create
// an empty database. Also abort if it disappeared in between the two calls.
async function read(id) {
  try {
    const factory = globalThis.indexedDB;
    if (!factory?.databases || !(await factory.databases()).some((db) => db.name === database)) return null;
    return await new Promise((resolve) => {
      const request = factory.open(database);
      let blocked = false;
      request.onupgradeneeded = () => request.transaction.abort();
      request.onblocked = request.onerror = () => {
        blocked = true;
        resolve(null);
      };
      request.onsuccess = () => {
        const db = request.result;
        try {
          if (blocked || !db.objectStoreNames.contains('saves')) return resolve(null);
          const tx = db.transaction('saves', 'readonly'),
            store = tx.objectStore('saves');
          tx.onabort = tx.onerror = () => resolve(null);
          if (id) {
            const q = store.get(id);
            q.onsuccess = () => resolve(q.result?.id === id ? q.result : null);
          } else {
            const found = [];
            // '0' immediately follows '/' in IndexedDB string ordering.
            const q = store.openCursor(IDBKeyRange.bound(prefix, 'twooneoh0', true, true));
            q.onsuccess = () => {
              const cursor = q.result;
              if (!cursor) return resolve(found);
              const r = cursor.value;
              if (validId(r?.id) && (!r.game || r.game === 'twooneoh') && typeof r.data === 'string') {
                found.push({
                  id: r.id,
                  name: clean(r.name) || 'Two-One-Oh',
                  note: clean(r.note, 160),
                  time: num(r.t),
                });
              }
              cursor.continue();
            };
          }
        } catch {
          resolve(null);
        } finally {
          db.close();
        } // waits for the read transaction to finish
      };
    });
  } catch {
    return null;
  }
}

export async function originalSaves() {
  return ((await read()) || []).sort((a, b) => b.time - a.time);
}
export async function copyOriginal(id) {
  if (!validId(id)) return null;
  const slot = await read(id);
  if (!slot || (slot.game && slot.game !== 'twooneoh')) return null;
  try {
    return convert(JSON.parse(slot.data));
  } catch {
    return null;
  }
}

// Only transfer numeric face controls and the equipped clothing. No scene
// objects, editable UI state, scripts, or references back into the old save.
function appearance(p) {
  const f = p.look?.folk || p.look;
  if (!Number.isFinite(f?.col?.skin) || !Number.isFinite(f.col.hair)) return null;
  const folk = {
    kin: 'human',
    fem: p.sex === 'f',
    h: clamp(num(f.h, 1), 0.4, 1.4),
    head: clamp(num(f.head, 1), 0.7, 1.4),
    glasses: clamp(amount(f.glasses), 0, 8),
    styles: list(f.styles)
      .filter((s) => typeof s === 'string' && /^[a-z][a-z0-9_]{0,32}$/i.test(s))
      .slice(0, 8),
  };
  for (const slot of ['face', 'draw', 'body', 'paint', 'col']) {
    folk[slot] = Object.fromEntries(
      Object.entries(f[slot] || {})
        .filter(([k, v]) => /^[a-z][a-z0-9_]{0,20}$/i.test(k) && Number.isFinite(v))
        .slice(0, 60)
        .map(([k, v]) => [k, slot === 'col' ? clamp(Math.round(v), 0, 0xffffff) : clamp(v, -6, 6)]),
    );
  }
  const wear = {};
  for (const slot of ['top', 'bottom', 'over', 'shoes', 'hat', 'face', 'extra']) {
    const o = p.wear?.[slot];
    if (typeof o?.k !== 'string' || !/^wear_[a-z0-9_]{1,40}$/i.test(o.k)) continue;
    const item = (wear[slot] = { k: o.k });
    for (const key of ['c', 'c2']) if (Number.isFinite(o[key])) item[key] = clamp(Math.round(o[key]), 0, 0xffffff);
  }
  return { folk, wear };
}

// The original saves seeds and hints for generated relatives, not their
// names. Follow People.make's draw order without booting the 3D population.
function relative(S, id) {
  const people = S.people || {},
    hints = people.made?.[id]?.hints;
  const edit = people.chg?.[id] || {};
  if (edit.gone) return null;
  let base = id.startsWith('w:') ? WRITTEN[id.slice(2)] : null;
  if (hints) {
    const r = rng(S.seed || 210, id, 'made');
    const [x, z] = list(hints.near);
    const b = MIX.includes(hints.b) ? hints.b : MIX[r.weigh(mixAt(num(x), num(z)).map((w, i) => [i, w]))[0]];
    const sex = hints.sex || (r() < 0.5 ? 'f' : 'm');
    const age = hints.age ?? 20 + r.int(48);
    const last = hints.last || lastName(b, r);
    let first = hints.first;
    for (let i = 0; i < 64 && (!first || (!hints.first && isKnown(first, last))); i++)
      first = firstName(b, sex, age, r);
    base = { ...hints, first, last, sex, age };
  }
  const p = { ...base, ...edit };
  const first = clean(p.first, 28) || clean(p.name).split(' ')[0],
    last = clean(p.last, 28);
  if (!first || !['m', 'f'].includes(p.sex) || !Number.isFinite(p.age)) return null;
  return {
    first,
    last,
    name: clean(p.name) || (first + ' ' + last).trim(),
    sex: p.sex,
    age: clamp(Math.floor(p.age + (p.dead ? 0 : num(S.two.years))), 0, 130),
    dead: !!p.dead,
    parents: list(p.kin?.parents),
    hobby: p.likes?.hobby,
  };
}

function family(g, S, m, kin) {
  const state = S.people || {},
    love = state.love?.you || {},
    links = new Map();
  const pair = Object.keys(love).filter((id) => ['married', 'engaged', 'together'].includes(love[id]?.k));
  const spouse = kin.spouse || pair.find((id) => love[id].k === 'married') || pair[0];
  if (spouse) links.set(spouse, 'partner');
  for (const [ids, kind] of [
    [kin.kids, 'child'],
    [kin.parents, 'parent'],
    [kin.sibs, 'sibling'],
  ]) {
    for (const id of list(ids)) links.set(id, kind);
  }
  const mood = (id) => num(state.mind?.[id]?.you?.like);
  const friends = Object.keys(state.met || {})
    .filter((id) => !links.has(id) && !love[id] && mood(id) > 55)
    .sort((a, b) => mood(b) - mood(a))
    .slice(0, 12);
  for (const id of friends) links.set(id, 'friend');
  const people = g.people;
  Object.assign(people, {
    list: [],
    friends: 0,
    nextSibling: 0,
    tick: g.age,
    firstCall: g.age + 1,
    lastCall: g.age - 2,
  });
  let partnerId;
  for (const [id, kind] of links) {
    if (typeof id !== 'string' || id === 'you') continue;
    const data = relative(S, id);
    if (!data || (kind === 'partner' && (data.age < 18 || g.age < 18))) continue;
    const { parents, hobby, ...person } = data;
    const child = m.child?.[id],
      r = rng(g.seed, id, 'copied');
    const p = {
      ...person,
      kind,
      id: 'p' + (people.list.length + 1),
      met: g.age,
      lastVisit: g.age,
      history: [],
      visits: 0,
      invites: 0,
      bond: score(child?.bond ?? state.mind?.[id]?.you?.like, 65),
      support: 0,
      hobby: Object.hasOwn(interests, hobby) ? hobby : r.pick(['games', 'reading', 'painting', 'music', 'garden']),
      end: Math.max(person.age + r.among(4, 10), r.among(75, 102)),
    };
    if (kind === 'partner') {
      partnerId = p.id;
      const bond = love[id];
      const elapsed = Number.isFinite(bond?.since) ? Math.floor(Math.max(0, S.clock - bond.since) / 161280) : 0;
      p.since = Math.max(18, g.age - elapsed);
      if (bond?.k === 'married' || (!bond && kin.spouse === id)) {
        p.married = Number.isFinite(bond?.wed)
          ? clamp(g.age - Math.floor((S.clock / 1440 + 1 - bond.wed) / 112), p.since, g.age)
          : p.since;
        people.weddings = 1;
      }
    } else if (kind === 'child') {
      p.adopted = !!child?.adopted;
      if (partnerId && parents.includes(spouse)) p.coParentId = partnerId;
    } else if (kind === 'friend') people.friends++;
    if (p.dead) p.lost = g.age;
    people.list.push(p);
  }
}

export function convert(S) {
  const body = list(S?.players).find((p) => p?.id === 'you'),
    m = S?.two?.p?.you;
  if (!body || !m?.bg || !Number.isFinite(S.clock) || S.clock < 0) return null;
  const me = body.person || body;
  const words = clean(me.name || body.name).split(/\s+/);
  const first = clean(me.first || body.first, 28) || words[0],
    last = clean(me.last, 28) || words.slice(1).join(' ');
  const sex = me.sex || body.sex;
  if (!first || !['m', 'f'].includes(sex) || !Number.isFinite(me.age ?? body.age)) return null;
  const age = clamp(Math.floor(me.age ?? body.age), 0, 105);
  const home = list(m.homes).find((h) => h?.id === m.home);
  const area = areaNamed(home?.area) || nearestArea(num(home?.x, num(body.x)), num(home?.z, num(body.z)));
  const clock = Math.floor(S.clock),
    seed = hash(S.seed || 210, first, last, sex, 'lifetimes');
  // Start fresh bookkeeping. A background questionnaire in the new mode
  // would add money, relatives and an opening decision the player never chose.
  const g = newLife({
    seed,
    age,
    first,
    last: last || ' ',
    sex,
    bg: 'own',
    area: area.n,
    year: 2026 + Math.floor(clock / 161280),
  });
  g.age = g.startAge = g.setup.age = age;
  g.last = last;
  g.name = (first + ' ' + last).trim();
  g.lifeExpectancy = Math.max(age + 3, g.lifeExpectancy);
  g.bg = g.setup.bg = roots.some((r) => r.id === m.bg) ? m.bg : 'own';
  g.setup.last = last;
  g.queue = [];
  g.log = [];
  g.awards = {};
  g.flags = {};
  g.answers = [];
  g.setup.answers = [];
  g.originalLook = appearance({ ...me, sex });
  g.skills = Object.fromEntries(
    Object.entries(m.skills || {})
      .filter(([k, v]) => Object.hasOwn(SKILLS, k) && Number.isFinite(v))
      .map(([k, v]) => [k, score(v)]),
  );
  g.papers = Object.fromEntries(
    Object.entries(m.papers || {})
      .filter(([k, v]) => v && /^[a-z][a-z0-9_]{0,40}$/i.test(k))
      .map(([k]) => [k, 1]),
  );
  if (age >= 18) g.papers.diploma = 1;
  g.health = score(m.hp ?? body.hp, g.health);
  const bank = num(m.bank?.bal);
  g.cash = Math.round(num(m.cash) + Math.min(0, bank));
  g.debt = Math.round(list(m.debts).reduce((sum, d) => sum + Math.max(0, num(d?.sum)), 0));
  settle(g);
  initHome(g, home ? { d: clean(home.d), rent: amount(home.rent) } : null);
  if (home?.kind === 'own') {
    g.house.value = amount(home.worth);
    g.house.loan = amount(home.loan?.sum);
    g.house.payment = Math.ceil(g.house.loan / 25);
  }
  g.savings = amount(bank);
  const j = list(m.jobs).find((j) => CATALOG.some((c) => c.id === j?.job));
  if (j) {
    const job = CATALOG.find((c) => c.id === j.job),
      rank = clamp(amount(j.rank), 0, job.ranks.length - 1);
    Object.assign(g.career, {
      job: job.id,
      rank,
      perf: score(j.perf, 55),
      hours: clamp(Math.round(num(j.week, 40)), 1, 55),
      history: { [job.id]: rank },
    });
  } else if (m.pension > 0) {
    g.career.retired = true;
    g.career.pension = amount(m.pension * 16);
  }
  const d = prepare(g);
  d.number = (Math.floor(clock / 1440) % 112) + 1;
  d.minute = clock % 1440;
  for (const [key, src] of Object.entries({
    energy: 'sleep',
    food: 'food',
    social: 'company',
    fun: 'fun',
    hygiene: 'clean',
  }))
    d.needs[key] = score(m.needs?.[src], d.needs[key]);
  family(g, S, m, me.kin || {});
  initRecord(g);
  log(g, 'life', 'At ' + g.age + ', I picked up my story in ' + g.area + '.', true);
  unlock(g);
  return g;
}
