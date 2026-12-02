// Sunny Patch v6 — progress: XP, levels and the daily harvest goal.
// Every level-up pays 20 coins. The daily goal names only crops the
// player can plant, so it is always finishable.

import { LEVEL_XP, XP } from './config.js';
import { rollFor, pickFor } from './rng.js';
import { CROPS } from './config.js';

/** Level for an XP total (LEVEL_XP holds the XP each level starts at). */
export function levelForXp(xp) {
  let level = 1;
  for (let l = 1; l < LEVEL_XP.length; l++) {
    if (xp >= LEVEL_XP[l]) level = l;
  }
  return level;
}

/** Add XP; on level-up, pay the coin bonus and log it. Returns levels gained. */
export function addXp(state, amount) {
  state.xp += amount;
  const level = levelForXp(state.xp);
  const gained = level - state.level;
  if (gained > 0) {
    state.level = level;
    state.coins += XP.levelCoin * gained;
    state.earnedToday += XP.levelCoin * gained;
    state.stats.earned += XP.levelCoin * gained;
  }
  return gained;
}

/** Today's harvest goal: harvest N of a plantable crop for coins. */
export function goalForDay(day) {
  const ids = Object.keys(CROPS);
  const crop = pickFor(day, `goal:crop`, ids);
  const n = 2 + Math.floor(rollFor(day, 'goal:n') * 3); // 2-4
  const reward = 15 + n * 5;
  return { crop, n, progress: 0, done: false, reward };
}

/** Record a harvest against the daily goal; pays on completion. */
export function goalOnHarvest(state, cropId, count) {
  const goal = state.goal;
  if (!goal || goal.done || goal.crop !== cropId) return false;
  goal.progress = Math.min(goal.n, goal.progress + count);
  if (goal.progress >= goal.n) {
    goal.done = true;
    state.coins += goal.reward;
    state.earnedToday += goal.reward;
    state.stats.earned += goal.reward;
    addXp(state, XP.quest);
    return true;
  }
  return false;
}
