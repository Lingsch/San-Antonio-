// Art 15: shield-side guard and anticipation layered onto the existing humanoid gait and sword attacks.
export function usesGiltGuard(e, enabled) {
  return enabled && e.mk === 'giltshield' && e.model.kind === 'human' &&
    e.model.gear?.weapon?.type === 'sword' && !!e.model.gear.shield &&
    !!e.ai?.tgt && !e.ai.tgt.dead && !e.dead && !e.yielded && !(e.stun > 0) && !e.asleep &&
    (!e.act || ['slash1', 'slash2', 'thrust', 'slam'].includes(e.act.name));
}

function smooth(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function blend(from, to, weight) {
  return from.map((value, i) => value + (to[i] - value) * weight);
}

export function poseGiltGuard(T, act) {
  const contact = act?.h ?? 0.55;
  const phase = act ? act.u / contact : 0;
  const heavy = act?.name === 'slam';
  // Lift the shield on approach. Clear the authored sword pose by contact,
  // and restore the guard as the original follow-through finishes.
  const guard = act ? 1 - smooth((phase - 0.30) / 0.67)
    + smooth((act.u - contact) / (1 - contact)) : 1;
  T.armL = blend(T.armL, [-1.12, 0.02, -0.23], guard);
  T.foreL = blend(T.foreL, [-0.90, 0, 0], guard);
  if (!act) {
    T.armR = blend(T.armR, [-0.50, -0.10, -0.18], 0.72);
    T.foreR = blend(T.foreR, [-0.72, 0, 0], 0.75);
    T.spine = blend(T.spine, [0.09, -0.18, 0.035], 0.62);
    return;
  }
  // The overhead tell has a sustained crest. Light cuts have a shorter shoulder turn.
  const gather = smooth(phase / (heavy ? 0.32 : 0.45)) *
    (1 - smooth((phase - (heavy ? 0.60 : 0.48)) / (heavy ? 0.40 : 0.52)));
  const side = act.name === 'slash2' ? -1 : 1;
  T.spine = blend(T.spine, [heavy ? -0.17 : 0.06, 0.34 * side, -0.07 * side], gather);
  if (heavy) {
    T.armR = blend(T.armR, [-2.55, -0.17, -0.42], gather);
    T.foreR = blend(T.foreR, [-1.05, 0.03, 0], gather);
  }
}
