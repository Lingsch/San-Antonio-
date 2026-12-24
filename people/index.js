// People for both games: import '../people/index.js' and the People, Talk and Phone contracts are real (engine/contracts.js).
import { G, S, X, Bus, onStep } from '../engine/core.js';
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
import { JOBS } from './data/jobs.js';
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
if (typeof window !== 'undefined') (window.sa ||= {}).People = People, window.sa.Street = Street;
export { People, Street };
