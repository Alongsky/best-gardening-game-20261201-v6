// Sunny Patch v6 — compost: the bin fills with every harvest, and three
// compost brews one fertiliser. Feed fertiliser to a planted bed for
// +1 fertility star and +20 growth right away.

import { COMPOST_PER_FERTILISER } from './config.js';
import { feedFertiliser } from './soil.js';

/** A harvest leaves compost behind. */
export function compostFromHarvest(state, count = 1) {
  state.compost += count;
}

/** Brew fertiliser from the bin. Returns true when a jar was brewed. */
export function makeFertiliser(state) {
  if (state.compost < COMPOST_PER_FERTILISER) return false;
  state.compost -= COMPOST_PER_FERTILISER;
  state.fertiliser += 1;
  return true;
}

/** Feed one fertiliser to a planted bed. Returns true when fed. */
export function feedBed(state, bed) {
  if (state.fertiliser < 1 || !bed.crop) return false;
  state.fertiliser -= 1;
  bed.composted = true;
  feedFertiliser(bed);
  return true;
}
