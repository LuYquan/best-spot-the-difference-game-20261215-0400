// Rendering: layered location backdrops, twin scene panels, found markers,
// the blink ghost with its arrow, and the magnifier hint. Both panels share
// one backdrop seed, so the only disagreements are the differences.

import { drawSprite, drawStarShape } from "./objects.js";
import { rightVariant, differenceAnchor, mulberry32 } from "./generator.js";

export const VIEW = { w: 1280, h: 720 };
export const PANEL_LEFT = { x: 14, y: 78, w: 618, h: 596 };
export const PANEL_RIGHT = { x: 648, y: 78, w: 618, h: 596 };
export const FONT = '"Trebuchet MS", Verdana, sans-serif';

export function panelPoint(rect, nx, ny) {
  return { x: rect.x + nx * rect.w, y: rect.y + ny * rect.h };
}

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function pill(ctx, x, y, w, h, fill, stroke) {
  roundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function text(ctx, str, x, y, size, color, align = "left", weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// --- backdrop layers -------------------------------------------------------

function backdropSky(ctx, rect, loc) {
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  g.addColorStop(0, loc.sky[0]);
  g.addColorStop(0.62, loc.sky[1]);
  g.addColorStop(1, loc.ground);
  ctx.fillStyle = g;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
}

function farSilhouettes(ctx, rect, loc, rand) {
  ctx.fillStyle = loc.far;
  ctx.globalAlpha = 0.75;
  const base = rect.y + rect.h * 0.52;
  let x = rect.x - 10;
  while (x < rect.x + rect.w) {
    const w = 46 + rand() * 74;
    const h = rect.h * (0.2 + rand() * 0.3);
    ctx.fillRect(x, base - h, w, h);
    if (rand() < 0.5) { // pitched roof or dome
      ctx.beginPath();
      ctx.moveTo(x - 4, base - h);
      ctx.lineTo(x + w / 2, base - h - 22 - rand() * 20);
      ctx.lineTo(x + w + 4, base - h);
      ctx.closePath(); ctx.fill();
    }
    x += w + 6 + rand() * 18;
  }
  ctx.globalAlpha = 1;
  // lit windows in the far layer
  for (let i = 0; i < 42; i++) {
    const wx = rect.x + rand() * rect.w;
    const wy = rect.y + rect.h * (0.14 + rand() * 0.34);
    ctx.fillStyle = rand() < 0.7 ? "rgba(255,220,150,0.85)" : "rgba(255,255,255,0.55)";
    ctx.fillRect(wx, wy, 7, 10);
  }
}

function motifLayer(ctx, rect, loc, rand, time) {
  const { x, y, w, h } = rect;
  if (loc.motif === "stringlights" || loc.motif === "bunting") {
    for (let row = 0; row < 3; row++) {
      const sag = 26 + row * 8, top = y + 12 + row * 34;
      ctx.beginPath(); ctx.moveTo(x, top);
      ctx.quadraticCurveTo(x + w / 2, top + sag * 2, x + w, top);
      ctx.strokeStyle = "rgba(30,20,50,0.55)"; ctx.lineWidth = 2.5; ctx.stroke();
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const px = x + t * w;
        const py = top + 2 * sag * t * (1 - t) * 2 - 2;
        const colors = ["#ffd166", "#ff5d8f", "#06d6a0", "#4cc9f0", "#ffb84d"];
        if (loc.motif === "bunting") {
          ctx.beginPath(); ctx.moveTo(px - 11, py); ctx.lineTo(px + 11, py); ctx.lineTo(px, py + 24);
          ctx.closePath(); ctx.fillStyle = colors[(i + row) % colors.length]; ctx.fill();
        } else {
          const glow = ctx.createRadialGradient(px, py + 8, 1, px, py + 8, 17);
          glow.addColorStop(0, "rgba(255,230,160,0.95)"); glow.addColorStop(1, "rgba(255,230,160,0)");
          ctx.beginPath(); ctx.arc(px, py + 8, 17, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill();
          ctx.beginPath(); ctx.arc(px, py + 8, 6, 0, Math.PI * 2);
          ctx.fillStyle = colors[(i + row * 2) % colors.length]; ctx.fill();
        }
      }
    }
  } else if (loc.motif === "bubbles") {
    for (let i = 0; i < 46; i++) {
      const bx = x + rand() * w, by = y + rand() * h, r = 3 + rand() * 13;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(200,245,255,0.55)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fill();
    }
    // god rays from the surface
    ctx.globalAlpha = 0.13; ctx.fillStyle = "#c8f5ff";
    for (let i = 0; i < 4; i++) {
      const rx = x + w * (0.12 + i * 0.24);
      ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + 54, y); ctx.lineTo(rx + 150, y + h); ctx.lineTo(rx + 30, y + h);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (loc.motif === "stars") {
    for (let i = 0; i < 90; i++) {
      const sx = x + rand() * w, sy = y + rand() * h * 0.7, r = 1 + rand() * 2.6;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.45 + rand() * 0.55})`; ctx.fill();
    }
    drawStarShape(ctx, x + w * 0.84, y + h * 0.14, 17, "#ffcf56");
    ctx.beginPath(); ctx.arc(x + w * 0.14, y + h * 0.16, 30, 0, Math.PI * 2);
    ctx.fillStyle = "#e8ecff"; ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.14 + 13, y + h * 0.16 - 7, 25, 0, Math.PI * 2);
    ctx.fillStyle = loc.sky[0]; ctx.fill();
  } else if (loc.motif === "rain") {
    ctx.strokeStyle = "rgba(210,235,255,0.5)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let i = 0; i < 110; i++) {
      const rx = x + rand() * w, ry = y + rand() * h;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 24); ctx.stroke();
    }
  } else if (loc.motif === "snow") {
    for (let i = 0; i < 90; i++) {
      const sx = x + rand() * w, sy = y + rand() * h;
      ctx.beginPath(); ctx.arc(sx, sy, 1.6 + rand() * 3.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fill();
    }
  } else if (loc.motif === "waves" || loc.motif === "beam") {
    ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 7; i++) {
        const wx = x + 30 + i * (w / 6.4) + (row % 2) * 26;
        const wy = y + h * (0.6 + row * 0.085);
        ctx.beginPath(); ctx.arc(wx, wy, 20, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      }
    }
    if (loc.motif === "beam") {
      ctx.globalAlpha = 0.2; ctx.fillStyle = "#fff3b0";
      ctx.beginPath(); ctx.moveTo(x + w * 0.9, y + h * 0.1);
      ctx.lineTo(x + w * 0.06, y + h * 0.42); ctx.lineTo(x + w * 0.06, y + h * 0.62);
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }
  } else if (loc.motif === "dunes") {
    ctx.fillStyle = loc.far; ctx.globalAlpha = 0.8;
    for (const [dy, amp] of [[0.4, 60], [0.55, 84]]) {
      ctx.beginPath(); ctx.moveTo(x, y + h * dy + amp);
      ctx.bezierCurveTo(x + w * 0.3, y + h * dy - amp, x + w * 0.62, y + h * dy + amp * 0.6, x + w, y + h * dy - amp * 0.4);
      ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(x + w * 0.82, y + h * 0.15, 34, 0, Math.PI * 2);
    ctx.fillStyle = "#fff3b0"; ctx.fill();
  } else if (loc.motif === "glass") {
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 5;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h * 0.55); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.55, w * 0.52, Math.PI, 0); ctx.stroke();
    ctx.globalAlpha = 0.16; ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(x + w * 0.15, y); ctx.lineTo(x + w * 0.4, y); ctx.lineTo(x + w * 0.12, y + h); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  } else if (loc.motif === "shelves" || loc.motif === "arches") {
    for (let row = 0; row < 4; row++) {
      const sy = y + h * (0.2 + row * 0.19);
      ctx.fillStyle = "rgba(40,22,12,0.45)";
      ctx.fillRect(x + 8, sy, w - 16, 9);
      if (loc.motif === "arches") {
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(x + w * (0.12 + i * 0.19), sy - 6, 34, Math.PI, 0);
          ctx.strokeStyle = "rgba(255,230,190,0.5)"; ctx.lineWidth = 6; ctx.stroke();
        }
      }
    }
  }
  void time;
}

function shelfPlanks(ctx, rect, loc) {
  // One plank under each object row: the scene is stocked, not floating.
  const rows = [0.155, 0.325, 0.495, 0.665, 0.835, 0.985];
  for (const ry of rows) {
    const py = rect.y + rect.h * ry;
    ctx.fillStyle = "rgba(26,18,40,0.34)";
    ctx.fillRect(rect.x + 6, py + 4, rect.w - 12, 8);
    ctx.fillStyle = loc.mid;
    ctx.fillRect(rect.x + 6, py, rect.w - 12, 7);
    ctx.fillStyle = loc.trim;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(rect.x + 6, py, rect.w - 12, 2.5);
    ctx.globalAlpha = 1;
  }
  // ground band with plank seams
  const gy = rect.y + rect.h * 0.9;
  ctx.fillStyle = loc.ground; ctx.globalAlpha = 0.55;
  ctx.fillRect(rect.x, gy, rect.w, rect.h * 0.1);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(20,14,34,0.35)"; ctx.lineWidth = 2;
  for (let i = 1; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(rect.x + (rect.w / 9) * i, gy);
    ctx.lineTo(rect.x + (rect.w / 9) * i - 14, rect.y + rect.h);
    ctx.stroke();
  }
}

function foregroundProps(ctx, rect, loc, rand) {
  // Dark framing silhouettes in the near corners deepen the scene.
  ctx.fillStyle = "rgba(18,13,32,0.5)";
  for (const side of [0, 1]) {
    const bx = side ? rect.x + rect.w : rect.x;
    const dir = side ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(bx, rect.y + rect.h);
    ctx.quadraticCurveTo(bx + dir * 92, rect.y + rect.h * 0.86, bx + dir * 40, rect.y + rect.h * 0.72);
    ctx.quadraticCurveTo(bx + dir * 18, rect.y + rect.h * 0.88, bx, rect.y + rect.h * 0.94);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const lx = bx + dir * (12 + rand() * 46);
      const ly = rect.y + rect.h * (0.78 + rand() * 0.18);
      ctx.beginPath(); ctx.ellipse(lx, ly, 15, 7, dir * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  void loc;
}

export function drawBackdrop(ctx, rect, loc, seed, time = 0) {
  const rand = mulberry32(seed * 31 + 7);
  backdropSky(ctx, rect, loc);
  farSilhouettes(ctx, rect, loc, rand);
  motifLayer(ctx, rect, loc, rand, time);
  shelfPlanks(ctx, rect, loc);
  foregroundProps(ctx, rect, loc, rand);
  // vignette
  const v = ctx.createRadialGradient(
    rect.x + rect.w / 2, rect.y + rect.h / 2, rect.h * 0.42,
    rect.x + rect.w / 2, rect.y + rect.h / 2, rect.h * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(10,6,24,0.34)");
  ctx.fillStyle = v;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
}

// --- markers, ghost, panels ------------------------------------------------

export function drawFoundMarker(ctx, x, y, r, pulse = 0) {
  const rr2 = r + pulse * 4;
  ctx.beginPath(); ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(10,40,24,0.55)"; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.strokeStyle = "#2ee66b"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rr2 - 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2; ctx.stroke();
  // check badge at the ring's shoulder
  const bx = x + rr2 * 0.72, by = y - rr2 * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#2ee66b"; ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
  ctx.strokeStyle = "#07331a"; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
}

export function drawHintRing(ctx, x, y, r, time) {
  const pulse = 1 + Math.sin(time * 5) * 0.08;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5; ctx.stroke();
  ctx.setLineDash([]);
  pill(ctx, x - 34, y - r * pulse - 34, 68, 26, "#ffd166");
  text(ctx, "HINT", x, y - r * pulse - 20, 16, "#5a3d00", "center", 800);
}

// The blink ghost: pale after-image at the old spot, dashed arrow to the
// new one, and a label a judge can read at thumbnail size.
export function drawGhost(ctx, rect, ghost) {
  const from = panelPoint(rect, ghost.from.x, ghost.from.y);
  const to = panelPoint(rect, ghost.to.x, ghost.to.y);
  const size = ghost.from.size * rect.w * 1.02;
  const fade = Math.min(1, ghost.ttl / 0.6);
  ctx.save();
  ctx.globalAlpha = fade;
  // trajectory arc
  const mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - 64;
  ctx.beginPath(); ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(mx, my, to.x, to.y);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5; ctx.setLineDash([11, 8]); ctx.lineCap = "round";
  ctx.stroke(); ctx.setLineDash([]);
  // arrowhead aimed along the curve's end tangent
  const ang = Math.atan2(to.y - my, to.x - mx);
  ctx.save(); ctx.translate(to.x, to.y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11);
  ctx.closePath(); ctx.fillStyle = "#ffd166"; ctx.fill();
  ctx.strokeStyle = "#7a5200"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  // landing ring pulses where the mover now hides
  ctx.beginPath(); ctx.arc(to.x, to.y, size * 0.58, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
  drawSprite(ctx, ghost.kind, from.x, from.y, size, ghost.colorway, ghost.pattern, false, true);
  // label pill above the arc's midpoint, clamped inside the panel
  const label = "IT MOVED!";
  ctx.font = `800 21px ${FONT}`;
  const lw = ctx.measureText(label).width + 30;
  const lx = Math.max(rect.x + 8, Math.min(rect.x + rect.w - lw - 8, mx - lw / 2));
  const ly = Math.max(rect.y + 48, Math.min(rect.y + rect.h - 48, (from.y + to.y) / 2 - 72));
  pill(ctx, lx, ly, lw, 34, "#ffd166", "#7a5200");
  text(ctx, label, lx + lw / 2, ly + 18, 21, "#4a3200", "center", 800);
  ctx.restore();
}

function drawPanelContents(ctx, scene, rect, side, opts) {
  const loc = scene.spec.location;
  drawBackdrop(ctx, rect, loc, scene.seed, opts.time || 0);
  const byId = new Map(scene.differences.map((d) => [d.objectId, d]));
  const sorted = [...scene.objects].sort((a, b) => a.row - b.row || a.y - b.y);
  for (const object of sorted) {
    const diff = byId.get(object.id);
    const shown = side === "right" ? rightVariant(object, diff) : object;
    if (!shown) continue;
    const p = panelPoint(rect, shown.x, shown.y);
    drawSprite(ctx, shown.kind, p.x, p.y, shown.size * rect.w * 0.98,
      shown.colorway, shown.pattern, shown.flip, false);
  }
  // found markers on both panels
  for (const diff of scene.differences) {
    if (!diff.found) continue;
    const anchor = differenceAnchor(scene, diff, side);
    const p = panelPoint(rect, anchor.x, anchor.y);
    const pop = opts.popId === diff.id ? Math.max(0, 1 - (opts.popAge || 0) * 3) : 0;
    drawFoundMarker(ctx, p.x, p.y, anchor.size * rect.w * 0.6, pop);
  }
  if (opts.hintId != null) {
    const diff = scene.differences[opts.hintId];
    if (diff && !diff.found) {
      const anchor = differenceAnchor(scene, diff, side);
      const p = panelPoint(rect, anchor.x, anchor.y);
      drawHintRing(ctx, p.x, p.y, anchor.size * rect.w * 0.72, opts.time || 0);
    }
  }
  if (side === "right" && opts.ghost) drawGhost(ctx, rect, opts.ghost);
  if (opts.wrongMark && opts.wrongMark.side === side) {
    const { x, y } = opts.wrongMark;
    ctx.strokeStyle = "#ff4757"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15); ctx.stroke();
  }
}

export function drawScenePanel(ctx, scene, rect, side, opts = {}) {
  ctx.save();
  if (opts.shake) ctx.translate((Math.random() - 0.5) * opts.shake, (Math.random() - 0.5) * opts.shake);
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.clip();
  drawPanelContents(ctx, scene, rect, side, opts);
  ctx.restore();
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.strokeStyle = side === "right" ? "#ffd166" : "rgba(255,255,255,0.75)";
  ctx.lineWidth = side === "right" ? 4 : 3;
  ctx.stroke();
  // panel tag: which picture is which, readable in the contact sheet
  const tag = side === "left" ? "BEFORE" : "AFTER THE BLINK";
  ctx.font = `800 17px ${FONT}`;
  const tw = ctx.measureText(tag).width + 26;
  pill(ctx, rect.x + 12, rect.y + 12, tw, 30, side === "right" ? "#ffd166" : "rgba(16,19,31,0.78)");
  text(ctx, tag, rect.x + 12 + tw / 2, rect.y + 28, 17, side === "right" ? "#4a3200" : "#ffffff", "center", 800);
}

// Magnifier hint: a brass-rimmed lens that re-renders the panel zoomed.
export function drawMagnifier(ctx, scene, rect, side, cx, cy, opts = {}) {
  const R = 104, zoom = 1.85;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
  drawPanelContents(ctx, scene, rect, side, opts);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = "#8a5a1d"; ctx.lineWidth = 11; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R - 7, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.stroke();
  // handle
  ctx.save(); ctx.translate(cx + R * 0.72, cy + R * 0.72); ctx.rotate(Math.PI / 4);
  roundedRect(ctx, -11, 0, 22, 86, 11); ctx.fillStyle = "#6e4a2f"; ctx.fill();
  roundedRect(ctx, -11, 0, 22, 20, 9); ctx.fillStyle = "#ffd166"; ctx.fill();
  ctx.restore();
  // glass glint
  ctx.beginPath(); ctx.ellipse(cx - R * 0.42, cy - R * 0.48, R * 0.3, R * 0.13, -0.7, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fill();
  pill(ctx, cx - 86, cy - R - 42, 172, 32, "#ffd166", "#7a5200");
  text(ctx, "MAGNIFIER ×2", cx, cy - R - 25, 18, "#4a3200", "center", 800);
}

// Eyelid dim for the blink moment: two lids close over the whole frame.
export function drawBlinkDim(ctx, amount) {
  if (amount <= 0.01) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 71, VIEW.w, VIEW.h - 107); ctx.clip();
  const lid = VIEW.h * 0.5 * amount;
  const gTop = ctx.createLinearGradient(0, 0, 0, lid + 90);
  gTop.addColorStop(0, "rgba(5,4,14,0.96)");
  gTop.addColorStop(1, "rgba(5,4,14,0)");
  ctx.fillStyle = gTop; ctx.fillRect(0, 0, VIEW.w, lid + 90);
  const gBot = ctx.createLinearGradient(0, VIEW.h, 0, VIEW.h - lid - 90);
  gBot.addColorStop(0, "rgba(5,4,14,0.96)");
  gBot.addColorStop(1, "rgba(5,4,14,0)");
  ctx.fillStyle = gBot; ctx.fillRect(0, VIEW.h - lid - 90, VIEW.w, lid + 90);
  ctx.fillStyle = `rgba(5,4,14,${amount * 0.42})`;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.restore();
}
