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
  const ic = new Set(); for (const f of ['engine/icons.js', 'people/icons.js', 'engine/save.js', 'things/icons.js', 'combat/icons.js']) if (fs.existsSync(path.join(ROOT, f))) for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/(?:^|[\s,{])([a-z0-9_]+): '[Mm]/g)) ic.add(m[1]);
  scan('pictographs exist', [/\bicon: '([a-z0-9_]+)'/g, /\bicon\('([a-z0-9_]+)'\)/g], k => ic.has(k)); scan('written people exist', [/'w:([a-z_]+)'/g], k => WRITTEN[k]);
};
