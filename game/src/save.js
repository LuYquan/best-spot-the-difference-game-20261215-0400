// localStorage save: campaign stars, album of caught movers, mode bests.
// Everything degrades to a fresh profile when storage is unavailable.

const KEY = "blink-save-v1";

export function freshSave() {
  return {
    stars: {},          // level number -> 1..3
    cleared: 0,         // highest campaign level cleared
    album: {},          // "kind|colorway" -> times caught
    timedBest: 0,       // best Timed score
    dailyBest: {},      // date stamp -> seconds
    totalFound: 0,
    moversCaught: 0,
    achievements: {},   // achievement id -> true once unlocked
    muted: false,
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSave();
    return { ...freshSave(), ...JSON.parse(raw) };
  } catch {
    return freshSave();
  }
}

export function storeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private mode or a full store: the run continues unsaved.
  }
}

export function recordClear(save, level, stars) {
  const prev = save.stars[level] || 0;
  if (stars > prev) save.stars[level] = stars;
  if (level > save.cleared) save.cleared = level;
  storeSave(save);
  return stars > prev;
}

export function totalStars(save) {
  return Object.values(save.stars).reduce((sum, n) => sum + n, 0);
}

export function clearedCount(save) {
  return Object.keys(save.stars).length;
}
