// Sunny Patch v6 — breeding: cross-pollination makes new varieties.
// Two different crops growing side by side, both at least budding, can
// cross overnight and drop a hybrid seed in the pouch: strawberry x
// blueberry gives Sunberry, pumpkin x corn gives Pumpcorn, carrot x
// sunflower gives Sunroot. A beehive doubles the odds.

import { BREED_CHANCE, BREED_BEE_BONUS, BREED_RECIPES, BED_COLS } from './config.js';
import { ALL_CROPS } from './config.js';
import { rollFor } from './rng.js';
import { stageOf } from './state.js';

/** Orthogonal neighbours of a bed index (up/down/left/right). */
export function neighboursOf(index) {
  const row = Math.floor(index / BED_COLS);
  const col = index % BED_COLS;
  const out = [];
  if (col > 0) out.push(index - 1);
  if (col < BED_COLS - 1) out.push(index + 1);
  if (row > 0) out.push(index - BED_COLS);
  if (row < 2) out.push(index + BED_COLS);
  return out;
}

/** Hybrid id for two crop ids, or null when the pair cannot cross.
 *  The recipe table is the authority: a pair breeds only when the two
 *  crops differ and their sorted pair names a hybrid (strawberry and
 *  blueberry share the berry family and still cross). */
export function hybridForPair(a, b) {
  if (a === b) return null;
  if (ALL_CROPS[a].family === 'hybrid' || ALL_CROPS[b].family === 'hybrid') return null;
  const key = [a, b].sort().join('+');
  return BREED_RECIPES[key] ?? null;
}

/**
 * Overnight breeding step: every ripe-adjacent pair rolls its chance.
 * Returns the hybrid seeds gained, as [{ bed, hybrid }].
 */
export function breedNight(state) {
  const chance = BREED_CHANCE + (state.beehive ? BREED_BEE_BONUS : 0);
  const gained = [];
  const seenPairs = new Set();
  state.beds.forEach((bed, i) => {
    if (!bed.crop || stageOf(bed) < 3 || bed.bred) return;
    for (const j of neighboursOf(i)) {
      const other = state.beds[j];
      if (!other.crop || stageOf(other) < 3) continue;
      const pairKey = [i, j].sort().join('-');
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);
      const hybrid = hybridForPair(bed.crop, other.crop);
      if (!hybrid) continue;
      if (rollFor(state.day, `breed:${pairKey}`) < chance) {
        state.seeds[hybrid] = (state.seeds[hybrid] ?? 0) + 1;
        state.stats.bred += 1;
        bed.bred = true;
        other.bred = true;
        gained.push({ bed: i, hybrid });
      }
    }
  });
  return gained;
}
