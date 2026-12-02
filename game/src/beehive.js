// Sunny Patch v6 — beehive: bees work the garden for you.
// A hive costs 80 coins. Each morning the bees pollinate up to three
// planted beds (+8 growth each) and make the garden's flowers cross
// more often. Every third day the hive yields a jar of honey to sell.

import { SHOP, BEE_POLLINATE_BEDS, BEE_POLLINATE_GROWTH, HONEY } from './config.js';
import { shuffleFor } from './rng.js';

/** Buy the beehive. Returns true when bought. */
export function buyBeehive(state) {
  if (state.beehive || state.coins < SHOP.beehive) return false;
  state.coins -= SHOP.beehive;
  state.beehive = true;
  state.hiveDays = 0;
  return true;
}

/**
 * Beehive morning: pollinate beds and maybe make honey.
 * Returns { pollinated: [bedIndex], honeyMade: bool }.
 */
export function beehiveMorning(state) {
  const result = { pollinated: [], honeyMade: false };
  if (!state.beehive) return result;
  state.hiveDays += 1;
  const planted = state.beds.map((b, i) => i).filter((i) => state.beds[i].crop);
  const picked = shuffleFor(state.day, 'bees', planted).slice(0, BEE_POLLINATE_BEDS);
  for (const i of picked) {
    state.beds[i].growth = Math.min(100, state.beds[i].growth + BEE_POLLINATE_GROWTH);
    state.beds[i].pollinated = true;
    result.pollinated.push(i);
  }
  if (state.hiveDays % HONEY.daysPerJar === 0) {
    state.honey += 1;
    state.stats.honeyMade += 1;
    result.honeyMade = true;
  }
  return result;
}
