import assert from 'node:assert/strict';
import { newState, host } from '../../people/host.js';
import { People } from '../../people/maker.js';
import { lookOf, outfitOf } from '../../people/look.js';
import { freshPlayer } from '../../twooneoh/js/state.js';
import { convert, originalSaves, copyOriginal } from '../live/importLife.js';
import { next, complete, morning } from '../live/director.js';
import { contacts } from '../relationships.js';
import { report } from '../life.js';
import { advance } from '../ahead.js';
const clone = (x) => JSON.parse(JSON.stringify(x));

// A synthetic source built with the original game's own people generator.
const S = (host.S = newState(73));
const me = { id: 'you', sex: 'f', first: 'María', last: 'García', name: 'María García', age: 38, b: 'hispanic' };
me.look = lookOf(21, me);
me.wear = outfitOf(21, me);
S.players[0].person = me;
S.clock = 1440 * (112 + 32) + 910.75;
const m = freshPlayer();
S.two = { years: 3, p: { you: m } };
Object.assign(m, {
  bg: 'doctor',
  cash: 62.44,
  hp: 82,
  bank: { bal: 15993.62 },
  debts: [{ sum: 12 }, { sum: 408 }],
  jobs: [{ job: 'doctor', rank: 1, week: 39.6, perf: 83 }, { job: 'grocery' }],
  skills: { reading: 65.74, stove: 200, notASkill: 46 },
  papers: { medicine: 1 },
  home: 'h1',
  homes: [{ id: 'h1', kind: 'own', worth: 178000, loan: { sum: 120000 }, area: 'King William', d: 'My bungalow' }],
  needs: { sleep: 0, food: 41, fun: 75, company: 29, clean: 91 },
});
const partner = People.keep('you.partner', { near: [0, 0], b: 'hispanic', sex: 'm', age: 39, last: 'García' });
const child = People.keep('you.child', {
  near: [0, 0],
  b: 'hispanic',
  sex: 'f',
  age: 4,
  first: 'Luz',
  last: 'García',
});
const sibling = People.keep('you.sib', { near: [0, 0], b: 'hispanic', age: 41, last: 'García' });
me.kin = { spouse: partner.id, kids: [child.id], sibs: [sibling.id], parents: ['unresolved.3.1'] };
S.people.chg[child.id] = { kin: { parents: ['you', partner.id] } };
S.people.love = { you: { [partner.id]: { k: 'married', since: 0, wed: 23 } } };
S.people.mind[partner.id] = { you: { like: 91.4 } };
S.people.met['w:nurse_gloria'] = 1;
S.people.mind['w:nurse_gloria'] = { you: { like: 79 } };
m.child = { [child.id]: { bond: 81, adopted: true } };
const before = JSON.stringify(S);
const g = convert(S);
assert.equal(JSON.stringify(S), before);
assert.deepEqual(clone(g), clone(convert(clone(S))));
assert.equal(g.name, me.name);
assert.equal(g.age, 38);
assert.equal(g.startAge, 38);
assert.equal(g.year, 2027);
assert.equal(g.health, 82);
assert.equal(g.area, 'King William');
assert.equal(g.cash, 62);
assert.equal(g.savings, 15994);
assert.equal(g.debt, 420);
assert.equal(g.house.value, 178000);
assert.equal(g.house.loan, 120000);
assert.equal(g.career.job, 'doctor');
assert.equal(g.career.rank, 1);
assert.equal(g.career.hours, 40);
assert.equal(g.career.perf, 83);
assert.equal(g.positions.length, 1);
assert.deepEqual(g.skills, { reading: 66, stove: 100 });
assert.equal(g.papers.medicine, 1);
assert.deepEqual(g.originalLook, { folk: me.look, wear: me.wear });
assert.notEqual(g.originalLook.folk.face, me.look.face);
assert.notEqual(g.originalLook.wear.top, me.wear.top);
assert.equal(g.day.number, 33);
assert.equal(g.day.minute, 910);
assert.deepEqual(g.day.needs, { energy: 0, food: 41, fun: 75, social: 29, hygiene: 91 });
assert.equal(g.queue.length, 0);
const all = contacts(g);
assert.equal(all.length, 4);
const partnerCopy = all.find((p) => p.partner);
assert(partnerCopy.spouse);
assert.equal(partnerCopy.name, partner.name);
assert.equal(partnerCopy.age, partner.age);
assert.equal(partnerCopy.bond, 91);
assert.equal(all.find((p) => p.kind === 'sibling').name, sibling.name);
const kid = g.people.list.find((p) => p.kind === 'child');
assert(kid.adopted);
assert.equal(kid.age, 4);
assert.equal(kid.bond, 81);
assert.equal(kid.coParentId, partnerCopy.id);
assert(next(g));
assert(complete(g));
assert(morning(g));
const end = advance(clone(g), 121, 'family');
assert(end.ended);
assert(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(report(end))));
assert.equal(JSON.stringify(S), before);

