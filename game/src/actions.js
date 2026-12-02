// Sunny Patch v6 — actions: everything the player can do, and the day
// cycle that ties the systems together. Every action logs what happened
// and updates quests, goals and the festival as it goes.

import {
  ALL_CROPS, CAN_TIERS, SEASON_DAYS, XP, MOISTURE_DECAY, HEATWAVE_DRY,
} from './config.js';
import { addLog, isRipe, stageOf } from './state.js';
import { plantInBed, clearBed, dryBed, soakBed } from './soil.js';
import { yieldOf, growAll } from './plants.js';
import { qualityForHarvest } from './quality.js';
import { sellPrice, honeyPrice } from './market.js';
import { weatherForDay, isHeatwave, WEATHER } from './weather.js';
import { forecastFrom } from './forecast.js';
import { questForDay, questEvent } from './quests.js';
import { goalForDay, goalOnHarvest, addXp } from './progress.js';
import { compostFromHarvest, makeFertiliser, feedBed } from './compost.js';
import { pestNight, squashPest } from './pests.js';
import { visitorStep } from './visitors.js';
import {
  waterWithCan, buyCanUpgrade, buySprinkler, buyScarecrow, sprinklerMorning,
} from './tools.js';
import { breedNight } from './breeding.js';
import { buyBeehive, beehiveMorning } from './beehive.js';
import { isFestivalDay, festivalGoal, festivalOnHarvest, FESTIVAL_REWARD } from './festival.js';

// ------------------------------------------------------------- day setup

/** Set up a fresh day: weather, soak, forecast, quest, goal, festival. */
export function startDay(state) {
  state.weather = weatherForDay(state.day);
  const soak = WEATHER[state.weather].soak;
  if (soak > 0) for (const bed of state.beds) soakBed(bed, soak);
  state.forecast = forecastFrom(state.day);
  state.quest = questForDay(state.day);
  state.goal = goalForDay(state.day);
  state.festival = isFestivalDay(state.day) ? festivalGoal() : null;
  state.wateredToday = 0;
  state.plantedToday = 0;
  state.harvestedToday = 0;
  state.earnedToday = 0;
  for (const bed of state.beds) {
    bed.bred = false;
    bed.pollinated = false;
  }
  const w = WEATHER[state.weather];
  addLog(state, `Day ${state.day} — ${w.emoji} ${w.label}${soak > 0 ? `, rain soaks the beds +${soak}` : ''}.`);
  if (isFestivalDay(state.day)) addLog(state, '🎉 Harvest Festival today! Harvest 6 crops for 60 coins + 30 XP!');
}

// ------------------------------------------------------------- planting

/** Plant the seed in hand into a bed. Returns a message or null. */
export function plantSeed(state, index) {
  const bed = state.beds[index];
  const hand = state.hand;
  if (hand.kind !== 'seed') return 'Select a seed packet first.';
  const cropId = hand.crop;
  const crop = ALL_CROPS[cropId];
  if (bed.crop) return 'That bed is already planted.';
  if ((state.seeds[cropId] ?? 0) < 1) return `No ${crop.name} seeds left — buy more.`;
  if (state.level < crop.unlockLevel) return `${crop.name} unlocks at level ${crop.unlockLevel}.`;
  state.seeds[cropId] -= 1;
  plantInBed(bed, cropId, crop.family);
  state.plantedToday += 1;
  state.stats.planted += 1;
  addXp(state, XP.plant);
  questEvent(state, 'plant', cropId, 1);
  addLog(state, `🌱 Planted ${crop.name} in bed ${index + 1}.`);
  return null;
}

/** Water with the can starting at a bed. Returns a message or null. */
export function waterAt(state, index) {
  const n = waterWithCan(state, index);
  if (n === 0) return 'Nothing to water there.';
  state.wateredToday += n;
  state.stats.watered += n;
  addXp(state, XP.water * n);
  questEvent(state, 'water', null, n);
  addLog(state, `💧 Watered ${n} bed${n > 1 ? 's' : ''} with the ${CAN_TIERS[state.canTier].name}.`);
  return null;
}

