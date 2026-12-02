// Sunny Patch v6 — weather: one deterministic kind per day, plus the
// 3-day forecast the player plans around. Rain waters for free, storms
// soak, snow falls in Winter, summer heatwaves dry the soil extra.

import { pickFor } from './rng.js';
import { seasonOf } from './config.js';

/** Weather kinds and what they do overnight. */
export const WEATHER = {
  sunny: { emoji: '☀️', label: 'Sunny', soak: 0, growthMult: 1 },
  rain: { emoji: '🌧️', label: 'Rain', soak: 40, growthMult: 1 },
  storm: { emoji: '⛈️', label: 'Storm', soak: 50, growthMult: 1 },
  snow: { emoji: '❄️', label: 'Snow', soak: 20, growthMult: 1 },
  heatwave: { emoji: '🥵', label: 'Heatwave', soak: 0, growthMult: 1.1 },
};

/** The weather table per season: weights the daily pick. */
const SEASON_WEATHER = {
  Spring: ['sunny', 'sunny', 'sunny', 'rain', 'rain', 'storm'],
  Summer: ['sunny', 'sunny', 'sunny', 'heatwave', 'heatwave', 'rain', 'storm'],
  Autumn: ['sunny', 'sunny', 'rain', 'rain', 'storm', 'sunny'],
  Winter: ['snow', 'snow', 'sunny', 'snow', 'sunny', 'snow'],
};

/** Deterministic weather kind for a day (1-28). */
export function weatherForDay(day) {
  const season = seasonOf(day).name;
  return pickFor(day, `weather:${day}`, SEASON_WEATHER[season]);
}

/** Is a day a heatwave (extra drying overnight)? */
export function isHeatwave(day) {
  return weatherForDay(day) === 'heatwave';
}

/** Does the day's weather soak the soil overnight? Returns the amount. */
export function soakForDay(day) {
  return WEATHER[weatherForDay(day)].soak;
}
