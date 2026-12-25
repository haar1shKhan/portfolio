// Where every project sits on the draggable canvas (px at a 760px-tall stage). Project 1 is the centre; cx/cy = offset
// of a card's CENTRE from it, w = width. Height always follows the image's own aspect ratio, so nothing is cropped.
// The first 7 use these hand-picked spots. Every project after that takes the nearest free space around the others,
// so the canvas simply grows outward however many are added.
const LAYOUT = [
  { cx: 0, cy: 0, w: 560 },
  { cx: 560, cy: 200, w: 380 },
  { cx: -580, cy: -150, w: 440 },
  { cx: 540, cy: -250, w: 420 },
  { cx: -520, cy: 230, w: 460 },
  { cx: 0, cy: 430, w: 440 },
  { cx: 0, cy: -440, w: 400 },
];
// Each card sits at its own "depth": far cards are small and soft, near ones large. Dragging a card toward the
// middle of the screen scales it up as if it were moving closer in 3D space.
const DEPTH = [0.9, 0.7, 0.84, 0.66, 0.78, 0.74, 0.68];
export const depthOf = (i) => DEPTH[i % DEPTH.length];
// t = 0 far from the middle of the screen, 1 right on it.
export const scaleAt = (i, t) => depthOf(i) * (0.8 + 0.55 * t);

const GAP = 60; // free space kept around an added card (also holds the label under the image)
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

const hit = (a, b, ka, kb, gap) =>
  Math.abs(a.cx - b.cx) < (a.w * ka + b.w * kb) / 2 + gap && Math.abs(a.cy - b.cy) < (a.h * ka + b.h * kb) / 2 + gap;

export function layoutCards(projects) {
  const placed = [];
  projects.forEach((p, i) => {
    const spot = LAYOUT[i % LAYOUT.length];
    const ratio = p.imageWidth && p.imageHeight ? p.imageWidth / p.imageHeight : 16 / 9;
    const card = { cx: spot.cx, cy: spot.cy, w: spot.w, h: spot.w / ratio };

    if (i < LAYOUT.length) {
      // Only an unusually tall image can collide here: slide it straight outward until it is clear.
      const d = Math.hypot(spot.cx, spot.cy);
      for (let r = d; placed.some((o) => hit(card, o, 1, 1, 0)); r += 20) {
        card.cx = (spot.cx / d) * r;
        card.cy = (spot.cy / d) * r;
      }
    } else {
      // Compared at the largest size either card can reach, so they stay apart wherever the canvas is dragged.
      const taken = () => placed.some((o, j) => hit(card, o, scaleAt(i, 1), scaleAt(j, 1), GAP));
      search: for (let r = 0; ; r += 30) {
        for (let k = 0; k < 48; k++) {
          const a = i * GOLDEN + (k / 48) * Math.PI * 2;
          card.cx = Math.cos(a) * r * 1.3; // a little wider than tall, like the screen
          card.cy = Math.sin(a) * r;
          if (!taken()) break search;
        }
      }
    }
    placed.push(card);
  });
  return placed;
}
