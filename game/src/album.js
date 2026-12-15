// The mover album: every difference caught while it was the blink mover is
// collected here. 336 variants to chase; the wall fills as you play.

import { SPRITE_KINDS, COLORWAYS, drawSprite, variantName } from "./objects.js";
import { roundedRect, text } from "./render.js";
import { storeSave } from "./save.js";

export const ALBUM_TOTAL = SPRITE_KINDS.length * COLORWAYS.length;

export function collectMover(save, kind, colorway) {
  const key = `${kind}|${colorway}`;
  const isNew = !save.album[key];
  save.album[key] = (save.album[key] || 0) + 1;
  save.moversCaught += 1;
  storeSave(save);
  return isNew;
}

export function albumCount(save) {
  return Object.keys(save.album).length;
}

// Deterministic staged collection for screenshots and the results wall:
// the first `count` variants in a shuffled-but-fixed order.
export function stagedAlbum(count) {
  const album = {};
  let seed = 987654321;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const keys = [];
  for (const kind of SPRITE_KINDS) for (let c = 0; c < COLORWAYS.length; c++) keys.push(`${kind}|${c}`);
  keys.sort(() => rand() - 0.5);
  for (let i = 0; i < Math.min(count, keys.length); i++) album[keys[i]] = 1 + Math.floor(rand() * 4);
  return album;
}

// Grid wall of album cells inside rect; collected sprites in color with a
// catch-count badge, the rest as pale silhouettes with a question mark.
export function drawAlbumWall(ctx, rect, album, cols = 6, rows = 5) {
  const gap = 8;
  const cw = (rect.w - gap * (cols - 1)) / cols;
  const ch = (rect.h - gap * (rows - 1)) / rows;
  const entries = [];
  for (const kind of SPRITE_KINDS) for (let c = 0; c < COLORWAYS.length; c++) entries.push([kind, c]);
  // Show collected first so the wall always looks earned, then silhouettes.
  entries.sort((a, b) => (album[`${b[0]}|${b[1]}`] ? 1 : 0) - (album[`${a[0]}|${a[1]}`] ? 1 : 0));
  for (let i = 0; i < cols * rows; i++) {
    const [kind, colorway] = entries[i % entries.length];
    const count = album[`${kind}|${colorway}`] || 0;
    const x = rect.x + (i % cols) * (cw + gap);
    const y = rect.y + Math.floor(i / cols) * (ch + gap);
    roundedRect(ctx, x, y, cw, ch, 12);
    ctx.fillStyle = count ? "#ffffff" : "#e4e4ea";
    ctx.fill();
    ctx.strokeStyle = count ? "#d8d8e2" : "#cfcfda";
    ctx.lineWidth = 1.5; ctx.stroke();
    if (count) {
      drawSprite(ctx, kind, x + cw / 2, y + ch / 2 - 8, Math.min(cw, ch) * 0.78, colorway, i % 6, false, false);
      text(ctx, variantName(kind, colorway, 0), x + cw / 2, y + ch - 13, 12.5, "#5c5c6e", "center", 700);
      ctx.beginPath(); ctx.arc(x + cw - 15, y + 15, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#097df6"; ctx.fill();
      text(ctx, `×${count}`, x + cw - 15, y + 16, 13, "#ffffff", "center", 800);
    } else {
      ctx.globalAlpha = 0.35;
      drawSprite(ctx, kind, x + cw / 2, y + ch / 2 - 8, Math.min(cw, ch) * 0.78, colorway, 0, false, true);
      ctx.globalAlpha = 1;
      text(ctx, "?", x + cw / 2, y + ch - 13, 14, "#9a9aa8", "center", 800);
    }
  }
}
