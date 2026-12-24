// The radio in the car. Four stations on Thursday; one after the other goes off the air, until only Connie is left, and she has no songs any more.
// J changes the station, so does the button at the side. The dead hear it, too.
import { G, S, X, Bus, onFrame, clamp, esc } from '../../engine/core.js';
import { P } from '../../engine/walk.js';
import { Input, Slider } from '../../engine/contracts.js';
import { RADIO } from '../../people/data/radio.js';
import { rng } from '../../people/rng.js';
import { compose, play } from './band.js';
import { AIR, SAYS, DEADAIR, TITLES } from './story/radio.js';
import { L } from './state.js';
import { HUD, el } from './hud.js';
import { Snd } from './snd.js';
Slider.add({ id: 'lfradio', group: 'Sound', name: 'Car radio', min: 0, max: 1, step: .05, value: .5 }); Input.map('station', ['KeyJ', 'pad14']);
const ST = RADIO.map(r => r.id), LEN = 34, { floor, min } = Math;      // a song and the talk after it take 34 minutes of the clock
// what is on right now: song, words, loop (a machine) or nothing
export function onAir(id, c = S.clock) { const h = c / 60, A = AIR[id], n = floor(c / LEN), at = c % LEN / LEN; if (id === 'bexar' && h > A.songs) return { k: 'words', n }; if (id === 'talk') return { k: h < A.words ? 'words' : h < A.loop ? 'alert' : 'dead', n }; if (h < A.words) return at > .74 ? { k: 'words', n } : { k: 'song', n }; if (id === 'nite' && h < A.loop) return { k: 'song', n }; if (id === 'ranch' && h < A.loop) return { k: 'song', n: 77 }; return { k: 'dead', n }; }
const song = (id, n) => { const r = rng(S.lf?.seed || 1, id, 'song', n), t = TITLES[id]; return { title: r.pick(t[0]), by: r.pick(t[1]), seed: floor(r() * 1e9) }; };
export function words(id, k, c = S.clock) { const h = c / 60; if (k === 'alert') return SAYS.alert[floor(c / 7) % 3]; if (id === 'bexar' && h > AIR.bexar.songs) { const l = (S.lf?.log || []).filter(q => /Bexar/.test(q.n || '')); return l.length ? l[floor(c / 11) % min(4, l.length)].t : 'I\'m still here because the generator is. Boil your water. Check on whoever is next door.'; } const l = SAYS[id], span = AIR[id].words - 8, i = clamp(floor((h - 8) / span * l.length), 0, l.length - 1); return l[id === 'bexar' ? floor(c / LEN) % l.length : i]; }
// ---------- the band ----------
let B = null; const stop = (t = .12) => { if (!B) return; const b = B; B = null; b.out.gain.setTargetAtTime(0, b.ctx.currentTime, t); b.hiss?.stop(b.ctx.currentTime + 1); setTimeout(() => b.out.disconnect(), 1100); };
const hiss = (c, out, v) => { const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l += (Math.random() * 2 - 1 - l) * .42; d[i] = l; } const s = c.createBufferSource(), g = c.createGain(); s.buffer = n; s.loop = true; g.gain.value = v; s.connect(g); g.connect(out); s.start(); return s; };
function tick(a, id) {
  const c = Snd.ctx, vol = Slider.get('lfradio') ?? .5; if (!c || !vol) { stop(); return; } const key = id + a.k + a.n; if (!B || B.key !== key) { stop(); const out = c.createGain(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 150; lp.type = 'lowpass'; lp.frequency.value = 5200; out.gain.value = 0; out.connect(hp); hp.connect(lp); lp.connect(Snd.mus || Snd.sfx || c.destination); B = { key, ctx: c, out, song: a.k === 'song' || a.k === 'words' && TITLES[id] && S.clock / 60 < AIR[id].songs ? compose(id, song(id, a.n).seed) : null, step: 0, next: c.currentTime + .1 }; if (a.k !== 'song') B.hiss = hiss(c, out, a.k === 'dead' ? .1 : a.k === 'alert' ? .05 : .02); }
  B.out.gain.setTargetAtTime(vol * (a.k === 'song' ? .8 : a.k === 'words' && B.song ? .16 : .6), c.currentTime, .3); if (!B.song) return; const s = B.song, sl = s.id === 'nite' ? s.spb / 4 : s.spb / 2; if (B.next < c.currentTime - .5) B.next = c.currentTime + .05; while (B.next < c.currentTime + .22) { play(B, s, B.step++, B.next); B.next += sl; }
}
// ---------- what you read of it ----------
let box = null, was = '', show = 0, btn = null, nt = 0; const plate = (id, t) => { const s = RADIO.find(r => r.id === id); box ||= el('<div id="hRadio"><b></b><span></span></div>', document.getElementById('lf')); box.style.setProperty('--c', '#' + (s?.color ?? 0x888888).toString(16).padStart(6, '0')); box.children[0].textContent = s ? s.n : 'Radio off'; box.children[1].textContent = t; box.classList.add('on'); show = min(9, 2.6 + t.length * .05); };
export const Radio = { get id() { return L.F?.station ?? 'bexar'; }, turn() { const l = [...ST, 'off'], i = l.indexOf(this.id); L.F.station = l[(i + 1) % l.length]; was = ''; stop(.03); Snd.play('click', { v: .4 }); if (this.id === 'off') plate('off', 'Listen to the engine'); btn = null; HUD.button('station', null); } };
onFrame(dt => {
  if (box && show > 0 && (show -= dt) <= 0) box.classList.remove('on'); const c = P.car, on = L.on && c && c.on !== false && !c.dead && P.hp > 0 && !G.menu && L.F && !(c.ride === 'boat'); if (!on) { if (B) stop(); if (btn) { HUD.button('station', null); btn = null; was = ''; box?.classList.remove('on'); } return; }
  if (Input.hit('station')) Radio.turn(); const id = Radio.id; if (!btn) { btn = HUD.button('station', id === 'off' ? 'Radio off' : RADIO.find(r => r.id === id).n, 'radio', () => Radio.turn()); const k = btn?.querySelector('kbd'); if (k) k.textContent = 'J'; } if (id === 'off') { stop(); return; }
  const a = onAir(id); tick(a, id); const t = a.k === 'song' ? (q => q.title + ', ' + q.by)(song(id, a.n)) : a.k === 'dead' ? DEADAIR[id] : words(id, a.k); if (t !== was && !HUD.asking && !(HUD.line && !HUD.line.sub)) { was = t; plate(id, t); }
  if ((nt -= dt) < 0) { nt = 3; if (a.k !== 'dead' && (L.world?.stage || 0) > 0 && (Slider.get('lfradio') ?? .5) > 0) Bus.emit('noise', { x: P.x, z: P.z, radius: 17, by: 'you', type: 'music' }); }
}, 93.4);
void X; void esc;
