/**
 * Polygon helpers. Points are { x, y } in image pixel space, where pixel (i, j)
 * covers [i, i+1) × [j, j+1) and its centre is (i + 0.5, j + 0.5).
 */

/**
 * Intervals [x0, x1) where the horizontal line at `y` is inside the polygon,
 * using the even-odd rule (so a self-crossing "bow-tie" quad works too).
 * Edges are half-open in y, so a vertex lying exactly on the line counts once.
 */
export function polygonSpansAtY(polygon, y) {
  const crossings = polygon
    .map((a, i) => [a, polygon[(i + 1) % polygon.length]])
    .filter(([a, b]) => a.y <= y !== b.y <= y)
    .map(([a, b]) => a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y))
    .sort((p, q) => p - q);

  const spans = [];
  for (let i = 0; i + 1 < crossings.length; i += 2) {
    spans.push([crossings[i], crossings[i + 1]]);
  }
  return spans;
}

/** Whole-pixel box that contains the polygon, clipped to a width × height image. */
export function boundingBox(polygon, width, height) {
  const xs = polygon.map((p) => p.x);
  const ys = polygon.map((p) => p.y);
  const x0 = Math.max(0, Math.floor(Math.min(...xs)));
  const y0 = Math.max(0, Math.floor(Math.min(...ys)));
  const x1 = Math.min(width, Math.ceil(Math.max(...xs)));
  const y1 = Math.min(height, Math.ceil(Math.max(...ys)));
  return { x: x0, y: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0) };
}

/** Moves all points by (dx, dy), limited so none leaves [0, width] × [0, height]. */
export function translateWithin(polygon, dx, dy, width, height) {
  const xs = polygon.map((p) => p.x);
  const ys = polygon.map((p) => p.y);
  const clampedDx = Math.min(width - Math.max(...xs), Math.max(-Math.min(...xs), dx));
  const clampedDy = Math.min(height - Math.max(...ys), Math.max(-Math.min(...ys), dy));
  return polygon.map((p) => ({ x: p.x + clampedDx, y: p.y + clampedDy }));
}
