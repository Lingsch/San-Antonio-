// Only Last Flight Out opts in. Keep text and touch targets at the browser's
// native resolution. The 3D canvas has a separate pixel and work budget.
export function phoneGraphics(G, X, Slider, Work, ua, dpr) {
  if (!/iPhone|iPad|Android/i.test(ua)) return;
  // MSAA is fixed when WebGL creates the context, so apply this at startup.
  const light = Slider.add({ id: 'lfLight', group: 'Power',
    name: 'Lighter phone graphics (restart)', min: 0, max: 1, step: 1, value: 1 });
  if (!light) return;
  G.lfPhone = true;
  G.maxDpr = 1.5;
  phonePacing(G, X, Slider, dpr);
  if (dpr >= 1.5) G.noAA = true;
  // Work has a 1 ms phone allowance on top. Do not delay arrivals or
  // furnishing the room the player is entering.
  Work.ms = 1;
  X.roomBudget = 3;
}

// Keep the selected sharpness and city detail intact. Reduce only the WebGL
// pixel budget during sustained slow play. Don't save a busy scene's temporary
// resolution as the player's preference. Stable 30 Hz displays need no cuts.
function phonePacing(G, X, Slider, dpr) {
  let slow = 0, fast = 0, cooldown = 0, scale = G.scaleBy;
  const reset = cap => {
    slow = fast = 0;
    if (G.maxDpr === cap) return;
    G.maxDpr = cap;
    X.resize?.();
  };
  X.autoTick = dt => {
    if (scale !== G.scaleBy || !Slider.get('auto')) {
      scale = G.scaleBy;
      cooldown = 3;
      reset(1.5);
      return;
    }
    if (!G.ready || G.menu || document.hidden || G.test || G.time < 3) {
      slow = fast = 0;
      return;
    }
    if (cooldown > 0) { cooldown -= dt; return; }
    const fps = G.stat.fps;
    slow = fps < 26 ? slow + dt : Math.max(0, slow - 2 * dt);
    fast = fps > 38 ? fast + dt : 0;
    // Do not undershoot an already low user setting or a low-DPI panel.
    const cap = Math.min(dpr, G.maxDpr);
    const floor = Math.min(1.5, Math.max(1, .8 / (G.scaleBy || 1)));
    if (slow >= 1.5 && cap > floor) {
      reset(Math.max(floor, cap - .25));
      cooldown = 2;
    } else if (fast >= 10 && cap < Math.min(1.5, dpr)) {
      reset(Math.min(1.5, cap + .25));
      cooldown = 3;
    }
  };
}