assert.equal(convert(null), null);
assert.equal(convert({ players: [{ id: 'you' }], two: { p: { you: {} } } }), null);
const old = clone(S);
old.players[0].person.age = 83;
old.players[0].person.kin = {};
old.players[0].person.look = null;
delete old.people;
Object.assign(old.two.p.you, { homes: [], jobs: [], pension: 700, bank: { bal: -140 } });
const retired = convert(old);
assert.equal(retired.originalLook, null);
assert.equal(retired.age, 83);
assert.equal(retired.people.list.length, 0);
assert.equal(retired.cash, 0);
assert.equal(retired.debt, 498);
assert(retired.career.retired);
assert.equal(retired.career.pension, 11200);
assert(next(retired));

// Stub browser storage entirely. No tests point at browser data.
let opens = 0,
  closes = 0;
const records = [
  { id: 'twooneoh/auto1', game: 'twooneoh', name: 'One', t: 8, data: before },
  { id: 'twooneoh/s4', game: 'twooneoh', name: 'Two', note: 'Saved at home', t: 10, data: before },
  { id: 'twooneoh/s5', game: 'twooneoh', name: 'Bad', t: 3, data: '{' },
  {
    id: 'anothergame/slot',
    get data() {
      throw new Error('Read an unrelated game');
    },
  },
];
const request = (value) => {
  const q = { result: value };
  queueMicrotask(() => q.onsuccess());
  return q;
};
const store = {
  get(id) {
    assert.match(id, /^twooneoh\//);
    return request(records.find((r) => r.id === id));
  },
  openCursor([start, end, lo, hi]) {
    assert.deepEqual([start, end, lo, hi], ['twooneoh/', 'twooneoh0', true, true]);
    const rows = records.filter((r) => r.id > start && r.id < end);
    const q = {};
    const advance = () =>
      queueMicrotask(() => {
        q.result = rows.length ? { value: rows.shift(), continue: advance } : null;
        q.onsuccess();
      });
    advance();
    return q;
  },
};
const db = {
  objectStoreNames: { contains: (k) => k === 'saves' },
  transaction(name, mode) {
    assert.equal(name, 'saves');
    assert.equal(mode, 'readonly');
    return { objectStore: (k) => (k === 'saves' ? store : null) };
  },
  close() {
    closes++;
  },
};
const factory = (globalThis.indexedDB = {
  databases: async () => [],
  open(name) {
    opens++;
    assert.equal(name, 'san-antonio-3d');
    return request(db);
  },
});
globalThis.IDBKeyRange = { bound: (...args) => args };
assert.deepEqual(await originalSaves(), []);
assert.equal(await copyOriginal('twooneoh/absent'), null);
assert.equal(opens, 0);
factory.databases = async () => [{ name: 'san-antonio-3d' }];
assert.equal(await copyOriginal('anothergame/slot'), null);
assert.equal(opens, 0);
const entries = await originalSaves();
assert.deepEqual(
  entries.map((x) => x.name),
  ['Two', 'One', 'Bad'],
);
assert.deepEqual(entries[0], { id: 'twooneoh/s4', name: 'Two', note: 'Saved at home', time: 10 });
assert.equal((await copyOriginal(entries[0].id)).name, me.name);
assert.equal(await copyOriginal('twooneoh/s5'), null);
assert.equal(await copyOriginal('twooneoh/missing'), null);
assert.equal(closes, opens);
assert.equal(records[0].data, before);
let aborted = false;
factory.open = () => {
  const q = {
    transaction: {
      abort() {
        aborted = true;
        q.onerror();
      },
    },
  };
  queueMicrotask(() => q.onupgradeneeded());
  return q;
};
assert.deepEqual(await originalSaves(), []);
assert(aborted);
factory.databases = async () => {
  throw new Error('Storage blocked');
};
assert.deepEqual(await originalSaves(), []);
delete globalThis.indexedDB;
delete globalThis.IDBKeyRange;
console.log(
  'PASS read-only Two-One-Oh copies, generated relatives, wardrobe, life report and absent/blocked databases',
);
