// The object library: 28 hand-drawn sprite kinds x 12 colorways = 336 object
// variants, each also carrying one of 6 surface patterns. Every sprite is
// drawn with canvas paths (awnings, rigging, gills, book spines, portholes),
// never a bare geometric shape, so a scene reads as a place worth studying.

export const SPRITE_KINDS = [
  "lantern", "stall", "sign", "bottle", "crate", "kettle", "banner", "jar",
  "boat", "barrel", "lamp", "buoy", "fish", "anchor", "plant", "mushroom",
  "flower", "book", "candle", "clock", "cactus", "balloon", "candy", "star",
  "shell", "rocket", "umbrella", "cat",
];

// 12 colorways: main body, dark shade, light tint, pop accent.
export const COLORWAYS = [
  { main: "#e4572e", dark: "#a83a1c", light: "#ffb59a", pop: "#ffd166" },
  { main: "#2a9d8f", dark: "#1b6b62", light: "#a7e8df", pop: "#f4f1de" },
  { main: "#4361ee", dark: "#2c3fa3", light: "#a9baff", pop: "#ffd166" },
  { main: "#ef476f", dark: "#b02a4c", light: "#ffc2d4", pop: "#fff3b0" },
  { main: "#f2b705", dark: "#b8860b", light: "#ffe9a3", pop: "#e4572e" },
  { main: "#7b5ea7", dark: "#543d78", light: "#cdb4ea", pop: "#aef3e6" },
  { main: "#06a77d", dark: "#046c52", light: "#9fe8cf", pop: "#ffd166" },
  { main: "#118ab2", dark: "#0b5d79", light: "#9adcf5", pop: "#ff8fa3" },
  { main: "#e07a5f", dark: "#a9502f", light: "#f7c9b8", pop: "#3d405b" },
  { main: "#5a9367", dark: "#3c6547", light: "#b7ddc0", pop: "#f2cc8f" },
  { main: "#d64550", dark: "#99272f", light: "#f4a9ae", pop: "#ffe8c9" },
  { main: "#3d7ea6", dark: "#27536e", light: "#a8d3ea", pop: "#ffb84d" },
];

export const PATTERNS = ["plain", "stripes", "dots", "checks", "stars", "zigzag"];

// 28 kinds x 12 colorways; patterns multiply the surface, not the claim.
export const OBJECT_VARIANT_COUNT = SPRITE_KINDS.length * COLORWAYS.length;

export function variantName(kind, colorway, pattern) {
  const names = ["ember", "jade", "cobalt", "rose", "marigold", "violet",
    "fern", "lagoon", "clay", "moss", "crimson", "harbor"];
  return `${names[colorway % names.length]} ${kind}${pattern ? " · " + PATTERNS[pattern] : ""}`;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}

