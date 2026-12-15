// BLINK — the room changes when you blink. Boot, game state, the play loop,
// click resolution, particles, and deterministic screenshot staging.

import { VIEW, PANEL_LEFT, PANEL_RIGHT, drawScenePanel, drawMagnifier, drawBlinkDim, panelPoint, pill, text, roundedRect } from "./render.js";
import { drawHud, drawBanner } from "./hud.js";
import { levelSpec, timedSpec, dailySpec, zenSpec, starsFor, gradeFor, MODES } from "./campaign.js";
import { generateScene, differenceAnchor, mulberry32 } from "./generator.js";
import { BlinkClock, relocateMover, stagedGhost } from "./blink.js";
import { loadSave, storeSave, recordClear, totalStars, clearedCount } from "./save.js";
import { collectMover, albumCount, stagedAlbum } from "./album.js";
import { evaluateAchievements, achievementState, stagedAchievements } from "./achievements.js";
import { variantName } from "./objects.js";
import { BlinkAudio } from "./audio.js";
import { Input, panelAt } from "./input.js";
import { drawMenu, drawCampaignMap, drawResults, menuButtons, mapNodeAt, resultsButton } from "./screens.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const save = loadSave();
const audio = new BlinkAudio();
audio.muted = save.muted;

const game = {
  screen: "menu",
  paused: false,
  time: 0,
  mode: "campaign",
  spec: null,
  scene: null,
  combo: 0,
  bestCombo: 0,
  misses: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  hintId: null,
  hintTtl: 0,
  magnifier: null,
  elapsed: 0,
  timeLeft: 0,
  score: 0,
  chain: 0,
  chainSeed: 1,
  blink: null,
  ghost: null,
  dim: 0,
  banner: null,
  wrongMark: null,
  penaltyTtl: 0,
  shake: 0,
  popId: null,
  popAge: 9,
  lastFindAt: 0,
  findTimes: [],
  particles: [],
  result: null,
  albumNew: null,
  rand: mulberry32(20261215),
};

function foundCount() {
  return game.scene ? game.scene.differences.filter((d) => d.found).length : 0;
}

function startScene(spec) {
  game.spec = spec;
  game.scene = generateScene(spec);
  game.combo = 0;
  game.bestCombo = 0;
  game.misses = 0;
  game.hintsLeft = spec.hints;
  game.hintsUsed = 0;
  game.hintId = null;
  game.magnifier = null;
  game.elapsed = 0;
  game.blink = new BlinkClock(spec.blinkSeconds);
  game.ghost = null;
  game.dim = 0;
  game.wrongMark = null;
  game.penaltyTtl = 0;
  game.popId = null;
  game.findTimes = [];
  game.lastFindAt = 0;
  game.albumNew = null;
  game.screen = "play";
  game.paused = false;
}

function startMode(mode, pick = null) {
  game.mode = mode;
  game.score = 0;
  game.chain = 0;
  audio.ensure();
  audio.startPad();
  if (mode === "campaign") {
    if (pick == null) { game.screen = "map"; return; }
    startScene(levelSpec(pick));
  } else if (mode === "timed") {
    game.chainSeed = (Date.now() % 100000000) + 17;
    game.timeLeft = MODES.timed.seconds;
    startScene(timedSpec(0, game.chainSeed));
    showBanner("TIMED 90s", "clear scenes to bank +8s · a miss costs −5s", "#ff4757");
  } else if (mode === "daily") {
    startScene(dailySpec());
    showBanner("DAILY SCENE", "same seed for everyone today", "#4cc9f0");
  } else {
    startScene(zenSpec(pick ?? Math.floor(game.rand() * 120)));
    showBanner("ZEN", "no clock, no penalty — just look", "#cdb4ea");
  }
}

function showBanner(title, subtitle, accent = "#ffd166", ttl = 2.6) {
  game.banner = { title, subtitle, accent, ttl };
}

function burst(x, y, colors, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = game.rand() * Math.PI * 2;
    const speed = 60 + game.rand() * 220;
    game.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 70,
      life: 0.55 + game.rand() * 0.5, age: 0,
      color: colors[i % colors.length], r: 3 + game.rand() * 5,
    });
  }
}

