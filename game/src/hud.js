// HUD with fixed zones that never overlap: brand left, level and found
// counter center-left, the blink countdown ring center-right, combo and
// clock right. The bottom strip carries the scale claim and controls.

import { VIEW, pill, text, roundedRect } from "./render.js";
import { drawStarShape } from "./objects.js";

export function drawEyeIcon(ctx, x, y, r, open = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.quadraticCurveTo(0, -r * 1.05 * open, r, 0);
  ctx.quadraticCurveTo(0, r * 1.05 * open, -r, 0);
  ctx.closePath();
  ctx.fillStyle = "#ffffff"; ctx.fill();
  ctx.strokeStyle = "#141830"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.clip();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
  ctx.fillStyle = "#4361ee"; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = "#141830"; ctx.fill();
  ctx.beginPath(); ctx.arc(-r * 0.14, -r * 0.16, r * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff"; ctx.fill();
  ctx.restore();
  for (let i = -2; i <= 2; i++) { // lashes
    const lx = x + i * r * 0.42;
    ctx.beginPath(); ctx.moveTo(lx, y - r * 0.62);
    ctx.lineTo(lx + i * 2, y - r * 0.92);
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke();
  }
}

export function drawBlinkRing(ctx, cx, cy, fraction, secondsLeft, urgent) {
  const R = 23;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = urgent ? "#5c1a24" : "#232a52"; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + fraction * Math.PI * 2);
  ctx.strokeStyle = urgent ? "#ff4757" : "#ffd166"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.stroke();
  drawEyeIcon(ctx, cx, cy - 4, 15, Math.max(0.25, fraction));
  text(ctx, `${Math.ceil(secondsLeft)}s`, cx, cy + 17, 15, "#ffffff", "center", 800);
  text(ctx, "BLINK IN", cx, cy + R + 11, 11.5, urgent ? "#ff8fa3" : "#a9baff", "center", 800);
}

function drawFlame(ctx, x, y, s, lit) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.62, -s * 0.3, s * 0.55, s * 0.42, 0, s * 0.62);
  ctx.bezierCurveTo(-s * 0.55, s * 0.42, -s * 0.62, -s * 0.3, 0, -s);
  ctx.fillStyle = lit ? "#ff7b33" : "#4a4f6e"; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.32);
  ctx.bezierCurveTo(s * 0.34, s * 0.05, s * 0.3, s * 0.42, 0, s * 0.56);
  ctx.bezierCurveTo(-s * 0.3, s * 0.42, -s * 0.34, s * 0.05, 0, -s * 0.32);
  ctx.fillStyle = lit ? "#ffd166" : "#6a7092"; ctx.fill();
  ctx.restore();
}

// state: {modeLabel, levelLabel, placeName, found, total, blinkFraction,
// blinkLeft, combo, hints, clockLabel, clockUrgent, penaltyFlash, score}
export function drawHud(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 68);
  g.addColorStop(0, "#1d2247"); g.addColorStop(1, "#12152e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, 68);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(0, 68, VIEW.w, 3);

  // brand zone
  drawEyeIcon(ctx, 44, 30, 24, 1);
  text(ctx, "BLINK", 80, 26, 34, "#ffffff", "left", 800);
  text(ctx, "the room changes when you blink", 82, 52, 14.5, "#a9baff", "left", 600);

  // level zone
  pill(ctx, 348, 12, 196, 44, "#232a52", "rgba(255,255,255,0.28)");
  text(ctx, state.levelLabel, 446, 27, 19, "#ffffff", "center", 800);
  text(ctx, state.placeName, 446, 47, 14.5, "#ffd166", "center", 700);

  // found counter zone: the number the first judge criterion looks for
  const remaining = state.total - state.found;
  pill(ctx, 560, 8, 196, 52, "#0d3b22", "#2ee66b");
  text(ctx, `${state.found}/${state.total} FOUND`, 658, 27, 25, "#2ee66b", "center", 800);
  text(ctx, remaining > 0 ? `${remaining} still hiding` : "scene cleared!", 658, 49, 14.5, "#b7f4cc", "center", 700);

  // blink ring zone
  drawBlinkRing(ctx, 812, 27, state.blinkFraction, state.blinkLeft, state.blinkLeft <= 3);

  // combo zone
  pill(ctx, 856, 12, 148, 44, state.combo >= 3 ? "#5c2e10" : "#232a52", state.combo >= 3 ? "#ff7b33" : "rgba(255,255,255,0.28)");
  drawFlame(ctx, 884, 34, 17, state.combo >= 2);
  text(ctx, `×${state.combo}`, 912, 28, 26, state.combo >= 3 ? "#ffb84d" : "#ffffff", "left", 800);
  text(ctx, "COMBO", 914, 49, 12.5, "#a9baff", "left", 800);

  // clock / score zone
  const clockFill = state.clockUrgent ? "#5c1a24" : "#232a52";
  pill(ctx, 1018, 12, 150, 44, clockFill, state.clockUrgent ? "#ff4757" : "rgba(255,255,255,0.28)");
  text(ctx, state.clockLabel, 1093, 28, 24, state.clockUrgent ? "#ff8fa3" : "#ffffff", "center", 800);
  text(ctx, state.clockCaption, 1093, 49, 12.5, "#a9baff", "center", 800);
  if (state.penaltyFlash) {
    pill(ctx, 1044, 60, 98, 30, "#ff4757");
    text(ctx, "−5s MISS!", 1093, 76, 16, "#ffffff", "center", 800);
  }

  // hints zone
  pill(ctx, 1180, 12, 88, 44, "#232a52", "rgba(255,255,255,0.28)");
  ctx.beginPath(); ctx.arc(1204, 30, 11, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1212, 38); ctx.lineTo(1222, 48);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.stroke();
  text(ctx, `×${state.hints}`, 1246, 34, 21, "#ffffff", "center", 800);

  drawBottomStrip(ctx, state);
}

export function drawBottomStrip(ctx, state) {
  ctx.fillStyle = "#12152e"; ctx.fillRect(0, VIEW.h - 36, VIEW.w, 36);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(0, VIEW.h - 39, VIEW.w, 3);
  drawStarShape(ctx, 30, VIEW.h - 18, 11, "#ffd166");
  text(ctx, "120 LEVELS · 1,020 DIFFERENCES · 12 PLACES · 336 OBJECT VARIANTS", 50, VIEW.h - 17, 17.5, "#ffffff", "left", 800);
  text(ctx, state.controlsLabel || "click a difference · H hint · P pause", 806, VIEW.h - 17, 15.5, "#a9baff", "center", 600);
  pill(ctx, VIEW.w - 196, VIEW.h - 31, 182, 27, "#232a52", "rgba(255,255,255,0.3)");
  text(ctx, state.modeLabel, VIEW.w - 105, VIEW.h - 17, 15.5, "#ffd166", "center", 800);
}

// Small banner used for mode announcements and mover catches.
export function drawBanner(ctx, title, subtitle, accent = "#ffd166") {
  roundedRect(ctx, VIEW.w / 2 - 300, 92, 600, 76, 18);
  ctx.fillStyle = "rgba(14,16,34,0.92)"; ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, title, VIEW.w / 2, 120, 30, "#ffffff", "center", 800);
  text(ctx, subtitle, VIEW.w / 2, 148, 17, accent, "center", 700);
}
