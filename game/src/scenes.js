// Sunny Patch v6 — scenes: fixed game states for the four screenshots.
// Each scene builds a real state through the same constructors the game
// uses, then sets its fields directly, so every screenshot is a render
// of the actual game code at a chosen moment.

import { newGame, addLog } from './state.js';
import { plantInBed } from './soil.js';
import { ALL_CROPS } from './config.js';
import { startDay } from './actions.js';
import { goalForDay } from './progress.js';
import { questForDay } from './quests.js';

/** Plant a crop in a bed at a growth/moisture, for a scene. */
function setBed(state, i, crop, growth, moisture, stars = 3, pest = false) {
  const bed = state.beds[i];
  plantInBed(bed, crop, ALL_CROPS[crop].family);
  bed.growth = growth;
  bed.moisture = moisture;
  bed.stars = stars;
  bed.pest = pest;
}

/** Common scene setup: fresh state, day, coins, level, then startDay. */
function baseScene(day, coins, level, xp) {
  const state = newGame();
  state.day = day;
  state.coins = coins;
  state.level = level;
  state.xp = xp;
  startDay(state);
  return state;
}

/** Cover: summer day 11, beds at all 5 stages, Brass can in hand, a
 *  basket with Gold + Perfect crops, beehive + honey, rain forecast. */
export function coverScene() {
  const s = baseScene(11, 142, 3, 120);
  s.canTier = 1;
  s.sprinkler = true;
  s.scarecrow = true;
  s.beehive = true;
  s.hiveDays = 6;
  s.honey = 2;
  s.compost = 5;
  s.fertiliser = 1;
  s.streak = 6;
  s.bestStreak = 6;
  setBed(s, 0, 'lettuce', 100, 55, 4); // ripe
  setBed(s, 1, 'strawberry', 62, 70, 3); // budding
  setBed(s, 2, 'blueberry', 41, 45, 3); // growing
  setBed(s, 3, 'carrot', 18, 80, 2); // sprout
  setBed(s, 4, 'tomato', 85, 60, 4); // budding
  setBed(s, 5, 'sunflower', 2, 35, 3); // seed
  setBed(s, 6, 'corn', 68, 15, 3); // budding, dry — the can waters here
  setBed(s, 7, 'pumpkin', 100, 50, 4, true); // ripe + pest
  setBed(s, 8, 'sunberry', 44, 65, 4); // growing hybrid
  setBed(s, 9, 'pumpcorn', 78, 55, 3); // budding hybrid
  setBed(s, 10, 'lettuce', 24, 90, 3); // sprout
  setBed(s, 11, 'tomato', 100, 48, 4); // ripe
  s.beds[8].bred = true;
  s.beds[8].pollinated = true;
  s.basket = {
    tomato: { normal: 1, gold: 0, perfect: 2 },
    corn: { normal: 0, gold: 3, perfect: 0 },
    pumpkin: { normal: 2, gold: 0, perfect: 0 },
    strawberry: { normal: 0, gold: 1, perfect: 0 },
  };
  s.seeds = { lettuce: 3, strawberry: 2, carrot: 2, tomato: 2, sunflower: 1, corn: 1, pumpkin: 1, blueberry: 1, sunberry: 1, pumpcorn: 0, sunroot: 0 };
  s.quest = { kind: 'harvest', crop: 'pumpkin', n: 4, progress: 1, done: false, reward: 40, text: '🧺 Harvest 4 Pumpkin' };
  s.goal = { crop: 'tomato', n: 3, progress: 1, done: false, reward: 30 };
  s.hand = { kind: 'can' };
  s.selectedBed = 6;
  s.log = [
    '✿ Cross-pollination! A Sunberry seed landed in your pouch.',
    '🐝 Bees pollinated beds 2, 9 (+8 growth).',
    'Day 11 — ☀️ Sunny.',
  ];
  return s;
}

/** Plant: spring day 2, seed-stage beds, tomato seeds in hand, blueberry
 *  still locked at level 1. */
export function plantScene() {
  const s = baseScene(2, 36, 1, 8);
  setBed(s, 0, 'tomato', 4, 60, 3);
  setBed(s, 1, 'lettuce', 8, 55, 3);
  s.seeds = { lettuce: 3, strawberry: 2, carrot: 2, tomato: 3, sunflower: 1, corn: 1, pumpkin: 0, blueberry: 0 };
  s.quest = { kind: 'plant', crop: 'carrot', n: 3, progress: 0, done: false, reward: 35, text: '🌱 Plant 3 Carrot' };
  s.goal = { crop: 'lettuce', n: 2, progress: 0, done: false, reward: 25 };
  s.hand = { kind: 'seed', crop: 'tomato' };
  s.selectedBed = 4;
  s.log = [
    '🌱 Planted Lettuce in bed 2.',
    '🌱 Planted Tomato in bed 1.',
    'Day 2 — ☀️ Sunny.',
  ];
  return s;
}

