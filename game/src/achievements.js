// Twelve achievements, each mapped to a stat the save already tracks
// (movers caught, album size, cleared levels, stars) or to the scene
// just finished (combo, misses, clear time). Unlocks persist in
// save.achievements and are evaluated on every mover catch and clear.

import { clearedCount, totalStars } from "./save.js";
import { ALBUM_TOTAL } from "./album.js";

export const ACHIEVEMENTS = [
  { id: "first-blink", name: "First Blink", short: "1st blink", glyph: "◉",
    test: (save) => clearedCount(save) >= 1 },
  { id: "mover-hunter", name: "Mover Hunter", short: "10 movers", glyph: "➤",
    test: (save) => save.moversCaught >= 10 },
  { id: "mover-master", name: "Mover Master", short: "50 movers", glyph: "♞",
    test: (save) => save.moversCaught >= 50 },
  { id: "album-quarter", name: "Quarter Album", short: "album 25%", glyph: "▦",
    test: (save) => Object.keys(save.album).length >= ALBUM_TOTAL / 4 },
  { id: "album-half", name: "Half Album", short: "album 50%", glyph: "▩",
    test: (save) => Object.keys(save.album).length >= ALBUM_TOTAL / 2 },
  { id: "combo-5", name: "Hot Streak", short: "combo ×5", glyph: "♨",
    test: (save, ctx) => (ctx.bestCombo || 0) >= 5 },
  { id: "combo-10", name: "Unblinking", short: "combo ×10", glyph: "♜",
    test: (save, ctx) => (ctx.bestCombo || 0) >= 10 },
  { id: "flawless", name: "Flawless Eye", short: "no misses", glyph: "✦",
    test: (save, ctx) => ctx.cleared && ctx.misses === 0 },
  { id: "speed-eye", name: "Speed Eye", short: "clear ≤45s", glyph: "⚡",
    test: (save, ctx) => ctx.cleared && ctx.seconds <= 45 },
  { id: "campaign-30", name: "Quarter Tour", short: "30 levels", glyph: "⚑",
    test: (save) => clearedCount(save) >= 30 },
  { id: "campaign-120", name: "Every Room", short: "120 levels", glyph: "♛",
    test: (save) => clearedCount(save) >= 120 },
  { id: "star-collector", name: "Star Collector", short: "180 stars", glyph: "★",
    test: (save) => totalStars(save) >= 180 },
];

// Evaluate all twelve against the save plus the scene context; returns
// the names unlocked by this call (empty when nothing new).
export function evaluateAchievements(save, ctx = {}) {
  if (!save.achievements) save.achievements = {};
  const fresh = [];
  for (const def of ACHIEVEMENTS) {
    if (!save.achievements[def.id] && def.test(save, ctx)) {
      save.achievements[def.id] = true;
      fresh.push(def.name);
    }
  }
  return fresh;
}

export function achievementState(save) {
  const got = (save && save.achievements) || {};
  return ACHIEVEMENTS.map((def) => ({ ...def, unlocked: Boolean(got[def.id]) }));
}

// Deterministic staged state for the results screenshot: first n unlocked.
export function stagedAchievements(n) {
  return ACHIEVEMENTS.map((def, i) => ({ ...def, unlocked: i < n }));
}
