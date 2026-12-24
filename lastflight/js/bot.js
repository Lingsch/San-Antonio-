// Plays the game by itself, for tests: talks, chooses, walks to what it is told to do, fights a little. fast(seconds) runs without drawing.
// Bot.on(seed, { pick: { way: 'back' } }) and then fast(60). Bot.log holds what happened.
import { G, S, X, Bus, hyp } from '../../engine/core.js';
import { P, teleport, floorAt } from '../../engine/walk.js';
import { War, Crowd } from '../../combat/index.js';
import { HUD } from './hud.js';
import { L } from './state.js';
import { snap } from './sites.js';
import { cam } from '../../engine/cam.js';
import { Boat } from './river.js';
import { Cars, Act } from '../../engine/contracts.js';
import { onStep } from '../../engine/core.js';
let on = false, r = () => .5, wait = 0, still = 0, last = '', path = null, pt = 0; const log = []; const say = (...a) => { if (window.LOUD) console.error('BOT', a.join(' ')); log.push((G.time || 0).toFixed(0) + ' ' + a.join(' ')); if (log.length > 900) log.shift(); };
export const Bot = {
  log, picks: {}, god: true, stuck: 0, on(seed = 1, o = {}) { on = true; let s = seed * 7919; r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; Object.assign(this, { picks: {}, god: true }, o.pick ? { picks: o.pick } : {}, o); return this; }, off() { on = false; },
  goal() { const m = HUD.marks.get('goal') || [...HUD.marks.entries()].filter(([k]) => /^(way|r|s|t\.|door)\w*/.test(k)).map(q => q[1])[this.way || 0] || [...HUD.marks.values()][0]; const q = m && (typeof m.o.at === 'function' ? m.o.at() : m.o.at); if (q && !isFinite(q.x)) { say('BAD PLACE', m.o.ic); return null; } return q || null; }
};
Bus.on('scene', d => say('SCENE', d.part, d.id)); Bus.on('chose', d => say('chose', d.id, d.v)); Bus.on('ending', d => say('ENDING', d.id));
onStep(dt => {
  if (!on || !L.on || !L.stage) return; const st = L.stage; if (Bot.god) { P.hp = Math.max(P.hp, 60); P.sta = 100; } wait -= dt; const key = (L.F.scene || '') + '|' + (HUD.objK || '') + '|' + (HUD.line?.text || '') + '|' + st.offers.size + '|' + st.dead(60).length; if (key === last) { still += dt; if (still > 25 && still - dt <= 25) say('STILL for 25 s at', key.slice(0, 160)); } else { still = 0; last = key; } Bot.stuck = still;
  if (HUD.line && !HUD.line.sub) { if (wait <= 0) { say('line:', HUD.line.text.slice(0, 70)); HUD.full(); HUD.line.read = true; wait = .15; } return; } if (HUD.line?.sub) HUD.line.left = Math.min(HUD.line.left, .2);
  if (HUD.asking) { if (wait <= 0) { const A = HUD.asking, want = Bot.picks[L.stage.askId]; HUD.pick(want !== undefined ? want : Math.floor(r() * A.n)); wait = .3; } return; }
  if (P.frozen > 0 && !st.atReg) return; const now = X.prompts.get('story') || []; if (now.length && wait <= 0 && !st.doing) { say('do:', now[0].label); now[0].act(); wait = .35; return; }
  const near = st.dead(3.2); if (near.length && !st.doing) { Bot.ft = (Bot.ft || 0) + dt; if (Bot.ft > .8) { Bot.ft = 0; const e = near[0]; if (!e.cuffed) Crowd.die(e, { by: 'you', type: 'blunt', dx: 0, dz: 1, kb: 1 }); say('kill', e.kind); } } else if (!near.length && still > 12 && st.dead(45).length && !HUD.marks.size) { const e = st.dead(45)[0]; P.x = e.x + 1.5; P.z = e.z; }
  for (const b of Object.values(HUD.btns || {})) if (still > 14 && b.fn) { say('button:', b.textContent.trim()); b.fn(); still = 0; }
  if (/^Get in/.test(HUD.objK || '') && !P.car && L.ride) { const c = Cars.get(L.ride); if (c && hyp(c.x - P.x, c.z - P.z) < 6 && wait <= 0) { wait = 1; say('get in'); Act.do('you', 'ride', { car: c.id }); } else if (c && still > 6) { teleport(c.x + 2, c.z, 0); } }
  if (P.car) { const c = P.car, g = Bot.goal(); if (!st.driving) { if (wait <= 0) { wait = 1; c.vx = c.vz = 0; say('get out'); Act.do('you', 'ride'); } return; } if (g) { const d = hyp(g.x - c.x, g.z - c.z), a = Math.atan2(g.x - c.x, g.z - c.z), v = Math.min(d, 15 * dt); c.x += Math.sin(a) * v; c.z += Math.cos(a) * v; c.yaw = a; c.vx = c.vz = c.w = 0; c.y = X.hgt(c.x, c.z); c.box?.(); P.x = c.x; P.z = c.z; } return; }
  if (st.fires) { const f = st.fires.filter(q => q.k > 0).sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z))[0]; if (f && hyp(f.x - P.x, f.z - P.z) < 6 && st.sees_(f)) { cam.yaw = Math.atan2(f.x - P.x, f.z - P.z); st.botHose = 1; return; } }
  if (Boat.steering || Boat.auto) return; if (Boat.deck?.pin) Boat.letGo(); const g = Bot.goal(); if (!g || st.doing || P.act) return; const d = hyp(g.x - P.x, g.z - P.z); if (d < 1.1) return; if (d > 60 && HUD.route) { const R = HUD.route; let bi = 0, bd = 1e9; for (let i = 0; i < R.length; i++) { const e = hyp(R[i][0] - P.x, R[i][1] - P.z); if (e < bd) { bd = e; bi = i; } } let q = R[Math.min(R.length - 1, bi + (bd < 6 ? 1 : 0))]; const o = st.offers.size ? [...st.offers.values()][0] : null, oq = o && (o.w ? st.body(o.w) : st.at(o.at)); if (oq && hyp(oq.x - P.x, oq.z - P.z) < 60 && !Bot.drivepast) q = [oq.x, oq.z]; const a = Math.atan2(q[0] - P.x, q[1] - P.z), v = 11 * dt; P.x += Math.sin(a) * v; P.z += Math.cos(a) * v; P.yaw = a; P.y = floorAt(P.x, P.z, P.y + 1); return; } if (d > 70) { if (still > 8) { say('far away, jump', d.toFixed(0)); const a = Math.atan2(P.x - g.x, P.z - g.z); teleport(g.x + Math.sin(a) * 12, g.z + Math.cos(a) * 12, P.yaw); War.field.fill(P.x, P.z); still = 0; } return; } if ((pt -= dt) <= 0 || !path || !path.length) { pt = 1.2; path = War.field.path(P.x, P.z, g.x, g.z, 0, 0) || null; if (!path) { const s = snap(g.x, g.z, P, { r: 5 }); path = s ? War.field.path(P.x, P.z, s[0], s[1], 0, 0) : null; if (!path && still > 6) { say('no way to goal, jump'); teleport(g.x, g.z, P.yaw); path = [[g.x, g.z]]; } } }
  if (path && path.length) { let q = path[0]; Bot.mt = (Bot.mt || 0) + dt; if (Bot.mt > 2.2) { Bot.mt = 0; if (hyp(P.x - (Bot.ox ?? 1e9), P.z - (Bot.oz ?? 0)) < .4) { teleport(q[0], q[1], P.yaw, floorAt(q[0], q[1], P.y + .3)); } Bot.ox = P.x; Bot.oz = P.z; } if (hyp(q[0] - P.x, q[1] - P.z) < .5) { path.shift(); q = path[0]; } if (q) { const a = Math.atan2(q[0] - P.x, q[1] - P.z), v = 5.4 * dt; P.x += Math.sin(a) * v; P.z += Math.cos(a) * v; P.yaw = a; P.y = floorAt(P.x, P.z, P.y + .3); } }
}, 56);
// runs on without a picture
window.fast = (sec, dt = 1 / 30) => { const R = G.renderer, d = R.render; R.render = () => { }; const t0 = performance.now(); try { for (let i = 0; i < sec / dt; i++) sa.frame(dt); } finally { R.render = d; } return +((performance.now() - t0) / 1000).toFixed(1); };
// the same, but lets the page breathe, so that streets can be fetched. stops when something is true
window.play = async (sec, until) => { const R = G.renderer, d = R.render, k0 = G.scaleBy; G.scaleBy = .1; X.resize(); const t0 = performance.now(); let t = 0, n = 0; try { while (t < sec && !(until && until())) { R.render = () => { }; for (let i = 0; i < 9; i++) { sa.frame(1 / 30); t += 1 / 30; } R.render = d; if (n++ % 4 === 0) { sa.frame(1 / 30); t += 1 / 30; } await new Promise(q => setTimeout(q, 0)); } } finally { R.render = d; G.scaleBy = k0; X.resize(); } return [t.toFixed(1), ((performance.now() - t0) / 1000).toFixed(1)]; };
window.Bot = Bot;
