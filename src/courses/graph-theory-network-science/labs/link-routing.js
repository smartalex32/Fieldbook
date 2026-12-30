// Try the straight segment first, then shallow quadratic bends either side.
// Check the same trimmed Bézier that GraphMarks draws, in its 560 × 300 view.
export function linkBend(positions, u, v, directed = false) {
  const [x, y] = positions[u],
    [a, b] = positions[v];
  const length = Math.hypot(a - x, b - y);
  const others = Object.entries(positions).filter(([id]) => id !== u && id !== v);
  const pad = directed ? 25 : 20;
  let best = 0,
    clearance = 0;
  for (let i = 0; i <= 24; i++) {
    const bend = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 20;
    const mx = (x + a) / 2 - ((b - y) * bend) / length;
    const my = (y + b) / 2 + ((a - x) * bend) / length;
    const trim = pad / Math.hypot(mx - x, my - y);
    let gap = Infinity;
    for (let step = 1; step < 40; step++) {
      const t = step / 40;
      const l = (1 - t) ** 2 * (1 - trim),
        r = t ** 2 * (1 - trim);
      const px = l * x + r * a + (1 - l - r) * mx;
      const py = l * y + r * b + (1 - l - r) * my;
      if (px < 4 || px > 556 || py < -16 || py > 276) {
        gap = 0;
        break;
      }
      for (const [, [cx, cy]] of others) gap = Math.min(gap, Math.hypot(px - cx, py - cy));
      if (gap <= clearance) break;
    }
    if (gap > clearance) {
      clearance = gap;
      best = bend;
    }
    if (gap >= 29) break;
  }
  return best;
}