function disc(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function strokeLine(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}

// Surface pattern clipped to the sprite's core box, drawn after the body.
function applyPattern(ctx, pattern, s, color) {
  if (!pattern) return;
  ctx.save();
  rr(ctx, -s * 0.34, -s * 0.34, s * 0.68, s * 0.68, s * 0.16); ctx.clip();
  ctx.globalAlpha = 0.3; ctx.fillStyle = color; ctx.strokeStyle = color;
  if (pattern === 1) { // stripes
    for (let i = -3; i < 4; i++) ctx.fillRect(i * s * 0.16 - s * 0.035, -s * 0.4, s * 0.07, s * 0.8);
  } else if (pattern === 2) { // dots
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++)
      disc(ctx, a * s * 0.17 + (b % 2 ? s * 0.08 : 0), b * s * 0.17, s * 0.04, color);
  } else if (pattern === 3) { // checks
    for (let a = -2; a < 2; a++) for (let b = -2; b < 2; b++)
      if ((a + b) % 2 === 0) ctx.fillRect(a * s * 0.18, b * s * 0.18, s * 0.18, s * 0.18);
  } else if (pattern === 4) { // stars
    for (const [px, py] of [[-0.18, -0.15], [0.15, -0.22], [0, 0.05], [-0.2, 0.22], [0.2, 0.18]])
      drawStarShape(ctx, px * s, py * s, s * 0.075, color);
  } else if (pattern === 5) { // zigzag
    ctx.lineWidth = s * 0.055; ctx.beginPath();
    for (let row = -1; row <= 1; row++) {
      for (let i = 0; i <= 6; i++) {
        const px = -s * 0.36 + i * s * 0.12;
        const py = row * s * 0.22 + (i % 2 ? -s * 0.06 : s * 0.06);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawStarShape(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function outline(ctx, s) {
  ctx.strokeStyle = "rgba(24,20,38,0.35)"; ctx.lineWidth = Math.max(1, s * 0.03);
}

// --- sprite painters, one per kind, centered on (0,0), box size s ---

function paintLantern(ctx, s, c) {
  strokeLine(ctx, 0, -s * 0.5, 0, -s * 0.34, c.dark, s * 0.05);
  rr(ctx, -s * 0.16, -s * 0.38, s * 0.32, s * 0.1, s * 0.03); ctx.fillStyle = c.dark; ctx.fill();
  const g = ctx.createRadialGradient(0, 0, s * 0.05, 0, 0, s * 0.42);
  g.addColorStop(0, c.light); g.addColorStop(0.55, c.main); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.36, s * 0.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill(); outline(ctx, s); ctx.stroke();
  for (const k of [-0.22, -0.11, 0, 0.11, 0.22]) {
    ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * s + s * 0.02, s * 0.4, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(90,30,10,0.35)"; ctx.lineWidth = s * 0.025; ctx.stroke();
  }
  disc(ctx, 0, -s * 0.02, s * 0.11, c.pop);
  rr(ctx, -s * 0.14, s * 0.36, s * 0.28, s * 0.09, s * 0.03); ctx.fillStyle = c.dark; ctx.fill();
  for (let i = -2; i <= 2; i++) strokeLine(ctx, i * s * 0.05, s * 0.45, i * s * 0.07, s * 0.58, c.pop, s * 0.03);
}

function paintStall(ctx, s, c) {
  for (const px of [-0.4, 0.4]) { rr(ctx, px * s - s * 0.035, -s * 0.18, s * 0.07, s * 0.62, s * 0.02); ctx.fillStyle = "#6e4a2f"; ctx.fill(); }
  for (let i = 0; i < 5; i++) { // striped awning with scalloped edge
    const x = -s * 0.5 + i * s * 0.2;
    poly(ctx, [[x, -s * 0.2], [x + s * 0.2, -s * 0.2], [x + s * 0.16, -s * 0.46], [x + s * 0.04, -s * 0.46]], i % 2 ? c.light : c.main);
    disc(ctx, x + s * 0.1, -s * 0.2, s * 0.1, i % 2 ? c.light : c.main);
  }
  rr(ctx, -s * 0.44, s * 0.08, s * 0.88, s * 0.14, s * 0.03); ctx.fillStyle = "#8a5a3b"; ctx.fill();
  rr(ctx, -s * 0.44, s * 0.22, s * 0.88, s * 0.26, s * 0.03); ctx.fillStyle = c.dark; ctx.fill();
  for (let i = 0; i < 4; i++) { // goods on the counter
    disc(ctx, -s * 0.3 + i * s * 0.2, -s * 0.02, s * 0.085, i % 2 ? c.pop : c.light);
    disc(ctx, -s * 0.27 + i * s * 0.2, -s * 0.06, s * 0.03, "rgba(255,255,255,0.75)");
  }
  rr(ctx, -s * 0.2, s * 0.3, s * 0.4, s * 0.12, s * 0.04); ctx.fillStyle = c.pop; ctx.fill();
}

function paintSign(ctx, s, c) {
  rr(ctx, -s * 0.05, -s * 0.05, s * 0.1, s * 0.55, s * 0.03); ctx.fillStyle = "#6e4a2f"; ctx.fill();
  rr(ctx, -s * 0.46, -s * 0.48, s * 0.92, s * 0.52, s * 0.09); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  rr(ctx, -s * 0.38, -s * 0.4, s * 0.76, s * 0.36, s * 0.06); ctx.fillStyle = c.light; ctx.fill();
  drawStarShape(ctx, -s * 0.24, -s * 0.22, s * 0.11, c.dark);
  for (let i = 0; i < 3; i++) { rr(ctx, -s * 0.06, -s * 0.34 + i * s * 0.13, s * (0.34 - i * 0.07), s * 0.07, s * 0.03); ctx.fillStyle = c.dark; ctx.fill(); }
  disc(ctx, -s * 0.4, -s * 0.42, s * 0.035, c.pop); disc(ctx, s * 0.4, -s * 0.42, s * 0.035, c.pop);
}

function paintBottle(ctx, s, c) {
  rr(ctx, -s * 0.09, -s * 0.5, s * 0.18, s * 0.12, s * 0.03); ctx.fillStyle = c.pop; ctx.fill();
  poly(ctx, [[-s * 0.11, -s * 0.38], [s * 0.11, -s * 0.38], [s * 0.24, -s * 0.12], [s * 0.24, s * 0.44], [-s * 0.24, s * 0.44], [-s * 0.24, -s * 0.12]], c.main);
  outline(ctx, s); ctx.stroke();
  rr(ctx, -s * 0.24, s * 0.02, s * 0.48, s * 0.26, s * 0.02); ctx.fillStyle = c.light; ctx.fill();
  drawStarShape(ctx, 0, s * 0.15, s * 0.09, c.dark);
  rr(ctx, -s * 0.17, -s * 0.3, s * 0.08, s * 0.66, s * 0.04); ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fill();
  disc(ctx, s * 0.1, -s * 0.2, s * 0.045, "rgba(255,255,255,0.7)");
  disc(ctx, s * 0.05, s * 0.36, s * 0.035, "rgba(255,255,255,0.6)");
}

function paintCrate(ctx, s, c) {
  rr(ctx, -s * 0.44, -s * 0.4, s * 0.88, s * 0.84, s * 0.05); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  for (let i = 0; i < 3; i++) { rr(ctx, -s * 0.44, -s * 0.4 + i * s * 0.28, s * 0.88, s * 0.2, s * 0.03); ctx.fillStyle = i % 2 ? c.light : c.main; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1; }
  strokeLine(ctx, -s * 0.44, -s * 0.4, s * 0.44, s * 0.44, c.dark, s * 0.07);
  strokeLine(ctx, s * 0.44, -s * 0.4, -s * 0.44, s * 0.44, c.dark, s * 0.07);
  rr(ctx, -s * 0.44, -s * 0.4, s * 0.88, s * 0.84, s * 0.05); ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.06; ctx.stroke();
  for (const [px, py] of [[-0.38, -0.34], [0.38, -0.34], [-0.38, 0.38], [0.38, 0.38]]) disc(ctx, px * s, py * s, s * 0.04, c.pop);
}

function paintKettle(ctx, s, c) {
  ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.3, Math.PI, 0); ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.06; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, s * 0.14, s * 0.38, s * 0.32, 0, 0, Math.PI * 2); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  poly(ctx, [[s * 0.3, s * 0.02], [s * 0.56, -s * 0.18], [s * 0.5, s * 0.06], [s * 0.32, s * 0.18]], c.dark);
  disc(ctx, 0, -s * 0.2, s * 0.09, c.pop);
  rr(ctx, -s * 0.2, -s * 0.22, s * 0.4, s * 0.09, s * 0.04); ctx.fillStyle = c.dark; ctx.fill();
  ctx.beginPath(); ctx.ellipse(-s * 0.14, s * 0.08, s * 0.1, s * 0.18, -0.4, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fill();
  for (const k of [-0.15, 0, 0.15]) { ctx.beginPath(); ctx.arc(k * s, -s * 0.34, s * 0.07, Math.PI * 0.9, Math.PI * 1.9); ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = s * 0.035; ctx.stroke(); }
}

function paintBanner(ctx, s, c) {
  strokeLine(ctx, -s * 0.48, -s * 0.44, s * 0.48, -s * 0.44, c.dark, s * 0.05);
  for (let i = 0; i < 4; i++) {
    const x = -s * 0.44 + i * s * 0.23;
    poly(ctx, [[x, -s * 0.44], [x + s * 0.2, -s * 0.44], [x + s * 0.1, -s * 0.02]], i % 2 ? c.pop : c.main);
    disc(ctx, x + s * 0.1, -s * 0.3, s * 0.04, c.light);
  }
  rr(ctx, -s * 0.3, s * 0.08, s * 0.6, s * 0.36, s * 0.05); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  poly(ctx, [[-s * 0.3, s * 0.44], [0, s * 0.3], [s * 0.3, s * 0.44]], c.dark);
  drawStarShape(ctx, 0, s * 0.24, s * 0.12, c.pop);
}

function paintJar(ctx, s, c) {
  rr(ctx, -s * 0.2, -s * 0.48, s * 0.4, s * 0.12, s * 0.04); ctx.fillStyle = c.dark; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, -s * 0.36); ctx.bezierCurveTo(-s * 0.44, -s * 0.2, -s * 0.42, s * 0.3, -s * 0.3, s * 0.44);
  ctx.lineTo(s * 0.3, s * 0.44); ctx.bezierCurveTo(s * 0.42, s * 0.3, s * 0.44, -s * 0.2, s * 0.22, -s * 0.36);
  ctx.closePath(); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, s * 0.18, s * 0.34, s * 0.24, 0, 0, Math.PI); ctx.fillStyle = c.light; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
  for (const [px, py] of [[-0.16, 0.05], [0.05, -0.08], [0.18, 0.16], [-0.05, 0.28]]) disc(ctx, px * s, py * s, s * 0.07, c.pop);
  rr(ctx, -s * 0.3, -s * 0.24, s * 0.09, s * 0.5, s * 0.045); ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fill();
}

function paintBoat(ctx, s, c) {
  strokeLine(ctx, 0, -s * 0.5, 0, s * 0.1, "#6e4a2f", s * 0.06);
  poly(ctx, [[s * 0.04, -s * 0.48], [s * 0.04, s * 0.02], [s * 0.42, s * 0.02]], c.light);
  poly(ctx, [[-s * 0.04, -s * 0.4], [-s * 0.04, s * 0.02], [-s * 0.34, s * 0.02]], c.main);
  poly(ctx, [[0, -s * 0.5], [s * 0.22, -s * 0.42], [0, -s * 0.34]], c.pop);
  poly(ctx, [[-s * 0.5, s * 0.12], [s * 0.5, s * 0.12], [s * 0.34, s * 0.42], [-s * 0.34, s * 0.42]], c.dark);
  rr(ctx, -s * 0.5, s * 0.08, s, s * 0.1, s * 0.04); ctx.fillStyle = c.main; ctx.fill();
  for (let i = 0; i < 3; i++) { disc(ctx, -s * 0.24 + i * s * 0.24, s * 0.28, s * 0.065, c.pop); disc(ctx, -s * 0.24 + i * s * 0.24, s * 0.28, s * 0.035, c.dark); }
  for (const k of [-0.3, 0, 0.3]) { ctx.beginPath(); ctx.arc(k * s, s * 0.52, s * 0.12, Math.PI, 0); ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = s * 0.04; ctx.stroke(); }
}

function paintBarrel(ctx, s, c) {
  ctx.beginPath();
  ctx.moveTo(-s * 0.32, -s * 0.44); ctx.bezierCurveTo(-s * 0.46, -s * 0.1, -s * 0.46, s * 0.1, -s * 0.32, s * 0.44);
  ctx.lineTo(s * 0.32, s * 0.44); ctx.bezierCurveTo(s * 0.46, s * 0.1, s * 0.46, -s * 0.1, s * 0.32, -s * 0.44);
  ctx.closePath(); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -s * 0.44, s * 0.32, s * 0.09, 0, 0, Math.PI * 2); ctx.fillStyle = c.light; ctx.fill(); ctx.stroke();
  for (const y of [-0.26, 0.02, 0.3]) { rr(ctx, -s * 0.45, y * s, s * 0.9, s * 0.09, s * 0.04); ctx.fillStyle = c.dark; ctx.fill(); }
  for (const k of [-0.18, 0, 0.18]) strokeLine(ctx, k * s, -s * 0.4, k * s * 1.25, s * 0.42, "rgba(60,35,15,0.35)", s * 0.03);
  disc(ctx, 0, -s * 0.44, s * 0.06, c.pop);
}

function paintLamp(ctx, s, c) {
  const g = ctx.createRadialGradient(0, -s * 0.12, s * 0.05, 0, -s * 0.12, s * 0.55);
  g.addColorStop(0, "rgba(255,230,160,0.85)"); g.addColorStop(1, "rgba(255,230,160,0)");
  disc(ctx, 0, -s * 0.12, s * 0.55, g);
  rr(ctx, -s * 0.05, s * 0.05, s * 0.1, s * 0.4, s * 0.03); ctx.fillStyle = c.dark; ctx.fill();
  rr(ctx, -s * 0.2, s * 0.42, s * 0.4, s * 0.09, s * 0.04); ctx.fillStyle = c.dark; ctx.fill();
  poly(ctx, [[-s * 0.34, -s * 0.06], [s * 0.34, -s * 0.06], [s * 0.18, -s * 0.42], [-s * 0.18, -s * 0.42]], c.main);
  outline(ctx, s); ctx.stroke();
  disc(ctx, 0, -s * 0.02, s * 0.13, "#fff3b0"); ring(ctx, 0, -s * 0.02, s * 0.13, c.pop, s * 0.04);
  disc(ctx, 0, -s * 0.46, s * 0.06, c.pop);
}

function paintBuoy(ctx, s, c) {
  disc(ctx, 0, s * 0.08, s * 0.4, c.main); outline(ctx, s); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.4, 0, Math.PI * 2); ctx.clip();
  rr(ctx, -s * 0.42, -s * 0.06, s * 0.84, s * 0.2, 0); ctx.fillStyle = c.light; ctx.fill();
  rr(ctx, -s * 0.42, s * 0.3, s * 0.84, s * 0.2, 0); ctx.fillStyle = c.dark; ctx.fill();
  ctx.restore();
  ring(ctx, 0, -s * 0.4, s * 0.11, c.dark, s * 0.06);
  drawStarShape(ctx, 0, s * 0.04, s * 0.11, c.pop);
  for (const k of [-0.28, 0.05, 0.34]) { ctx.beginPath(); ctx.arc(k * s, s * 0.54, s * 0.11, Math.PI, 0); ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = s * 0.04; ctx.stroke(); }
}

