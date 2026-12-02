// Sunny Patch v6 — plants: how much a crop grows in a day.
// Growth needs moisture, then stacks: favourite season 1.5x, compost
// 1.5x, fertility 0.5-1.0x, watering streak up to +25%, heatwave +10%.
// Winter stops every crop but the hardy ones; a pest eats growth nightly.

import { ALL_CROPS, inFavSeason, seasonOf, STREAK_MAX, STREAK_STEP } from './config.js';
import { fertilityFactor, canGrow } from './soil.js';
import { weatherForDay, WEATHER } from './weather.js';

/** Growth points a bed gains in one day (0 when it cannot grow). */
export function growthPerDay(state, bed) {
  if (!canGrow(bed)) return 0;
  const crop = ALL_CROPS[bed.crop];
  const season = seasonOf(state.day).name;
  if (season === 'Winter' && !crop.hardy) return 0;
  let gain = 100 / crop.growDays;
  if (inFavSeason(bed.crop, state.day)) gain *= 1.5;
  if (bed.composted) gain *= 1.5;
  gain *= fertilityFactor(bed.stars);
  gain *= 1 + Math.min(STREAK_MAX, state.streak * STREAK_STEP);
  gain *= WEATHER[weatherForDay(state.day)].growthMult;
  return gain;
}

/** Yield of a harvest: 1, +1 when in favourite season, +1 when composted. */
export function yieldOf(state, bed) {
  let n = 1;
  if (inFavSeason(bed.crop, state.day)) n += 1;
  if (bed.composted) n += 1;
  return n;
}

/** Apply one day of growth to every bed; returns beds that ripened. */
export function growAll(state) {
  const ripened = [];
  state.beds.forEach((bed, i) => {
    if (!bed.crop) return;
    const before = bed.growth;
    bed.growth = Math.min(100, bed.growth + growthPerDay(state, bed));
    if (before < 100 && bed.growth >= 100) ripened.push(i);
  });
  return ripened;
}
