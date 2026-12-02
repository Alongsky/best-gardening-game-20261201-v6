// Sunny Patch v6 — neighbour quests: a new job every morning from a
// neighbour, with coins + XP on completion. Four kinds: harvest N of a
// crop, water N beds, plant N of a crop, or earn 30 coins.

import { rollFor, pickFor } from './rng.js';
import { CROPS, XP } from './config.js';
import { addXp } from './progress.js';

/** Today's neighbour quest (deterministic per day). */
export function questForDay(day) {
  const kind = pickFor(day, 'quest:kind', ['harvest', 'water', 'plant', 'earn']);
  if (kind === 'harvest' || kind === 'plant') {
    const ids = Object.keys(CROPS);
    const crop = pickFor(day, `quest:${kind}:crop`, ids);
    const n = kind === 'harvest' ? 3 + Math.floor(rollFor(day, 'quest:n') * 2) : 2 + Math.floor(rollFor(day, 'quest:n') * 2);
    return { kind, crop, n, progress: 0, done: false, reward: 20 + n * 5, text: questText(kind, crop, n) };
  }
  if (kind === 'water') {
    const n = 4 + Math.floor(rollFor(day, 'quest:n') * 3);
    return { kind, crop: null, n, progress: 0, done: false, reward: 20 + n * 3, text: `💧 Water ${n} beds` };
  }
  return { kind: 'earn', crop: null, n: 30, progress: 0, done: false, reward: 25, text: '🪙 Earn 30 coins today' };
}

function questText(kind, crop, n) {
  if (kind === 'harvest') return `🧺 Harvest ${n} ${CROPS[crop].name}`;
  return `🌱 Plant ${n} ${CROPS[crop].name}`;
}

/** Feed a player event into the quest; pays on completion. Returns true when it completed now. */
export function questEvent(state, kind, cropId, count) {
  const q = state.quest;
  if (!q || q.done) return false;
  if (q.kind === 'earn') {
    q.progress = Math.min(q.n, state.earnedToday);
  } else if (q.kind !== kind) {
    return false;
  } else if (q.crop && q.crop !== cropId) {
    return false;
  } else {
    q.progress = Math.min(q.n, q.progress + count);
  }
  if (q.progress >= q.n) {
    q.done = true;
    state.coins += q.reward;
    state.earnedToday += q.reward;
    state.stats.earned += q.reward;
    addXp(state, XP.quest);
    return true;
  }
  return false;
}