function paintFish(ctx, s, c) {
  poly(ctx, [[s * 0.22, 0], [s * 0.52, -s * 0.3], [s * 0.46, 0], [s * 0.52, s * 0.3]], c.dark);
  ctx.beginPath(); ctx.ellipse(-s * 0.05, 0, s * 0.42, s * 0.28, 0, 0, Math.PI * 2);
  ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(-s * 0.05, 0, s * 0.42, s * 0.28, 0, 0, Math.PI * 2); ctx.clip();
  for (let i = 0; i < 3; i++) { rr(ctx, -s * 0.05 + i * s * 0.16, -s * 0.3, s * 0.08, s * 0.6, 0); ctx.fillStyle = c.light; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  poly(ctx, [[-s * 0.02, -s * 0.24], [s * 0.18, -s * 0.44], [s * 0.24, -s * 0.18]], c.pop);
  poly(ctx, [[-s * 0.08, s * 0.1], [s * 0.1, s * 0.34], [s * 0.16, s * 0.06]], c.pop);
  disc(ctx, -s * 0.3, -s * 0.07, s * 0.075, "#ffffff"); disc(ctx, -s * 0.31, -s * 0.07, s * 0.04, "#1c1c2e");
  ctx.beginPath(); ctx.arc(-s * 0.42, s * 0.06, s * 0.07, -0.6, 1.2); ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.04; ctx.stroke();
  disc(ctx, -s * 0.52, -s * 0.24, s * 0.05, "rgba(255,255,255,0.8)"); disc(ctx, -s * 0.44, -s * 0.4, s * 0.035, "rgba(255,255,255,0.7)");
}

function paintAnchor(ctx, s, c) {
  ring(ctx, 0, -s * 0.4, s * 0.11, c.dark, s * 0.06);
  strokeLine(ctx, 0, -s * 0.3, 0, s * 0.38, c.main, s * 0.11);
  strokeLine(ctx, -s * 0.26, -s * 0.16, s * 0.26, -s * 0.16, c.main, s * 0.09);
  ctx.beginPath(); ctx.arc(0, s * 0.02, s * 0.4, Math.PI * 0.12, Math.PI * 0.88); ctx.strokeStyle = c.main; ctx.lineWidth = s * 0.1; ctx.stroke();
  poly(ctx, [[-s * 0.48, s * 0.08], [-s * 0.3, s * 0.3], [-s * 0.24, s * 0.02]], c.dark);
  poly(ctx, [[s * 0.48, s * 0.08], [s * 0.3, s * 0.3], [s * 0.24, s * 0.02]], c.dark);
  for (const px of [-0.26, 0.26]) disc(ctx, px * s, -s * 0.16, s * 0.06, c.pop);
  ctx.beginPath(); ctx.moveTo(s * 0.08, -s * 0.46); ctx.bezierCurveTo(s * 0.4, -s * 0.3, s * 0.34, -s * 0.02, s * 0.14, s * 0.12);
  ctx.strokeStyle = c.pop; ctx.lineWidth = s * 0.045; ctx.setLineDash([s * 0.07, s * 0.05]); ctx.stroke(); ctx.setLineDash([]);
}

function paintPlant(ctx, s, c) {
  poly(ctx, [[-s * 0.3, s * 0.12], [s * 0.3, s * 0.12], [s * 0.22, s * 0.46], [-s * 0.22, s * 0.46]], c.main);
  outline(ctx, s); ctx.stroke();
  rr(ctx, -s * 0.34, s * 0.02, s * 0.68, s * 0.13, s * 0.04); ctx.fillStyle = c.dark; ctx.fill();
  drawStarShape(ctx, 0, s * 0.29, s * 0.09, c.pop);
  for (const [ang, len] of [[-0.9, 0.42], [-0.45, 0.52], [0, 0.58], [0.45, 0.52], [0.9, 0.42]]) {
    const ex = Math.sin(ang) * len * s, ey = -Math.cos(ang) * len * s;
    strokeLine(ctx, 0, s * 0.04, ex, ey, "#2f7d4f", s * 0.045);
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s * 0.09, s * 0.17, 0, 0, Math.PI * 2);
    ctx.fillStyle = c.light; ctx.fill(); ctx.strokeStyle = "#2f7d4f"; ctx.lineWidth = s * 0.03; ctx.stroke();
    strokeLine(ctx, 0, s * 0.06, 0, -s * 0.22, "#2f7d4f", s * 0.025);
    ctx.restore();
  }
}

