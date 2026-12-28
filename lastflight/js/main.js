// Starts Last Flight Out: the city, the crowds, the glass, the title. ?job=store goes straight to work, ?test stops the clock for pictures.
import { FLAGS } from '../../engine/flags.js';
const q = new URLSearchParams(location.search); if (q.has('norooms')) FLAGS.rooms = false; FLAGS.combat = false; const OLDSHOPS = q.has('oldshops');
import { start } from '../../engine/boot.js';
import { Work } from '../../engine/work.js';
import { phoneGraphics } from './mobile.js';
import { installAuto } from './auto.js';
import { G, S, X, Bus, onFrame } from '../../engine/core.js';
import { Slider } from '../../engine/contracts.js';
import { P } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { K } from '../../engine/city.js';
import { Stream } from '../../engine/stream.js';
import { UI } from '../../engine/ui.js';
import { War, Crowd, Combat, FX } from '../../combat/index.js';
import { HUD } from './hud.js';
import { Game } from './game.js';
import { Menu } from './menu.js';
import { Pack } from './pack.js';
import './needs.js'; import './loot.js'; import './thumbs.js'; import { Fort, Raids } from './fort.js'; import { Crew, live as folkLive, make as makeFolk, helpUp } from './crew.js'; import { Folk, Chest, happen, talk } from './people.js'; import { After } from './after.js'; import { Medals } from './medals.js'; import { Later } from './later.js';
import { Parts } from './parts.js';
import { L } from './state.js';
import { Saves } from './save.js'; import { visitor } from './across.js';
// "The dead": how many, how fast, how they notice you
const Z = (id, name, min, max, step, value) => Slider.add({ id, group: 'The dead', name, min, max, step, value }); Z('zmax', 'How many at once', 20, 800, 10, G.low ? 110 : 240); Z('zatonce', 'How many get at you at once', 1, 12, 1, 3); Z('zspeed', 'How fast', .4, 2.4, .1, 1); Z('zstrong', 'How strong', .3, 3, .1, 1); Z('zhear', 'How well they hear', 0, 2.5, .1, 1); Z('zsee', 'How well they see', .2, 2.5, .1, 1); Z('zrun', 'Runners', 0, 4, .1, 1); Z('zgather', 'How much they gather', 0, 2, .1, 1); Z('zcorpses', 'Bodies left lying', 0, 300, 10, 60);
// Homes get the floor plans and objects of things/. Shops keep the city maker's own shelves until things/ has models for them: they look better today.
// It also hands things/ the shared building numbers, until its own code knows them (docs/requests.md, 23 Dec 19:40).
const HOME = /^(house|apartments|duplex)$/;
async function ids() { let known = false; try { known = /pub\s*\(|2e8|200000000/.test(await (await fetch(new URL('../../things/plans/ground.js', import.meta.url))).text()); } catch (e) { } const pub = id => known || id === undefined || id === null ? id : id >= 2e8 ? id - 100 : id >= 26000 && id < 40000 ? 3e8 + id - 26000 : id, k = X.K; if (!k || k.pubbed) return; k.pubbed = 1; const bc = k.buildChunk; k.buildChunk = function* (ci, ...a) { const r = yield* bc.call(this, ci, ...a), c = k.World.ch.get(ci); if (c) for (const B of c.blds) { B.id = pub(B.id); if (OLDSHOPS && !HOME.test(B.kind)) B.enter = false; } return r; }; }
if (FLAGS.rooms && OLDSHOPS) { Bus.on('square', q => { if (q.blds.some(B => HOME.test(B.kind))) q.inn = 3; }); setInterval(() => { if (Stream.rooms === -1) Stream.rooms = G.low ? 48 : 72; }, 300); }
const early = setInterval(() => { if (X.K) { clearInterval(early); ids(); } }, 5);
X.warByGame = 1; try { L.floors = /World\.floor/.test(await (await fetch(new URL('../../engine/worker.js', import.meta.url))).text()); } catch (e) { } const n = (k, d) => q.has(k) ? +q.get(k) : d, test = q.has('test');
phoneGraphics(G, X, Slider, Work, navigator.userAgent, devicePixelRatio);
await start({ at: { x: n('x', -40.7), z: n('z', 1.7), yaw: n('yaw', 1.63) }, clock: n('h', 19.2) * 60, past: 1, stage: 0, still: test, test, keep: !test, tex: n('tex', test ? 512 : undefined) });
War.start({}); X.menuKey2 = () => { if (L.on) Menu.pause(); }; HUD.make(); installAuto(); await Saves.open(); HUD.show(false); if (!test) UI.loaded(); Object.assign(window, { War, Crowd, Combat, FX, HUD, Game, Menu, Pack, Fort, Raids, Crew, Folk, Chest, folkLive, makeFolk, happen, After, Later, Medals, ...Parts, L, Saves, P, cam, G, S, X });
window.run = (k = 30, dt = 1 / 30) => { for (let i = 0; i < k; i++) sa.frame(dt); };
if (q.has('job')) { await Game.begin({ job: q.get('job'), g: q.get('g') || 'm', store: q.get('store') || undefined, seed: n('seed', 7) }); if (q.has('scene')) Game.work(q.get('scene'), Object.fromEntries((q.get('f') || '').split(',').filter(Boolean).map(t => { const [k, v] = t.split(':'); return [k, v === undefined ? 1 : isNaN(+v) ? v : +v]; }))); if (q.has('at')) await Game.jump(q.get('at'), Object.fromEntries((q.get('f') || '').split(',').filter(Boolean).map(t => { const [k, v] = t.split(':'); return [k, v === undefined ? 1 : isNaN(+v) ? v : +v]; }))); } else if (q.get('from') === 'twooneoh' && visitor()) { S.clock = 8 * 60; await Menu.fresh(visitor()); } else Menu.title();
if (q.has('bot') || test) await import('./bot.js');
window.ready = 1;
