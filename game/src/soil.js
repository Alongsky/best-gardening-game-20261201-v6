// Sunny Patch v6 — soil: moisture, fertility and crop rotation.
// A bed remembers what grew in it: plant the same family twice and the
// soil loses a star; rotate families and it recovers.

import { MOISTURE_MIN } from './config.js';

/** Growth factor from fertility stars: 0.5x at 0 stars up to 1.0x at 4. */
export function fertilityFactor(stars) {
  return 0.5 + 0.125 * Math.max(0, Math.min(4, stars));
}

/** Can this bed grow today? It needs moisture and a crop. */
export function canGrow(bed) {
  return bed.crop !== null && bed.moisture >= MOISTURE_MIN;
}

/** Water a bed: +amount moisture, capped at 100. Returns the gain. */
export function waterBed(bed, amount) {
  const before = bed.moisture;
  bed.moisture = Math.min(100, bed.moisture + amount);
  return bed.moisture - before;
}

/** Dry a bed overnight by `amount` (never below 0). */
export function dryBed(bed, amount) {
  bed.moisture = Math.max(0, bed.moisture - amount);
}

/** Soak a bed (rain / storm / snow): +amount moisture, capped at 100. */
export function soakBed(bed, amount) {
  bed.moisture = Math.min(100, bed.moisture + amount);
}

/**
 * Plant a crop in a bed: rotation applies first — same family as the last
 * crop here drains a star, a different family restores one.
 */
export function plantInBed(bed, cropId, family) {
  if (bed.lastFamily === family) {
    bed.stars = Math.max(0, bed.stars - 1);
  } else if (bed.lastFamily !== null) {
    bed.stars = Math.min(4, bed.stars + 1);
  }
  bed.lastFamily = family;
  bed.crop = cropId;
  bed.growth = 0;
  bed.composted = false;
  bed.pest = false;
  bed.bred = false;
  bed.pollinated = false;
}

/** Clear a bed after harvest (soil and rotation memory stay). */
export function clearBed(bed) {
  bed.crop = null;
  bed.growth = 0;
  bed.composted = false;
  bed.pest = false;
  bed.bred = false;
  bed.pollinated = false;
}

/** Feed fertiliser to a planted bed: +1 star and +20 growth now. */
export function feedFertiliser(bed) {
  bed.stars = Math.min(4, bed.stars + 1);
  bed.growth = Math.min(100, bed.growth + 20);
}