function paintMushroom(ctx, s, c) {
  poly(ctx, [[-s * 0.16, s * 0.44], [-s * 0.11, -s * 0.02], [s * 0.11, -s * 0.02], [s * 0.16, s * 0.44]], "#f7ead2");
  outline(ctx, s); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -s * 0.02, s * 0.46, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  for (const [px, py, r] of [[-0.24, -0.22, 0.09], [0.05, -0.36, 0.11], [0.28, -0.16, 0.075], [-0.02, -0.14, 0.06]])
    disc(ctx, px * s, py * s, r * s, c.light);
  rr(ctx, -s * 0.46, -s * 0.06, s * 0.92, s * 0.09, s * 0.04); ctx.fillStyle = c.dark; ctx.fill();
  for (const px of [-0.34, -0.2, 0.24, 0.38]) strokeLine(ctx, px * s, s * 0.46, px * s + s * 0.04, s * 0.34, "#3c8a54", s * 0.04);
  disc(ctx, -s * 0.05, s * 0.2, s * 0.04, c.pop); disc(ctx, s * 0.07, s * 0.32, s * 0.035, c.pop);
}

function paintFlower(ctx, s, c) {
  strokeLine(ctx, 0, s * 0.48, 0, s * 0.02, "#2f7d4f", s * 0.06);
  ctx.save(); ctx.translate(-s * 0.16, s * 0.28); ctx.rotate(-0.7);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.16, s * 0.08, 0, 0, Math.PI * 2); ctx.fillStyle = "#57a773"; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(s * 0.16, s * 0.38); ctx.rotate(0.7);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.16, s * 0.08, 0, 0, Math.PI * 2); ctx.fillStyle = "#57a773"; ctx.fill(); ctx.restore();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save(); ctx.translate(Math.cos(a) * s * 0.24, -s * 0.18 + Math.sin(a) * s * 0.24); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.17, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? c.light : c.main; ctx.fill(); outline(ctx, s); ctx.stroke(); ctx.restore();
  }
  disc(ctx, 0, -s * 0.18, s * 0.15, c.pop); ring(ctx, 0, -s * 0.18, s * 0.15, c.dark, s * 0.035);
  for (let i = 0; i < 7; i++) disc(ctx, Math.cos(i * 2.4) * s * 0.08, -s * 0.18 + Math.sin(i * 2.4) * s * 0.08, s * 0.028, c.dark);
}