/** Harvest: summer day 12, twelve ripe beds glowing, full basket,
 *  Golden Can, sprinkler, scarecrow, 6-day streak, festival tomorrow. */
export function harvestScene() {
  const s = baseScene(12, 210, 4, 210);
  s.canTier = 2;
  s.sprinkler = true;
  s.scarecrow = true;
  s.beehive = true;
  s.hiveDays = 9;
  s.honey = 3;
  s.compost = 8;
  s.fertiliser = 2;
  s.streak = 6;
  s.bestStreak = 6;
  const crops = ['tomato', 'corn', 'pumpkin', 'strawberry', 'sunberry', 'carrot', 'sunflower', 'pumpcorn', 'lettuce', 'blueberry', 'tomato', 'sunroot'];
  crops.forEach((c, i) => setBed(s, i, c, 100, 45 + (i % 4) * 12, 3 + (i % 2)));
  s.basket = {
    tomato: { normal: 2, gold: 1, perfect: 2 },
    corn: { normal: 1, gold: 2, perfect: 0 },
    pumpkin: { normal: 0, gold: 1, perfect: 1 },
    strawberry: { normal: 3, gold: 0, perfect: 0 },
    sunberry: { normal: 0, gold: 0, perfect: 1 },
  };
  s.seeds = { lettuce: 2, strawberry: 1, carrot: 2, tomato: 1, sunflower: 2, corn: 0, pumpkin: 1, blueberry: 1, sunberry: 2, pumpcorn: 1, sunroot: 1 };
  s.quest = { kind: 'harvest', crop: 'corn', n: 4, progress: 4, done: true, reward: 40, text: '🧺 Harvest 4 Corn' };
  s.goal = { crop: 'pumpkin', n: 2, progress: 2, done: true, reward: 25 };
  s.hand = { kind: 'can' };
  s.selectedBed = 0;
  s.log = [
    '🎯 Daily goal done! +25 coins.',
    '🤝 Quest done! +40 coins + 10 XP.',
    'Day 12 — 🥵 Heatwave. Festival in 2 days!',
  ];
  return s;
}

/** Autumn: day 20, rain falling, pumpkins, soaked soils, a pest on a
 *  ripe pumpkin bed, a bird in the log. */
export function autumnScene() {
  const s = baseScene(20, 96, 3, 130);
  s.canTier = 1;
  s.sprinkler = false;
  s.scarecrow = false;
  s.beehive = true;
  s.hiveDays = 4;
  s.honey = 1;
  s.compost = 4;
  s.fertiliser = 0;
  s.streak = 2;
  s.weather = 'rain';
  setBed(s, 0, 'pumpkin', 100, 98, 4, true);
  setBed(s, 1, 'pumpkin', 72, 95, 3);
  setBed(s, 2, 'carrot', 88, 100, 4);
  setBed(s, 3, 'sunroot', 61, 96, 3);
  setBed(s, 4, 'carrot', 100, 97, 3);
  setBed(s, 5, 'pumpkin', 45, 99, 2);
  setBed(s, 6, 'lettuce', 30, 94, 2);
  setBed(s, 7, 'sunflower', 55, 96, 3);
  s.basket = {
    pumpkin: { normal: 1, gold: 1, perfect: 0 },
    carrot: { normal: 2, gold: 0, perfect: 0 },
  };
  s.seeds = { lettuce: 2, strawberry: 1, carrot: 3, tomato: 1, sunflower: 1, corn: 0, pumpkin: 2, blueberry: 0, sunberry: 0, pumpcorn: 0, sunroot: 1 };
  s.quest = { kind: 'water', crop: null, n: 5, progress: 0, done: false, reward: 35, text: '💧 Water 5 beds' };
  s.goal = { crop: 'carrot', n: 3, progress: 1, done: false, reward: 30 };
  s.hand = { kind: 'can' };
  s.selectedBed = 2;
  s.log = [
    '🐦 A bird visited — nothing ripe to steal.',
    '🐛 Bugs moved into bed 1 — click them away!',
    'Day 20 — 🌧️ Rain, rain soaks the beds +40.',
  ];
  return s;
}

/** Scene by name from the ?scene= query (?scene=cover|plant|harvest|autumn). */
export function sceneFor(name) {
  if (name === 'plant') return plantScene();
  if (name === 'harvest') return harvestScene();
  if (name === 'autumn') return autumnScene();
  return coverScene();
}