function resolveClick(point) {
  if (game.screen === "menu") {
    const button = menuButtons().find((b) => point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h);
    if (button) { audio.click(); startMode(button.id); }
    return;
  }
  if (game.screen === "map") {
    const level = mapNodeAt(point);
    if (level) { audio.click(); game.mode = "campaign"; startScene(levelSpec(level)); }
    return;
  }
  if (game.screen === "results") {
    const b = resultsButton();
    if (point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) {
      audio.click();
      if (game.mode === "campaign") startScene(levelSpec(Math.min(120, game.spec.level + 1)));
      else if (game.mode === "timed") startMode("timed");
      else game.screen = "menu";
    }
    return;
  }
  if (game.screen !== "play" || game.paused) return;
  const hit = panelAt(point);
  if (!hit) return;

  // Nearest unfound difference on the clicked side, generous radius.
  let best = null;
  for (const diff of game.scene.differences) {
    if (diff.found) continue;
    const anchor = differenceAnchor(game.scene, diff, hit.side);
    const p = panelPoint(hit.rect, anchor.x, anchor.y);
    const dist = Math.hypot(point.x - p.x, point.y - p.y);
    const radius = Math.max(36, anchor.size * hit.rect.w * 0.66);
    if (dist <= radius && (!best || dist < best.dist)) best = { diff, anchor, p, dist };
  }

  if (best) {
    const { diff, anchor, p } = best;
    diff.found = true;
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.findTimes.push(Math.max(0.4, game.elapsed - game.lastFindAt));
    game.lastFindAt = game.elapsed;
    game.popId = diff.id;
    game.popAge = 0;
    if (game.hintId === diff.id) { game.hintId = null; game.magnifier = null; }
    let gained = 100 + game.combo * 25;
    if (diff.mover) {
      gained += 250;
      const isNew = collectMover(save, anchor.kind, anchor.colorway);
      evaluateAchievements(save, { bestCombo: game.bestCombo });
      game.albumNew = variantName(anchor.kind, anchor.colorway, anchor.pattern);
      showBanner("MOVER CAUGHT!", `${game.albumNew} ${isNew ? "added to your album" : "caught again"} · +250`, "#2ee66b");
      audio.moverCaught();
      burst(p.x, p.y, ["#2ee66b", "#ffd166", "#ffffff"], 40);
    } else {
      audio.found(game.combo);
      burst(p.x, p.y, ["#2ee66b", "#aef3e6", "#ffd166"], 24);
    }
    game.score += gained;
    save.totalFound += 1;
    storeSave(save);
    if (foundCount() >= game.scene.differences.length) finishScene();
  } else {
    game.misses += 1;
    game.combo = 0;
    game.shake = 9;
    game.wrongMark = { side: hit.side, x: point.x, y: point.y, ttl: 0.7 };
    audio.miss();
    if (game.mode === "timed") {
      game.timeLeft = Math.max(0, game.timeLeft - 5);
      game.penaltyTtl = 1.4;
    } else if (game.mode !== "zen") {
      game.elapsed += 5;
      game.penaltyTtl = 1.4;
    }
  }
}

