// Sunny Patch v6 — game state: what a fresh game holds, and bed helpers.
// Pure data: no DOM here, so Node can load and test it directly.

import { BED_COUNT, START_COINS, START_SEEDS } from './config.js';

/** One empty bed. */
export function emptyBed() {
  return {
    crop: null, // crop id, or null when empty
    growth: 0, // 0-100; ripe at 100
    moisture: 50, // 0-100; growth needs >= 25
    stars: 3, // soil fertility 0-4
    composted: false, // fed compost this planting
    lastFamily: null, // family of the previous crop here (rotation)
    pest: false, // a bug is eating this bed
    bred: false, // this bed already bred today
    pollinated: false, // bees boosted this bed today
  };
}

/** A brand-new game: day 1 of Spring, starter coins and seeds. */
export function newGame() {
  return {
    day: 1,
    coins: START_COINS,
    xp: 0,
    level: 1,
    streak: 0, // consecutive days with at least one watering
    bestStreak: 0,
    seeds: { ...START_SEEDS },
    // basket[cropId] = { normal, gold, perfect } counts of harvested crops
    basket: {},
    honey: 0, // jars of honey in the harvest inventory
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    canTier: 0, // 0 Tin, 1 Brass, 2 Golden
    sprinkler: false,
    scarecrow: false,
    beehive: false,
    hiveDays: 0, // days the hive has been kept
    compost: 0, // compost in the bin
    fertiliser: 0, // fertiliser ready to feed a bed
    quest: null, // today's neighbour quest
    goal: null, // today's harvest goal
    festival: null, // festival goal on day 14, else null
    log: ['Welcome to Sunny Patch! Plant seeds, water them, harvest.'],
    weather: 'sunny', // today's weather kind
    forecast: [], // next 3 days: [{ day, kind }]
    hand: { kind: 'can' }, // what the player holds: {kind:'can'} or {kind:'seed', crop}
    wateredToday: 0, // beds watered today (streak + quests)
    plantedToday: 0,
    harvestedToday: 0,
    earnedToday: 0, // coins earned today (quests)
    selectedBed: -1, // bed highlighted by hover/click, -1 none
    over: false, // season finished (day 28 ended)
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, bred: 0, honeyMade: 0 },
  };
}

/** Growth stage of a bed: 0 seed .. 4 ripe. */
export function stageOf(bed) {
  if (!bed.crop) return -1;
  return Math.min(4, Math.floor(bed.growth / 20));
}

/** Is this bed ripe and ready to harvest? */
export function isRipe(bed) {
  return bed.crop !== null && bed.growth >= 100;
}

/** Is this bed planted at all? */
export function isPlanted(bed) {
  return bed.crop !== null;
}

/** Count of ripe beds. */
export function ripeCount(state) {
  return state.beds.filter(isRipe).length;
}

/** Count of planted beds. */
export function plantedCount(state) {
  return state.beds.filter(isPlanted).length;
}

/** Total crops in the basket (all qualities). */
export function basketCount(state) {
  let n = 0;
  for (const entry of Object.values(state.basket)) n += entry.normal + entry.gold + entry.perfect;
  return n;
}

/** Add a line to the game log (newest first, capped). */
export function addLog(state, line) {
  state.log.unshift(line);
  if (state.log.length > 6) state.log.length = 6;
}
