// BLINK, the core mechanic: every blink interval the screen dims for a
// heartbeat and one still-unfound difference slips to a new object, leaving
// a ghost outline and an arrow where it stood. Catch the mover for the
// album; ignore it and your mental map of the scene quietly rots.

import { differenceAnchor } from "./generator.js";

export class BlinkClock {
  constructor(intervalSeconds) {
    this.interval = intervalSeconds;
    this.left = intervalSeconds;
    this.dim = 0; // 0..1 eyelid darkness, animated by the main loop
    this.blinks = 0;
  }

  // Advance; returns true on the frame a blink fires.
  tick(dt) {
    this.left -= dt;
    if (this.left <= 0) {
      this.left += this.interval;
      this.blinks += 1;
      this.dim = 1;
      return true;
    }
    return false;
  }

  fraction() {
    return Math.max(0, Math.min(1, this.left / this.interval));
  }

  urgent() {
    return this.left <= 3;
  }
}

// Move one unfound difference to a fresh object that carries no difference
// yet. Returns the ghost record {from, to, differenceId, ttl} in panel
// coordinates, or null when fewer than two differences remain unfound
// (the last one never runs: the endgame stays fair).
export function relocateMover(scene, rand) {
  const unfound = scene.differences.filter((d) => !d.found);
  if (unfound.length < 2) return null;
  const occupied = new Set(scene.differences.map((d) => d.objectId));
  const free = scene.objects.filter((o) => !occupied.has(o.id));
  if (free.length === 0) return null;

  const mover = unfound[Math.floor(rand() * unfound.length)];
  const from = differenceAnchor(scene, mover, "right");
  const fromObject = scene.objects[mover.objectId];

  // Prefer a landing spot a good distance away, inside the right panel.
  let landing = free[Math.floor(rand() * free.length)];
  for (let tries = 0; tries < 12; tries++) {
    const candidate = free[Math.floor(rand() * free.length)];
    if (Math.abs(candidate.x - fromObject.x) > 0.28 || Math.abs(candidate.y - fromObject.y) > 0.3) {
      landing = candidate;
      break;
    }
  }

  mover.objectId = landing.id;
  mover.mover = true;
  mover.altColorway = (landing.colorway + 6) % 12;
  mover.altPattern = (landing.pattern + 3) % 6;
  const to = differenceAnchor(scene, mover, "right");
  return {
    differenceId: mover.id,
    kind: from.kind,
    colorway: from.colorway,
    pattern: from.pattern,
    from: { x: from.x, y: from.y, size: from.size },
    to: { x: to.x, y: to.y, size: to.size },
    ttl: 2.2,
    age: 0,
  };
}

// Stage a mover ghost for screenshots and tutorials: pick an unfound
// difference and show where it just slipped from, without mutating the
// scene, so the staged frame is deterministic.
export function stagedGhost(scene, differenceId, fromObjectId) {
  const mover = scene.differences[differenceId];
  const fromObject = scene.objects[fromObjectId];
  const to = differenceAnchor(scene, mover, "right");
  mover.mover = true;
  return {
    differenceId: mover.id,
    kind: fromObject.kind,
    colorway: fromObject.colorway,
    pattern: fromObject.pattern,
    from: { x: fromObject.x, y: fromObject.y, size: fromObject.size },
    to: { x: to.x, y: to.y, size: to.size },
    ttl: 2.2,
    age: 0.4,
  };
}
