// Packs the city maker: engine/maker/*.js (one shared scope, in name order) -> engine/maker.js, a module with one function.
// Run after any change in engine/maker:  node tools/pack-maker.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), dir = path.join(root, 'engine/maker');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();
let out = '// Made by tools/pack-maker.mjs from engine/maker/*.js. Change those files, not this one.\n/* eslint-disable */\nexport function maker(env) {\n';
for (const f of files) out += '// ---- ' + f + '\n' + fs.readFileSync(path.join(dir, f), 'utf8').replace(/^'use strict';\s*/, '') + '\n';
out += '}\n'; fs.writeFileSync(path.join(root, 'engine/maker.js'), out); console.log('engine/maker.js', files.length, 'files', (out.length / 1024 | 0) + ' KB');
