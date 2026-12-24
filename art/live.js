// art/live.js (Chat 2): puts fire.js and weather.js into the running city, and lets the fight's flames, smoke and blasts (combat/fx.js) burn in the same paint. Switches: X.noFire, X.noWeather, FLAGS.effects === false
import { G, X, Bus, onFrame } from '../engine/core.js';
import { Slider } from '../engine/contracts.js';
import { FLAGS } from '../engine/flags.js';
import { Sky } from '../engine/sky.js';
import { Lights } from '../engine/light.js';
import { Fire } from './fire.js';
import { Weather, weatherMade } from './weather.js';
const hgt = (x, z) => X.hgt ? X.hgt(x, z) : 0;
export function start() {
  if (Fire.made || !G.scene) return; const low = !!G.low; Slider.add({ id: 'fx', group: 'Power', name: 'Rain, leaves, smoke and fire', min: 0, max: 1, step: .1, value: low ? .5 : 1 });
  const on = { scene: G.scene, X, G, Bus, Sky, Lights, hgt, low, engine: true }; Fire.init(on); Weather.init(on); X.fire = Fire; X.air = Weather; let drops = null, look = 0;
  onFrame(dt => { const k = Slider.get('fx') ?? 1; Weather.level = k; Weather.tick(dt); Fire.tick(dt); if (!drops && Weather.now.rain > .01 && (look -= dt) < 0) { look = 1; for (const o of [...G.scene.children, ...(G.sky?.children || [])]) for (const q of [o, ...(o.children.length < 40 ? o.children : [])]) if (q.isLineSegments && q.material?.uniforms?.uCam && q.material.uniforms.uA) drops = q; } if (drops && k > .02 && !X.noWeather) drops.visible = false; }, 61.5);
  onFrame(() => Weather.light(), 61); Bus.emit('effects', { Fire, Weather });
}
// the fight's own particles stay for blood, shells and sparks; what burns and what blows up is painted here
export function lend(FX) {
  if (!FX || FX.lent) return; const boom = FX.boom, flame = FX.flame, smoke = FX.smoke, ok = () => Fire.made && !X.noFire && (Slider.get('fx') ?? 1) > .02; FX.lent = { boom, flame, smoke };
  FX.flame = function (x, y, z, r, dt, k) { if (!ok()) return flame.call(this, x, y, z, r, dt, k); Fire.keep(x, y, z, r); };
  FX.boom = function (x, y, z, r) { if (!ok()) return boom.call(this, x, y, z, r); Fire.boom(x, y, z, r); this.debris(x, y + .3, z, 22, [.34, .30, .26], 7, .07); this.mark(x, y, z, r * .32, { c: [.10, .09, .08], a: .75, k: 1, life: 200 }); this.light(x, y + 1, z, r * 4, [3.4, 2.2, 1], .28); };
  FX.smoke = function (x, y, z, c, s = .4, a = .5) { if (!ok()) return smoke.call(this, x, y, z, c, s, a); Fire.puff(x, y, z, { n: 1, size: s * 1.2, color: c || [.3, .3, .3], life: 3.6, rise: 3.4, grow: 3.2, spread: s * .5, thick: a }); };
}
if (FLAGS.art) { (X.prepare ||= []).push(start); Bus.once('ready', start); if (G.ready) start(); if (FLAGS.combat || FLAGS.people) import('../combat/fx.js').then(m => lend(m.FX)).catch(() => {}); }
export { Fire, Weather, weatherMade };
