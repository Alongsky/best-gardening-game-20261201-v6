// Sunny Patch v6 — market: daily fluctuating prices and the 2x favourite.
// Prices move every day, so selling is a decision: hold a harvest for a
// better day, or sell now. Honey rides its own smaller swing.

import { rollFor } from './rng.js';
import { ALL_CROPS, HONEY } from './config.js';

/** Daily price multiplier for a crop: 0.7 - 1.4, deterministic per day. */
export function priceMult(day, cropId) {
  return 0.7 + rollFor(day, `price:${cropId}`) * 0.7;
}

/** The day's favourite crop: sells at double. */
export function favouriteCrop(day) {
  const ids = Object.keys(ALL_CROPS).filter((id) => ALL_CROPS[id].seedCost > 0);
  const idx = Math.floor(rollFor(day, 'favourite') * ids.length) % ids.length;
  return ids[idx];
}

/** Honey's daily multiplier: 0.8 - 1.3. */
export function honeyMult(day) {
  return 0.8 + rollFor(day, 'price:honey') * 0.5;
}

/** Sell price of one crop of a quality on a day (before rounding). */
export function sellPrice(day, cropId, qualityMult) {
  const fav = favouriteCrop(day) === cropId ? 2 : 1;
  return ALL_CROPS[cropId].basePrice * priceMult(day, cropId) * qualityMult * fav;
}

/** Sell price of one jar of honey on a day. */
export function honeyPrice(day) {
  return HONEY.basePrice * honeyMult(day);
}

/** Market rows for the stall: every crop with today's price (Normal). */
export function marketRows(day) {
  const fav = favouriteCrop(day);
  return Object.keys(ALL_CROPS).map((id) => ({
    id,
    name: ALL_CROPS[id].name,
    price: Math.max(1, Math.round(sellPrice(day, id, 1))),
    favourite: id === fav,
  }));
}
