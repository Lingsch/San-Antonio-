// All models by the name of their kind. Each m_*.mjs file calls D(id, g => ...) once per model.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
export const MODEL = {}, files = {};
export const D = (id, fn) => { if (MODEL[id]) throw Error('two models for ' + id); const f = (...a) => fn(...a); MODEL[id] = f; };
const HERE = path.dirname(fileURLToPath(import.meta.url));
for (const f of fs.readdirSync(HERE).filter(f => /^m_\w+\.mjs$/.test(f)).sort()) { const before = new Set(Object.keys(MODEL)); const m = await import('./' + f); m.default(D); const text = fs.readFileSync(path.join(HERE, f), 'utf8'), cut = text.indexOf('// ---- models'), head = text.slice(0, cut), lines = text.slice(cut).split('\n'); for (const id of Object.keys(MODEL)) if (!before.has(id)) MODEL[id].src = head + lines.filter(l => l.includes(`'${id}'`)).join('\n'); }
