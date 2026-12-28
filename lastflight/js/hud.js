// Everything on the glass while you play. Very little of it: what to do, who is talking, and your body only when it changes.
import { G, S, X, Bus, onFrame, onStep, clamp, damp, wrapA, hyp, esc } from '../../engine/core.js';
import { Input, Slider } from '../../engine/contracts.js';
import { UI } from '../../engine/ui.js';
import { P } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import * as THREE from '../../engine/three.js';
import { ico } from './icons.js';
const el = (h, p) => { const t = document.createElement('template'); t.innerHTML = h.trim(); const e = t.content.firstChild; p?.append(e); return e; }, $ = {}; export { el };
const v3 = new THREE.Vector3(); let root = null;
// on a phone there are no keys to name
const thumbs = t => document.body.classList.contains('touch') ? String(t).replace(/hold Use\b/g, 'hold the button').replace(/P shows your people, B builds, M shows the map with whatever the radio said\./, 'The signs at the top show your people and what to build, and the map has whatever the radio said.') : t;
// what must stay readable: the sign with the goal, the time, the buttons at the edge, a card, the offers
let busyT = 0, BUSY = []; const busy = dt => { if ((busyT -= dt) > 0) return BUSY; busyT = .25; BUSY = [...document.querySelectorAll('#hObj .taskLine,#hObj .r,#hTill,#hHold,#uwhere,#unext,#umini,#utouch button,#hSide .side,#hCard:not(.off),#hVit .v:not(.off),#uprompt button,#hSay:not(.hide),#hAsk:not(.hide),#ucar,#fbar')].map(e => e.getBoundingClientRect()).filter(r => r.width > 4); return BUSY; };
const hits = (x, y, w, h) => { let a = 0; for (const r of BUSY) a += Math.max(0, Math.min(r.right + 5, x + w) - Math.max(r.left - 5, x)) * Math.max(0, Math.min(r.bottom + 5, y + h) - Math.max(r.top - 5, y)); return a; }, TRY = [[0, 0], [0, 30], [0, -34], [0, 60], [0, -70], [-70, 0], [70, 0], [-70, 40], [70, 40], [0, 95], [-140, 20], [140, 20], [-140, 80], [140, 80], [0, 135], [-200, 60], [200, 60], [0, 180]];
// where a place in the world is on the glass: [x, y, in front, meters]
export function onGlass(x, y, z) { v3.set(x - G.org.x, y, z - G.org.z).project(G.cam); return [(v3.x * .5 + .5) * innerWidth, (.5 - v3.y * .5) * innerHeight, v3.z < 1, Math.hypot(x - cam.x, y - cam.y, z - cam.z)]; }
const KIND = { pa: ['blue', 'speaker'], radio: ['brown', 'radio'], tv: ['blue', 'tv'], phone: ['blue', 'phone'], text: ['blue', 'phone'], chart: ['blue', 'note'], note: ['brown', 'note'], dispatch: ['blue', 'speaker'], intercom: ['blue', 'speaker'], you: ['', 'person'], '': ['', 'chat'] };
export const HUD = {
  $, make() {
    if (root) return this; root = el('<div id="lf"></div>', document.body); const add = (id, h = '') => $[id] = el(`<div id="${id}">${h}</div>`, root); add('hHurt'); add('hMarks'); add('hBub'); add('hObj'); add('hComp'); add('hVit', `<div class="v off" id="vHp">${ico('heart')}<div></div></div><div class="v off" id="vSta">${ico('run')}<div></div></div><div class="v off" id="vInf">${ico('bio')}<div></div></div><div id="hNeed"></div>`); add('hNoise', '<i></i><i></i><i></i><i></i><i></i>'); add('hHand'); add('hTally'); add('hDot'); add('hSide'); add('hCard').className = 'off'; add('hBan').className = 'off'; add('hHold').className = 'hide'; add('hSay').className = 'hide'; add('hAsk').className = 'hide'; add('hFade'); $.vHp = $.hVit.querySelector('#vHp'); $.vSta = $.hVit.querySelector('#vSta'); $.vInf = $.hVit.querySelector('#vInf'); $.hNeed = $.hVit.querySelector('#hNeed'); [...$.hNoise.children].forEach((e, i) => { e.style.height = 5 + i * 3.4 + 'px'; });
    // The same control follows the task through route updates. It never toggles directions.
    $.hStep = el('<button type="button" id="hStep" aria-keyshortcuts="`" hidden></button>');
    $.hStep.onclick = () => {
      if ($.hStep.hidden || G.menu) return;
      $.hObj.querySelector('.navToggle')?.setAttribute('aria-expanded', 'false');
      this.onAuto?.();
    };
    // A tap outside the sign returns the space to the game, without swallowing a move.
    document.addEventListener('pointerdown', e => {
      if (!$.hObj.contains(e.target)) $.hObj.querySelector('[aria-expanded="true"]')?.setAttribute('aria-expanded', 'false');
    });
    addEventListener('resize', () => {
      busyT = 0;
      for (const b of this.bubs) { b.w = b.h = b.look = 0; }
    });
    $.hSay.addEventListener('click', () => this.next()); addEventListener('keydown', e => { if (this.asking && /^(Digit|Numpad)[1-9]$/.test(e.code)) this.pick(+e.code.slice(-1) - 1); if (e.code === 'KeyN' && !G.menu) { const b = Object.entries(this.btns || {}).find(q => q[0] !== 'station')?.[1]; b?.fn?.(); } }); return this;
  },
  show(on) { document.body.classList.toggle('quiet', !on); },
  // ---------- the task ----------
  stepButton(show, active) {
    const b = $.hStep, state = show && this.last?.[0] ? active ? 2 : 1 : 0;
    if (!b || this.stepState === state) return;
    this.stepState = state;
    busyT = 0;
    b.hidden = !state;
    if (!state) return;
    b.classList.toggle('running', state === 2);
    b.textContent = state === 2 ? 'Stop' : 'Auto';
    const label = state === 2 ? 'Stop Auto' : 'Auto for this step only';
    b.title = G.touch ? label : label + ' (`)';
    b.setAttribute('aria-label', label);
  },
  // t: words. at: { x, z, y } a place, or nothing. ic: which sign
  obj(t, at, ic = 'pin') {
    this.last = [t, at, ic];
    const au = t && !at && this.auto() ? 1 : 0, k = (t || '') + '|' + (at ? 1 : 0) + this.follow, k2 = k + au;
    this.goal = at || null; this.goalIc = ic;
    if (k === this.objK && k2 === this.objK2) return;
    const fresh = (this.objK || '').split('|')[0] !== (t || '');
    this.objK = k; this.objK2 = k2;
    if (fresh) this.stepButton(false);
    if (!t) { $.hObj.innerHTML = ''; return; }
    const nav = at || au;
    $.hObj.innerHTML = `<div class="taskLine"><div class="t">${ico(ic)}<span>${esc(t)}</span>${nav ? '<button class="navToggle" aria-label="Task directions" aria-controls="hRoute" aria-expanded="false"></button>' : ''}</div></div>` +
      (nav ? `<div class="r" id="hRoute"><button data-f class="${this.follow ? 'on' : ''}" aria-pressed="${!!this.follow}">${ico('follow')}Follow this</button><button data-m>${ico('map')}Show on map</button><span class="d"></span></div>` : '');
    $.hObj.querySelector('.taskLine').append($.hStep);
    if (nav) {
      const toggle = $.hObj.querySelector('.navToggle');
      toggle.onclick = () => {
        toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
        busyT = this.wayT = 0;
      };
      $.hObj.querySelector('[data-f]').onclick = () => this.setFollow(!this.follow);
      $.hObj.querySelector('[data-m]').onclick = () => {
        toggle.setAttribute('aria-expanded', 'false');
        const g = this.here(); if (g) X.map?.show({ x: g.x, z: g.z, label: t });
      };
    }
    if (fresh) $.hObj.animate?.([{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  },
  // several places at once (rounds to make, people to talk to, two ways out): the nearest one, and it stays that one until another is a good deal nearer
  auto() { let b = null, bd = 1e9, bi = null; for (const [id, m] of this.marks) { if (/^(opt\.|mycar|goal|trap)/.test(id)) continue; const q = typeof m.o.at === 'function' ? m.o.at() : m.o.at; if (!q || q === P) continue; const d = hyp(q.x - P.x, q.z - P.z) - (id === this.autoId ? 4 : 0); if (d < bd) { bd = d; b = q; bi = id; } } this.autoId = bi; return b; },
  here() { return this.goal ? typeof this.goal === 'function' ? this.goal() : this.goal : this.last?.[0] ? this.auto() : null; },
  follow: true, setFollow(v) { this.follow = v; this.objK = null; const o = this.last; this.obj(...(o || [''])); this.way(); },
  // the way there on the map, as long as you follow it and it is not just across the room
  way() { if (this.last?.[0] && !this.last[1]) this.obj(...this.last); const g = this.here(), M = X.map; X.trail?.to(g && this.follow ? g : null); if (!M) return; if (!g || !this.follow || hyp(g.x - P.x, g.z - P.z) < 55) { if (M.goal && this.mapped) { M.follow(null); M.unmark('goal'); } this.mapped = 0; return; } if (this.mapped && hyp(this.mapped[0] - g.x, this.mapped[1] - g.z) < 20) return; this.mapped = [g.x, g.z]; try { M.follow({ x: g.x, z: g.z, label: this.last?.[0] || 'Your goal' }); } catch (e) { console.error(e); } },
  // ---------- places and people ----------
  marks: new Map(),
  mark(id, o) { let m = this.marks.get(id); if (!o) { if (m) { m.e.remove(); this.marks.delete(id); } return; } if (!m) this.marks.set(id, m = { e: el(`<div class="mk ${o.opt ? 'opt' : ''}"><i>${ico(o.ic || 'pin')}</i><em></em></div>`, $.hMarks) }); m.o = o; return m; },
  bubs: [], bub(who, name, text, sec) { const b = { e: el(`<div class="bub">${name ? `<b>${esc(name)}</b>` : ''}${esc(text)}</div>`, $.hBub), who, t: sec ?? 1.4 + text.length * .055 }; for (const q of this.bubs) if (q.who === who) q.t = 0; this.bubs.push(b); if (this.bubs.length > 4) this.bubs[0].t = 0; Bus.emit('blip', { who }); return b; },
  // ---------- talking ----------
  // a line. gives back true when it has been read. sub: it runs along by itself, underneath what you are doing
  say(name, text, o = {}) { if (o.sub && this.asking) { this.queued = [name, text, o]; return { sub: true, done: true, read: true, text }; } const [c, ic] = KIND[o.kind || ''] || KIND['']; $.hSay.className = o.sub ? 'sub' : ''; $.hSay.innerHTML = (name ? `<div class="n ${c}">${o.kind ? ico(ic) : ''}<span>${esc(name)}</span></div>` : '') + `<p></p>${o.sub ? '' : `<div class="go">${ico('arrow')}</div>`}`; const p = $.hSay.querySelector('p'), g = $.hSay.querySelector('.go'); if (g) { g.style.visibility = 'hidden'; g.firstChild.style.transform = 'rotate(180deg)'; } this.line = { p, g, text, n: 0, t: 0, done: false, sub: !!o.sub, left: 1.1 + text.length * .052, read: false }; if (o.sub || Slider.get('texts') >= 3) this.full(); this.lift(); Bus.emit('blip', { kind: o.kind, name }); return this.line; },
  // the buttons for what you can do stand above whatever is being said
  lift() { const q = this.line || this.asking ? $.hSay.className === 'hide' ? $.hAsk : $.hSay : null, h = q && q.offsetHeight ? Math.max(0, Math.round(innerHeight - q.getBoundingClientRect().top)) : 0; if (h === this.lifted) return; this.lifted = h; document.documentElement.style.setProperty('--said', h ? h + 'px' : '0px'); document.body.classList.toggle('saying', !!h); document.body.classList.toggle('asking', !!this.asking); },
  full() { const l = this.line; if (!l) return; l.n = l.text.length; l.p.textContent = l.text; l.done = true; if (l.g) l.g.style.visibility = 'visible'; },
  next() { const l = this.line; if (!l || l.sub) return; if (!l.done) return this.full(); l.read = true; }, hush() { this.line = null; $.hSay.className = 'hide'; this.lift(); },
  // choices: [{ t }]. the answer lands in .got
  ask(text, opts, o = {}) { this.hush(); $.hAsk.className = o.quick ? 'quick' : ''; $.hAsk.innerHTML = (o.quick ? `<div class="hur" style="--t:${o.quick}s"></div>` : '') + (text ? `<div class="q">${o.name ? `<b style="color:var(--y)">${esc(o.name)}</b><br>` : ''}${esc(text)}</div>` : '') + opts.map((q, i) => `<button data-i="${i}">${document.body.classList.contains('touch') ? '' : `<kbd>${i + 1}</kbd>`}<span>${esc(q.t)}</span></button>`).join(''); const A = this.asking = { got: null, n: opts.length, sel: -1, t: 0, quick: o.quick || 0 }; for (const b of $.hAsk.querySelectorAll('button')) b.onclick = () => this.pick(+b.dataset.i); document.exitPointerLock?.(); Input.state.freeMouse = true; this.lift(); return A; },
  pick(i) { const A = this.asking; if (!A || i < 0 || i >= A.n) return; A.got = i; this.asking = null; Input.state.freeMouse = false; $.hAsk.className = 'hide'; $.hAsk.innerHTML = ''; this.lift(); Bus.emit('ui', 'pick'); },
  // ---------- signs, cards, black ----------
  ban(a, b, sec = 3.6) { $.hBan.innerHTML = `<b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}`; $.hBan.className = ''; clearTimeout(this.bt); this.bt = setTimeout(() => { $.hBan.className = 'off'; }, sec * 1000); },
  card(t, b, ic = 'chat', sec = 9) { b = thumbs(b); this.cards ||= []; if (this.cardOn && this.cardOn !== t) { this.cards.push([t, b, ic, sec]); return; } this.cardOn = t; $.hCard.innerHTML = `<b>${ico(ic)}<span>${esc(t)}</span></b><p>${esc(b)}</p>`; $.hCard.className = ''; clearTimeout(this.ct); this.ct = setTimeout(() => this.cardDone(), sec * 1000); },
  cardDone() { clearTimeout(this.ct); $.hCard.className = 'off'; this.ct = setTimeout(() => { this.cardOn = null; const n = this.cards.shift(); if (n) this.card(...n); }, 450); },
  // what a card said is over or no longer true: it goes, and it doesn't come up later. without a name: all of them
  uncard(t) { this.cards = t ? (this.cards || []).filter(c => c[0] !== t) : []; if (this.cardOn && (!t || this.cardOn === t)) this.cardDone(); },
  fade(on, a = '', b = '') { $.hFade.classList.toggle('on', !!on); $.hFade.innerHTML = on && (a || b) ? `<b>${esc(a)}</b><span>${esc(b)}</span>` : ''; },
  hold(v, ic) { if (v === null || v === undefined) { $.hHold.className = 'hide'; this.hic = null; return; } if (this.hic !== ic) { this.hic = ic; $.hHold.innerHTML = ico(ic || 'hand'); } $.hHold.className = ''; $.hHold.style.setProperty('--v', v.toFixed(3)); },
  tally(t, ic = 'pack') { const d = el(`<div>${ico(ic)}<span>${esc(t)}</span></div>`, $.hTally); while ($.hTally.children.length > 5) $.hTally.firstChild.remove(); setTimeout(() => d.remove(), 3600); },
  // a button at the side for as long as something is going on: skip the trip, wait for the night
  button(id, label, ic, fn) { this.btns ||= {}; const old = this.btns[id]; if (!label) { old?.remove(); delete this.btns[id]; return; } if (old) old.remove(); const b = this.btns[id] = el(`<button class="side">${ico(ic || 'arrow')}<span>${esc(label)}</span>${document.body.classList.contains('touch') ? '' : '<kbd>N</kbd>'}</button>`, $.hSide); b.onclick = fn; b.fn = fn; return b; },
  // ---------- your body ----------
  hot: { hp: 0, sta: 0, inf: 0, hand: 0 }, was: {},
  vit(k, v, dt, always) { const w = this.was[k]; if (w === undefined || Math.abs(v - w) > .004) this.hot[k] = k === 'sta' ? 1.6 : 5; this.was[k] = v; this.hot[k] -= dt; const e = $[k === 'hp' ? 'vHp' : k === 'sta' ? 'vSta' : 'vInf']; e.style.setProperty('--v', clamp(v, 0, 1).toFixed(3)); e.classList.toggle('off', !(this.hot[k] > 0 || always)); },
  needs(l) { const k = l.map(q => q.join()).join(';'); if (k === this.nk) return; this.nk = k; $.hNeed.innerHTML = l.map(([ic, n]) => `<i class="b${n}">${ico(ic)}</i>`).join(''); },
  hand(ic, n, mag, name) { const k = ic + n + mag + name; if (k !== this.hk) { this.hk = k; this.hot.hand = 6; $.hHand.innerHTML = ic ? `<div>${mag !== undefined ? `<b class="${mag <= 3 ? 'low' : ''}">${mag}</b><span>${n ?? ''}</span>` : `<span>${esc(name || '')}</span>`}</div>${ico(ic)}` : ''; } },
  noise(r) { this.nz = Math.max(this.nz || 0, r); },
  // ---------- every picture ----------
  tick(dt) {
    if (this.queued && !this.asking && !this.line) { const q = this.queued; this.queued = null; this.say(...q); }
    const l = this.line; if (l) { l.t += dt; if (!l.done) { const sp = [26, 44, 80, 1e6][Slider.get('texts') ?? 1]; l.n = Math.min(l.text.length, l.n + dt * sp); const n = Math.floor(l.n); if (n !== l.last) { l.last = n; l.p.innerHTML = esc(l.text.slice(0, n)) + '<i>' + esc(l.text.slice(n)) + '</i>'; } if (n >= l.text.length) this.full(); } if (l.sub) { l.left -= dt; if (l.left <= 0) { l.read = true; this.hush(); } } else if (Input.hit('use') || Input.hit('jump') || Input.hit('fire') || Input.hit('ok')) { if (l.t > .12) this.next(); } }
    const A = this.asking; if (A) { A.t += dt; const b = $.hAsk.querySelectorAll('button'); const mv = Input.hit('fwd') ? -1 : Input.hit('back') ? 1 : 0; if (mv) { A.sel = (A.sel + mv + A.n + (A.sel < 0 && mv < 0 ? 1 : 0)) % A.n; b.forEach((q, i) => q.classList.toggle('sel', i === A.sel)); } if ((Input.hit('use') || Input.hit('jump')) && A.sel >= 0 && A.t > .2) this.pick(A.sel); else if (A.quick && A.t > A.quick) this.pick(A.n - 1); }
    { const u = !!G.menu && !['loading', 'build'].includes(G.menu); if (u !== this.under) { this.under = u; document.getElementById('lf')?.classList.toggle('under', u); document.body.classList.toggle('under', u); } }
    for (const [id, m] of this.marks) { const o = m.o, q = typeof o.at === 'function' ? o.at() : o.at; if (!q) { m.e.style.display = 'none'; continue; } const y = (q.y ?? X.hgt(q.x, q.z)) + (o.up ?? 1.9), [px, py, front] = onGlass(q.x, y, q.z), d = hyp(q.x - P.x, q.z - P.z); let x = px, z = py; const mx = 34, a = wrapA(Math.atan2(q.x - cam.x, q.z - cam.z) - cam.yaw), wide = Math.atan(Math.tan(G.cam.fov * Math.PI / 360) * G.cam.aspect) * .95, side = Math.abs(a) > wide || !front ? (a > 0 ? 'l' : 'r') : ''; if (side) { x = side === 'l' ? mx : innerWidth - mx; z = innerHeight * (G.touch && innerHeight < 480 ? .53 : .4); } if (m.side !== side) { m.side = side; m.e.dataset.side = side; } const x1 = clamp(x, mx, innerWidth - mx), y1 = clamp(z, 74, innerHeight - 150); m.e.style.display = d < (o.near ?? 1.2) || G.menu ? 'none' : ''; m.e.style.transform = `translate(${x1.toFixed(1)}px,${y1.toFixed(1)}px) translate(-50%,-50%)`; const far = d > 40 ? 1 : 0; if (m.far !== far) { m.far = far; m.e.classList.toggle('far', !!far); } const t = o.opt && d < 16 ? '' : d > 900 ? (d / 1609).toFixed(1) + ' mi' : Math.round(d * 3.281 / 10) * 10 + ' ft'; if (t !== m.t) { m.t = t; m.e.lastChild.textContent = t; } }
    if (this.bubs.length) busy(dt);
    for (const b of [...this.bubs]) { b.t -= dt; const w = b.who; if (b.t <= 0 || w && w.gone) { b.e.remove(); this.bubs.splice(this.bubs.indexOf(b), 1); continue; } if (!w || w.x === undefined) { b.e.style.transform = `translate(${innerWidth / 2}px,${innerHeight * .3}px) translate(-50%,-100%)`; continue; } const [px, py, front, d] = onGlass(w.x, (w.y || 0) + 1.92 * (w.look?.tall || 1), w.z); b.e.style.opacity = d > 45 ? 0 : 1; const off = !front || px < 90 || px > innerWidth - 90 || py < 70 || py > innerHeight - 120; const bw = b.w ||= b.e.offsetWidth || 200, bh = b.h ||= b.e.offsetHeight || 60, x0 = clamp(front ? px : innerWidth - px, bw / 2 + 8, innerWidth - bw / 2 - 8), y0 = clamp(front ? py : innerHeight - 170, bh + 8, innerHeight - (innerHeight < 480 ? 100 : 150)); if ((b.look = (b.look || 0) - dt) <= 0) { b.look = .25; const at = o => hits(clamp(x0 + o[0], bw / 2 + 8, innerWidth - bw / 2 - 8) - bw / 2, clamp(y0 + o[1], bh + 8, innerHeight - 60) - bh, bw, bh) + this.bubs.reduce((s, q) => q === b || !q.box || this.bubs.indexOf(q) > this.bubs.indexOf(b) ? s : s + Math.max(0, Math.min(q.box[0] + q.box[2], clamp(x0 + o[0], bw / 2 + 8, innerWidth - bw / 2 - 8) + bw / 2) - Math.max(q.box[0], clamp(x0 + o[0], bw / 2 + 8, innerWidth - bw / 2 - 8) - bw / 2)) * Math.max(0, Math.min(q.box[1] + q.box[3], clamp(y0 + o[1], bh + 8, innerHeight - 60)) - Math.max(q.box[1], clamp(y0 + o[1], bh + 8, innerHeight - 60) - bh)), 0); if (!b.o || at(b.o) > 60) { let best = null; for (const o of TRY) { const a = at(o); if (!best || a < best[0] - 30) best = [a, o]; if (a < 30) break; } b.o = best[1]; } } const o = b.o || [0, 0], f = 1 - Math.exp(-dt * 10); b.ox = b.ox === undefined ? o[0] : b.ox + (o[0] - b.ox) * f; b.oy = b.oy === undefined ? o[1] : b.oy + (o[1] - b.oy) * f; const bx = clamp(x0 + b.ox, bw / 2 + 8, innerWidth - bw / 2 - 8), by = clamp(y0 + b.oy, bh + 8, innerHeight - 60); b.box = [bx - bw / 2, by - bh, bw, bh]; b.e.classList.toggle('off', off || Math.abs(b.ox) + Math.abs(b.oy) > 26); b.e.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px) translate(-50%,-100%)`; }
    // The compass is hidden on phones. Don't read its layout or rebuild its SVGs while playing.
    if ((this.cT = (this.cT || 0) - dt) <= 0) {
      this.cT = G.touch ? .25 : .05;
      const de = $.hObj.querySelector('.d');
      const g = !G.touch || de ? this.here() : null;
      if (!G.touch) {
        const w = $.hComp.clientWidth || 260, a = cam.yaw, put = (b, h) => { const d = wrapA(a - b); if (Math.abs(d) > 1.05) return ''; return h.replace('@', (w / 2 + d / 1.05 * w / 2).toFixed(1)); }; let h = ''; for (const [n, b] of [['N', Math.PI], ['E', Math.PI / 2], ['S', 0], ['W', -Math.PI / 2]]) h += put(b, `<span style="left:@px">${n}</span>`); for (const [n, b] of [['NE', Math.PI * .75], ['SE', Math.PI * .25], ['SW', -Math.PI * .25], ['NW', -Math.PI * .75]]) h += put(b, `<span class="s" style="left:@px">${n}</span>`); if (g) h += put(Math.atan2(g.x - P.x, g.z - P.z), `<i style="left:@px">${ico('pin')}</i>`); for (const q of this.heard || []) h += put(Math.atan2(q.x - P.x, q.z - P.z), `<i class="red" style="left:@px">${ico('ear')}</i>`); if (h !== this.cH) $.hComp.innerHTML = this.cH = h;
      }
      if (de && g) {
        const d = hyp(g.x - P.x, g.z - P.z), t = d > 900 ? (d / 1609).toFixed(1) + ' mi' : Math.round(d * 3.281 / 10) * 10 + ' ft';
        if (de.textContent !== t) de.textContent = t;
      }
    }
    if (this.nz > 0) { this.nz = Math.max(0, this.nz - dt * 26); const n = Math.ceil(this.nz / 9); [...$.hNoise.children].forEach((e, i) => e.classList.toggle('on', i < n)); $.hNoise.classList.toggle('on', this.nz > 2); } this.hot.hand -= dt; $.hHand.style.opacity = !P.car && (this.hot.hand > 0 || P.aiming) ? 1 : .0;
    if ((this.wayT = (this.wayT || 0) - dt) <= 0) { this.wayT = .7; this.way(); if (innerHeight < 480 && !$.hCard.classList.contains('off')) { let y = 0; for (const q of ['hObj', 'unext']) { const r = document.getElementById(q)?.getBoundingClientRect(); if (r?.width) y = Math.max(y, r.bottom); } $.hCard.style.top = Math.min(innerHeight * .5, y + 6) + 'px'; } else if (innerHeight >= 480 && $.hCard.style.top) $.hCard.style.top = ''; } if (P.hurtT > 0) P.hurtT = Math.max(0, P.hurtT - dt * 1.5); const low = P.hp < 35 && P.hp > 0 ? (35 - P.hp) / 35 * (.7 + .3 * Math.sin(performance.now() / 160)) : 0, hv = clamp((P.hurtT || 0) * .9 + low, 0, 1); if (Math.abs(hv - (this.hv || 0)) > .01) { this.hv = hv; $.hHurt.style.opacity = hv.toFixed(2); }
  }
};
Slider.add({ id: 'texts', group: 'Reading', name: 'How fast words appear', min: 0, max: 3, step: 1, value: 1 });