function paintBook(ctx, s, c) {
  rr(ctx, -s * 0.34, -s * 0.46, s * 0.68, s * 0.92, s * 0.06); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  rr(ctx, -s * 0.26, -s * 0.4, s * 0.54, s * 0.8, s * 0.04); ctx.fillStyle = "#fff8e7"; ctx.fill();
  rr(ctx, -s * 0.34, -s * 0.46, s * 0.14, s * 0.92, s * 0.05); ctx.fillStyle = c.dark; ctx.fill();
  drawStarShape(ctx, s * 0.02, -s * 0.2, s * 0.13, c.pop);
  for (let i = 0; i < 3; i++) { rr(ctx, -s * 0.12, -s * 0.0 + i * s * 0.13, s * 0.3, s * 0.06, s * 0.03); ctx.fillStyle = c.dark; ctx.globalAlpha = 0.65; ctx.fill(); ctx.globalAlpha = 1; }
  poly(ctx, [[s * 0.16, s * 0.2], [s * 0.28, s * 0.2], [s * 0.28, s * 0.5], [s * 0.22, s * 0.42], [s * 0.16, s * 0.5]], c.pop);
}

function paintCandle(ctx, s, c) {
  const g = ctx.createRadialGradient(0, -s * 0.3, s * 0.04, 0, -s * 0.3, s * 0.5);
  g.addColorStop(0, "rgba(255,214,120,0.9)"); g.addColorStop(1, "rgba(255,214,120,0)");
  disc(ctx, 0, -s * 0.3, s * 0.5, g);
  rr(ctx, -s * 0.34, s * 0.4, s * 0.68, s * 0.09, s * 0.04); ctx.fillStyle = c.dark; ctx.fill();
  rr(ctx, -s * 0.2, -s * 0.08, s * 0.4, s * 0.5, s * 0.05); ctx.fillStyle = c.light; ctx.fill(); outline(ctx, s); ctx.stroke();
  for (const px of [-0.14, 0.02, 0.15]) { rr(ctx, px * s, -s * 0.08, s * 0.07, s * (0.16 + Math.abs(px)), s * 0.035); ctx.fillStyle = "#ffffff"; ctx.fill(); }
  rr(ctx, -s * 0.2, s * 0.18, s * 0.4, s * 0.1, s * 0.03); ctx.fillStyle = c.main; ctx.fill();
  drawStarShape(ctx, 0, s * 0.23, s * 0.05, c.pop);
  ctx.beginPath(); ctx.moveTo(0, -s * 0.52); ctx.bezierCurveTo(s * 0.13, -s * 0.36, s * 0.1, -s * 0.18, 0, -s * 0.14);
  ctx.bezierCurveTo(-s * 0.1, -s * 0.18, -s * 0.13, -s * 0.36, 0, -s * 0.52);
  ctx.fillStyle = "#ffb703"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -s * 0.24, s * 0.05, s * 0.09, 0, 0, Math.PI * 2); ctx.fillStyle = "#fff3b0"; ctx.fill();
}

