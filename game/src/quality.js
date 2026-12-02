// Sunny Patch v6 — crop quality: what a harvest is worth depends on how
// well it was grown. Rich soil, a long watering streak and compost push a
// harvest from Normal to Gold to Perfect. The roll is deterministic per
// day and bed, so a harvest is never a surprise twice.

import { QUALITY } from './config.js';
import { rollFor } from './rng.js';

/** Quality score of a bed at harvest: soil stars + streak + compost. */
export function qualityScore(bed, streak) {
  let score = bed.stars;
  if (streak >= 5) score += 2;
  else if (streak >= 3) score += 1;
  if (bed.composted) score += 1;
  return score;
}

/** Quality tier of a harvest from a bed on a day. */
export function qualityForHarvest(day, bedIndex, bed, streak) {
  const score = qualityScore(bed, streak);
  // A small deterministic wobble keeps borderline beds interesting.
  const wobble = rollFor(day, `quality:${bedIndex}`) < 0.25 ? 1 : 0;
  const total = score + wobble;
  if (total >= QUALITY[2].minScore) return QUALITY[2];
  if (total >= QUALITY[1].minScore) return QUALITY[1];
  return QUALITY[0];
}
