// node people/test/street.mjs   Exercise the actual banks and the overhead dialogue without a browser.
import '../../art/src/quick/shim.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { maker } from '../../engine/maker.js';
import { makeLand } from '../../engine/land.js';
import { G, X } from '../../engine/core.js';
import { Ents } from '../../engine/contracts.js';
import { keepToBank } from '../throng.js';
import { Far } from '../far.js';
import { spawn, walk, drop } from '../street.js';

const map = name => {
  const bytes = gunzipSync(readFileSync(new URL('../../city/' + name + '.bin.gz', import.meta.url)));
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
};
const K = X.K = maker({ makeLand, canvas: () => document.createElement('canvas') });
await K.openMap(map('streets'), map('buildings'), map('land'));
const point = { x: -186.1, z: 250 }; // A sidestep into the water beside the River Walk sign
assert.notEqual(K.Land.water(point.x, point.z), null);
assert(keepToBank(point));
assert.equal(K.World.riverAt(point.x, point.z, .4), null);
assert(point.x < -186.5 && point.x > -187);
const safe = { ...point };
assert(keepToBank(point));
assert.deepEqual(point, safe);
assert(!keepToBank({ x: -182, z: 245.25 })); // Never jump across the river.

const r = K.Map_.rivers.find(r => r.name === 'River Walk');
let checks = 0;
for (let i = 2; i < r.P.length; i += 2) {
  const x = r.P[i - 2], z = r.P[i - 1], dx = r.P[i] - x, dz = r.P[i + 1] - z, length = Math.hypot(dx, dz);
  for (let n = .25; n < length; n += .5) for (const side of [-1, 1]) {
    const off = (r.w - .1) * side;
    const p = { x: x + (n * dx - off * dz) / length, z: z + (n * dz + off * dx) / length };
    if (!keepToBank(p)) continue; // The two channels meet at either end. The caller keeps the last safe position.
    assert.equal(K.Land.water(p.x, p.z), null);
    assert.equal(K.World.riverAt(p.x, p.z, .4), null);
    checks++;
  }
}
assert(checks > 4500);
console.log('Both banks of the River Walk:', checks, 'side steps corrected and checked against the water.');

// Water constraints stay on the river walk, leaving walks on the bridges alone.
Far.ready = true;
G.eye = { x: -190, z: 250, y: -6 };
const bank = spawn({ id: 'walker', age: 32 }, -186.1, 250, { bank: true, path: [[-187, 251]], wear: {}, y: -7.4 });
assert(bank.actor.bank);
assert.equal(K.World.riverAt(bank.x, bank.z, .4), null);
walk(bank.actor, [[-189, 260]]);
assert.equal(bank.actor.bank, null);
const bridge = spawn({ id: 'bridge', age: 29 }, -182, 245.25, { path: [[-174, 248]], wear: {}, y: 0 });
assert.equal(bridge.x, -182);
assert.equal(bridge.z, 245.25);
drop(bank.id);
drop(bridge.id);

const elem = document.createElement, made = [];
document.createElement = tag => {
  const e = elem(tag);
  if (tag === 'template') { made.push(e); return { content: { firstChild: e } }; }
  return e;
};
const { TalkView } = await import('../talkview.js');
X.actors = new Map();
for (const id of ['a', 'b', 'c']) {
  const e = Ents.add({ id, x: 0, y: 0, z: 0 });
  X.actors.set(id, { e, p: { id } });
}
const speakers = [];
X.speak = p => speakers.push(p.id);
TalkView.say('a', 'Good morning.');
const count = made.length;
TalkView.say('b', '  Good  Morning. ');
assert.equal(made.length, count);
assert.equal(X.actors.get('b').sayT, undefined);
assert.deepEqual(speakers, ['a']);
TalkView.say('b', 'Hey there.');
assert.equal(made.length, count + 1);
TalkView.say('a', 'How are you?');
TalkView.say('c', 'Good morning.');
Ents.remove('b');
TalkView.say('a', 'Hey there.');
assert.deepEqual(speakers, ['a', 'b', 'a', 'c', 'a']);
console.log('One bubble and one speaker for a shared line. Other lines and later replies still work.');