function paintClock(ctx, s, c) {
  disc(ctx, 0, 0, s * 0.46, c.main); outline(ctx, s); ctx.stroke();
  disc(ctx, 0, 0, s * 0.38, "#fff8e7"); ring(ctx, 0, 0, s * 0.38, c.dark, s * 0.04);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, big = i % 3 === 0;
    strokeLine(ctx, Math.sin(a) * s * 0.3, -Math.cos(a) * s * 0.3, Math.sin(a) * s * (big ? 0.36 : 0.34), -Math.cos(a) * s * (big ? 0.36 : 0.34), c.dark, big ? s * 0.05 : s * 0.03);
  }
  strokeLine(ctx, 0, 0, s * 0.16, -s * 0.2, c.dark, s * 0.07);
  strokeLine(ctx, 0, 0, -s * 0.26, s * 0.08, c.dark, s * 0.05);
  strokeLine(ctx, 0, s * 0.12, s * 0.2, s * 0.24, c.pop, s * 0.035);
  disc(ctx, 0, 0, s * 0.06, c.pop); ring(ctx, 0, 0, s * 0.06, c.dark, s * 0.03);
  for (const px of [-0.3, 0.3]) { disc(ctx, px * s, -s * 0.44, s * 0.09, c.pop); strokeLine(ctx, px * s, -s * 0.38, px * s * 0.8, -s * 0.3, c.dark, s * 0.05); }
}

function paintCactus(ctx, s, c) {
  rr(ctx, -s * 0.34, s * 0.28, s * 0.68, s * 0.2, s * 0.06); ctx.fillStyle = "#b5651d"; ctx.fill(); outline(ctx, s); ctx.stroke();
  rr(ctx, -s * 0.16, -s * 0.48, s * 0.32, s * 0.8, s * 0.16); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  rr(ctx, -s * 0.44, -s * 0.28, s * 0.2, s * 0.42, s * 0.1); ctx.fillStyle = c.main; ctx.fill(); ctx.stroke();
  rr(ctx, s * 0.24, -s * 0.38, s * 0.2, s * 0.46, s * 0.1); ctx.fillStyle = c.main; ctx.fill(); ctx.stroke();
  rr(ctx, -s * 0.44, -s * 0.02, s * 0.3, s * 0.16, s * 0.08); ctx.fillStyle = c.main; ctx.fill();
  rr(ctx, s * 0.14, -s * 0.06, s * 0.3, s * 0.16, s * 0.08); ctx.fillStyle = c.main; ctx.fill();
  for (const px of [-0.07, 0.07]) strokeLine(ctx, px * s, -s * 0.42, px * s, s * 0.26, c.dark, s * 0.03);
  for (let i = 0; i < 8; i++) disc(ctx, (i % 3 - 1) * s * 0.09, -s * 0.36 + Math.floor(i / 3) * s * 0.22, s * 0.025, c.light);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; disc(ctx, Math.cos(a) * s * 0.09, -s * 0.5 + Math.sin(a) * s * 0.05, s * 0.055, c.pop); }
  disc(ctx, 0, -s * 0.5, s * 0.05, c.light);
}

function paintBalloon(ctx, s, c) {
  const g = ctx.createRadialGradient(-s * 0.14, -s * 0.28, s * 0.06, 0, -s * 0.1, s * 0.5);
  g.addColorStop(0, c.light); g.addColorStop(0.6, c.main); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(0, -s * 0.14, s * 0.38, s * 0.44, 0, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill(); outline(ctx, s); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -s * 0.14, s * 0.38, s * 0.44, 0, 0, Math.PI * 2); ctx.clip();
  for (const k of [-0.2, 0, 0.2]) { ctx.beginPath(); ctx.ellipse(k * s, -s * 0.14, s * 0.1, s * 0.44, 0, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = s * 0.05; ctx.stroke(); }
  ctx.restore();
  drawStarShape(ctx, 0, -s * 0.14, s * 0.13, c.pop);
  poly(ctx, [[-s * 0.07, s * 0.28], [s * 0.07, s * 0.28], [0, s * 0.4]], c.dark);
  ctx.beginPath(); ctx.moveTo(0, s * 0.4); ctx.bezierCurveTo(s * 0.16, s * 0.48, -s * 0.14, s * 0.54, s * 0.04, s * 0.62);
  ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.035; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-s * 0.16, -s * 0.34, s * 0.09, s * 0.16, -0.5, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fill();
}

function paintCandy(ctx, s, c) {
  poly(ctx, [[-s * 0.2, 0], [-s * 0.52, -s * 0.26], [-s * 0.44, 0], [-s * 0.52, s * 0.26]], c.light);
  poly(ctx, [[s * 0.2, 0], [s * 0.52, -s * 0.26], [s * 0.44, 0], [s * 0.52, s * 0.26]], c.light);
  outline(ctx, s); ctx.stroke();
  disc(ctx, 0, 0, s * 0.34, c.main); outline(ctx, s); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2); ctx.clip();
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(0, 0, s * (0.3 - i * 0.055), i * 1.25, i * 1.25 + 2.4);
    ctx.strokeStyle = i % 2 ? c.light : c.pop; ctx.lineWidth = s * 0.075; ctx.stroke();
  }
  ctx.restore();
  disc(ctx, -s * 0.12, -s * 0.14, s * 0.07, "rgba(255,255,255,0.7)");
}

