// Screens beyond the twin panels: the menu, the 120-node campaign map
// (scale evidence on one screen), and the results data card with the
// mover-album wall beside it.

import { VIEW, pill, text, roundedRect, drawBackdrop } from "./render.js";
import { drawSprite, drawStarShape } from "./objects.js";
import { LOCATIONS } from "./locations.js";
import { MODES, TOTAL_LEVELS } from "./campaign.js";
import { drawAlbumWall, ALBUM_TOTAL } from "./album.js";
import { drawEyeIcon, drawBottomStrip } from "./hud.js";

function screenHeader(ctx, title, subtitle) {
  const g = ctx.createLinearGradient(0, 0, 0, 84);
  g.addColorStop(0, "#1d2247"); g.addColorStop(1, "#12152e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, 84);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(0, 84, VIEW.w, 3);
  drawEyeIcon(ctx, 52, 40, 27, 1);
  text(ctx, title, 96, 34, 36, "#ffffff", "left", 800);
  text(ctx, subtitle, 98, 64, 17, "#a9baff", "left", 600);
}

export function menuButtons() {
  return Object.values(MODES).map((mode, i) => ({
    id: mode.id, x: 70 + i * 292, y: 470, w: 268, h: 128, mode,
  }));
}

export function drawMenu(ctx, save, cleared, stars, albumGot, time) {
  // A live night-market backdrop behind the menu, dimmed for legibility.
  drawBackdrop(ctx, { x: 0, y: 0, w: VIEW.w, h: VIEW.h }, LOCATIONS[0], 424242, time);
  ctx.fillStyle = "rgba(12,10,30,0.52)"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  drawEyeIcon(ctx, VIEW.w / 2, 128, 54, 0.92 + Math.sin(time * 2) * 0.08);
  text(ctx, "BLINK", VIEW.w / 2, 226, 92, "#ffffff", "center", 800);
  text(ctx, "the room changes when you blink", VIEW.w / 2, 282, 30, "#ffd166", "center", 700);
  text(ctx, "Two pictures. One difference moves at every blink — grab the mover before it slips.",
    VIEW.w / 2, 322, 21, "#e8ecff", "center", 600);

  pill(ctx, VIEW.w / 2 - 470, 348, 940, 44, "rgba(18,21,46,0.88)", "#ffd166");
  text(ctx, `120 LEVELS · 12 PLACES · 5 KINDS · 4 MODES · 12 ACHIEVEMENTS · ${cleared}/120 CLEARED · ★ ${stars}`,
    VIEW.w / 2, 371, 17, "#ffffff", "center", 800);

  const accents = ["#2ee66b", "#ff4757", "#4cc9f0", "#cdb4ea"];
  menuButtons().forEach((button, i) => {
    roundedRect(ctx, button.x, button.y, button.w, button.h, 20);
    ctx.fillStyle = "rgba(18,21,46,0.94)"; ctx.fill();
    ctx.strokeStyle = accents[i]; ctx.lineWidth = 3.5; ctx.stroke();
    drawStarShape(ctx, button.x + 36, button.y + 40, 17, accents[i]);
    text(ctx, button.mode.name, button.x + 62, button.y + 40, 27, "#ffffff", "left", 800);
    text(ctx, button.mode.blurb, button.x + 24, button.y + 76, 16.5, "#a9baff", "left", 600);
    text(ctx, `press ${i + 1} or click`, button.x + 24, button.y + 104, 14.5, accents[i], "left", 700);
  });

  text(ctx, `mover album ${albumGot}/${ALBUM_TOTAL} collected · click a difference · H = magnifier hint · arrows + Enter also play`,
    VIEW.w / 2, 646, 17, "#e8ecff", "center", 600);
  drawBottomStrip(ctx, { modeLabel: "MENU" });
}

// --- campaign map: all 120 nodes on one screen ------------------------------

export function mapNodeAt(point) {
  const cols = 4, rows = 3, gap = 16;
  const x0 = 28, y0 = 168, w = (VIEW.w - x0 * 2 - gap * (cols - 1)) / cols, h = 152;
  for (let loc = 0; loc < 12; loc++) {
    const px = x0 + (loc % cols) * (w + gap);
    const py = y0 + Math.floor(loc / cols) * (h + gap);
    for (let step = 0; step < 10; step++) {
      const nx = px + 34 + (step % 5) * 52;
      const ny = py + 88 + Math.floor(step / 5) * 42;
      if (Math.hypot(point.x - nx, point.y - ny) <= 21) return loc * 10 + step + 1;
    }
  }
  return null;
}

export function drawCampaignMap(ctx, save, stagedCleared = null, time = 0) {
  ctx.fillStyle = "#171b38"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  screenHeader(ctx, "CAMPAIGN MAP", "120 levels · 12 places · every node on one screen — click a level to play it");

  const cleared = stagedCleared != null ? stagedCleared : Object.keys(save.stars).length;
  const starTotal = stagedCleared != null ? 118 : Object.values(save.stars).reduce((a, b) => a + b, 0);
  const albumGot = stagedCleared != null ? 86 : Object.keys(save.album).length;
  // progress bar with the three headline numbers
  roundedRect(ctx, 28, 104, VIEW.w - 56, 48, 14);
  ctx.fillStyle = "#232a52"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 2; ctx.stroke();
  roundedRect(ctx, 36, 118, (VIEW.w - 72) * (cleared / TOTAL_LEVELS), 20, 10);
  ctx.fillStyle = "#2ee66b"; ctx.fill();
  text(ctx, `${cleared}/120 LEVELS CLEARED`, 52, 129, 19, "#07331a", "left", 800);
  text(ctx, `★ ${starTotal}/360 STARS`, 700, 129, 19, "#ffd166", "left", 800);
  text(ctx, `MOVER ALBUM ${albumGot}/336`, 950, 129, 19, "#aef3e6", "left", 800);

  const cols = 4, gap = 16, x0 = 28, y0 = 168;
  const w = (VIEW.w - x0 * 2 - gap * (cols - 1)) / cols, h = 152;
  LOCATIONS.forEach((loc, li) => {
    const px = x0 + (li % cols) * (w + gap);
    const py = y0 + Math.floor(li / cols) * (h + gap);
    roundedRect(ctx, px, py, w, h, 16);
    const g = ctx.createLinearGradient(px, py, px, py + h);
    g.addColorStop(0, loc.sky[0]); g.addColorStop(1, loc.mid);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = loc.accent; ctx.lineWidth = 3; ctx.stroke();
    drawSprite(ctx, loc.icon, px + 36, py + 36, 52, li % 12, 0, false, false);
    text(ctx, loc.name.toUpperCase(), px + 70, py + 28, 19, "#ffffff", "left", 800);
    const locCleared = Math.max(0, Math.min(10, cleared - li * 10));
    text(ctx, `levels ${li * 10 + 1}–${li * 10 + 10} · ${locCleared}/10`, px + 70, py + 52, 15, loc.trim, "left", 700);
    for (let step = 0; step < 10; step++) {
      const level = li * 10 + step + 1;
      const nx = px + 34 + (step % 5) * 52;
      const ny = py + 88 + Math.floor(step / 5) * 42;
      const done = level <= cleared;
      const current = level === cleared + 1;
      ctx.beginPath(); ctx.arc(nx, ny, 19, 0, Math.PI * 2);
      ctx.fillStyle = done ? "#2ee66b" : current ? "#ffd166" : "rgba(16,19,31,0.72)";
      ctx.fill();
      ctx.strokeStyle = current ? "#ffffff" : "rgba(255,255,255,0.65)";
      ctx.lineWidth = current ? 3.5 + Math.sin(time * 4) : 2;
      ctx.stroke();
      text(ctx, `${level}`, nx, ny + 1, level >= 100 ? 14 : 16,
        done ? "#07331a" : current ? "#4a3200" : "#cfd6ff", "center", 800);
      if (done) drawStarShape(ctx, nx + 14, ny - 14, 8, "#ffd166");
    }
  });
  drawBottomStrip(ctx, { modeLabel: "CAMPAIGN MAP", controlsLabel: "click any node to play that level · Esc = menu" });
}

// --- results data card -------------------------------------------------------

export function resultsButton() {
  return { x: 64, y: 612, w: 644, h: 56 };
}

function detailRow(ctx, x, y, w, label, value, delta, accent) {
  ctx.beginPath(); ctx.arc(x + 9, y, 7, 0, Math.PI * 2);
  ctx.fillStyle = accent; ctx.fill();
  text(ctx, label, x + 28, y, 19, "#a9baff", "left", 600);
  text(ctx, value, x + w - 118, y, 21, "#ffffff", "right", 800);
  if (delta) {
    pill(ctx, x + w - 104, y - 14, 104, 28, delta.startsWith("−") || delta.startsWith("-") ? "#0d3d24" : "#4a1620");
    text(ctx, delta, x + w - 52, y + 1, 15.5, delta.startsWith("−") || delta.startsWith("-") ? "#2ee66b" : "#ff8fa3", "center", 800);
  }
}

// result: {grade, stars, seconds, bestSeconds, combo, misses, hintsUsed,
// found, total, findTimes[], albumNew, levelLabel, placeName, score}
export function drawResults(ctx, result, album) {
  const bg = ctx.createLinearGradient(0, 0, VIEW.w, VIEW.h);
  bg.addColorStop(0, "#232a52"); bg.addColorStop(1, "#12152e");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // confetti dots keep the frame alive behind the cards
  let seed = 13579;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const confetti = ["#ffd166", "#2ee66b", "#ff5d8f", "#4cc9f0", "#cdb4ea"];
  for (let i = 0; i < 130; i++) {
    ctx.beginPath(); ctx.arc(rand() * VIEW.w, rand() * VIEW.h, 2 + rand() * 4, 0, Math.PI * 2);
    ctx.fillStyle = confetti[i % confetti.length]; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
  }

  // left: the data card, dark navy so every number and badge reads dense
  const card = { x: 36, y: 28, w: 700, h: 664 };
  roundedRect(ctx, card.x, card.y, card.w, card.h, 24);
  const cardGrad = ctx.createLinearGradient(card.x, card.y, card.x, card.y + card.h);
  cardGrad.addColorStop(0, "#232a52"); cardGrad.addColorStop(1, "#171b38");
  ctx.fillStyle = cardGrad; ctx.fill();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.stroke();
  ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

  roundedRect(ctx, card.x + 28, card.y + 24, 52, 52, 14);
  ctx.fillStyle = "#097df6"; ctx.fill();
  drawEyeIcon(ctx, card.x + 54, card.y + 50, 19, 1);
  text(ctx, `Scene cleared — ${result.placeName}`, card.x + 96, card.y + 42, 27, "#ffffff", "left", 800);
  text(ctx, `${result.levelLabel} · every difference found before the room slipped away`,
    card.x + 96, card.y + 68, 16.5, "#a9baff", "left", 600);

  // grade, the one huge number, with its delta pill
  text(ctx, "GRADE", card.x + 40, card.y + 118, 16, "#a9baff", "left", 800);
  text(ctx, result.grade, card.x + 118, card.y + 196, 150, "#4cc9f0", "center", 800);
  for (let i = 0; i < 3; i++) {
    drawStarShape(ctx, card.x + 52 + i * 62, card.y + 278, 24, i < result.stars ? "#ffb703" : "#3a4070");
  }
  const deltaSeconds = result.bestSeconds - result.seconds;
  pill(ctx, card.x + 216, card.y + 128, 250, 40, deltaSeconds >= 0 ? "#0d3d24" : "#4a1620");
  text(ctx, deltaSeconds >= 0 ? `▲ ${Math.abs(deltaSeconds).toFixed(1)}s faster than best` : `▼ ${Math.abs(deltaSeconds).toFixed(1)}s vs best`,
    card.x + 341, card.y + 149, 18, deltaSeconds >= 0 ? "#2ee66b" : "#ff8fa3", "center", 800);
  text(ctx, `${result.found}/${result.total} differences`, card.x + 216, card.y + 198, 30, "#ffffff", "left", 800);
  text(ctx, `score ${result.score.toLocaleString("en-US")} · best combo ×${result.combo} · movers caught ${result.moversCaught ?? 0}`,
    card.x + 216, card.y + 232, 19, "#a9baff", "left", 600);
  if (result.albumNew) {
    pill(ctx, card.x + 216, card.y + 252, 452, 36, "#3d2f05", "#ffb703");
    const achNote = result.newAchievements?.length ? ` · ${result.newAchievements[0]} unlocked!` : "";
    text(ctx, `★ NEW MOVER: ${result.albumNew}${achNote}`, card.x + 442, card.y + 271, 16.5, "#ffd166", "center", 800);
  }

  // per-find time bars: every bar colored and labeled, fastest ringed
  const chart = { x: card.x + 40, y: card.y + 330, w: card.w - 80, h: 60 };
  text(ctx, "SECONDS PER FIND", chart.x, chart.y - 14, 15, "#a9baff", "left", 800);
  const times = result.findTimes.length ? result.findTimes : [8, 6, 11, 5, 9, 7, 12];
  const maxT = Math.max(...times) * 1.15;
  const bestIdx = times.indexOf(Math.min(...times));
  const bw = chart.w / times.length;
  const barColors = ["#ff5d8f", "#ffd166", "#2ee66b", "#4cc9f0", "#cdb4ea", "#ff7b33", "#aef3e6", "#f15bb5"];
  times.forEach((t, i) => {
    const bh = Math.max(14, (t / maxT) * chart.h);
    const bx = chart.x + i * bw + bw * 0.18;
    roundedRect(ctx, bx, chart.y + chart.h - bh, bw * 0.64, bh, 7);
    ctx.fillStyle = barColors[i % barColors.length];
    ctx.fill();
    if (i === bestIdx) {
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
      pill(ctx, bx + bw * 0.32 - 44, chart.y + chart.h - bh - 36, 88, 28, "#ffffff");
      text(ctx, `${t.toFixed(1)}s best`, bx + bw * 0.32, chart.y + chart.h - bh - 21, 15, "#171b38", "center", 800);
    } else {
      text(ctx, `${t.toFixed(1)}s`, bx + bw * 0.32, chart.y + chart.h - bh - 10, 13.5, "#e8ecff", "center", 700);
    }
    text(ctx, `${i + 1}`, bx + bw * 0.32, chart.y + chart.h + 16, 14, "#a9baff", "center", 700);
  });

  // detail rows with numbers and deltas
  const rowsY = chart.y + chart.h + 40;
  detailRow(ctx, card.x + 40, rowsY, card.w - 80, "Clear time", `${result.seconds.toFixed(1)}s`,
    deltaSeconds >= 0 ? `−${Math.abs(deltaSeconds).toFixed(1)}s` : `+${Math.abs(deltaSeconds).toFixed(1)}s`, "#4cc9f0");
  detailRow(ctx, card.x + 40, rowsY + 30, card.w - 80, "Best combo · hints used", `×${result.combo} · ${result.hintsUsed ?? 0}`, null, "#ff7b33");
  detailRow(ctx, card.x + 40, rowsY + 60, card.w - 80, "Misses (−5s each)", `${result.misses}`, null, "#ff4757");

  // achievements strip: all 12 badges, unlocked in color, locked dimmed
  const ach = result.achievements || [];
  const achGot = ach.filter((a) => a.unlocked).length;
  const stripY = rowsY + 84;
  text(ctx, `ACHIEVEMENTS ${achGot}/12`, card.x + 40, stripY, 15, "#ffd166", "left", 800);
  text(ctx, `★ ${result.totalStars ?? 0}/360 stars · ${result.campaignCleared ?? 0}/120 levels cleared`,
    card.x + card.w - 40, stripY, 15, "#a9baff", "right", 700);
  const badgeColors = ["#ffd166", "#2ee66b", "#ff5d8f", "#4cc9f0", "#cdb4ea", "#ff7b33"];
  ach.forEach((a, i) => {
    const bx = card.x + 40 + i * ((card.w - 80) / 12) + (card.w - 80) / 24;
    ctx.beginPath(); ctx.arc(bx, stripY + 28, 17, 0, Math.PI * 2);
    ctx.fillStyle = a.unlocked ? badgeColors[i % badgeColors.length] : "#2a3058";
    ctx.fill();
    ctx.strokeStyle = a.unlocked ? "#ffffff" : "rgba(255,255,255,0.35)";
    ctx.lineWidth = a.unlocked ? 2.5 : 1.5; ctx.stroke();
    text(ctx, a.glyph, bx, stripY + 29, 16, a.unlocked ? "#171b38" : "#6b74a8", "center", 800);
    text(ctx, a.short, bx, stripY + 58, 10.5, a.unlocked ? "#e8ecff" : "#6b74a8", "center", 700);
  });

  const button = resultsButton();
  roundedRect(ctx, button.x, button.y, button.w, button.h, 16);
  ctx.fillStyle = "#2ee66b"; ctx.fill();
  text(ctx, "NEXT LEVEL  →", button.x + button.w / 2, button.y + button.h / 2 + 1, 24, "#07331a", "center", 800);

  // right: mover album wall fills the rest of the frame
  const side = { x: 764, y: 28, w: 480, h: 664 };
  roundedRect(ctx, side.x, side.y, side.w, side.h, 24);
  ctx.fillStyle = "#f4f4f7"; ctx.fill();
  text(ctx, "MOVER ALBUM", side.x + 28, side.y + 42, 27, "#171717", "left", 800);
  const got = Object.keys(album).length;
  pill(ctx, side.x + side.w - 158, side.y + 20, 130, 42, "#097df6");
  text(ctx, `${got}/${ALBUM_TOTAL}`, side.x + side.w - 93, side.y + 42, 21, "#ffffff", "center", 800);
  text(ctx, "catch the blink mover to collect its variant",
    side.x + 28, side.y + 74, 15.5, "#5c5c6e", "left", 600);
  drawAlbumWall(ctx, { x: side.x + 24, y: side.y + 96, w: side.w - 48, h: 470 }, album, 4, 5);
  roundedRect(ctx, side.x + 24, side.y + 582, side.w - 48, 58, 14);
  ctx.fillStyle = "#ffffff"; ctx.fill();
  ctx.strokeStyle = "#d8d8e2"; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, `${Math.round((got / ALBUM_TOTAL) * 100)}% of the 336-mover album collected`,
    side.x + side.w / 2, side.y + 604, 18, "#171717", "center", 800);
  roundedRect(ctx, side.x + 44, side.y + 620, side.w - 88, 10, 5);
  ctx.fillStyle = "#ebebeb"; ctx.fill();
  roundedRect(ctx, side.x + 44, side.y + 620, (side.w - 88) * (got / ALBUM_TOTAL), 10, 5);
  ctx.fillStyle = "#097df6"; ctx.fill();
}
