// Two-One-Oh. Starts the engine, shows the title, makes or loads a life, and keeps it going.
import { G, S, X, Bus, onStep, onFrame, clamp, hyp } from '../../engine/core.js';
import { start, arrive, Time } from '../../engine/boot.js';
import { Cam, City, Slider, Input, Player } from '../../engine/contracts.js';
import { P, teleport, setBody } from '../../engine/walk.js';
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
import { pay, money } from './money.js';
import { homeOf } from './homes.js';
import { meWindow } from './me.js';
import { inBld, bldOf } from './spots.js';
import './life.js';
import './skills.js';
const q = new URLSearchParams(location.search), TEST = q.has('test');
X.pay = pay; host.tell = t => UI.tell(t); X.money = money;
// a year here is 112 days; the sun keeps to it, so summer is bright and winter evenings are early
Sky.date = (d = Math.floor((S.clock || 0) / 1440)) => new Date(Date.UTC(2027, 0, 1) + (d - 5) * 864e5 * 365 / 112);
const PARTS = ['./jobs.js', './shop.js', './real.js', './places.js', './cook.js', './phone.js', './homeview.js'];
const extras = []; export const add = p => { extras.push(p); return p; };      // the parts that come with this game: each may have begin(), step(dt)
export async function boot() {
  document.title = 'Two-One-Oh'; addOptions(); const saved = !TEST && Sv.peek() ? Sv.read() : null; void saved; await start({ at: { x: -330, z: -58, yaw: 4.6 }, clock: 29 * 1440 + 18.7 * 60, past: 1, still: TEST, test: TEST, tex: q.has('tex') ? +q.get('tex') : undefined }); hud(); loadPeople(); X.menuBase = pause; Screen.menu = pause; window.two = { mine, two, S, skip, settle, newLife, Sv, People, Street, host, meWindow, go: begin };
  for (const m of PARTS) { try { extras.push(await import(m)); } catch (e) { if (!/Failed to fetch|not found|404/i.test(e.message)) console.error(m, e); } } document.body.classList.add('quiet'); window.TWOREADY = 1; if (!TEST) menu(); }
async function menu() { for (;;) { const k = await title(); if (k === 'load') { await fade.on('', 'Waking up'); if (Sv.load()) { await loadPeople(); People.reset(); await begin(false); return; } await fade.off(); continue; } await loadPeople(); const M = await makeLife(); if (!M) continue; await fade.on('', M.me.first); newLife(M); await begin(true); return; } }
// put you where you are and let the days run
export async function begin(fresh) { const p = Player('you'), m = mine('you'); Cam.mode('third'); G.menuRuns = 0; P.hidden = false; resetTime(); addOptions(); X.presetNow?.(); for (const k in S.opts || {}) if (Slider.get(k) !== undefined) Slider.set(k, S.opts[k]); if (p.person) await dressMe(p.person); else setBody({}, {}); let at = { x: p.x ?? 0, z: p.z ?? 0, yaw: p.yaw ?? 0 }; const h = homeOf('you'); if (fresh && h) at = h.bld != null ? { x: People.C().x(People.C().k(h.bld)), z: People.C().z(People.C().k(h.bld)), yaw: 0, bld: h.bld } : { x: h.x, z: h.z, yaw: 0, road: 1 }; await arrive(at.x, at.z, at.yaw); if (fresh) await wakeUp(at); for (const e of extras) { try { e.begin?.(fresh); } catch (err) { console.error('begin', err); } } document.body.classList.remove('quiet'); X.live = 1; settle(); Bus.emit('begin', { fresh }); if (fresh) { await wait(TEST ? 0 : 700); } await fade.off(); if (fresh) tell(dateWords(S.clock)); }
// beside your own bed, or at your own door
async function wakeUp(at) { if (at.bld != null) for (let i = 0; i < 70 && !inBld(at.bld, 'bed').length; i++) { if (G.test) globalThis.sa?.frame?.(1 / 30); await wait(G.test ? 5 : 50); } const d = at.bld != null && City.door(at.bld), beds = at.bld != null ? inBld(at.bld, 'bed') : []; if (beds.length) { const b = beds[0], s = 1.05; teleport(b.x + Math.cos(b.yaw) * s, b.z - Math.sin(b.yaw) * s, b.yaw); } else if (d) teleport(d.x + Math.sin(d.yaw) * 1.4, d.z + Math.cos(d.yaw) * 1.4, d.yaw); else { const r = X.K.Map_.roadNear(at.x, at.z, 200, e => e.k > 1); if (r) teleport(r.px + r.dz * (r.e.hw + 1.4), r.pz - r.dx * (r.e.hw + 1.4), Math.atan2(r.dx, r.dz)); } void bldOf; }
// ---------- the pause menu ----------
let menuW = null; export function pause() { if (!X.live) { UI.settings(); return; } if (menuW && !menuW.gone) { menuW.close(); return; } G.menu = 'pause'; const m = mine('you'); menuW = win({ title: dateWords(S.clock), icon: 'person', html: `<p>${T.clock(S.clock)}. ${esc2(hourWeather().word)}, ${hourWeather().temp} degrees. ${money(m.cash)} in your pocket.</p>`, onclose: () => { if (G.menu === 'pause') G.menu = null; }, buttons: [{ t: 'Go on', cls: 'pri', icon: 'run', fn: w => w.close() }, { t: 'Me', icon: 'person', fn: w => { w.close(); meWindow(); } }, { t: 'How life goes', icon: 'gear', fn: w => { w.close(); optionsWindow(); } }, { t: 'Settings', icon: 'menu', fn: w => { w.close(); UI.settings(true); } }, { t: 'Save', icon: 'check', fn: w => { save(); w.close(); UI.tell('Saved'); } }, { t: 'Title', icon: 'leave', fn: async w => { save(); w.close(); location.reload(); } }] }); }
const esc2 = s => String(s);
export function save() { const p = Player('you'), h = homeOf('you'); return Sv.store({ name: p.name, when: dateWords(S.clock), home: h?.area || '' }); }
// ---------- every step ----------
let st = 0, sv = 0; onStep(dt => { if (!X.live || G.menu) return; if ((st -= dt) > 0) return; st = .5; const near = [...Street.Actors.values()].some(a => a.d2 < 90 && !a.flee), d = doing.you ||= {}; d.alone = near ? .35 : 1; d.sitting = P.car ? .5 : P.pose?.sit || P.rest ? 1 : 0; if (P.running) d.working = .5; else delete d.working; settle(); const w = hourWeather(); Sky.set({ rain: w.rain, cloud: w.cloud }); Sky.wind = .2 + w.wind * .8; if ((sv += .5) > 60 && !Screen.on && !TEST) { sv = 0; save(); } }, 58);
onStep(dt => { if (X.live) for (const e of extras) e.step?.(dt); }, 59);
Bus.on('wake', () => { if (X.live && !TEST) save(); }); addEventListener('visibilitychange', () => { if (document.hidden && X.live && !TEST) save(); });
Input.map('me', ['KeyJ', 'pad13']); Input.map('phone', ['KeyP', 'pad12'], { icon: 'number' }); onFrame(() => { if (!X.live || G.menu || Screen.on) return; if (Input.hit('me')) meWindow(); if (Input.hit('phone')) X.phone?.(); }, 93);
void clamp; void hyp; void cam; void Time; void choose; void now;
boot().catch(e => { console.error(e); const s = document.querySelector('#uload span'); if (s) s.textContent = 'It did not start: ' + e.message; });
