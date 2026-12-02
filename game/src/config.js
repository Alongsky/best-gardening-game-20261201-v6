// Sunny Patch v6 — crop, season and economy data.
// Every number the game balances on lives here, so a tune is one edit.

/** The 28-day season: four weeks, one season each. */
export const SEASON_DAYS = 28;
export const SEASONS = [
  { name: 'Spring', from: 1, to: 7, color: '#7ec850' },
  { name: 'Summer', from: 8, to: 14, color: '#f2b705' },
  { name: 'Autumn', from: 15, to: 21, color: '#e07b39' },
  { name: 'Winter', from: 22, to: 28, color: '#7fb3d5' },
];

/** Festival day: the last day of Summer, a bonus harvest goal. */
export const FESTIVAL_DAY = 14;

/**
 * Base crops. Fields: name, emoji (DOM panels), family (rotation +
 * breeding), growDays (watered days to ripe), seedCost, basePrice,
 * favSeason (1.5x growth, +1 yield), hardy (grows in Winter),
 * unlockLevel, art (canvas plant drawing: colour, fruit colour, shape).
 */
export const CROPS = {
  lettuce: { name: 'Lettuce', emoji: '🥬', family: 'leaf', growDays: 2, seedCost: 2, basePrice: 6, favSeason: 'Spring', hardy: false, unlockLevel: 1, color: '#58b368', fruit: '#8fe388', shape: 'leafy' },
  strawberry: { name: 'Strawberry', emoji: '🍓', family: 'berry', growDays: 3, seedCost: 4, basePrice: 10, favSeason: 'Spring', hardy: false, unlockLevel: 1, color: '#3f9e4d', fruit: '#e63946', shape: 'bush' },
  blueberry: { name: 'Blueberry', emoji: '🫐', family: 'berry', growDays: 4, seedCost: 6, basePrice: 14, favSeason: 'Summer', hardy: false, unlockLevel: 3, color: '#2e7d32', fruit: '#4a6fa5', shape: 'bush' },
  carrot: { name: 'Carrot', emoji: '🥕', family: 'root', growDays: 3, seedCost: 3, basePrice: 9, favSeason: 'Autumn', hardy: true, unlockLevel: 1, color: '#4caf50', fruit: '#ed8b33', shape: 'tops' },
  tomato: { name: 'Tomato', emoji: '🍅', family: 'fruit', growDays: 4, seedCost: 5, basePrice: 12, favSeason: 'Summer', hardy: false, unlockLevel: 1, color: '#388e3c', fruit: '#d7263d', shape: 'vine' },
  sunflower: { name: 'Sunflower', emoji: '🌻', family: 'flower', growDays: 4, seedCost: 4, basePrice: 11, favSeason: 'Summer', hardy: false, unlockLevel: 1, color: '#43a047', fruit: '#f7c948', shape: 'tall' },
  corn: { name: 'Corn', emoji: '🌽', family: 'grain', growDays: 5, seedCost: 7, basePrice: 16, favSeason: 'Summer', hardy: false, unlockLevel: 2, color: '#558b2f', fruit: '#ffd54f', shape: 'tall' },
  pumpkin: { name: 'Pumpkin', emoji: '🎃', family: 'gourd', growDays: 6, seedCost: 9, basePrice: 22, favSeason: 'Autumn', hardy: true, unlockLevel: 1, color: '#2e7d32', fruit: '#ef7d1a', shape: 'round' },
};