/** Harvest a ripe bed. Returns a message or null. */
export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed.crop) return 'Nothing grows here yet.';
  if (!isRipe(bed)) return `${ALL_CROPS[bed.crop].name} is ${['a seed', 'a sprout', 'growing', 'budding'][stageOf(bed)]} — not ripe yet.`;
  const cropId = bed.crop;
  const crop = ALL_CROPS[cropId];
  const quality = qualityForHarvest(state.day, index, bed, state.streak);
  const units = yieldOf(state, bed);
  const key = quality.name.toLowerCase();
  state.basket[cropId] = state.basket[cropId] ?? { normal: 0, gold: 0, perfect: 0 };
  state.basket[cropId][key] += units;
  compostFromHarvest(state, units);
  clearBed(bed);
  state.harvestedToday += units;
  state.stats.harvested += units;
  addXp(state, XP.harvest);
  addLog(state, `🧺 Harvested ${units}x ${quality.stars}${crop.name} (${quality.name}) from bed ${index + 1}.`);
  if (goalOnHarvest(state, cropId, units)) addLog(state, `🎯 Daily goal done! +${state.goal.reward} coins.`);
  if (questEvent(state, 'harvest', cropId, units)) addLog(state, `🤝 Quest done! +${state.quest.reward} coins + ${XP.quest} XP.`);
  if (festivalOnHarvest(state, units)) {
    addXp(state, FESTIVAL_REWARD.xp);
    addLog(state, `🎉 Festival goal done! +${FESTIVAL_REWARD.coins} coins + ${FESTIVAL_REWARD.xp} XP.`);
  }
  return null;
}

/**
 * Click a bed: pests first, then harvest when ripe, then plant or water
 * by what the hand holds. Returns a message or null.
 */
export function clickBed(state, index) {
  const bed = state.beds[index];
  if (bed.pest) {
    squashPest(bed);
    addLog(state, `🐛 Squashed the bug on bed ${index + 1}!`);
    return null;
  }
  if (isRipe(bed)) return harvestBed(state, index);
  if (state.hand.kind === 'seed') return plantSeed(state, index);
  if (state.hand.kind === 'fert') {
    if (!bed.crop) return 'Fertiliser feeds a planted bed.';
    if (!feedBed(state, bed)) return 'No fertiliser — brew 3 compost into 1.';
    addLog(state, `🌿 Fed fertiliser to bed ${index + 1}: +1 star, +20 growth.`);
    return null;
  }
  return waterAt(state, index);
}

// ------------------------------------------------------------- buying