function paintStar(ctx, s, c) {
  const g = ctx.createRadialGradient(0, 0, s * 0.05, 0, 0, s * 0.55);
  g.addColorStop(0, "rgba(255,230,150,0.8)"); g.addColorStop(1, "rgba(255,230,150,0)");
  disc(ctx, 0, 0, s * 0.55, g);
  drawStarShape(ctx, 0, 0, s * 0.48, c.main);
  ctx.save(); drawStarShape(ctx, 0, 0, s * 0.48, "rgba(0,0,0,0)"); ctx.clip();
  poly(ctx, [[0, -s * 0.48], [s * 0.48, s * 0.1], [0, s * 0.48], [-s * 0.14, 0]], c.light);
  ctx.globalAlpha = 0.55; ctx.fillStyle = c.light; ctx.fillRect(0, -s * 0.5, s * 0.5, s); ctx.globalAlpha = 1;
  ctx.restore();
  drawStarShape(ctx, 0, 0, s * 0.24, c.pop);
  disc(ctx, -s * 0.06, -s * 0.04, s * 0.045, c.dark); disc(ctx, s * 0.1, -s * 0.04, s * 0.045, c.dark);
  ctx.beginPath(); ctx.arc(s * 0.02, s * 0.04, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.04; ctx.stroke();
}

function paintShell(ctx, s, c) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.bezierCurveTo(-s * 0.52, s * 0.2, -s * 0.48, -s * 0.42, 0, -s * 0.46);
  ctx.bezierCurveTo(s * 0.48, -s * 0.42, s * 0.52, s * 0.2, 0, s * 0.42);
  ctx.closePath(); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(0, s * 0.42);
    ctx.quadraticCurveTo(i * s * 0.1, -s * 0.05, i * s * 0.145, -s * (0.42 - Math.abs(i) * 0.055));
    ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.035; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
  }
  for (const r of [0.16, 0.28, 0.4]) { ctx.beginPath(); ctx.arc(0, s * 0.42, r * s, Math.PI * 1.08, Math.PI * 1.92); ctx.strokeStyle = c.light; ctx.lineWidth = s * 0.045; ctx.stroke(); }
  disc(ctx, 0, s * 0.42, s * 0.11, c.pop); ring(ctx, 0, s * 0.42, s * 0.11, c.dark, s * 0.035);
  disc(ctx, -s * 0.04, s * 0.38, s * 0.04, "rgba(255,255,255,0.85)");
}

function paintRocket(ctx, s, c) {
  poly(ctx, [[-s * 0.18, s * 0.18], [-s * 0.44, s * 0.48], [-s * 0.14, s * 0.42]], c.dark);
  poly(ctx, [[s * 0.18, s * 0.18], [s * 0.44, s * 0.48], [s * 0.14, s * 0.42]], c.dark);
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.56); ctx.bezierCurveTo(s * 0.26, -s * 0.3, s * 0.24, s * 0.1, s * 0.18, s * 0.42);
  ctx.lineTo(-s * 0.18, s * 0.42); ctx.bezierCurveTo(-s * 0.24, s * 0.1, -s * 0.26, -s * 0.3, 0, -s * 0.56);
  ctx.closePath(); ctx.fillStyle = c.light; ctx.fill(); outline(ctx, s); ctx.stroke();
  poly(ctx, [[0, -s * 0.56], [s * 0.17, -s * 0.26], [-s * 0.17, -s * 0.26]], c.main);
  disc(ctx, 0, -s * 0.05, s * 0.13, "#bfe8ff"); ring(ctx, 0, -s * 0.05, s * 0.13, c.dark, s * 0.05);
  disc(ctx, -s * 0.04, -s * 0.1, s * 0.04, "rgba(255,255,255,0.9)");
  rr(ctx, -s * 0.18, s * 0.2, s * 0.36, s * 0.1, s * 0.04); ctx.fillStyle = c.main; ctx.fill();
  drawStarShape(ctx, 0, s * 0.25, s * 0.05, c.pop);
  poly(ctx, [[-s * 0.1, s * 0.44], [s * 0.1, s * 0.44], [0, s * 0.66]], "#ffb703");
  poly(ctx, [[-s * 0.05, s * 0.44], [s * 0.05, s * 0.44], [0, s * 0.58]], "#fff3b0");
}

