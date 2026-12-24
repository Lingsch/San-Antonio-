// Being liked in two houses that don't like each other: sooner or later somebody asks what the other one's doing on Thursday. You can tell them, tell them something else, say no, or go
// and ask what you should say. The other side is not stupid.
import { G, S, X, onStep, clamp } from '../../engine/core.js';
import { People } from '../../people/index.js';
import { T } from '../../people/host.js';
import { FACTIONS } from '../../people/data/factions.js';
import { Cars } from '../../engine/contracts.js';
import { addEvent } from '../../people/events.js';
import { P } from '../../engine/walk.js';
import { mine, now, today, tell, plan, due } from './state.js';
import { level, learn } from './skills.js';
import { shift as needShift } from './needs.js';
import { earn, money } from './money.js';
import { text, onMsg } from './phone.js';
import { WHISPER, FOUND, FOOLED, THANKS } from '../../people/data/whispers.js';
const who = 'you', live = () => X.live && S.two?.p?.you?.bg, pick = l => l[Math.floor(Math.random() * l.length)], ear = f => People.visit('ear.' + f, { age: 26 + f.length * 3 % 30, near: [P.x, P.z] }).id, rep = f => mine(who).rep[f] || 0, against = (a, b) => (FACTIONS[a].rivals || []).includes(b) || (FACTIONS[b].rivals || []).includes(a);
// a house where you're liked, and another one that knows you and can't stand it
const pair = () => { const L = []; for (const a in WHISPER) if (rep(a) >= 22) for (const b in WHISPER) if (a !== b && against(a, b) && rep(b) > -12 && ((S.people?.met || {}) && (mine(who).rep[b] !== undefined))) L.push([a, b]); return L.length ? pick(L) : null; };
export function ask(a, b) { const m = mine(who), i = Math.floor(Math.random() * 2), Q = WHISPER[a][i], sum = Math.round((160 + rep(a) * 5 + Math.random() * 120) / 20) * 20; m.spied = today(); text(who, ear(b), `I work for ${FACTIONS[b].head}. You go in and out at ${FACTIONS[a].n}, and nobody looks up. We'd like to know one thing: ${Q.q}. It's worth ${money(sum)}. It's worth more that you don't mention it.`, { k: 'spyask', a, b, i, sum, opts: ['Tell them how it is', 'Tell them something else', 'No', 'Ask the others what to say'] }); }
onMsg.spyask = (w, m, v) => { const { a, b, i, sum } = m, Q = WHISPER[a][i], A = FACTIONS[a], M = mine(who); M.stats.whispers = (M.stats.whispers || 0) + 1; if (/how it is/.test(v)) { earn(who, sum, 'An envelope', 'cash'); X.standing?.(who, b, 7); learn(who, 'listening', 30); needShift(who, 'calm', -6); M.told ||= []; M.told.push([a, today()]); const risk = clamp(.2 + M.told.filter(q => q[0] === a).length * .13 - level(who, 'covering') * .002, .06, .8); plan(who, { k: 'spyout', t: now() + 1440 * (1 + Math.random() * 2), a, b, i, got: Math.random() < risk }); return `You write: "${Q.t}" A minute goes by. "Thank you. There's an envelope in your mailbox."`; }
  if (/something else/.test(v)) { learn(who, 'acting', 26); learn(who, 'cons', 18); const ok = Math.random() < .42 + level(who, 'acting') * .004 + level(who, 'cons') * .003; earn(who, Math.round(sum / 2), 'An envelope', 'cash'); plan(who, { k: 'spylie', t: now() + 1440 * (1 + Math.random() * 1.5), a, b, ok }); return `You write: "${Q.f}" The dots come, and go, and come. "Interesting," they write. "Half now."`; }
  if (/others/.test(v)) { X.standing?.(who, a, 8); learn(who, 'talking', 16); needShift(who, 'purpose', 5); plan(who, { k: 'spyfeed', t: now() + 60 + Math.random() * 120, a, b, i, sum }); return `You put the phone away, and you walk over to ${A.n} and tell ${A.head} about it.`; }
  X.standing?.(who, b, -2); return pick(['Then we never talked.', 'A shame. You have such an honest face.', 'Everybody says no the first time.']); };
due.spyfeed = (_, q) => { const Q = WHISPER[q.a][q.i]; text(who, ear(q.a), `Good that you came. Tell them this: "${Q.f}" And keep the money. It's clean, for once.`, { k: 'spyfeed', ...q, opts: ['Send it', 'I don\'t want to be in the middle'] }); };
onMsg.spyfeed = (w, m, v) => { if (/Send/.test(v)) { earn(who, m.sum, 'An envelope', 'cash'); X.standing?.(who, m.b, 3); learn(who, 'cons', 26); plan(who, { k: 'spylie', t: now() + 1440 * 1.5, a: m.a, b: m.b, ok: Math.random() < .62 + level(who, 'cons') * .003 }); return 'It\'s gone. Now we wait, and we buy popcorn.'; } return 'Fair. You told us. That\'s already more than most people do.'; };
due.spyout = (_, q) => { const Q = WHISPER[q.a][q.i]; addEvent({ x: P.x, z: P.z, k: 'story', head: Q.h, body: `Nobody at ${FACTIONS[q.a].n} would say how it got out. "Somebody has a big ear," said ${FACTIONS[q.a].head}, and looked around the room.` }); if (!q.got) return; const M = mine(who); X.standing?.(who, q.a, -26); needShift(who, 'calm', -16); needShift(who, 'purpose', -8); text(who, ear(q.a), pick(FOUND)); if (FACTIONS[q.a].group === 'street') { const c = M.cars?.map(k => Cars.get(k.id) || k).find(Boolean); if (c?.parts?.tires) { c.parts.tires = [0, 0, 0, 0]; tell('Somebody let the air out of all four of your tires. There\'s a coin on the hood.'); } } };
due.spylie = (_, q) => { if (q.ok) { X.standing?.(who, q.a, 9); needShift(who, 'fun', 12); text(who, ear(q.a), pick(THANKS)); if (Math.random() < .3) X.standing?.(who, q.b, -8); } else { X.standing?.(who, q.b, -18); needShift(who, 'calm', -10); text(who, ear(q.b), pick(FOOLED)); } };
X.spyAsk = (a, b) => ask(a, b);
let t = 0; onStep(dt => { if ((t -= dt) > 0) return; t = 6; if (!live() || G.menu) return; const m = mine(who), d = today(), h = T.hour(now()); if (m.spyday === d || h < 10 || h > 20) return; m.spyday = d; if (d - (m.spied ?? -9) < 6 || Math.random() > .3) return; const q = pair(); if (q) ask(...q); }, 55);
