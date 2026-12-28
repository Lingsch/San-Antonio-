// The work itself, one kind after the other: ringing people up, making rounds, standing in line, knocking on doors. Every one is a few seconds of doing, not a puzzle.
import * as THREE from '../../engine/three.js';
import { G, S, X, Bus, clamp, lerp, hyp } from '../../engine/core.js';
import { Input, Art, City } from '../../engine/contracts.js';
import { P, teleport, floorAt } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { Crowd } from '../../combat/index.js';
import { Stage } from './stage.js';
import { L, words } from './state.js';
import { HUD, el } from './hud.js';
import { Snd } from './snd.js';
import { snap, homeSite } from './sites.js';
const { sin, cos, PI, random, min, max } = Math, rnd = (a, b) => a + random() * (b - a), pick = a => a[Math.floor(random() * a.length)];
export const WORK = {}; Stage.prototype.work = function* (s, T) { if (this.skip) { this.skipTo((s.stops || []).slice(-1)[0]?.at || s.at); return; } const f = WORK[s.kind]; if (!f) { console.warn('no work called ' + s.kind); return yield* WORK.any.call(this, s, T); } const r = yield* f.call(this, s, T); HUD.obj(''); return r; };

// ---------- the register ----------
const SIZE = { bag: [.24, .19, .15], box: [.2, .24, .12], tray: [.36, .09, .26], jug: [.15, .29, .15], case: [.4, .22, .27], can: [.09, .13, .09] }, TINT = { bag: [0xe9d9a8, 0xd8a83a, 0x7fae5a, 0xe8c25a], box: [0xd8402f, 0x3f7fae, 0xf0ece2, 0x6a4a9a], tray: [0xb9564a, 0xc9706a], jug: [0xd7e4ea, 0x9fc8dc], case: [0x9fd0ea, 0x8fc4e4], can: [0xa8403a] };
// what the names on the receipt look like, where the list of things has a model for them
const LIKE = [[/water, 40/i, 'water_case'], [/masa/i, 'masa_harina'], [/lime/i, 'lime'], [/tortilla chip/i, 'tortilla_chips'], [/ice, /i, 'ice_bag'], [/batter/i, 'batteries_aa'], [/comal/i, 'comal'], [/bleach/i, 'bleach'], [/alcohol/i, 'rubbing_alcohol'], [/thermometer/i, 'thermometer'], [/pork|brisket/i, 'brisket_raw'], [/gauze/i, 'bandages'], [/plates/i, 'paper_plates'], [/sports drink/i, 'soda_case']];
WORK.checkout = function* (s) {
  const D = this.site, { X: X0, Z } = D.lane, N = s.items.length, y0 = floorAt(...D.w(X0 + 2, Z + 1), P.y) + .93, it = s.items.map(([n, p, k], i) => { const id = LIKE.find(q => q[0].test(n))?.[1], m = Art.get(id ? 'obj_' + id : 'box_' + k, { size: SIZE[k] || SIZE.box, tint: TINT[k]?.[i % TINT[k].length] ?? 0xcfc8b4 }); m.rotation.y = D.a + rnd(-.4, .4); (G.moving || G.root).add(m); return { n, p, m, z: Z - 1.35 - i * .46, st: 0, k: 0, x: X0 + .08 + rnd(-.1, .1) }; });
  const p = D.at('reg'); if (hyp(P.x - p.x, P.z - p.z) > 1.2) yield* this.go({ t: 'Back to your register', at: 'reg', r: 1.3 }); teleport(p.x, p.z, p.yaw, p.y); cam.yaw = p.yaw - .25; cam.pitch = .16; const ld = P.load; P.load = .0001;
  this.goal(s.t, null, 'cart'); const T = till(this); let done = 0, total = 0, want = false, cd = 0; const who = s.who && this.body(s.who); if (who) { who.act = 'idle'; who.face = null; }
  const O = this.offer('scan', { assist: 'basket', label: 'Scan', at: () => P, r: 9, ic: 'scan', top: 9, act: () => { want = true; } }); this.atReg = 1; const put = q => { const w = D.w(q.x, q.z); q.m.position.set(w[0], y0, w[1]); };
  while (done < N) {
    P.x = p.x; P.z = p.z; cd -= this.dt; if (Input.hit('fire')) want = true; const a = it[done]; let at = 0; for (let i = done; i < N; i++) { const q = it[i], lim = Z + .34 - (i - done) * .46; if (q.z < lim) q.z = min(lim, q.z + this.dt * 1.15); put(q); } at = a.z >= Z + .3; O.ok = () => at && cd <= 0; for (let i = 0; i < done; i++) { const q = it[i]; if (q.k < 1) { q.k += this.dt * 1.4; q.z = lerp(Z + .34, Z + 1.75, min(1, q.k)); put(q); if (q.k >= 1) q.m.visible = false; } }
    if (want && at && cd <= 0) { cd = .28; total += a.p; Snd.play('scan', { v: .5, pv: 0 }); T.add(a.n, a.p, total); done++; P.scenePose = 'scan'; const l = s.lines?.[done - 1]; if (l) this.bub({ w: l[0], t: l[1], sec: 1.6 + l[1].length * .055 }); }
    want = false; yield;
  }
  this.offer('scan'); for (let t = 0; t < .8; t += this.dt) { for (const q of it) if (q.k < 1) { q.k += this.dt * 1.4; q.z = lerp(Z + .34, Z + 1.75, min(1, q.k)); put(q); if (q.k >= 1) q.m.visible = false; } yield; } P.scenePose = null; for (const q of it) q.m.removeFromParent(); T.done(); this.atReg = 0; P.load = ld; L.F.rung = (L.F.rung || 0) + N;
};
function till(st) {
  const e = st.tillE || (st.tillE = el('<div id="hTill"></div>', document.getElementById('lf')));
  clearTimeout(st.tillT);
  e.innerHTML = `<h4></h4><section></section><div class="sum"><span>TOTAL</span><b>0.00</b></div><button class="tillToggle" aria-label="Itemized receipt" aria-expanded="false"></button>`;
  e.querySelector('h4').textContent = words('{store}');
  e.hidden = false;
  document.body.classList.add('ringing');
  const b = e.querySelector('section'), t = e.querySelector('.sum b'), toggle = e.querySelector('.tillToggle');
  toggle.onclick = () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  return {
    add(n, p, s) {
      const d = el('<div><span></span><b></b></div>', b);
      d.firstChild.textContent = n; d.lastChild.textContent = p.toFixed(2); t.textContent = s.toFixed(2);
      while (b.children.length > 6) b.firstChild.remove();
    },
    done() {
      document.body.classList.remove('ringing');
      st.tillT = setTimeout(() => { e.hidden = true; }, 2600);
    }
  };
}