/** Buy one seed of a crop. Returns a message or null. */
export function buySeed(state, cropId) {
  const crop = ALL_CROPS[cropId];
  if (crop.seedCost <= 0) return `${crop.name} seeds cannot be bought — breed them!`;
  if (state.level < crop.unlockLevel) return `${crop.name} unlocks at level ${crop.unlockLevel}.`;
  if (state.coins < crop.seedCost) return `Need ${crop.seedCost} coins for ${crop.name} seeds.`;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  addLog(state, `🛒 Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return null;
}

/** Sell every unit of one crop+quality. Returns coins earned. */
export function sellCrop(state, cropId, qualityName) {
  const entry = state.basket[cropId];
  if (!entry || entry[qualityName] <= 0) return 0;
  const mult = qualityName === 'perfect' ? 3 : qualityName === 'gold' ? 2 : 1;
  const each = Math.max(1, Math.round(sellPrice(state.day, cropId, mult)));
  const total = each * entry[qualityName];
  entry[qualityName] = 0;
  state.coins += total;
  state.earnedToday += total;
  state.stats.earned += total;
  questEvent(state, 'earn', null, 0);
  addLog(state, `💰 Sold ${ALL_CROPS[cropId].name} (${qualityName}) for ${total} coins.`);
  return total;
}

/** Sell the whole basket and all honey. Returns coins earned. */
export function sellAll(state) {
  let total = 0;
  for (const cropId of Object.keys(state.basket)) {
    for (const q of ['normal', 'gold', 'perfect']) total += sellCrop(state, cropId, q);
  }
  if (state.honey > 0) total += sellHoney(state);
  if (total === 0) addLog(state, 'Basket is empty — nothing to sell.');
  return total;
}

/** Sell all honey jars. Returns coins earned. */
export function sellHoney(state) {
  if (state.honey <= 0) return 0;
  const each = Math.max(1, Math.round(honeyPrice(state.day)));
  const total = each * state.honey;
  state.honey = 0;
  state.coins += total;
  state.earnedToday += total;
  state.stats.earned += total;
  questEvent(state, 'earn', null, 0);
  addLog(state, `🍯 Sold honey for ${total} coins.`);
  return total;
}

// ------------------------------------------------------------- shop wrappers

export function shopCanUpgrade(state) {
  if (!buyCanUpgrade(state)) return 'Not enough coins, or the can is maxed.';
  addLog(state, `🔧 Upgraded to the ${CAN_TIERS[state.canTier].name}!`);
  return null;
}

export function shopSprinkler(state) {
  if (!buySprinkler(state)) return 'Need 150 coins, or you own it already.';
  addLog(state, '💦 Sprinkler installed — it waters every bed each morning!');
  return null;
}

export function shopScarecrow(state) {
  if (!buyScarecrow(state)) return 'Need 40 coins, or you own it already.';
  addLog(state, '🧑‍🌾 Scarecrow up — birds stay away from ripe crops!');
  return null;
}

export function shopBeehive(state) {
  if (!buyBeehive(state)) return 'Need 80 coins, or you own it already.';
  addLog(state, '🐝 Beehive built — bees pollinate beds and make honey!');
  return null;
}

export function shopBrewFertiliser(state) {
  if (!makeFertiliser(state)) return 'Need 3 compost to brew fertiliser.';
  addLog(state, '🌿 Brewed 1 fertiliser from 3 compost.');
  return null;
}

// ------------------------------------------------------------- the day cycle

/** End the day: growth, pests, drying, then the next morning. */
export function nextDay(state) {
  if (state.over) return;
  // The day just played: crops grow, pests eat, soil dries.
  growAll(state);
  const infested = pestNight(state);
  const extraDry = isHeatwave(state.day) ? HEATWAVE_DRY : 0;
  for (const bed of state.beds) dryBed(bed, MOISTURE_DECAY + extraDry);
  if (infested.length > 0) addLog(state, `🐛 Bugs moved into bed${infested.length > 1 ? 's' : ''} ${infested.map((i) => i + 1).join(', ')} — click them away!`);
  if (extraDry > 0) addLog(state, '🥵 Heatwave dried the soil extra overnight.');
  // Watering streak: water at least once a day to keep it.
  if (state.wateredToday > 0) {
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
  } else {
    state.streak = 0;
  }
  state.day += 1;
  if (state.day > SEASON_DAYS) {
    state.over = true;
    addLog(state, `🏁 Season over! ${state.stats.harvested} crops harvested, ${state.stats.earned} coins earned, ${state.stats.bred} hybrids bred.`);
    return;
  }
  startDay(state);
  if (state.sprinkler) {
    sprinklerMorning(state);
    addLog(state, '💦 Sprinkler watered every bed (+35).');
  }
  const bees = beehiveMorning(state);
  if (bees.pollinated.length > 0) addLog(state, `🐝 Bees pollinated bed${bees.pollinated.length > 1 ? 's' : ''} ${bees.pollinated.map((i) => i + 1).join(', ')} (+8 growth).`);
  if (bees.honeyMade) addLog(state, '🍯 The hive made a jar of honey!');
  const bred = breedNight(state);
  for (const b of bred) addLog(state, `✿ Cross-pollination! A ${ALL_CROPS[b.hybrid].name} seed landed in your pouch.`);
  const visit = visitorStep(state);
  if (visit) addLog(state, visit);
}
