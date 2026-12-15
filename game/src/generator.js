// Seeded scene generator. One seed builds one twin-panel scene: about sixty
// placed sprites per panel, then 5-12 differences of five kinds (recolor,
// vanish, appear, shift, repattern) applied to the right panel only.

import { SPRITE_KINDS } from "./objects.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DIFFERENCE_TYPES = ["recolor", "vanish", "appear", "shift", "repattern"];

// Placement zones inside a panel, in normalized panel coordinates. Rows of
// hanging, shelf, counter and ground props keep every band of the frame
// occupied; a jittered 10x6 lattice gives the ~60-object density.
const ROW_BANDS = [
  { y: 0.10, size: 0.105 }, // hanging row
  { y: 0.27, size: 0.115 }, // high shelf
  { y: 0.44, size: 0.125 }, // mid shelf
  { y: 0.61, size: 0.135 }, // counter
  { y: 0.78, size: 0.145 }, // low props
  { y: 0.93, size: 0.15 },  // foreground
];

export function generateScene(spec) {
  const rand = mulberry32(spec.seed);
  const kinds = spec.location.kinds;
  const objects = [];
  const cols = 10;
  const rows = Math.ceil(spec.objectCount / cols);
  for (let row = 0; row < rows; row++) {
    const band = ROW_BANDS[Math.min(row, ROW_BANDS.length - 1)];
    for (let col = 0; col < cols && objects.length < spec.objectCount; col++) {
      // Preferred kinds dominate; the full library seasons the scene.
      const pool = rand() < 0.78 ? kinds : SPRITE_KINDS;
      const kind = pool[Math.floor(rand() * pool.length)];
      // Later chapters narrow the colorway pool so twins hide better.
      const colorwaySpan = 12 - spec.similarity * 2;
      objects.push({
        id: objects.length,
        kind,
        x: (col + 0.5) / cols + (rand() - 0.5) * 0.045,
        y: band.y + (rand() - 0.5) * 0.035,
        size: band.size * (0.88 + rand() * 0.3),
        colorway: Math.floor(rand() * colorwaySpan),
        pattern: rand() < 0.42 ? 1 + Math.floor(rand() * 5) : 0,
        flip: rand() < 0.5,
        row,
      });
    }
  }

  // Pick difference targets spread across the panel, never adjacent twins.
  const order = objects.map((o) => o.id).sort(() => rand() - 0.5);
  const chosen = [];
  for (const id of order) {
    if (chosen.length >= spec.differences) break;
    const o = objects[id];
    if (chosen.some((c) => Math.abs(objects[c].x - o.x) < 0.13 && Math.abs(objects[c].y - o.y) < 0.14)) continue;
    chosen.push(id);
  }
  for (const id of order) { // top up if the spread rule starved the count
    if (chosen.length >= spec.differences) break;
    if (!chosen.includes(id)) chosen.push(id);
  }

  const differences = chosen.map((objectId, i) => {
    const target = objects[objectId];
    const type = DIFFERENCE_TYPES[i % DIFFERENCE_TYPES.length];
    return {
      id: i,
      type,
      objectId,
      found: false,
      mover: false,
      // The right-panel variant of the target, per difference type.
      altColorway: (target.colorway + 5 + Math.floor(rand() * 5)) % 12,
      altPattern: (target.pattern + 1 + Math.floor(rand() * 5)) % 6,
      shiftX: (rand() < 0.5 ? -1 : 1) * (0.045 + rand() * 0.03),
      shiftY: (rand() - 0.5) * 0.05,
      appearKind: kinds[Math.floor(rand() * kinds.length)],
      appearColorway: Math.floor(rand() * 12),
    };
  });

  return { spec, objects, differences, seed: spec.seed };
}

// What the right panel shows for one object, given its difference (if any).
// Returns null when the object vanishes on the right.
export function rightVariant(object, difference) {
  if (!difference) return { ...object };
  if (difference.type === "vanish") return null;
  const v = { ...object };
  if (difference.type === "recolor") v.colorway = difference.altColorway;
  if (difference.type === "repattern") v.pattern = difference.altPattern;
  if (difference.type === "shift") { v.x += difference.shiftX; v.y += difference.shiftY; }
  if (difference.type === "appear") {
    // Left panel keeps the plain object; the right gains a different sprite
    // standing in its place, so the pair disagrees about what is there.
    v.kind = difference.appearKind;
    v.colorway = difference.appearColorway;
    v.pattern = (difference.altPattern + 2) % 6;
  }
  return v;
}

// Panel-space anchor of a difference on each side, for markers and clicks.
export function differenceAnchor(scene, difference, side) {
  const object = scene.objects[difference.objectId];
  if (side === "right") {
    const v = rightVariant(object, difference);
    if (v) return { x: v.x, y: v.y, size: v.size, kind: v.kind, colorway: v.colorway, pattern: v.pattern };
  }
  return { x: object.x, y: object.y, size: object.size, kind: object.kind, colorway: object.colorway, pattern: object.pattern };
}