// ---------- several things in any order ----------
// stops: [{ at | w, label, time, snd, ic, s }]
WORK.rounds = function* (s, T) { this.mercy(1); try { const Q = (s.stops || []).map((q, i) => ({ ...q, i, done: 0 })); let n = 0, now = null; const show = () => HUD.obj(words(s.t) + (Q.length > 1 ? ` (${n} of ${Q.length})` : ''), null, 'note'); show(); for (const q of Q) { const key = 'r' + q.i; const there = q.w && this.body(q.w); HUD.mark(key, { at: () => there && !there.gone ? there : this.at(q.at), ic: q.ic || 'hand' }); this.offer(key, { assist: 'round', label: q.label || 'Do it', at: there ? undefined : q.at, w: there ? q.w : undefined, time: q.time || 0, r: 2.1, top: 5, snd: q.snd, need: q.need, pose: q.act, act: () => { this.offer(key); HUD.mark(key, null); q.done = 1; n++; now = q; show(); } }); } while (n < Q.length || now) { if (now) { const q = now; now = null; if (q.set) Object.assign(L.F, q.set); if (q.s) { const r = yield* T.run([].concat(q.s)); if (r) { for (const o of Q) { this.offer('r' + o.i); HUD.mark('r' + o.i, null); } return r; } } } yield; } if (s.id) return { [s.id]: 1 }; } finally { this.mercy(0); } };
WORK.any = function* (s) { yield* this.use({ t: s.t || 'Do the work', label: 'Do it', at: s.at || s.to || 'you', time: 3 }); };

// ---------- standing in line ----------
WORK.queue = function* (s) { let at = 9; HUD.obj(words(s.t), null, 'person'); for (let i = 0; i < s.n; i++) { yield rnd(2.4, 4.4); at = max(1, at - 3); for (const e of Crowd.L) if (e.queue !== undefined && e.alive && !e.dead) { e.queue -= 3; if (e.queue < 0) { const p = this.at('doorin') || this.at('doorA'); this.walk(e, p, { speed: 1.3, then: () => Crowd.drop(e) }); e.queue = undefined; } else { const p = this.at('line' + e.queue); if (p) this.walk(e, p, { speed: 1.1 }); } } Snd.play('rustle', { v: .3 }); yield* this.go({ t: s.t, at: 'line' + at, r: 1.3 }); } };

