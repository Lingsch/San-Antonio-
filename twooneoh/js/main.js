// Two-One-Oh. Starts the engine, shows the title, makes or loads a life, and keeps it going.
import { openView } from './openview.js';
import { G, S, X, Bus, onStep, onFrame, clamp, hyp } from '../../engine/core.js';
import { start, arrive, Time } from '../../engine/boot.js';
import { Cam, City, Slider, Input, Player, Save } from '../../engine/contracts.js';
import { P, teleport, setBody, floorAt } from '../../engine/walk.js';
import { Solid } from '../../engine/solid.js';
import { cam } from '../../engine/cam.js';
import { Sky } from '../../engine/sky.js';
import { UI } from '../../engine/ui.js';
import { loadPeople, People, Street } from '../../people/index.js';
import { T, host } from '../../people/host.js';
import { Screen } from '../../people/screen.js';
import { two, mine, tell, now } from './state.js';
import { settle, doing, reset as resetTime, hourWeather, skip } from './time.js';
import { addOptions, optionsWindow } from './options.js';
import { title, makeLife, dressMe, dateWords } from './shell.js';
import { newLife } from './start.js';
import { hud, win, fade, wait, choose } from './ui.js';
import * as Sv from './save.js';
import { fiestaWeek } from './across.js';
import { pay, money } from './money.js';
import { homeOf } from './homes.js';
import { meWindow } from './me.js';
import { inBld, bldOf } from './spots.js';
import { daysOf } from '../../people/data/calendar.js';
import './life.js';
import './skills.js';
const q = new URLSearchParams(location.search), TEST = q.has('test'); if (TEST) G.test = true;
X.pay = pay; let said0 = '', saidT = -99; host.tell = t => { if (t === said0 && G.time - saidT < 9) return; said0 = t; saidT = G.time; UI.tell(t); }; X.money = money;
// a year here is 112 days; the sun keeps to it, so summer is bright and winter evenings are early
Sky.date = (d = Math.floor((S.clock || 0) / 1440)) => new Date(Date.UTC(2027, 0, 1) + (d - 5) * 864e5 * 365 / 112);
// known before the first street is built: flags and floats hang there only in Fiesta week
X.fiesta = () => daysOf(Math.floor((S.clock || 0) / 1440) + 1).some(q => q.id === 'fiesta');
const PARTS = ['./jobs.js', './shop.js', './real.js', './places.js', './cook.js', './phone.js', './homeview.js', './clothes.js', './crime.js', './police.js', './ties.js', './cars.js', './bikes.js', './business.js', './ventures.js', './press.js', './story.js', './gates.js', './fence.js', './politics.js', './council.js', './crews.js', './race.js', './heist.js', './decor.js', './build.js', './radio.js', './links.js', './doorstep.js', './practice.js', './cards.js', './games.js', './loteria.js', './calendar.js', './team.js', './pews.js', './trial.js', './tricks.js', './fight.js', './prison.js', './apps.js', './planner.js', './journal.js', './yardwork.js', './chapters.js', './invites.js', './kidtime.js', './dropins.js', './along.js', './holdup.js', './park.js', './fishing.js', './onwater.js', './camping.js', './hunt.js', './mudpit.js', './parade.js', './fair.js', './cookout.js', './yule.js', './greetings.js', './tamales.js', './voices.js', './ballot.js', './list.js', './fields.js', './riverparade.js', './awhile.js', './posadas.js', './halloween.js', './bustle.js', './arneson.js', './bandstand.js', './fireworks.js', './daysout.js', './trails.js', './dancefloor.js', './noroof.js', './downs.js', './spy.js', './invent.js', './invest.js', './bag.js', './ours.js', './films.js', './family.js', './heirs.js', './mates.js', './pets.js', './flight.js', './firstdays.js', '../../people/happenings.js', '../../people/happenings2.js', '../../people/happenings3.js'];
// fetched while the map loads, so that they are at hand when the city stands (one after the other they took as long as the map)
for (const m of PARTS) { const u = new URL(m, import.meta.url).href, l = document.createElement('link'); if (l.relList?.supports?.('modulepreload')) { l.rel = 'modulepreload'; l.href = u; document.head.append(l); } else fetch(u).catch(() => 0); }
const extras = []; export const add = p => { extras.push(p); return p; };      // the parts that come with this game: each may have begin(), step(dt)
export async function boot() {
  // Directed lives use this same streamed city without opening or writing a free-roam save.
  if (q.has('lifetimes') && window.frameElement?.dataset.lifetimes === 'director') {
    const { direct } = await import('../../lifetimes/live/streets.js');
    return direct().catch(e => { window.frameElement?.failed?.();throw e; });
  }
  document.title = 'Two-One-Oh'; addOptions(); await start({ at: { x: -330, z: -58, yaw: 4.6 }, clock: 29 * 1440 + 18.7 * 60, past: 1, still: TEST || q.has('still'), test: TEST, keep: !TEST, tex: q.has('tex') ? +q.get('tex') : undefined }); document.body.classList.add('quiet'); hud(); loadPeople(); X.menuBase = pause; Screen.menu = pause; window.two = { mine, two, S, skip, settle, newLife, Sv, People, Street, host, meWindow, go: begin };
  for (const m of PARTS) { try { extras.push(await import(m)); } catch (e) { if (!/Failed to fetch|not found|404/i.test(e.message)) console.error(m, e); } } document.body.classList.add('quiet'); window.TWOREADY = 1; if (!TEST) { const s = await Sv.open(); if (s) { await loading; UI.loaded(); return; } menu(); } }