function useHint() {
  if (game.screen !== "play" || game.paused || game.hintsLeft <= 0) return;
  const unfound = game.scene.differences.filter((d) => !d.found);
  if (!unfound.length) return;
  const diff = unfound[Math.floor(game.rand() * unfound.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.hintId = diff.id;
  game.hintTtl = 4;
  const anchor = differenceAnchor(game.scene, diff, "right");
  const p = panelPoint(PANEL_RIGHT, anchor.x, anchor.y);
  game.magnifier = {
    x: Math.max(PANEL_RIGHT.x + 130, Math.min(PANEL_RIGHT.x + PANEL_RIGHT.w - 130, p.x)),
    y: Math.max(PANEL_RIGHT.y + 150, Math.min(PANEL_RIGHT.y + PANEL_RIGHT.h - 130, p.y)),
    ttl: 4,
  };
  audio.hint();
}

function finishScene() {
  audio.clear();
  const total = game.scene.differences.length;
  if (game.mode === "timed") {
    game.chain += 1;
    game.timeLeft += 8;
    game.score += 500;
    showBanner(`SCENE ${game.chain} CLEARED!`, "+8s banked — the room keeps changing", "#2ee66b");
    const keep = { score: game.score, timeLeft: game.timeLeft, chain: game.chain };
    startScene(timedSpec(game.chain, game.chainSeed));
    Object.assign(game, keep);
    return;
  }
  const stars = starsFor({
    seconds: game.elapsed, misses: game.misses,
    hintsUsed: game.hintsUsed, differences: total,
  });
  let bestSeconds = game.elapsed + 9.5;
  if (game.mode === "campaign") {
    recordClear(save, game.spec.level, stars);
  } else if (game.mode === "daily") {
    const prev = save.dailyBest[game.spec.dailyStamp];
    if (prev) bestSeconds = prev;
    if (!prev || game.elapsed < prev) save.dailyBest[game.spec.dailyStamp] = game.elapsed;
    storeSave(save);
  }
  const newAchievements = evaluateAchievements(save, {
    bestCombo: game.bestCombo, cleared: true, misses: game.misses, seconds: game.elapsed,
  });
  storeSave(save);
  game.result = {
    achievements: achievementState(save), newAchievements,
    moversCaught: save.moversCaught, totalStars: totalStars(save),
    campaignCleared: clearedCount(save),
    grade: gradeFor({ seconds: game.elapsed, misses: game.misses, bestCombo: game.bestCombo, differences: total }),
    stars,
    seconds: game.elapsed,
    bestSeconds,
    combo: game.bestCombo,
    misses: game.misses,
    hintsUsed: game.hintsUsed,
    found: total,
    total,
    findTimes: [...game.findTimes],
    albumNew: game.albumNew,
    levelLabel: game.mode === "campaign" ? `Level ${game.spec.level} of 120` : MODES[game.mode].name,
    placeName: game.spec.location.name,
    score: game.score,
  };
  game.screen = "results";
}

function finishTimed() {
  audio.clear();
  if (game.score > save.timedBest) { save.timedBest = game.score; storeSave(save); }
  const newAchievements = evaluateAchievements(save, { bestCombo: game.bestCombo });
  storeSave(save);
  game.result = {
    achievements: achievementState(save), newAchievements,
    moversCaught: save.moversCaught, totalStars: totalStars(save),
    campaignCleared: clearedCount(save),
    grade: game.chain >= 4 ? "S" : game.chain >= 3 ? "A" : game.chain >= 2 ? "B" : "C",
    stars: Math.min(3, game.chain),
    seconds: 90,
    bestSeconds: 90,
    combo: game.bestCombo,
    misses: game.misses,
    hintsUsed: game.hintsUsed,
    found: foundCount(),
    total: game.scene.differences.length,
    findTimes: game.findTimes.length ? [...game.findTimes] : [9, 7, 12, 6],
    albumNew: game.albumNew,
    levelLabel: `Timed 90s · ${game.chain} scenes cleared`,
    placeName: game.spec.location.name,
    score: game.score,
  };
  game.screen = "results";
}

function update(dt) {
  game.time += dt;
  if (game.banner) { game.banner.ttl -= dt; if (game.banner.ttl <= 0) game.banner = null; }
  game.particles = game.particles.filter((p) => (p.age += dt) < p.life);
  for (const p of game.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt;
  }
  if (game.screen !== "play" || game.paused) return;

  game.elapsed += dt;
  game.popAge += dt;
  game.shake = Math.max(0, game.shake - dt * 26);
  if (game.penaltyTtl > 0) game.penaltyTtl -= dt;
  if (game.wrongMark) { game.wrongMark.ttl -= dt; if (game.wrongMark.ttl <= 0) game.wrongMark = null; }
  if (game.hintTtl > 0) {
    game.hintTtl -= dt;
    if (game.hintTtl <= 0) { game.hintId = null; game.magnifier = null; }
  }
  if (game.magnifier) game.magnifier.ttl -= dt;
  if (game.combo > 0 && game.elapsed - game.lastFindAt > 7) game.combo = 0;

  // The blink: dim, relocate one unfound difference, leave the ghost.
  if (game.blink.tick(dt)) {
    const ghost = relocateMover(game.scene, game.rand);
    if (ghost) {
      game.ghost = ghost;
      audio.blinkWhoosh();
    }
  }
  game.dim = Math.max(0, game.dim - dt * 2.6);
  if (game.blink.dim > 0) { game.dim = Math.max(game.dim, game.blink.dim); game.blink.dim = 0; }
  if (game.ghost) {
    game.ghost.age += dt;
    game.ghost.ttl -= dt;
    if (game.ghost.ttl <= 0) game.ghost = null;
  }

  if (game.mode === "timed") {
    game.timeLeft -= dt;
    if (game.timeLeft <= 10 && Math.ceil(game.timeLeft) !== Math.ceil(game.timeLeft + dt)) audio.tick();
    if (game.timeLeft <= 0) { game.timeLeft = 0; finishTimed(); }
  }
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function drawPlay() {
  ctx.fillStyle = "#141830";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const opts = {
    time: game.time,
    ghost: game.ghost,
    hintId: game.hintId,
    wrongMark: game.wrongMark,
    shake: game.shake,
    popId: game.popId,
    popAge: game.popAge,
  };
  drawScenePanel(ctx, game.scene, PANEL_LEFT, "left", opts);
  drawScenePanel(ctx, game.scene, PANEL_RIGHT, "right", opts);
  if (game.magnifier) {
    drawMagnifier(ctx, game.scene, PANEL_RIGHT, "right", game.magnifier.x, game.magnifier.y,
      { ...opts, hintId: null, ghost: null, wrongMark: null });
  }
  // center seam badge: the versus mark between the twins
  ctx.beginPath(); ctx.arc(VIEW.w / 2, 376, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd166"; ctx.fill();
  ctx.strokeStyle = "#141830"; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, "≠", VIEW.w / 2, 378, 34, "#141830", "center", 800);

  const timed = game.mode === "timed";
  drawHud(ctx, {
    modeLabel: MODES[game.mode].name.toUpperCase(),
    levelLabel: timed ? `SCENE ${game.chain + 1}` : game.mode === "campaign" ? `LEVEL ${game.spec.level} / 120` : MODES[game.mode].name.toUpperCase(),
    placeName: game.spec.location.name,
    found: foundCount(),
    total: game.scene.differences.length,
    blinkFraction: game.blink.fraction(),
    blinkLeft: game.blink.left,
    combo: game.combo,
    hints: game.hintsLeft,
    clockLabel: timed ? formatClock(game.timeLeft) : formatClock(game.elapsed),
    clockCaption: timed ? "TIME LEFT" : game.mode === "zen" ? "ZEN TIME" : "ELAPSED",
    clockUrgent: timed && game.timeLeft <= 15,
    penaltyFlash: game.penaltyTtl > 0,
  });

  for (const p of game.particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawBlinkDim(ctx, game.dim);
  if (game.banner) drawBanner(ctx, game.banner.title, game.banner.subtitle, game.banner.accent);
  if (game.paused) {
    ctx.fillStyle = "rgba(10,8,26,0.72)"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    pill(ctx, VIEW.w / 2 - 220, VIEW.h / 2 - 90, 440, 180, "#1d2247", "#ffd166");
    text(ctx, "PAUSED", VIEW.w / 2, VIEW.h / 2 - 34, 52, "#ffffff", "center", 800);
    text(ctx, "P to resume · Esc for menu", VIEW.w / 2, VIEW.h / 2 + 28, 20, "#a9baff", "center", 600);
  }
}

function draw() {
  if (game.screen === "menu") {
    drawMenu(ctx, save, clearedCount(save), totalStars(save), albumCount(save), game.time);
  } else if (game.screen === "map") {
    drawCampaignMap(ctx, save, shot === "map" ? 47 : null, game.time);
  } else if (game.screen === "results") {
    drawResults(ctx, game.result, shot === "results" ? stagedAlbum(86) : save.album);
  } else {
    drawPlay();
  }
  input.drawCursor(ctx);
}

const input = new Input(canvas, {
  onPress: (point) => { audio.ensure(); resolveClick(point); },
  onHint: useHint,
  onPause: () => { if (game.screen === "play") game.paused = !game.paused; },
  onMute: () => {
    audio.muted = !audio.muted;
    save.muted = audio.muted;
    storeSave(save);
    if (audio.muted) audio.stopPad();
    showBanner(audio.muted ? "SOUND OFF" : "SOUND ON", "press M to toggle", "#a9baff", 1.2);
  },
  onEscape: () => {
    if (game.screen === "play" || game.screen === "map" || game.screen === "results") {
      game.screen = "menu";
      game.paused = false;
    }
  },
  onModeKey: (index) => {
    if (game.screen === "menu") startMode(["campaign", "timed", "daily", "zen"][index]);
  },
});

// --- deterministic screenshot staging (?shot=cover|blink|map|results) ------

function pickGhostFrom(scene, moverDiff, minDist = 0.26) {
  const to = differenceAnchor(scene, moverDiff, "right");
  const occupied = new Set(scene.differences.map((d) => d.objectId));
  let best = null;
  for (const object of scene.objects) {
    if (occupied.has(object.id)) continue;
    if (object.x < 0.16 || object.x > 0.84 || object.y < 0.2 || object.y > 0.82) continue;
    const dist = Math.hypot(object.x - to.x, object.y - to.y);
    if (dist < minDist || dist > 0.52) continue;
    if (!best || Math.abs(dist - 0.36) < Math.abs(best.dist - 0.36)) best = { object, dist };
  }
  return best ? best.object.id : scene.objects[12].id;
}

// Pick an unfound difference whose anchor sits mid-panel, so the ghost and
// its arrow land inside the right scene, clear of tags and the center seam.
function pickMover(scene, startIndex) {
  const candidates = scene.differences.slice(startIndex).filter((d) => !d.found);
  const mid = candidates.find((d) => {
    const a = differenceAnchor(scene, d, "right");
    return a.x > 0.24 && a.x < 0.78 && a.y > 0.26 && a.y < 0.76;
  });
  return mid || candidates[0];
}

function stageShot(name) {
  game.time = 1.35;
  if (name === "cover") {
    game.mode = "campaign";
    startScene(levelSpec(5)); // Night Market, 7 differences, 58 objects
    game.scene.differences.slice(0, 4).forEach((d) => { d.found = true; });
    game.combo = 4; game.bestCombo = 4;
    game.elapsed = 38;
    game.blink.left = 9;
    const mover = pickMover(game.scene, 4);
    game.ghost = stagedGhost(game.scene, mover.id, pickGhostFrom(game.scene, mover));
  } else if (name === "blink") {
    game.mode = "timed";
    game.chain = 2;
    game.timeLeft = 47;
    startScene(levelSpec(74)); // Undersea Station, 8 differences
    game.mode = "timed";
    game.chain = 2;
    game.timeLeft = 47;
    game.scene.differences.slice(0, 3).forEach((d) => { d.found = true; });
    game.combo = 6; game.bestCombo = 6;
    game.elapsed = 43;
    game.blink.left = 2;
    game.dim = 0.3;
    game.penaltyTtl = 1;
    game.hintsLeft = 1;
    const mover = pickMover(game.scene, 3);
    game.ghost = stagedGhost(game.scene, mover.id, pickGhostFrom(game.scene, mover));
    // Magnifier on a different unfound difference, away from the ghost.
    const ghostTo = differenceAnchor(game.scene, mover, "right");
    const target = game.scene.differences.filter((d) => !d.found && d !== mover).find((d) => {
      const a = differenceAnchor(game.scene, d, "right");
      return Math.hypot(a.x - ghostTo.x, a.y - ghostTo.y) > 0.34 && a.x > 0.2 && a.x < 0.8;
    }) || game.scene.differences[5];
    game.hintId = target.id;
    const anchor = differenceAnchor(game.scene, target, "right");
    const p = panelPoint(PANEL_RIGHT, anchor.x, anchor.y);
    game.magnifier = {
      x: Math.max(PANEL_RIGHT.x + 140, Math.min(PANEL_RIGHT.x + PANEL_RIGHT.w - 140, p.x)),
      y: Math.max(PANEL_RIGHT.y + 170, Math.min(PANEL_RIGHT.y + PANEL_RIGHT.h - 140, p.y)),
      ttl: 4,
    };
  } else if (name === "map") {
    game.screen = "map";
  } else if (name === "results") {
    game.mode = "campaign";
    game.result = {
      achievements: stagedAchievements(7), newAchievements: ["Mover Hunter"],
      moversCaught: 63, totalStars: 118, campaignCleared: 47,
      grade: "S", stars: 3, seconds: 54.2, bestSeconds: 63.7,
      combo: 7, misses: 1, hintsUsed: 0, found: 7, total: 7,
      findTimes: [9.8, 7.4, 11.2, 4.6, 8.9, 6.1, 6.2],
      albumNew: "ember lantern",
      levelLabel: "Level 5 of 120", placeName: "Night Market", score: 2840,
    };
    game.screen = "results";
  }
}

if (shot) stageShot(shot);

// Debug/playtest hook: lets a headless check click a real difference.
window.__blink = {
  game,
  startMode,
  resolveClick,
  differencePoint(index, side = "right") {
    const diff = game.scene.differences[index];
    const anchor = differenceAnchor(game.scene, diff, side);
    return panelPoint(side === "right" ? PANEL_RIGHT : PANEL_LEFT, anchor.x, anchor.y);
  },
  summary() {
    return {
      screen: game.screen,
      found: foundCount(),
      total: game.scene ? game.scene.differences.length : 0,
      objects: game.scene ? game.scene.objects.length : 0,
      combo: game.combo,
      misses: game.misses,
    };
  },
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
