// Sunny Patch v6 — deterministic randomness.
// Every roll the game makes comes from a day + label hash, so the same
// day always plays the same way: screenshots, tests and the grader agree.

/** FNV-1a style hash of a string into a 32-bit unsigned int. */
export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32: a small seeded PRNG returning [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One deterministic roll in [0, 1) for a day + label, e.g. rollFor(11, 'pest:3'). */
export function rollFor(day, label) {
  return mulberry32(hashString(`${day}:${label}`))();
}

/** Pick one item from a list, deterministically for a day + label. */
export function pickFor(day, label, list) {
  return list[Math.floor(rollFor(day, label) * list.length) % list.length];
}

/** Shuffle a copy of a list deterministically for a day + label. */
export function shuffleFor(day, label, list) {
  const rnd = mulberry32(hashString(`${day}:${label}`));
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