// a save was read: the people forget what they knew, and life goes on where it was
let loading = null; Bus.on('again', () => { if (!S.two?.p?.you?.bg) return; loading = (async () => { await loadPeople(); People.reset(); await begin(false); })(); });
async function menu() { for (;;) { const k = await title(); if (k === 'load' || k?.slot) { await fade.on('', 'Waking up'); if (await Sv.load(k.slot || Sv.peek().slot)) { await loading; return; } await fade.off(); continue; } if (k === 'saves') { await new Promise(r => Save.page({ save: false, pick: async slot => { await fade.on('', 'Waking up'); if (await Sv.load(slot)) await loading; r(1); }, shut: () => r(0) })); if (X.live) return; continue; } await loadPeople(); const M = await makeLife(); if (!M) continue; await fade.on('', M.me.first); newLife(M); await begin(true); return; } }
// put you where you are and let the days run
export async function begin(fresh) { const p = Player('you'), m = mine('you'); Cam.mode('third'); G.menuRuns = 0; P.hidden = false; resetTime(); addOptions(); X.presetNow?.(); for (const k in S.opts || {}) if (Slider.get(k) !== undefined) Slider.set(k, S.opts[k]); if (p.person) await dressMe(p.person); else setBody({}, {}); let at = { x: p.x ?? 0, z: p.z ?? 0, yaw: p.yaw ?? 0 }; const h = homeOf('you'); if (fresh && h) at = h.bld != null ? { x: People.C().x(People.C().k(h.bld)), z: People.C().z(People.C().k(h.bld)), yaw: 0, bld: h.bld } : { x: h.x, z: h.z, yaw: 0, road: 1 }; await arrive(at.x, at.z, at.yaw); if (fresh) await wakeUp(at); for (const e of extras) { try { e.begin?.(fresh); } catch (err) { console.error('begin', err); } } document.body.classList.remove('quiet'); X.live = 1; X.touchButtons?.(); Sv.live(1); settle(); Bus.emit('begin', { fresh }); if (fresh) { await wait(TEST ? 0 : 700); openView(); } await fade.off(); if (fresh) tell(dateWords(S.clock)); if (fresh && !TEST) setTimeout(() => { if (X.live) save('auto').catch?.(() => 0); }, 4000); /* a new life is kept from its first minute on */ }
X.wakeHome = async () => { const h = homeOf('you'), C = People.C(); if (!h) return; const at = h.bld != null ? { x: C.x(C.k(h.bld)), z: C.z(C.k(h.bld)), bld: h.bld } : { x: h.x, z: h.z }; await arrive(at.x, at.z, 0); await wakeUp(at); openView(); };
// beside your own bed, or at your own door
async function wakeUp(at) { const couch = homeOf('you')?.kind === 'couch', find = () => { const S0 = couch ? inBld(at.bld, 'seat').filter(q => /sofa|loveseat|sectional|futon|recliner/.test(q.t)) : [], B = inBld(at.bld, 'bed'); return S0[0] || B[0] || (couch ? null : inBld(at.bld, 'seat').find(q => /sofa|loveseat|sectional/.test(q.t))) || null; }; let b = null; if (at.bld != null) { const t0 = performance.now(); for (let i = 0; !(b = find()) && performance.now() - t0 < (G.test ? 45000 : 24000); i++) { if (G.test) globalThis.sa?.frame?.(1 / 30); await wait(G.test ? 5 : 60); } } const d = at.bld != null && City.door(at.bld); if (b) { let ok = 0; const w = (b.w || 1.5) / 2 + .42, l = (b.d || 2) / 2 + .42; for (const strict of [1, 0]) for (const [u, v] of ok ? [] : [[w, .3], [-w, .3], [w, -.5], [-w, -.5], [w, .8], [-w, .8], [0, l], [0, -l], [w + .3, 0], [-w - .3, 0], [w * .8, l], [-w * .8, l], [0, l + .4]]) { const x = b.x + Math.cos(b.yaw) * u + Math.sin(b.yaw) * v, z = b.z - Math.sin(b.yaw) * u + Math.cos(b.yaw) * v, q = { x, z, y: b.y + .02 }, dl = hyp(x - b.x, z - b.z) || 1; /* never on the other side of the wall the bed stands against */ if (strict && Solid.ray(b.x, b.y + 1.25, b.z, (x - b.x) / dl, 0, (z - b.z) / dl, dl + .12, c => !c.thing && !c.ent && !c.car && c.id !== 'you')) continue; Solid.push(q, .26, 1.7, .3); if (hyp(q.x - x, q.z - z) > .16 || Math.abs(floorAt(x, z, b.y + .05, .12, .25) - b.y) > .2) continue; teleport(x, z, Math.atan2(b.x - x, b.z - z) + Math.PI); P.y = P.py = b.y; ok = 1; break; } if (b.use === 'bed') X.myBed = b.id; X.lampsOn?.(at.bld, b.id); if (ok) return; } if (d) teleport(d.x + Math.sin(d.yaw) * 1.4, d.z + Math.cos(d.yaw) * 1.4, d.yaw); else { const r = X.K.Map_.roadNear(at.x, at.z, 200, e => e.k > 1); if (r) teleport(r.px + r.dz * (r.e.hw + 1.4), r.pz - r.dx * (r.e.hw + 1.4), Math.atan2(r.dx, r.dz)); } void bldOf; }
// ---------- the pause menu ----------
let menuW = null; export function pause() { if (!X.live) { UI.settings(); return; } if (menuW && !menuW.gone) { menuW.close(); return; } G.menu = 'pause'; const m = mine('you'); menuW = win({ title: dateWords(S.clock), icon: 'person', html: `<p>${T.clock(S.clock)}. ${esc2(hourWeather().word)}, ${hourWeather().temp} degrees. ${money(m.cash)} in your pocket.</p>`, onclose: () => { if (G.menu === 'pause') G.menu = null; }, buttons: [{ t: 'Go on', cls: 'pri', icon: 'run', fn: w => w.close() }, { t: 'Me', icon: 'person', fn: w => { w.close(); meWindow(); } }, { t: 'How life goes', icon: 'gear', fn: w => { w.close(); optionsWindow(); } }, { t: 'Settings', icon: 'menu', fn: w => { w.close(); UI.settings(true); } }, { t: 'Saves', icon: 'check', fn: w => { w.close(); Save.page({ card: card0 }); } }, { t: 'Fiesta week', icon: 'fire', fn: w => { w.close(); fiestaWeek(); } }, { t: 'Title', icon: 'leave', fn: async w => { await save(); w.close(); location.reload(); } }] }); }
const esc2 = s => String(s);
const card0 = () => { const p = Player('you'), h = homeOf('you'); return { name: p.name, note: [dateWords(S.clock), h?.area].filter(Boolean).join(', ') }; };
export const save = slot => Sv.store(card0(), slot);
// ---------- every step ----------
let st = 0; onStep(dt => { if (!X.live || G.menu) return; if ((st -= dt) > 0) return; st = .5; const near = [...Street.Actors.values()].some(a => a.d2 < 90 && !a.flee), d = doing.you ||= {}; d.alone = near ? .35 : X.petNear?.() ? .55 : 1; d.sitting = P.car ? .5 : P.pose?.sit || P.rest ? 1 : 0; if (P.running) d.working = .5; else delete d.working; settle(); const w = hourWeather(); Sky.set({ rain: w.rain, cloud: w.cloud, storm: w.storm ? .85 : 0, wind: .2 + w.wind * .8, hot: clamp((w.temp - 90) / 14, 0, 1) });  }, 58);
onStep(dt => { if (X.live) for (const e of extras) e.step?.(dt); }, 59);
Bus.on('wake', e => {
  if (!X.live || TEST || G.noSave || G.dead || Save.hold?.size || !Slider.get('autosave')) return;
  if (!e?.who || e.who === 'you') save('auto');
});
// with a thumb: your phone and yourself are always there, and the fists; at the wheel the phone and the radio
X.moreButtons = () => { if (!S.two?.p?.you?.bg || !X.live) return []; const c = G.player?.car; if (c) return c.craft ? [] : [{ k: 'tPhone', ic: 'call', top: 1, label: 'Phone' }, X.rideKind?.(c.model) !== 'pedal' && { k: 'tRadio', ic: 'music', top: 1, label: 'Radio' }]; const f = X.fightButtons?.() || []; return X.fightState?.on ? f : [...f, { k: 'tPhone', ic: 'call', top: 1, label: 'Phone' }, { k: 'tMe', ic: 'person', top: 1, label: 'Me' }, { k: 'tBag', ic: 'bag', top: 1, label: 'Bag' }]; };
Input.map('me', ['KeyJ', 'pad13', 'tMe']); Input.map('phone', ['KeyP', 'pad12', 'tPhone'], { icon: 'number' }); onFrame(() => { if (!X.live || G.menu || Screen.on) return; if (Input.hit('me')) meWindow(); if (Input.hit('phone')) X.phone?.(); }, 93);
// an upright screen is narrow: a wider lens, or your own head fills it
onFrame(() => { if (!P.car && !cam.scene) cam.wide = innerHeight > innerWidth * 1.1 ? 19 : 0; }, 16);
void clamp; void hyp; void Time; void choose; void now;
boot().catch(e => { console.error(e); const s = document.querySelector('#uload span'); if (s) s.textContent = /webgl/i.test(e.message) ? 'This browser can\'t draw in 3D right now. Close other tabs or start the browser again; if that doesn\'t help, turn on hardware acceleration in its settings or use another one.' : 'It did not start: ' + e.message; });
