// Calendar skips can stop at midnight, before a shift or at an appointment.
// Charge once for each date left behind, even if the last stop is after breakfast.
import { mine, opt } from './state.js';
import { homeOf } from './homes.js';
import { pay } from './money.js';

export function mealsBetween(who, fromDay, toDay, total, hungry) {
  const cost = Math.round((homeOf(who) ? 10 : 7) * opt('prices', 100)) / 100;
  for (let day = fromDay; day < toDay; day++) {
    if (pay(who, cost, 'Food')) {
      total.food = Math.round((total.food + cost) * 100) / 100;
      hungry = 0;
    } else hungry++;
  }
  return hungry;
}

// Leave time for a commitment even when a shift would run past it.
const automatic = new Set(['payday', 'bills', 'taxform', 'delivery', 'printed']);
export const booked = (who, from, till) => {
  const m = mine(who);
  // The advance warning leaves plans when it rings. The person is still
  // waiting until the meeting is completed, cancelled or missed.
  const waiting = Object.values(m.meets || {}).find(q => !q.over && !q.busy && q.when - 30 <= from && q.when + 55 > from);
  return waiting || m.plans.find(p => p.title && !automatic.has(p.k) && p.t > from && p.t < till) || null;
};
export const wakeBy = time => Math.min(Math.floor(time / 1440) * 1440 + 480, time - 60);
