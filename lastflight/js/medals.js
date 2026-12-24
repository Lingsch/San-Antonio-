// The sash: which medals you have, where the others hang, what earns them, and the page that shows them all.
import * as THREE from '../../engine/three.js';
import { G, S, X, Bus, onStep, onFrame, clamp, hyp, esc } from '../../engine/core.js';
import { City, Input } from '../../engine/contracts.js';
import { K } from '../../engine/city.js';
import { P } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { Crowd, War, W as ARMS } from '../../combat/index.js';
import { SYN, synth, svf } from '../../combat/sound.js';
import { L, day, hourNow } from './state.js';
import { HUD, el } from './hud.js';
import { ico } from './icons.js';
import { Snd } from './snd.js';
import { Saves } from './save.js';
import { Fort } from './fort.js';
import { Crew } from './crew.js';
import { snap } from './sites.js';
import { mesh, bar, box } from './kit.js';
import { MEDALS, MSPOT, Paint } from './medals-data.js';
const TAU = Math.PI * 2, { min, max, floor, sin, cos } = Math, pics = {}, index = new Map(MEDALS.map((m, i) => [m[0], i]));
SYN.fiesta ||= () => { const N = [523, 659, 784, 1047, 784, 1047], s = svf(); return synth(1.5, t => { let v = 0; N.forEach((f, i) => { const a = i < 3 ? i * .09 : .32 + (i - 3) * .15, d = t - a; if (d > 0) { const e = Math.min(1, d * 60) * Math.exp(-d * (i > 3 ? 3.2 : 7)), p = (d * f) % 1; v += ((p < .3 ? 1 : -.43) * .5 + Math.sin(TAU * f * 2 * d) * .3) * e; } }); return s(v, 2600, .8, 0) * .9; }, .34); };
export function picture(i) {
  if (pics[i]) return pics[i]; const c = document.createElement('canvas'); c.width = 144; c.height = 184; const g = c.getContext('2d'), Q = Paint, R3 = [['#d8428c', '#f6c730', '#1b8f97'], ['#c3372c', '#fffaf0', '#2f8f4c'], ['#235fa8', '#f6c730', '#c3372c'], ['#6d3b9a', '#ee8a1f', '#6d3b9a'], ['#1b8f97', '#fffaf0', '#d8428c'], ['#2f8f4c', '#f6c730', '#ee8a1f']][i % 6];
  for (let k = 0; k < 3; k++) Q.P(g, R3[k], [[44 + k * 18.7, 6], [62.7 + k * 18.7, 6], [62.7 + k * 18.7, 60], [44 + k * 18.7, 60]]); Q.R(g, '#f0c23a', 38, 2, 68, 9, 3); Q.R(g, '#b98a1c', 38, 9, 68, 2); Q.O(g, '#b98a1c', 72, 62, 9); Q.O(g, '#f6d868', 72, 62, 6); const cx = 72, cy = 120, k = i % 4; g.save(); const sh = r => { g.beginPath(); if (k === 0) g.arc(cx, cy, r, 0, TAU); else { const n = k === 1 ? 8 : k === 2 ? 12 : 5, d = k === 1 ? .1 : k === 2 ? .07 : .13; for (let q = 0; q <= n * 2; q++) { const a = q / (n * 2) * TAU - Math.PI / 2, rr = r * (q % 2 ? 1 - d : 1 + (k === 3 ? .05 : .02)); g[q ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); } };
  g.shadowColor = '#0008'; g.shadowBlur = 8; g.shadowOffsetY = 3; sh(58); const D = g.createLinearGradient(20, 60, 120, 180); D.addColorStop(0, '#ffeb9a'); D.addColorStop(.5, '#e2a92a'); D.addColorStop(1, '#a87614'); g.fillStyle = D; g.fill(); g.shadowColor = 'transparent'; sh(51); g.fillStyle = '#7a5410'; g.fill(); sh(49); g.clip(); g.translate(cx - 50, cy - 50); MEDALS[i][5](g, Q); g.restore(); g.save(); g.globalAlpha = .2; Q.P(g, '#ffffff', [[36, 96], [52, 72, 82, 70], [60, 88, 48, 118]]); g.restore(); return pics[i] = c;
}
const mine = () => S.lf ? S.lf.medals ||= [] : [], ever = () => Saves.bit('medals') || [];
export const Medals = {
  all: MEDALS, has: id => mine().includes(id), n: () => mine().length, picture, get(id) { const i = index.get(id); if (i === undefined || !S.lf || !L.on || this.has(id) || L.stage?.skip) return false; mine().push(id); const e = ever(); if (!e.includes(id)) Saves.bit('medals', [...e, id]); show(i); if (mine().length >= 48) setTimeout(() => this.get('clank'), 9000); return true; },
  // where a medal hangs, or null for something you do
  where(m) { if (m[3] === '~') return MSPOT[m[0]]; if (m[3][0] === '@' || m[3] === '#') return null; const l = K?.Map_?.lm.find(l => l.key === m[3]); return l ? [l.x, l.z, l] : null; },
  page(from) { page(from); }
};
const wait = []; let on = 0; function show(i) { if (on || HUD.line || HUD.asking || G.menu) { if (!wait.includes(i)) wait.push(i); return; } on = 1; const m = MEDALS[i], d = el(`<div id="hMedal"><div><small>Fiesta medal ${mine().length} of ${MEDALS.length}</small><b>${esc(m[1])}</b><p>${esc(m[4])}</p><span>You can carry a little more</span></div></div>`, document.getElementById('lf')), c = document.createElement('canvas'); c.width = 144; c.height = 184; c.getContext('2d').drawImage(picture(i), 0, 0); d.prepend(c); Snd.play('fiesta', { v: .7 }); requestAnimationFrame(() => d.classList.add('on')); setTimeout(() => { d.classList.remove('on'); setTimeout(() => { d.remove(); on = 0; }, 500); }, 6200); }
// ---------- the medals out there: each hangs on a little stand near the front of its place ----------
let stands = new Map(); const POST = () => mesh([bar(0x6b4426, [-.24, 0, .1], [0, 1.28, 0], .022), bar(0x6b4426, [.24, 0, .1], [0, 1.28, 0], .022), bar(0x6b4426, [0, 0, -.26], [0, 1.2, -.02], .022), box(0x7a5030, .52, .035, .06, 0, .62, .07), box(0xfbefd2, .5, .62, .02, 0, .96, .045, -.12)]);
function stand(i, x, z, yaw) { const g = new THREE.Group(), t = new THREE.CanvasTexture(picture(i)), p = new THREE.Mesh(new THREE.PlaneGeometry(.42, .54), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .3 })); t.anisotropy = 4; p.position.set(0, .97, .07); p.rotation.x = -.12; g.add(POST(), p); const y = X.hgt(x, z); g.position.set(x, y, z); g.rotation.y = yaw; (G.moving || G.root).add(g); return { g, t, x, y, z, i }; }
let nt = 0; onStep(dt => {
  if (!L.on || !S.lf || (nt -= dt) > 0) return; nt = 1; deeds(); for (const [id, s] of stands) if (Medals.has(id) || hyp(s.x - P.x, s.z - P.z) > 150) { s.g.removeFromParent(); s.t.dispose(); stands.delete(id); }
  if (L.world.past === 1 || L.stage?.locks) return; for (let i = 0; i < MEDALS.length; i++) { const m = MEDALS[i]; if (stands.has(m[0]) || Medals.has(m[0])) continue; const w = Medals.where(m); if (!w || hyp(w[0] - P.x, w[1] - P.z) > 58 + (w[2]?.d || 0) / 2) continue; const l = w[2]; let q = null; if (l) for (let r = 3; r < 22 && !q; r += 3) for (const k of [0, .6, -.6, 1.3, -1.3]) { const u = sin(k) * r, v = l.d / 2 + cos(k) * r, a = l.a || 0, x = l.x + u * cos(a) + v * sin(a), z = l.z - u * sin(a) + v * cos(a); if (City.inside(x, z)) continue; q = snap(x, z, P, { r: 2 }); if (q) break; } else q = snap(w[0], w[1], P, { r: 12 }); if (q) stands.set(m[0], stand(i, q[0], q[1], Math.atan2(P.x - q[0], P.z - q[1]))); }
}, 64);
X.prompts.set('medal', []); let pt = 0; onStep(dt => { if (!L.on || (pt -= dt) > 0) return; pt = .15; const l = []; for (const [id, s] of stands) { const d = hyp(s.x - P.x, s.z - P.z); if (d < 1.8 && !P.car) l.push({ label: 'Take the medal', icon: 'medal', d, top: 3.4, act: () => Medals.get(id) }); } X.prompts.set('medal', l); }, 57);
onFrame(() => { if (wait.length && !on && !HUD.line && !HUD.asking && !G.menu) show(wait.shift()); }, 90);
// ---------- what you do ----------
const D = () => S.lf.dd ||= {}, put = (k, id) => { const o = D(), l = o[k] ||= []; if (!l.includes(id)) l.push(id); return l.length; }, add = (k, v) => { const o = D(); return o[k] = (o[k] || 0) + v; };
let lx = 0, lz = 0, lb = null, room = null; function deeds() {
  const d = hyp(P.x - lx, P.z - lz); lx = P.x; lz = P.z; if (L.world.past !== 1 || S.lf.endless) {
    const wet = X.depth?.(P.x, P.z) || 0; if (!P.car && wet > .04 && wet < .6) { const r = K.Map_.roadNear(P.x, P.z, 9); if (r && r.d < (r.e.hw || 4) + .5) Medals.get('drown'); } if (!P.car && d > .3 && d < 8 && K.Map_.roadNear(P.x, P.z, 5, e => e.k >= 5)) if (add('walk', d) > 3218) Medals.get('creek');
    if (P.car && !P.car.craft && !Medals.has('loop') && d > 2) { const r = K.Map_.roadNear(P.x, P.z, 16, e => /Loop 410/.test(e.name || '')); if (r) { const k = floor((Math.atan2(P.x + 3200, -(P.z + 2700)) / TAU + 1) * 16) % 16; if (put('loop', k) >= 16) Medals.get('loop'); } }
    const b = City.inside(P.x, P.z); if (b && b.id !== lb && G.indoors) { lb = b.id; const l = City.places().filter(p => hyp(p.x - b.x, p.z - b.z) < max(b.w, b.d) / 2 + 6), has = k => l.some(p => p.k === k), name = r => l.some(p => r.test(p.n || p.name || '')); if (has('C') || /church/.test(b.kind)) { if (put('C', b.id) >= 7) Medals.get('siete'); } if (has('F') || /fire/.test(b.kind)) Medals.get('engine'); if (has('t')) Medals.get('matinee'); if (has('l') && name(/bowl|lanes/i)) Medals.get('gutter'); if (has('i') && put('i', b.id) >= 3) Medals.get('summer'); if (name(/^H-E-B\b/) && put('H', b.id) >= 5) Medals.get('five'); if (name(/^Costco\b/)) Medals.get('sample'); } if (!b) lb = null;
    if (L.home) { let n = 0, all = 0; for (const o of S.lf.fort?.list || []) { all++; if (hyp(o.x - L.home.x, o.z - L.home.z) < 40) n++; } if (n >= 10) Medals.get('casa'); if (all >= 40) Medals.get('walls'); }
  }
  if (S.lf.endless) { if (Crew.home().length >= 8) Medals.get('house8'); if (day() >= 34) Medals.get('month'); if (day() >= 104) Medals.get('hundred'); }
}
Bus.on('medal', d => Medals.get(d.id)); Bus.on('joined', d => { if (d.how === 'saved' || d.how === 'gate') Medals.get('saved1'); }); Bus.on('block', () => { if ((S.lf.stats.blocks || 0) >= 10) Medals.get('blocks'); }); Bus.on('answered', () => { if ((S.lf.stats.calls || 0) >= 5) Medals.get('caller'); }); Bus.on('traded', () => Medals.get('trader')); Bus.on('built_', d => Medals.get('p_' + d.id)); Bus.on('flown', () => Medals.get('flown')); Bus.on('carriedOn', () => setTimeout(() => Medals.get('another'), 15000));
let quietHerd = 0; Bus.on('herd', () => { quietHerd = G.time; }); Bus.on('noise', d => { if (d.by === 'you' && (d.radius || 0) > 20) quietHerd = 0; }); onStep(() => { if (quietHerd && L.on && G.time - quietHerd > 60) { quietHerd = 0; Medals.get('herd'); } }, 64);
Bus.on('looted', d => { const m = d.model || ''; if (/taco/.test(m)) Medals.get('puffy'); if (/float/.test(m)) Medals.get('float'); if (hyp(P.x + 1325, P.z - 119) < 90 || hyp(P.x + 238, P.z - 518) < 90) Medals.get('casca'); });
Bus.on('slept', () => { const b = City.inside(P.x, P.z); if (b && (/hotel|motel/.test(b.kind) || City.places('h').some(p => hyp(p.x - b.x, p.z - b.z) < max(b.w, b.d) / 2 + 8))) Medals.get('late'); });
Bus.on('knocked', d => { if (/barrel/.test(d.k || d.id || '') && P.car && add('barrel', 1) >= 12) Medals.get('delays'); }); Bus.on('flock', () => { if (add('bird', 1) >= 8) Medals.get('grackle'); });
Bus.on('combat', d => { if (d.n === 'died' && d.e?.dead && (d.by === P || d.by === 'you') && d.type !== 'gun' && d.type !== 'car' && d.type !== 'fire' && S.lf && L.on) { const w = ARMS[P.hand?.id]; if (!w || w.c === 'melee') if (add('melee', 1) >= 60) Medals.get('chancla'); } });
let t0 = 0; Bus.on('scene', d => { if (L.job?.id !== 'store') return; if (d.id === 'front') t0 = G.time; else if (t0 && L.F.part !== 'weekend' && d.id !== 'break') { if (G.time - t0 < 45) L.F.fast = 1; t0 = 0; } });
// the months after
Bus.on('dog', () => Medals.get('collar')); Bus.on('feddogs', () => Medals.get('gooddogs')); Bus.on('rvhome', () => Medals.get('onwheels')); Bus.on('armored', d => { if (d.n >= 6) Medals.get('steel'); }); Bus.on('siphon', d => { if (add('siphon', d.n) >= 10) Medals.get('siphon'); }); Bus.on('metothers', d => { if (d.n >= 4) Medals.get('thelist'); });
Bus.on('favor', () => { if (add('favor', 1) >= 5) Medals.get('word'); }); Bus.on('helpcame', () => Medals.get('chairs')); Bus.on('saidno', () => Medals.get('noway')); Bus.on('vigil', () => Medals.get('tothe')); Bus.on('looted', d => { if (/^z/.test(d.key || '') && X.sceneOf?.(d.key) === 'check') Medals.get('window'); }); Bus.on('stoodby', d => Medals.get(d.id));
// moments of the story, by the scene that begins or the flags that stand
const SCENE = { home: () => 'home', raid: F => F.dav === 'in' || F.dav === 'help' ? 'vecino' : 0, blackout: F => F.part === 'weekend' ? 'line' : 0, dark: () => 'cot', sunday: F => F.sat !== 'hold' ? 'nina' : 0 };
Bus.on('scene', d => { if (!S.lf || !L.on) return; const id = d?.id || L.F.scene, f = SCENE[id]; if (f && (L.F.part || L.teller?.part) === 'weekend') { const m = f({ ...L.F, part: 'weekend' }); if (m) setTimeout(() => Medals.get(m), 5000); } if (id === 'home' || id === 'leave') { const F = L.F, M = F.mates || [], j = L.job.id, l = []; if (j === 'store') { if (M.includes('zep')) l.push('zepeda'); if (F.fast) l.push('express'); } if (j === 'prof' && M.includes('june')) l.push('june'); if (j === 'bank' && M.includes('curtis')) l.push('curtis'); if (j === 'doc' && M.includes('chuy')) l.push('chuy'); if (j === 'ride' && F.released) l.push('train'); if (j === 'mall' && F.in_blanca) l.push('gate'); l.forEach((q, i) => setTimeout(() => Medals.get(q), 7000 + i * 7500)); } });
// ---------- the page ----------
const PART = [['Landmarks', m => m[3][0] !== '@' && m[3] !== '~' && m[3] !== '#'], ['Around town', m => m[3] === '~'], ['Things to do', m => (m[3][0] === '@' && m[3] !== '@story') || m[3] === '#'], ['Your story', m => m[3] === '@story']];
let root = null, was = null; function page(from) {
  root?.remove(); was = G.menu; G.menu = 'medals'; document.exitPointerLock?.(); const got = from === 'title' ? ever() : mine(), n = got.length; root = el(`<div id="medals" class="live sheet"><div class="pbar"><b>Fiesta medals</b><span>${n ? `You ${from === 'title' ? 'have earned' : 'are wearing'} ${n} of ${MEDALS.length}` : 'Your sash is empty'}</span><button data-x aria-label="Close">${ico('x')}</button></div><section>${PART.map(([t, f]) => { const l = MEDALS.filter(f); return `<h3>${t} <em>${l.filter(m => got.includes(m[0])).length} of ${l.length}</em></h3><div class="sash">${l.map(m => { const has = got.includes(m[0]), w = !has && from !== 'title' && Medals.where(m); return `<button class="${has ? 'got' : ''}" ${w ? `data-go="${m[0]}"` : ''}><canvas width="144" height="184" data-m="${index.get(m[0])}" data-has="${has ? 1 : 0}"></canvas><b>${has ? esc(m[1]) : esc(m[2])}</b><small>${has ? esc(m[4]) : w ? 'Show on map' : ''}</small></button>`; }).join('')}</div>`; }).join('')}</section></div>`, document.getElementById('lf')); const cv = [...root.querySelectorAll('canvas[data-m]')]; let i = 0; const go = () => { if (!root) return; for (let k = 0; k < 14 && i < cv.length; k++, i++) { const c = cv[i], g = c.getContext('2d'); g.drawImage(picture(+c.dataset.m), 0, 0); if (c.dataset.has === '0') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(9,48,35,.86)'; g.fillRect(0, 0, 144, 184); } } if (i < cv.length) requestAnimationFrame(go); }; go();
  root.querySelector('[data-x]').onclick = close; root.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { const m = MEDALS[index.get(b.dataset.go)], w = Medals.where(m); close(); if (G.menu) G.menu = null; X.map?.follow?.({ x: w[0], z: w[1], label: m[2] }); X.map?.show?.({ x: w[0], z: w[1] }); }; });
}
const close = () => { root?.remove(); root = null; if (G.menu === 'medals') G.menu = was === 'medals' ? null : was; }; addEventListener('keydown', e => { if (root && (e.code === 'Escape' || e.code === 'Tab')) { e.stopPropagation(); e.preventDefault(); close(); } }, true);
// every medal lets you carry one more pound
globalThis.LFroom = () => mine().length * .45;
