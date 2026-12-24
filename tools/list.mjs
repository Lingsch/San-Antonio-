// Writes files.json: every file a player's machine may ask for, with the number of its version in git. sw.js keeps files under it, so that a start fetches only what has changed.
// Run by tools/publish.sh after the last commit. One file a line, so that two chats can publish at the same time (.gitattributes joins the lines, the next run cleans them up).
import { execSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = execSync('git -c core.quotepath=off ls-tree -r HEAD', { cwd: root, maxBuffer: 1e8 }).toString().trim().split('\n'), l = [];
for (const q of out) { const [a, p] = q.split('\t'), id = a.split(' ')[2]; if (/^(docs|tools|reference|art\/src|engine\/maker\/|\.)/.test(p) || /\.(md|py|txt)$/.test(p) || p === 'files.json' || p === 'sw.js') continue; l.push(`${JSON.stringify(p)}:"${id.slice(0, 12)}"`); }
fs.writeFileSync(path.join(root, 'files.json'), '{"f":{\n' + l.join(',\n') + '\n}}\n'); console.log('files.json', l.length, 'files');
