// Sunny Patch v6 — tools: the watering can and the sprinkler.
// Tin waters 1 bed, Brass 3 in a row, Golden 5. The sprinkler waters
// every bed each morning on its own. Upgrades are bought with coins.

import { CAN_TIERS, SHOP, BED_COLS } from './config.js';
import { waterBed } from './soil.js';

/** The player's current can tier. */
export function canTier(state) {
  return CAN_TIERS[state.canTier];
}

/** Is the can already at its best tier? */
export function canMaxed(state) {
  return state.canTier >= CAN_TIERS.length - 1;
}

/** Cost of the next can upgrade (0 when maxed). */
export function nextCanCost(state) {
  return canMaxed(state) ? 0 : CAN_TIERS[state.canTier + 1].cost;
}

/** Buy the next can upgrade. Returns true when bought. */
export function buyCanUpgrade(state) {
  if (canMaxed(state)) return false;
  const cost = nextCanCost(state);
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.canTier += 1;
  return true;
}

/** Buy the sprinkler. Returns true when bought. */
export function buySprinkler(state) {
  if (state.sprinkler || state.coins < SHOP.sprinkler) return false;
  state.coins -= SHOP.sprinkler;
  state.sprinkler = true;
  return true;
}

/** Buy the scarecrow. Returns true when bought. */
export function buyScarecrow(state) {
  if (state.scarecrow || state.coins < SHOP.scarecrow) return false;
  state.coins -= SHOP.scarecrow;
  state.scarecrow = true;
  return true;
}

/**
 * Water with the can, starting at bed `start`: the can's reach runs along
 * the row from there. Returns how many beds were watered.
 */
export function waterWithCan(state, start) {
  const tier = canTier(state);
  const row = Math.floor(start / BED_COLS);
  const col = start % BED_COLS;
  let watered = 0;
  for (let k = 0; k < tier.reach; k++) {
    const idx = row * BED_COLS + col + k;
    if (idx >= row * BED_COLS + BED_COLS) break;
    waterBed(state.beds[idx], tier.water);
    watered += 1;
  }
  return watered;
}

/** Sprinkler morning: every bed gets +35 moisture. */
export function sprinklerMorning(state) {
  if (!state.sprinkler) return 0;
  for (const bed of state.beds) waterBed(bed, 35);
  return state.beds.length;
}
