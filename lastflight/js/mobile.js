// Only Last Flight Out opts in. Keep text and touch targets at the browser's
// native resolution. The 3D canvas has a separate pixel and work budget.
export function phoneGraphics(G, X, Slider, Work, ua, dpr) {
  if (!/iPhone|iPad|Android/i.test(ua)) return;
  // MSAA is fixed when WebGL creates the context, so apply this at startup.
  const light = Slider.add({ id: 'lfLight', group: 'Power',
    name: 'Lighter phone graphics (restart)', min: 0, max: 1, step: 1, value: 1 });
  if (!light) return;
  G.maxDpr = 1.5;
  if (dpr >= 1.5) G.noAA = true;
  // Work has a 1 ms phone allowance on top. Do not delay arrivals or
  // furnishing the room the player is entering.
  Work.ms = 1;
  X.roomBudget = 3;
}