// ---------- the neighbors ----------
WORK.doors = function* (s) {
  const H = L.home, near = City.near(H.x, H.z, 130, 'house').filter(b => b.id !== H.id).sort((a, b) => hyp(a.x - H.x, a.z - H.z) - hyp(b.x - H.x, b.z - H.z)).slice(0, s.houses.length); let n = 0; const wait_ = [], show = () => HUD.obj(words(s.t) + ` (${n} of ${near.length})`, null, 'home'); show();
  near.forEach((b, i) => { const q = homeSite(b), key = 'door' + i, at = () => q.at('porch'); HUD.mark(key, { at, ic: 'home' }); this.offer(key, { label: 'Knock', at, r: 2.4, top: 5, act: () => { this.offer(key); HUD.mark(key, null); wait_.push([i, at()]); } }); });
  while (n < near.length) { if (wait_.length) { const [i, q] = wait_.shift(), [name, id, line] = s.houses[i]; this.snd({ n: 'knock', at: q }); yield 1.5; if (id === 'dead') { this.snd({ n: 'groan', at: q }); yield .8; const l = this.wave({ n: 1, at: q, r: .6 }); HUD.ban('Nobody', 'Somebody was home, once', 2.4); yield () => !l || l.every(e => !e.alive || e.gone); this.cool(); } else { const e = id && this.body(id) ? this.body(id) : id && this.def(id).n ? this.cast({ id, at: q }) : this.neighbor(name, q); if (e) { this.put(e, { x: q.x, z: q.z, yaw: q.yaw + PI }); Object.assign(P, {}); this.lock(); this.shotOf(e); const l = HUD.say(id && this.def(id).n ? this.name(id) : name, words(line)); yield () => l.read; HUD.hush(); this.unlock(); this.fol(e); } } n++; show(); } yield; } return { neighbors: n };
};
Stage.prototype.neighbor = function (name, q) { const e = Crowd.one('person', q.x, q.z, 0, { name, seed: name.length * 77 + 5 }); if (e) { e.script = 1; e.keep = 1; e.brave = 1; e.key = 'n.' + name; } return e; };

// ---------- talk to whoever you like ----------
WORK.talk = function* (s, T) { const ids = Object.keys(s.who).filter(id => this.body(id)); let n = 0, now = null; const need = min(s.n, ids.length), show = () => HUD.obj(words(s.t) + ` (${n} of ${need})`, null, 'chat'); show(); for (const id of ids) { HUD.mark('t.' + id, { at: () => this.body(id), ic: 'chat', opt: 1 }); this.offer('t.' + id, { label: 'Talk to ' + words(this.name(id)), w: id, r: 2.3, top: 5, ic: 'chat', act: () => { this.offer('t.' + id); HUD.mark('t.' + id, null); now = id; } }); } while (n < need) { if (now) { const id = now; now = null; const q = s.who[id]; if (typeof q[0] === 'string') yield* T.run([{ do: 'say', w: id, t: q[0] }]); else yield* T.run([{ do: 'lines', q }]); n++; L.F['met_' + id] = 1; show(); } yield; } for (const id of ids) { this.offer('t.' + id); HUD.mark('t.' + id, null); } };

// ---------- a ward with too few hands ----------
const CARE = [['Give her water', 'drink', 1.4], ['Wash his face', 'rustle', 1.6], ['Change the dressing', 'rip', 1.8], ['Hold her hand', 'breath', 1.4], ['Pull up the blanket', 'rustle', 1.1], ['Read him the letter', 'rustle', 2]];
WORK.nurse = function* (s, T) { const q = this.at('ward') || P, st = []; for (let i = 0; i < s.n; i++) { const a = i / s.n * 6.28 + 1, p = snap(q.x + sin(a) * 4.5, q.z + cos(a) * 4.5, P, { r: 5 }) || [q.x, q.z], e = Crowd.one('person', p[0], p[1], 0, { place: 'hospital', act: 'lie' }); if (e) { e.fixed = 1; e.script = 1; } const c = CARE[i % CARE.length]; st.push({ at: { x: p[0], z: p[1] }, label: c[0], snd: c[1], time: c[2], ic: 'heart' }); } return yield* WORK.rounds.call(this, { t: s.t, stops: st }, T); };
