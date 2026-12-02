// Sunny Patch v6 — forecast: the next three days' weather, shown on the
// calendar so the player can plan. Rain tomorrow means skip watering
// today; a heatwave coming means soak the beds tonight.

import { weatherForDay } from './weather.js';
import { SEASON_DAYS } from './config.js';

/** Forecast for the next `n` days after `day` (empty past the season). */
export function forecastFrom(day, n = 3) {
  const out = [];
  for (let d = day + 1; d <= Math.min(SEASON_DAYS, day + n); d++) {
    out.push({ day: d, kind: weatherForDay(d) });
  }
  return out;
}

/** Short planning hint for the forecast: what the player should do. */
export function forecastHint(forecast) {
  if (forecast.length === 0) return 'Season ends soon — harvest everything!';
  const next = forecast[0];
  if (next.kind === 'rain' || next.kind === 'storm') return 'Rain tomorrow — skip watering.';
  if (next.kind === 'heatwave') return 'Heatwave tomorrow — soak the beds!';
  if (next.kind === 'snow') return 'Snow coming — hardy crops only.';
  return 'Sunny ahead — keep watering.';
}
