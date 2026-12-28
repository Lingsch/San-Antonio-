// One tap owns one live story step. It never reads ahead in the script or
// changes a save, a story flag, a route preference, or the player's inputs.
import { G, X, Bus, hyp, onStep, onFrame } from '../../engine/core.js';
import { Input } from '../../engine/contracts.js';
import { In, pad } from '../../engine/input.js';
import { P } from '../../engine/walk.js';
import { cam } from '../../engine/cam.js';
import { Combat, Crowd } from '../../combat/index.js';
import { L } from './state.js';
import { HUD } from './hud.js';
import { autoWalk, MAX_WALK } from './auto-walk.js';

const manualKeys = ['fwd', 'back', 'left', 'right', 'jump', 'duck', 'run', 'use',
  'fire', 'aim', 'throw', 'shove', 'reload', 'swap', 'ride', 'build', 'menu', 'map', 'pack'];
const manual = () => hyp(In.mx, In.mz) > .05 || hyp(pad.tx || 0, pad.tz || 0) > .05 ||
  manualKeys.some(k => Input.hit(k) || Input.held(k));

function danger() {
  const f = Combat.fight(P);
  if (f.hold.length || f.quiet || f.w && f.t < f.T) return true;
  for (const e of Crowd.L) {
    if (!e.alive || e.gone || e.hidden || e.safe || !(e.dead || e.hostile)) continue;
    if (Math.abs((e.y ?? P.y) - P.y) < 2.4 && (e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 100) return true;
  }
  return false;
}

function allowed(st, action) {
  return L.on && st && !st.skip && !st.hot && !G.menu && !L.traveling && !st.driving &&
    !P.car && !P.act && !P.swim && !P.rest && P.hp > 0 && !cam.scene &&
    !HUD.asking && (!HUD.line || HUD.line.sub) && HUD.last?.[0] &&
    (action ? st.doing === action : !st.doing && !P.frozen);
}

function current(st) {
  // Never infer a task from the first visible prompt. A door, optional
  // rescue, decision or unrelated object can be closer than the objective.
  if (st.walkGoal && st.walkGoal.marker === HUD.goal) return st.walkGoal;
  if (st.atReg) {
    const scan = st.offers.get('scan');
    return scan?.assist === 'basket' ? scan : null;
  }
  for (const o of st.offers.values()) {
    if (o.assist === 'single' && HUD.goal) return o;
    if (o.assist === 'round' && !HUD.goal) {
      // The sign can be drawn one tick before the stops are marked.
      if (!HUD.marks.has(HUD.autoId)) HUD.auto();
      const marked = st.offers.get(HUD.autoId);
      return marked?.assist === 'round' ? marked : null;
    }
  }
  return null;
}

const nearby = q => q && Number.isFinite(q.x + q.z) && hyp(q.x - P.x, q.z - P.z) <= MAX_WALK;
const blocked = 'Auto stopped. Move closer or try a different route.';

export function questAuto() {
  const walk = autoWalk();
  let run = null, shown = null, check = 0;

  function available() {
    const st = L.stage;
    if (!allowed(st)) return null;
    const o = current(st);
    if (!o || !nearby(st.offerAt(o)) || danger()) return null;
    return o;
  }

  function stop(message) {
    if (!run) return;
    const { st, action } = run;
    run = null;
    walk.stop();
    if (action) st.cancelDoing(action);
    shown = null;
    check = 0;
    HUD.stepButton(false, false);
    if (message) HUD.tally(message, 'hand');
  }

  function toggle() {
    if (run) return stop();
    const o = available();
    // The button can outlive the exact task for part of a frame, including
    // a new step with the same label and the same reusable offer id.
    if (!o || o !== shown || manual()) return;
    run = { st: L.stage, o, hp: P.hp, title: HUD.last[0], action: null, wait: 0 };
    HUD.stepButton(true, true);
  }

  function tick(dt) {
    if (Input.hit('questAuto')) toggle();
    if (!run) return;
    const { st, o, action } = run;
    if (st !== L.stage || !allowed(st, action) || HUD.last[0] !== run.title || manual()) return stop();
    if (P.hp < run.hp || danger()) return stop('Danger nearby. Auto stopped.');
    run.hp = P.hp;
    if (o.assist) {
      if (st.offers.get(o.id) !== o) return stop();
    } else if (st.walkGoal !== o || o.marker !== HUD.goal) return stop();
    if (action) return; // The normal action timer owns the animation and effects.

    const q = st.offerAt(o);
    if (!nearby(q)) return stop(blocked);
    if (o.assist !== 'basket') {
      // Go finishes in the story's own proximity check. For an interaction,
      // leave a little room inside the radius so the prompt can appear.
      const status = walk.step(q, o.r - .08, dt);
      if (status === 'blocked') return stop(blocked);
      if (status === 'walking') return;
      if (!o.assist) return stop();
    }

    const prompt = X.prompts.get('story')?.find(p => p.offer === o);
    if (!prompt) {
      // Checkout waits on the conveyor. Never press a stale or unrelated prompt.
      if ((run.wait += dt) > (o.assist === 'basket' ? 8 : 1)) stop(blocked);
      return;
    }
    run.wait = 0;
    prompt.act();
    if (!run || o.assist === 'basket') return;
    if (st.doing?.o === o) run.action = st.doing;
    else stop();
  }

  function frame(dt) {
    // A menu pauses simulation ticks but must still release Auto.
    if (run && (G.menu || !L.on || run.st !== L.stage || HUD.asking || manual())) stop();
    if (run) return;
    if (!allowed(L.stage)) {
      shown = null;
      check = 0;
    } else if ((check -= dt) <= 0 || (shown && current(L.stage) !== shown)) {
      shown = available();
      check = .12;
    }
    HUD.stepButton(!!shown, false);
  }
  return { tick, frame, toggle, stop, get active() { return !!run; } };
}

export function installAuto() {
  const auto = questAuto();
  const cancel = () => auto.stop();
  Input.map('questAuto', ['Backquote']);
  HUD.onAuto = auto.toggle;
  onStep(auto.tick, 16);
  onFrame(auto.frame, 97);
  for (const name of ['fresh', 'loaded', 'scene', 'strike', 'ending']) Bus.on(name, cancel);
  addEventListener('blur', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  document.addEventListener('pointerdown', e => {
    if (auto.active && e.target.closest?.('#uprompt button, #utouch button, #hSide button')) cancel();
  }, true);
}
