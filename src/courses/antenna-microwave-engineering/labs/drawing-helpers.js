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
 * Places the resistance numbers of a Smith chart beside the axis, each next to its own circle and clear of the drawn paths.
 * No two numbers share the space between two circles. When the chart is too small for all of them, 0.2 is left out.
 * `paths` are lists of drawn points in the same units. Returns the start of each text.
 */
export function smithLabelSpots({ x, y, r, labels, paths, size = 13, clear = 5 }) {
  const near = paths.flatMap(path => path.flatMap(([px, py], k) => {
    const [qx, qy] = path[k - 1] ?? [px, py];
    const parts = Math.max(1, Math.ceil(Math.hypot(px - qx, py - qy) / 2));
    return Array.from({ length: parts }, (_, i) => [px + (qx - px) * i / parts, py + (qy - py) * i / parts]);
  }));
  // Where the circle for one resistance crosses the level of a label.
  const circleAt = (value, rise) => {
    const radius = r / (1 + value);
    return Math.abs(rise) < radius ? x + r - radius - Math.sqrt(radius ** 2 - rise ** 2) : null;
  };
  const place = (value, side) => {
    const text = String(value);
    const w = text.length * size * 0.62;
    let best = null;
    for (const gap of [3, 7]) for (const base of [16, -7, 30, -21, 44, -35, 58, -49].map(rise => y + rise)) {
      const middle = base - size * 0.375 - y;
      const at = circleAt(value, middle);
      if (at === null) continue;
      const left = side > 0 ? at + gap : at - gap - w;
      const box = { left, right: left + w, top: base - size * 0.75, bottom: base };
      // A number must be nearer to its own circle than to any other.
      if (labels.some(other => { const edge = other === value ? null : circleAt(other, middle); return edge !== null && Math.max(edge - box.right, box.left - edge) < gap + 1; })) continue;
      const room = Math.min(clear, ...near.map(point => boxGap(point, box)));
      if (!best || room > best.room + 1e-9) best = { value, side, x: left, y: base, room, box };
    }
    return best;
  };
  // Numbers sit to the right of their circles as far as possible. The first few may all move to the left instead.
  const choose = values => {
    let best = null;
    for (let turned = 0; turned <= values.length; turned += 1) {
      const spots = values.map((value, k) => place(value, k < turned ? -1 : 1));
      const room = Math.min(...spots.map(spot => spot?.room ?? -1));
      if (!best || room > best.room + 1e-9) best = { spots, room };
    }
    return best;
  };
  const all = choose(labels);
  if (all.room >= 3.3) return all.spots;
  const fewer = choose(labels.filter(value => value !== 0.2));
  return (fewer.room > all.room ? fewer : all).spots.filter(Boolean);
}
