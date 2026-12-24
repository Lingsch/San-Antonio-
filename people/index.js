// People for both games: import '../people/index.js' and the People, Talk and Phone contracts are real (engine/contracts.js).
import { G, S, X, Bus, onStep, hyp } from '../engine/core.js';
import * as K from '../engine/contracts.js';
import { FLAGS } from '../engine/flags.js';
import { Folk } from '../engine/folk.js';
import { Squares } from '../engine/stream.js';
import { floorAt } from '../engine/walk.js';
import { host } from './host.js';
import { People } from './maker.js';
import { cityOf } from './city.js';
import './hours.js';
import * as Street from './street.js';
import './beasts.js';
import { JOBS } from './data/jobs.js';
import { TalkView, nameFor, knowsName } from './talkview.js';
import { Talk } from './talk.js';
import { Screen } from './screen.js';
import { P } from '../engine/walk.js';
host.attach({ Bus, City: K.City, Act: K.Act, Things: K.Things, Cars: K.Cars, Combat: K.Combat, Cam: K.Cam, Input: K.Input, Slider: K.Slider, Save: K.Save, Art: K.Art, Body: K.Body });
Object.defineProperty(host, 'S', { get: () => S, configurable: true });
X.squares = Squares; X.floor = (x, z, y) => floorAt(x, z, y); Street.setTasks(j => JOBS[j]?.tasks || {});
K.Save.branch && Bus.on('fresh', () => K.Save.branch('people', { v: 1, fresh: () => ({ chg: {}, mind: {}, met: {}, placed: null }) }));
let on = null;
// counted once, when the map is there: about a second on a PC, in small bites
export const loadPeople = city => on ||= People.load(cityOf(city || X.K)).then(async p => { await Folk.load(); Street.begin(X.K); Bus.emit('peopleready', p); return p; });
if (X.K) loadPeople(X.K); else Bus.once('city', loadPeople);
K.own(K.People, { get: id => People.get(id), make: (seed, hints) => People.make(seed, hints), of: b => People.of(b), at: (id, clock) => People.at(id, clock ?? S.clock), home: (b, u) => People.home(b, u), inside: (b, c) => People.inside(b, c), where: (id, c) => People.where(id, c ?? S.clock), mind: id => People.mind(id), feel: (...a) => People.feel(...a), spawn: (id, x, z, o) => Street.spawn(id, x, z, o), drop: id => Street.drop(id), load: loadPeople }, 'people');
Bus.on('enter', e => { if ((!e.who || e.who === 'you') && e.building != null) Street.enter(e.building); }); Bus.on('leave', e => { if (!e.who || e.who === 'you') Street.leaveIn(); });
// ---------- who lives there, for whoever furnishes the rooms (things/plans/homes.js) ----------
X.folkOf = (id, unit = 0) => { if (!People.ready || id == null || !People.isHome(id)) return undefined; const L = (People.home(id, unit || 0) || []).map(q => People.get(q)).filter(Boolean); if (!L.length) return undefined; const up = L.filter(p => p.age > 17), kid = L.filter(p => p.age < 18), like = (...k) => L.some(p => k.includes(p.likes?.hobby) || k.includes(p.likes?.second)), pet = L.map(p => p.likes?.pet || '').join(' '), warm = up.reduce((a, p) => a + (p.temper?.warm || .5), 0) / Math.max(1, up.length); return { t: kid.length ? 'family' : up.length > 2 ? 'shared' : up.every(p => p.age > 64) ? 'old' : up.length > 1 ? 'couple' : 'single', adults: Math.max(1, up.length), kids: kid.length, baby: kid.some(p => p.age < 2) ? 1 : 0, old: up.length > 0 && up.every(p => p.age > 64), dog: /dog/.test(pet) || like('dogs', 'hunting'), cat: /cat/.test(pet), bird: /bird|parakeet|parrot/.test(pet) || like('birds'), music: like('music', 'conjunto'), reads: like('reading', 'writing'), games: kid.length > 0 || like('games', 'chess', 'dominoes', 'loteria'), faith: like('church', 'volunteer') || (id * 7 + 3) % 10 < 5, cooks: like('cooking', 'grilling') || (id * 3) % 10 < 4, tidy: Math.min(1, .25 + warm * .6 + (up[0]?.age || 40) / 260) }; };
// ---------- walking up to somebody ----------
X.actors = Street.Actors; X.faceY = Street.faceY; X.prompts ||= new Map(); let pt = 0;
onStep(dt => { if ((pt -= dt) > 0) return; pt = .1; if (P.car || G.menu || Screen.on || !People.ready) { X.prompts.delete('talk'); return; } const a = Street.nearestActor(P.x, P.z, 2.5, P.yaw); if (!a || a.flee || a.dead || Math.abs(a.e.y - P.y) > 1.6) { X.prompts.delete('talk'); return; } const d = hyp(a.e.x - P.x, a.e.z - P.z), n = nameFor('you', a.id); X.prompts.set('talk', [{ label: 'Talk to ' + (knowsName('you', a.id) ? n : a.p.age < 13 ? 'the child' : 'the ' + n.split(',')[0].toLowerCase()), icon: 'talk', d: d - .5, act: () => Talk.open('you', a.id) }]); }, 56);
X.walkOff = id => { const a = Street.Actors.get(id); if (!a) return; const r = Math.random, q = Street.stroll(a.e.x, a.e.z, Object.assign(() => r(), { range: (x, y) => x + r() * (y - x) }), 200); if (q) Street.walk(a, q.slice(1)); };
K.own(K.Talk, { open: (who, id, o) => Talk.open(who, id, o), say: (id, text) => Talk.say(id, text) }, 'people');
if (typeof window !== 'undefined') (window.sa ||= {}).People = People, window.sa.Street = Street, window.sa.Talk = Talk, window.sa.TalkView = TalkView;
export { People, Street };
