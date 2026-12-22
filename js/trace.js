// Finger tracing: move forward along sampled points, never backwards, never by jumping.
const LOOK = 40; // how far along the path (in drawing units) one touch may advance

export function advance(points, i, p, tol) {
  let best = i, run = 0;
  for (let k = i; k < points.length; k++) {
    if (k > i) run += Math.hypot(points[k].x - points[k - 1].x, points[k].y - points[k - 1].y);
    if (run > LOOK) break;
    if (Math.hypot(points[k].x - p.x, points[k].y - p.y) <= tol) best = k;
  }
  return best;
}
/** The last few units count as finished, so little fingers need not be exact. */
export const isDone = (points, i) => {
  const a = points[i], b = points[points.length - 1];
  return i >= points.length - 1 || (i > points.length * 0.85 && Math.hypot(a.x - b.x, a.y - b.y) <= 10);
};
