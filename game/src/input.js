// Input: mouse clicks on either panel, a keyboard crosshair with
// arrows + Enter, and hotkeys for hint, pause, mute and modes.

import { VIEW, PANEL_LEFT, PANEL_RIGHT } from "./render.js";

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

export function panelAt(point) {
  for (const [side, rect] of [["left", PANEL_LEFT], ["right", PANEL_RIGHT]]) {
    if (point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h) {
      return { side, rect, nx: (point.x - rect.x) / rect.w, ny: (point.y - rect.y) / rect.h };
    }
  }
  return null;
}

export class Input {
  constructor(canvas, handlers) {
    this.canvas = canvas;
    this.handlers = handlers;
    this.cursor = { x: VIEW.w / 2, y: VIEW.h / 2, keyboard: false };
    this.mouse = { x: -100, y: -100 };

    canvas.addEventListener("pointerdown", (event) => {
      const point = canvasPoint(canvas, event);
      this.cursor = { ...point, keyboard: false };
      handlers.onPress(point);
    });
    canvas.addEventListener("pointermove", (event) => {
      this.mouse = canvasPoint(canvas, event);
    });
    window.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 42 : 18;
      const move = (dx, dy) => {
        this.cursor.keyboard = true;
        this.cursor.x = Math.max(10, Math.min(VIEW.w - 10, this.cursor.x + dx));
        this.cursor.y = Math.max(10, Math.min(VIEW.h - 10, this.cursor.y + dy));
        event.preventDefault();
      };
      switch (event.key) {
        case "ArrowLeft": move(-step, 0); break;
        case "ArrowRight": move(step, 0); break;
        case "ArrowUp": move(0, -step); break;
        case "ArrowDown": move(0, step); break;
        case "Enter": case " ":
          event.preventDefault();
          handlers.onPress({ x: this.cursor.x, y: this.cursor.y });
          break;
        case "h": case "H": handlers.onHint(); break;
        case "p": case "P": handlers.onPause(); break;
        case "m": case "M": handlers.onMute(); break;
        case "Escape": handlers.onEscape(); break;
        case "1": case "2": case "3": case "4":
          handlers.onModeKey(Number(event.key) - 1);
          break;
        default: break;
      }
    });
  }

  drawCursor(ctx) {
    if (!this.cursor.keyboard) return;
    const { x, y } = this.cursor;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd166"; ctx.fill();
  }
}
