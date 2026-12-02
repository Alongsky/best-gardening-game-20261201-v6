// Sunny Patch v6 — festival: day 14 is the Harvest Festival, the last
// day of Summer. A special goal (harvest 6 crops before nightfall) pays
// 60 coins and 30 XP, and the garden flies bunting all day.

import { FESTIVAL_DAY } from './config.js';

/** Festival reward: coins + XP. */
export const FESTIVAL_REWARD = { coins: 60, xp: 30, harvests: 6 };

/** Is today the festival? */
export function isFestivalDay(day) {
  return day === FESTIVAL_DAY;
}

/** The festival goal object for the day (null on other days). */
export function festivalGoal() {
  return { n: FESTIVAL_REWARD.harvests, progress: 0, done: false, reward: FESTIVAL_REWARD.coins };
}

/** Record festival harvests; pays when the goal completes. Returns true on completion. */
export function festivalOnHarvest(state, count) {
  const f = state.festival;
  if (!f || f.done) return false;
  f.progress = Math.min(f.n, f.progress + count);
  if (f.progress >= f.n) {
    f.done = true;
    state.coins += FESTIVAL_REWARD.coins;
    state.earnedToday += FESTIVAL_REWARD.coins;
    state.stats.earned += FESTIVAL_REWARD.coins;
    return true;
  }
  return false;
}
