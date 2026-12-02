// Sunny Patch v6 — visitors: one garden guest each morning, picked
// deterministically for the day. A bee hurries a crop along, a ladybug
// eats a pest, and a bird steals a ripe crop unless the scarecrow
// stands guard.

import { pickFor, rollFor } from './rng.js';
import { ALL_CROPS } from './config.js';

/** The day's visitor kind: bee, ladybug, bird, or none. */
export function visitorForDay(day) {
  return pickFor(day, `visitor:${day}`, ['bee', 'ladybug', 'bird', 'none', 'bee', 'none']);
}

/** Let the day's visitor into the garden. Returns a log line or null. */
export function visitorStep(state) {
  const kind = visitorForDay(state.day);
  if (kind === 'none') return null;
  if (kind === 'bee') {
    const planted = state.beds.map((b, i) => i).filter((i) => state.beds[i].crop);
    if (planted.length === 0) return null;
    const i = planted[Math.floor(rollFor(state.day, 'bee:bed') * planted.length) % planted.length];
    return beeVisit(state, i);
  }
  if (kind === 'ladybug') {
    const infested = state.beds.findIndex((b) => b.pest);
    if (infested < 0) return '🐞 A ladybug visited — no pests to eat!';
    state.beds[infested].pest = false;
    return `🐞 Ladybug ate the pest on bed ${infested + 1}!`;
  }
  // bird
  const ripe = state.beds.map((b, i) => i).filter((i) => state.beds[i].crop && state.beds[i].growth >= 100);
  if (ripe.length === 0) return '🐦 A bird visited — nothing ripe to steal.';
  if (state.scarecrow) return '🐦 A bird circled — the scarecrow scared it off!';
  const i = ripe[0];
  const name = ALL_CROPS[state.beds[i].crop].name;
  state.beds[i].crop = null;
  state.beds[i].growth = 0;
  return `🐦 A bird stole your ripe ${name} from bed ${i + 1}!`;
}

/** A bee hurries one planted bed along by 12 growth. */
function beeVisit(state, bedIndex) {
  const bed = state.beds[bedIndex];
  bed.growth = Math.min(100, bed.growth + 12);
  return `🐝 A bee visited bed ${bedIndex + 1} — +12 growth!`;
}
