/**
 * Cuts a curve into the parts that fit between two chart levels, so a value beyond the axis is never drawn as a flat line.
 * `runs` are the visible parts, each ending on the edge it crosses. `beyond` holds the most extreme point of every hidden part.
 */
export function runsInside(points, low, high) {
  const sideOf = y => y > high + 1e-6 ? 1 : y < low - 1e-6 ? -1 : 0;
  const limited = points.map(([x, y]) => [x, Math.max(-1e4, Math.min(1e4, y))]);
  const cross = ([x0, y0], [x1, y1], edge) => [x0 + (x1 - x0) * (edge - y0) / (y1 - y0), edge];
  const runs = [];
  const beyond = [];
  let run = [];
  let hidden = null;
  const close = () => { if (run.length > 1) runs.push(run); run = []; };
  limited.forEach((point, k) => {
    const side = sideOf(point[1]);
    const before = limited[k - 1];
    const was = before ? sideOf(before[1]) : side;
    if (was !== side) {
      if (was) run = [cross(before, point, was > 0 ? high : low)];
      if (side) {
        run.push(cross(before, point, side > 0 ? high : low));
        close();
      }
      hidden = null;
    }
    if (!side) run.push(point);
    else if (!hidden) beyond.push(hidden = { side, x: point[0], y: point[1] });
    else if (side * point[1] > side * hidden.y) Object.assign(hidden, { x: point[0], y: point[1] });
  });
  close();
  return { runs, beyond };
}

/** Distance from a point to the nearest edge of a box, or zero inside it. */
const boxGap = ([x, y], box) => Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));

/**
 * Places the resistance numbers of a Smith chart beside the axis, on the side that keeps clear of what is drawn on it.
 * `paths` are lists of drawn points in the same units. Returns the start of each text.
 */
export function smithLabelSpots({ x, y, r, labels, paths, size = 13, clear = 5 }) {
  const near = paths.flatMap(path => path.flatMap(([px, py], k) => {
    const [qx, qy] = path[k - 1] ?? [px, py];
    const parts = Math.max(1, Math.ceil(Math.hypot(px - qx, py - qy) / 2));
    return Array.from({ length: parts }, (_, i) => [px + (qx - px) * i / parts, py + (qy - py) * i / parts]);
  }));
  const taken = [];
  return labels.map(value => {
    const text = String(value);
    const w = text.length * size * 0.62;
    const at = x + r * (value - 1) / (value + 1);
    let best = null;
    for (const gap of [3, 10, 16]) {
      for (const base of [y + 16, y - 7, y + 30, y - 21]) {
        for (const left of [at + gap, at - gap - w]) {
          const box = { left, right: left + w, top: base - size * 0.75, bottom: base };
          if (taken.some(other => box.left < other.right + 4 && other.left < box.right + 4 && box.top < other.bottom + 2 && other.top < box.bottom + 2)) continue;
          const room = Math.min(clear, ...near.map(point => boxGap(point, box)));
          if (!best || room > best.room + 1e-9) best = { value, x: left, y: base, room, box };
        }
      }
    }
    taken.push(best.box);
    return best;
  });
}
