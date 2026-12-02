// Sunny Patch v6 — pests: bugs that move in overnight and eat growth.
// A pest eats 15 growth a night until the player clicks it away. Only
// planted beds catch them, and never more than a couple at once.

import { rollFor } from './rng.js';

/** Overnight pest step: maybe infest beds, then hungry pests eat growth. */
export function pestNight(state) {
  const planted = state.beds.map((b, i) => i).filter((i) => state.beds[i].crop);
  if (planted.length === 0) return [];
  const infested = [];
  // At most two new pests a night, each a 20% roll per planted bed.
  for (const i of planted) {
    if (infested.length >= 2) break;
    if (!state.beds[i].pest && rollFor(state.day, `pest:${i}`) < 0.2) {
      state.beds[i].pest = true;
      infested.push(i);
    }
  }
  // Every pest eats 15 growth from its bed.
  for (const bed of state.beds) {
    if (bed.pest && bed.crop) bed.growth = Math.max(0, bed.growth - 15);
  }
  return infested;
}

/** Click a pest away. Returns true when a pest was there. */
export function squashPest(bed) {
  if (!bed.pest) return false;
  bed.pest = false;
  return true;
}
