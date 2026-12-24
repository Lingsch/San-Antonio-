// The worker draws the room's tenant, even when the art first guessed another number
// of bays from a distance. Use actual firms, including a business with a written owner.
export default async ({ ok, I, C, People }) => {
  const { namer } = await I('engine/signs.js'), { stripSigns } = await namer('../people/firms.js', C);
  const { match, frontUnits } = await I('people/storefronts.js'), { shell } = await I('art/shell.js');
  const shops = (ks, w) => ks.map((k, i) => ({ k, x0: i * w, x1: (i + 1) * w - .3, z1: 8, doors: [[(i + .5) * w, 8.2]] }));
  const id = 225099744, k = C.k(id), units = shops(['laundry', 'office', 'pharmacy'], C.w(k) / 3);
  const rooms = [...units].reverse().concat({ k: 'lobby', x0: -4, x1: 0, z1: 8 }, { k: 'bar', x0: -4, x1: 0, z1: 1 });
  const labels = stripSigns(id, rooms), expected = [9, 3, 0].map(i => People.placeName(id, i));
  ok('unnamed strip signs follow the businesses inside from left to right', !C.named(k).length && labels?.length === 3 && expected.every((n, i) => labels[i] === n), labels);
  const assignment = match(units.map(u => u.k), People.firms(id));
  ok('extra tenants have a door and no extra boards', assignment.of.size > labels.length && People.firms(id).every(f => assignment.of.has(f.i)));
  ok('a narrow shop with its own door still has a sign', frontUnits(shops(['shopr', 'bakery'], 2.3)).length === 2);
  const rec = { id, kind: 'stripmall', names: [], w: C.w(k), d: C.d(k), area: 'Downtown', x: 0, z: 0 };
  const original = shell(rec, { lod: 0 }).signs.map(s => s.text);
  const checks = [1, 2].map(lod => shell(rec, { lod, strip: labels }).signs);
  ok('each detailed facade fits its signs over the matching rooms', checks.every(row => row.length === units.length && row.every((s, i) => s.text === expected[i] && Math.abs(s.x - (i - 1) * rec.w / 3) < .01)));
  const written = 220545633, pair = shops(['diner', 'diner'], 14);
  const fixed = stripSigns(written, pair, People.shopSigns());
  ok('the sign of a written business takes precedence over generated names', fixed?.[0] === 'La Pili' && fixed.every((n, i) => n === People.placeName(written, i)));
  const owned = stripSigns(id, units, { [id + ':3']: 'New Office' });
  ok('a new owner can change a sign on an already drawn strip', shell(rec, { lod: 2, strip: owned }).signs[1].text === 'New Office' && owned[0] === labels[0]);
  ok('the other game keeps its own signs and unrelated buildings get no overrides', JSON.stringify(shell(rec, { lod: 2 }).signs.map(s => s.text)) === JSON.stringify(original) && !stripSigns(-1, units));
};
