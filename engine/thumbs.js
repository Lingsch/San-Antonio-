// The buttons for thumbs. Few of them, and only while they are of use: what you do with your hands sits low on the right, what opens a window in a row at the top.
//   X.moreButtons = () => [...]   a game's own buttons, asked for eight times a second: [key, icon, right, bottom, toggle] or
//     { k: 'tFire', ic: 'fist', r: 20, b: 24, s: 78, tog, top, label }      k: the key as in Input.map; r, b: pixels from the corner; s: size
//     top: 1 puts it into the row beside the menu button; tog: a tap holds it down, the next one lets go; label: read aloud, and what it is called
//   A first button (tFire or tBlow) moves jumping and ducking aside. A finger that slides off a button looks around instead of pressing it.
import { G, S, X, Bus, onFrame } from './core.js';
import { Input } from './contracts.js';
import { In } from './input.js';
import { UI } from './ui.js';
import { icon } from './icons.js';
import { cam } from './cam.js';
import { P } from './walk.js';
const NOW = /^(tGas|tBrake|tHand|tUp|tDown|tHorn|tFire|tBlow|tGuard)$/, NAME = { tJump: 'Jump', tDuck: 'Duck', tRide: 'Get in', tView: 'Your own eyes', tGas: 'Gas', tBrake: 'Brake', tHand: 'Hand brake', tHorn: 'Horn', tUp: 'Up', tDown: 'Down' };
document.head.append(Object.assign(document.createElement('style'), { textContent: `#utouch button.thumb{transition:opacity .12s;width:var(--s,62px);height:var(--s,62px);font-size:calc(var(--s,62px)*.31);-webkit-tap-highlight-color:transparent}#utouch button.thumb.top{background:rgba(17,26,32,.6)}#utouch button.thumb.main{background:rgba(17,26,32,.55);border-width:2.5px;border-color:rgba(255,255,255,.7)}#utouch.mute button.thumb:not(.keep){opacity:0;pointer-events:none}#ustick.run{border-color:rgba(242,182,60,.95)}#ustick.run::after{background:rgba(242,182,60,.95)}` }));
const els = new Map(), one = q => Array.isArray(q) ? { k: q[0], ic: q[1], r: q[2], b: q[3], tog: q[4] } : q, box = () => document.getElementById('utouch');
let near = 0; X.rideNear = () => near;
// which buttons there ought to be just now
function wanted() {
  const more = (X.moreButtons?.() || []).filter(Boolean).map(one), car = P.car, main = more.some(q => /^(tFire|tBlow)$/.test(q.k)), l = [];
  if (car && P.seatNo) l.push({ k: 'tRide', ic: 'leave', r: 24, b: 26, s: 62, label: 'Get out' }); /* riding along: nothing to press but this */
  else if (car) { const kind = car.craft ? '' : X.rideKind?.(car.model); l.push(...(car.craft ? X.craftButtons(car) : X.wheelButtons || []).map(one).filter(q => q.k !== 'tView' && !(kind === 'pedal' && /^(tHand|tHorn)$/.test(q.k))).map(q => q.k === 'tRide' ? { ...q, label: kind && kind !== 'car' ? 'Get off' : 'Get out' } : q.k === 'tGas' && kind === 'pedal' ? { ...q, ic: 'run', label: 'Pedal' } : q)); }
  else { l.push(main ? { k: 'tJump', ic: 'jump', r: 112, b: 16, s: 54 } : { k: 'tJump', ic: 'jump', r: 20, b: 22, s: 64 }, main ? { k: 'tDuck', ic: 'duck', r: 176, b: 14, s: 46 } : { k: 'tDuck', ic: 'duck', r: 96, b: 16, s: 50 }); if (near && !more.some(q => q.k === 'tRide')) l.push(main ? { k: 'tRide', ic: 'car', r: 174, b: 70, s: 50 } : { k: 'tRide', ic: 'car', r: 24, b: 98, s: 56 }); }
  l.push({ k: 'tMenu', ic: 'menu', top: 1, keep: 1, label: 'Menu' }, { k: 'tView', ic: 'eye', top: 1, label: cam.first ? 'Look over your shoulder' : 'Your own eyes' }, ...more); let n = 0; for (const q of l) if (q.top) q.i = n++; return l;
}
function make(q) {
  const e = document.createElement('button'); els.set(q.k, e); box().append(e); e.type = 'button'; let f = null; const press = () => { if (q.k === 'tMenu') { X.menuKey ? X.menuKey() : UI.settings(true); return; } if (e.q.tog) { if (Input.held0(q.k)) Input.lift(q.k); else Input.press(q.k); e.classList.toggle('on', Input.held0(q.k)); } else Input.press(q.k); }, up = () => { if (!e.q.tog && q.k !== 'tMenu') Input.lift(q.k); };
  e.addEventListener('touchstart', ev => { ev.preventDefault(); ev.stopPropagation(); In.using = 'touch'; const t = ev.changedTouches[0]; if (f) return; f = { id: t.identifier, x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, t: performance.now(), on: 0, look: 0 }; if (NOW.test(q.k)) { f.on = 1; press(); } else f.wait = setTimeout(() => { if (f && !f.look) { f.on = 1; press(); } }, 120); }, { passive: false });
  e.addEventListener('touchmove', ev => { ev.preventDefault(); for (const t of ev.changedTouches) if (f && t.identifier === f.id) { const dx = t.clientX - f.x, dy = t.clientY - f.y; f.x = t.clientX; f.y = t.clientY; if (!f.on && !f.look && Math.hypot(f.x - f.x0, f.y - f.y0) > 12) { f.look = 1; clearTimeout(f.wait); } if (f.look || /^(tFire|tAim|tBlow|tGuard)$/.test(q.k)) { In.lx += dx * 2.1; In.ly += dy * 2.1; } } }, { passive: false });
  const end = ev => { ev.preventDefault(); for (const t of ev.changedTouches) if (f && t.identifier === f.id) { clearTimeout(f.wait); const g = f; f = null; if (g.look) return; if (!g.on && ev.type === 'touchend') { press(); setTimeout(up, 50); } else up(); } }; e.addEventListener('touchend', end, { passive: false }); e.addEventListener('touchcancel', end, { passive: false }); e.addEventListener('click', ev => { if (ev.detail === 0) { press(); setTimeout(up, 50); } }); return e;
}
let high = -1;      // how far up the buttons reach: on an upright phone the offers stand above them
function draw() { const b = box(); if (!b) return; const l = In.touch ? wanted() : [], seen = new Set(); let hi = 0; for (const q of l) if (!q.top) hi = Math.max(hi, q.b + (q.s || 62)); if (hi !== high) { high = hi; b.parentElement.style.setProperty('--thumbs', hi + 'px'); } for (const q of l) { if (seen.has(q.k)) continue; seen.add(q.k); const e = els.get(q.k) || make(q); e.q = q; const s = q.s || (q.top ? q.i ? 44 : 46 : 62), sig = [q.ic, q.r, q.b, s, q.top ? 't' + q.i : '', q.label || ''].join('|'); if (e.sig === sig) continue; e.sig = sig; e.innerHTML = icon(q.ic); e.setAttribute('aria-label', q.label || NAME[q.k] || q.ic); e.className = 'thumb' + (q.top ? ' top' : '') + (/^(tFire|tBlow|tGas)$/.test(q.k) ? ' main' : '') + (q.keep ? ' keep' : '') + (q.tog && Input.held0(q.k) ? ' on' : ''); e.style.setProperty('--s', s + 'px'); if (q.top) { e.style.right = `calc(var(--sr) + ${q.i ? 2 + q.i * 51 : 0}px)`; e.style.top = 'calc(var(--st) + 54px)'; e.style.bottom = ''; } else { e.style.right = `calc(var(--sr) + ${q.r}px)`; e.style.bottom = `calc(var(--sb) + ${q.b}px)`; e.style.top = ''; } }
  for (const [k, e] of els) if (!seen.has(k)) { els.delete(k); e.remove(); Input.lift(k); } }
X.touchButtons = draw;
let t = 0, told = 0; onFrame(dt => { if (!In.touch || (t -= dt) > 0) return; t = .12; if (G.ready) { const n = X.carNear?.() || 0; near = n ? 1 : 0; } draw(); const mute = !!cam.scene || P.frozen > 0 || !!X.muteThumbs?.(); if (box().muted !== mute) { box().muted = mute; box().classList.toggle('mute', mute); if (mute) for (const k of els.keys()) if (k !== 'tMenu') Input.lift(k); }
  if (!told && In.mz && !P.car && G.ready && !G.menu) { told = 1; let was = 0; try { was = localStorage.getItem('sa.thumbs'); localStorage.setItem('sa.thumbs', 1); } catch (e) { /* no storage */ } if (!was) UI.tell('Push the stick all the way to run. Drag on the right to look around', 6000); } }, 88);
Bus.on('ride', () => { t = 0; }); void S;
