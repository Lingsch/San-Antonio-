// node plan.mjs name x z R [name x z R ...]: plans without a browser -> $ART_WORK/plans/plan_NAME.json (outlines, streets, lots, heights) ; draw.py makes the picture
import fs from 'fs'; import zlib from 'zlib'; const ROOT = new URL('../../../', import.meta.url).pathname;
globalThis.window ??= globalThis; const noop = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : noop(), apply: () => noop(), set: () => true });
const { default: makerD, maker: makerN } = await import(ROOT + 'engine/maker.js').catch(e => { console.log('maker', e.message); process.exit(1); }); const maker = makerN || makerD; const { makeLand } = await import(ROOT + 'engine/land.js');
const gz = f => { const b = zlib.gunzipSync(fs.readFileSync(ROOT + 'city/' + f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const K = maker({ makeLand, canvas: () => ({ width: 1, height: 1, getContext: () => noop() }) }); await K.openMap(gz('streets.bin.gz'), gz('buildings.bin.gz'), gz('land.bin.gz')); globalThis.K = K;
K.adopt((await import(ROOT + 'art/landmarks.js')).LM); export { K };