function paintUmbrella(ctx, s, c) {
  ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.5, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.5, Math.PI, 0); ctx.closePath(); ctx.clip();
  for (let i = 0; i < 4; i++) if (i % 2 === 0) { ctx.fillStyle = c.light; ctx.globalAlpha = 0.8; ctx.fillRect(-s * 0.5 + i * s * 0.25, -s * 0.5, s * 0.25, s * 0.58); ctx.globalAlpha = 1; }
  ctx.restore();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-s * 0.375 + i * s * 0.25, s * 0.05, s * 0.125, 0, Math.PI); ctx.fillStyle = i % 2 ? c.light : c.main; ctx.fill(); outline(ctx, s); ctx.stroke(); }
  for (const k of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(0, -s * 0.45); ctx.quadraticCurveTo(k * s * 1.4, -s * 0.2, k * s * 2, s * 0.05); ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.03; ctx.globalAlpha = 0.55; ctx.stroke(); ctx.globalAlpha = 1; }
  strokeLine(ctx, 0, -s * 0.52, 0, -s * 0.42, c.dark, s * 0.05); disc(ctx, 0, -s * 0.54, s * 0.045, c.pop);
  strokeLine(ctx, 0, s * 0.05, 0, s * 0.42, c.dark, s * 0.055);
  ctx.beginPath(); ctx.arc(s * 0.1, s * 0.42, s * 0.1, Math.PI, 0, true); ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.055; ctx.stroke();
  for (const px of [-0.42, -0.18, 0.3, 0.46]) { disc(ctx, px * s, s * 0.22, s * 0.035, "rgba(190,230,255,0.9)"); }
}

function paintCat(ctx, s, c) {
  ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.3); ctx.bezierCurveTo(s * 0.58, s * 0.26, s * 0.56, -s * 0.18, s * 0.4, -s * 0.3);
  ctx.strokeStyle = c.main; ctx.lineWidth = s * 0.13; ctx.lineCap = "round"; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, s * 0.22, s * 0.34, s * 0.26, 0, 0, Math.PI * 2); ctx.fillStyle = c.main; ctx.fill(); outline(ctx, s); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, s * 0.3, s * 0.18, s * 0.16, 0, 0, Math.PI * 2); ctx.fillStyle = c.light; ctx.fill();
  poly(ctx, [[-s * 0.26, -s * 0.28], [-s * 0.3, -s * 0.52], [-s * 0.06, -s * 0.38]], c.main);
  poly(ctx, [[s * 0.26, -s * 0.28], [s * 0.3, -s * 0.52], [s * 0.06, -s * 0.38]], c.main);
  poly(ctx, [[-s * 0.23, -s * 0.33], [-s * 0.25, -s * 0.46], [-s * 0.11, -s * 0.37]], c.pop);
  poly(ctx, [[s * 0.23, -s * 0.33], [s * 0.25, -s * 0.46], [s * 0.11, -s * 0.37]], c.pop);
  disc(ctx, 0, -s * 0.16, s * 0.3, c.main); outline(ctx, s); ctx.stroke();
  for (const px of [-0.11, 0.11]) { disc(ctx, px * s, -s * 0.18, s * 0.055, "#1c1c2e"); disc(ctx, px * s + s * 0.02, -s * 0.2, s * 0.02, "#ffffff"); }
  poly(ctx, [[-s * 0.04, -s * 0.08], [s * 0.04, -s * 0.08], [0, -s * 0.03]], c.pop);
  ctx.beginPath(); ctx.arc(-s * 0.05, -s * 0.03, s * 0.05, 0, Math.PI * 0.9); ctx.strokeStyle = c.dark; ctx.lineWidth = s * 0.03; ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.05, -s * 0.03, s * 0.05, Math.PI * 0.1, Math.PI); ctx.stroke();
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++)
    strokeLine(ctx, side * s * 0.16, -s * 0.1 + i * s * 0.05, side * s * 0.42, -s * 0.14 + i * s * 0.07, "rgba(40,30,50,0.6)", s * 0.022);
  for (const px of [-0.2, 0.2]) { ctx.beginPath(); ctx.ellipse(px * s, s * 0.46, s * 0.13, s * 0.07, 0, 0, Math.PI * 2); ctx.fillStyle = c.dark; ctx.fill(); }
  disc(ctx, 0, s * 0.1, s * 0.06, c.pop); ring(ctx, 0, s * 0.1, s * 0.06, c.dark, s * 0.03);
}

const PAINTERS = {
  lantern: paintLantern, stall: paintStall, sign: paintSign, bottle: paintBottle,
  crate: paintCrate, kettle: paintKettle, banner: paintBanner, jar: paintJar,
  boat: paintBoat, barrel: paintBarrel, lamp: paintLamp, buoy: paintBuoy,
  fish: paintFish, anchor: paintAnchor, plant: paintPlant, mushroom: paintMushroom,
  flower: paintFlower, book: paintBook, candle: paintCandle, clock: paintClock,
  cactus: paintCactus, balloon: paintBalloon, candy: paintCandy, star: paintStar,
  shell: paintShell, rocket: paintRocket, umbrella: paintUmbrella, cat: paintCat,
};

// Draw one sprite centered at (x, y). Ghost mode renders the pale dashed
// after-image a moved difference leaves behind at a blink.
export function drawSprite(ctx, kind, x, y, size, colorway, pattern, flip, ghost) {
  const paint = PAINTERS[kind] || paintStar;
  const c = COLORWAYS[((colorway % COLORWAYS.length) + COLORWAYS.length) % COLORWAYS.length];
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  if (ghost) {
    ctx.globalAlpha = 0.4;
    paint(ctx, size, { main: "#e8f6ff", dark: "#9adcf5", light: "#ffffff", pop: "#ffd166" });
    ctx.globalAlpha = 1;
    ctx.setLineDash([size * 0.09, size * 0.07]);
    ring(ctx, 0, 0, size * 0.56, "#aef3e6", Math.max(2, size * 0.055));
    ctx.setLineDash([]);
  } else {
    // soft contact shadow grounds every object in the scene
    ctx.beginPath(); ctx.ellipse(0, size * 0.5, size * 0.38, size * 0.09, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(20,14,34,0.28)"; ctx.fill();
    paint(ctx, size, c);
    applyPattern(ctx, pattern, size, c.pop);
  }
  ctx.restore();
}