/** Hybrid crops: bred only, never sold as seeds. Same fields as CROPS. */
export const HYBRIDS = {
  sunberry: { name: 'Sunberry', emoji: '🍇', family: 'hybrid', growDays: 3, seedCost: 0, basePrice: 24, favSeason: 'Spring', hardy: false, unlockLevel: 1, color: '#6a1b9a', fruit: '#ab47bc', shape: 'bush' },
  pumpcorn: { name: 'Pumpcorn', emoji: '🌽', family: 'hybrid', growDays: 5, seedCost: 0, basePrice: 30, favSeason: 'Summer', hardy: false, unlockLevel: 1, color: '#7a5c00', fruit: '#ff8f00', shape: 'tall' },
  sunroot: { name: 'Sunroot', emoji: '🥕', family: 'hybrid', growDays: 4, seedCost: 0, basePrice: 20, favSeason: 'Autumn', hardy: true, unlockLevel: 1, color: '#7cb342', fruit: '#ff7043', shape: 'tops' },
};

/** All plantable crops, base + hybrid, in one lookup. */
export const ALL_CROPS = { ...CROPS, ...HYBRIDS };

/** Cross-pollination recipes: sorted "a+b" of two base-crop ids -> hybrid id. */
export const BREED_RECIPES = {
  'blueberry+strawberry': 'sunberry',
  'corn+pumpkin': 'pumpcorn',
  'carrot+sunflower': 'sunroot',
};

/** Watering-can tiers: reach (beds in a row), moisture per watering, cost. */
export const CAN_TIERS = [
  { name: 'Tin Can', reach: 1, water: 30, cost: 0, color: '#b8c4cc' },
  { name: 'Brass Can', reach: 3, water: 45, cost: 60, color: '#c9962e' },
  { name: 'Golden Can', reach: 5, water: 60, cost: 150, color: '#f2c230' },
];

/** One-off shop prices (coins). */
export const SHOP = {
  sprinkler: 150,
  scarecrow: 40,
  beehive: 80,
};

/** Honey: base sell price, and one jar per N days the hive is kept. */
export const HONEY = { basePrice: 12, daysPerJar: 3 };

/** Compost: jars of compost that convert into one fertiliser. */
export const COMPOST_PER_FERTILISER = 3;

/** Breeding: daily chance per ripe-adjacent pair, +bonus with a beehive. */
export const BREED_CHANCE = 0.25;
export const BREED_BEE_BONUS = 0.25;

/** Beehive pollination: beds boosted each morning, growth each. */
export const BEE_POLLINATE_BEDS = 3;
export const BEE_POLLINATE_GROWTH = 8;

/** Watering streak: +5% growth per day, capped. */
export const STREAK_STEP = 0.05;
export const STREAK_MAX = 0.25;

/** A bed needs this much moisture to grow at all. */
export const MOISTURE_MIN = 25;
/** Moisture lost overnight; heatwave dries extra. */
export const MOISTURE_DECAY = 25;
export const HEATWAVE_DRY = 20;

/** Growth stage names (0-4). */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ripe'];

/** Quality tiers: score thresholds and sell multipliers. */
export const QUALITY = [
  { name: 'Normal', stars: '', mult: 1, minScore: 0 },
  { name: 'Gold', stars: '★', mult: 2, minScore: 4 },
  { name: 'Perfect', stars: '★★', mult: 3, minScore: 6 },
];

/** XP awards. */
export const XP = { plant: 2, water: 1, harvest: 5, quest: 10, festival: 30, levelCoin: 20 };
/** XP needed to reach each level (index = level). */
export const LEVEL_XP = [0, 0, 40, 100, 180, 280, 400];

/** Starting coins and seed pouch. */
export const START_COINS = 40;
export const START_SEEDS = { lettuce: 4, strawberry: 3, carrot: 3, tomato: 2, sunflower: 2, corn: 1, pumpkin: 1, blueberry: 0 };

/** The garden: 12 beds, 4 across, 3 down. */
export const BED_COUNT = 12;
export const BED_COLS = 4;

/** Season of a day (1-28). */
export function seasonOf(day) {
  return SEASONS.find((s) => day >= s.from && day <= s.to) ?? SEASONS[3];
}

/** Is this crop in its favourite season today? */
export function inFavSeason(cropId, day) {
  return ALL_CROPS[cropId].favSeason === seasonOf(day).name;
}
