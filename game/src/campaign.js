// Campaign structure: 120 levels, 12 locations x 10, difficulty ramping by
// difference count, object similarity and a shrinking blink interval.
// Four modes share one scene generator: Campaign, Timed 90s, Daily, Zen.

import { LOCATIONS } from "./locations.js";

export const TOTAL_LEVELS = 120;
export const LEVELS_PER_LOCATION = 10;
// Campaign difference total, summed from levelSpec below: 1,020 differences
// across the 120 levels (5-12 per level, ramping by chapter).
export const TOTAL_DIFFERENCES = 1020;

export const MODES = {
  campaign: { id: "campaign", name: "Campaign", blurb: "120 levels · 1,020 differences · 12 places", timed: false },
  timed: { id: "timed", name: "Timed 90s", blurb: "chain scenes, beat the clock", timed: true, seconds: 90 },
  daily: { id: "daily", name: "Daily", blurb: "one seeded scene a day", timed: false },
  zen: { id: "zen", name: "Zen", blurb: "no clock, no penalty", timed: false },
};

// Deterministic level spec: same level number, same scene, every visit.
export function levelSpec(levelNumber) {
  const n = Math.max(1, Math.min(TOTAL_LEVELS, levelNumber));
  const locationIndex = Math.floor((n - 1) / LEVELS_PER_LOCATION);
  const step = (n - 1) % LEVELS_PER_LOCATION; // 0..9 inside the location
  const chapter = Math.floor((n - 1) / 30); // four difficulty chapters
  return {
    level: n,
    location: LOCATIONS[locationIndex],
    locationIndex,
    step,
    seed: 1000003 * n + 7919 * locationIndex + 104729,
    differences: Math.min(12, 5 + Math.floor(step / 2) + chapter),
    objectCount: 54 + step, // 54..63 sprites per panel, density sweet spot
    blinkSeconds: Math.max(7, 14 - chapter * 2 - Math.floor(step / 3)),
    similarity: chapter, // later chapters reuse colorways more aggressively
    hints: 3,
  };
}

export function timedSpec(chainIndex, baseSeed) {
  const location = LOCATIONS[chainIndex % LOCATIONS.length];
  return {
    level: chainIndex + 1,
    location,
    locationIndex: chainIndex % LOCATIONS.length,
    step: chainIndex % 10,
    seed: baseSeed + chainIndex * 31337,
    differences: Math.min(10, 5 + chainIndex),
    objectCount: 58,
    blinkSeconds: 11,
    similarity: 1,
    hints: 2,
  };
}

export function dailySpec(date = new Date()) {
  const stamp = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const locationIndex = stamp % LOCATIONS.length;
  return {
    level: 1,
    location: LOCATIONS[locationIndex],
    locationIndex,
    step: stamp % 10,
    seed: stamp * 2654435761 % 2147483647,
    differences: 9,
    objectCount: 60,
    blinkSeconds: 12,
    similarity: 2,
    hints: 3,
    dailyStamp: stamp,
  };
}

export function zenSpec(pick) {
  const locationIndex = pick % LOCATIONS.length;
  return {
    level: pick + 1,
    location: LOCATIONS[locationIndex],
    locationIndex,
    step: pick % 10,
    seed: 555000111 + pick * 99991,
    differences: 7,
    objectCount: 56,
    blinkSeconds: 18,
    similarity: 0,
    hints: 99,
  };
}

// Stars: clean and quick earns three; misses and hints cost.
export function starsFor({ seconds, misses, hintsUsed, differences }) {
  const par = differences * 14;
  let stars = 3;
  if (seconds > par || misses >= 2) stars = 2;
  if (seconds > par * 1.9 || misses >= 5 || hintsUsed >= 3) stars = 1;
  return stars;
}

export function gradeFor({ seconds, misses, bestCombo, differences }) {
  const score = differences * 1000 - seconds * 9 - misses * 260 + bestCombo * 140;
  if (score >= differences * 880) return "S";
  if (score >= differences * 700) return "A";
  if (score >= differences * 520) return "B";
  if (score >= differences * 340) return "C";
  return "D";
}
