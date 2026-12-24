// Names in the game's data that have to exist elsewhere: things that are given or asked for, skills, groups, icons, jobs.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), files = d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.js')).map(f => [d + '/' + f, fs.readFileSync(path.join(ROOT, d, f), 'utf8')]);
export default async ({ ok, I }) => {
  const { KIND } = await I('things/kinds/index.js'), { SKILLS } = await I('people/data/skills.js'), { FACTIONS } = await I('people/data/factions.js'), { JOBS } = await I('people/data/jobs.js'), { WRITTEN } = await I('people/data/written.js'); const S = [...files('twooneoh/js'), ...files('people')];
  const scan = (what, res, has) => { const bad = new Set(); for (const [f, s] of S) for (const re of res) for (const m of s.matchAll(re)) if (!has(m[1])) bad.add(`${m[1]} (${f.split('/').pop()})`); ok(what, !bad.size, [...bad].slice(0, 8).join(', ')); };
  scan('things given or asked for exist', [/\b(?:give|has)\(\s*(?:who1?|'you')\s*,\s*'([a-z0-9_]+)'/g, /X\.give(?:\?\.)?\(\s*[^,()]+,\s*'([a-z0-9_]+)'/g], k => KIND[k]);
  scan('skills learned or read exist', [/\b(?:learn|level)\(\s*(?:who1?|'you'|w)\s*,\s*'([a-z_]+)'/g], k => SKILLS[k]);
  scan('groups that think something of you exist', [/X\.standing(?:\?\.)?\(\s*(?:who1?|'you'|w)\s*,\s*'([a-z]+)'/g], k => FACTIONS[k]);
  scan('jobs given to people exist', [/\bjob: '([a-z]+)'/g], k => JOBS[k]);
  const ic = new Set(); for (const f of ['engine/icons.js', 'people/icons.js', 'engine/save.js', 'things/icons.js', 'combat/icons.js']) if (fs.existsSync(path.join(ROOT, f))) for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/(?:^|[\s,{])([a-z0-9_]+): '[Mm]/g)) ic.add(m[1]); if (fs.existsSync(path.join(ROOT, 'art/icons/paths.js'))) for (const m of fs.readFileSync(path.join(ROOT, 'art/icons/paths.js'), 'utf8').matchAll(/^"([a-z0-9_]+)":"/gm)) ic.add(m[1]);
  scan('pictographs exist', [/\bicon: '([a-z0-9_]+)'/g, /\bic: '([a-z0-9_]+)'/g, /\bicon\('([a-z0-9_]+)'\)/g], k => ic.has(k)); scan('written people exist', [/'w:([a-z_]+)'/g], k => WRITTEN[k]);
  const { areaNamed } = await I('people/area.js'); scan('parts of town exist', [/areaNamed\('([^']+)'\)/g, /\bnear: '([^']+)'/g], k => areaNamed(k));
  scan('things on the work bench and in scenes exist', [/\bb\.prop\('([a-z0-9_]+)'/g, /\bshape\('([a-z0-9_]+)'/g, /\bsc\.prop\('([a-z0-9_]+)'/g, /\btool\('([a-z0-9_]+)'/g], k => KIND[k]);
  const mo = fs.readFileSync(path.join(ROOT, 'art/motion.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'people/street.js'), 'utf8') + ['dancefloor', 'onwater', 'parade', 'fields', 'posadas'].map(f => fs.readFileSync(path.join(ROOT, `twooneoh/js/${f}.js`), 'utf8').match(/MOTION\.\w+ =|clip\('\w+'|own\('\w+'|hold\('\w+'/g)?.join(' ') || '').join(' '); scan('motions exist', [/\bclip: '([a-z0-9_.]+)'/g], k => mo.includes(`'${k}'`) || mo.includes(`${k}:`) || new RegExp(`\\b${k.split('.').pop()}\\b`).test(mo));
  const sy = fs.readFileSync(path.join(ROOT, 'combat/sound.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'twooneoh/js/sfx.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'engine/noise.js'), 'utf8'); scan('sounds exist', [/\bsfx\(\s*'([a-z0-9_]+)'/g, /X\.sfx\?\.\('([a-z0-9_]+)'/g], k => new RegExp(`\\b${k}:`).test(sy));
};
