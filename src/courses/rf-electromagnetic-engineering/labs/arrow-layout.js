const length = ([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1);

/**
 * Two arrows laid tip to tail from (x, y) and their sum, as [x1, y1, x2, y2] in drawing units.
 * `first` and `second` are [right, up] and `scale` is the length of one unit.
 * When the three arrows would lie almost on one line, each is moved sideways to a row of its own.
 */
export function arrowLayout({ x, y, scale, first, second, gap = 10, near = 14 }) {
  const middle = [x + scale * first[0], y - scale * first[1]];
  const tip = [middle[0] + scale * second[0], middle[1] - scale * second[1]];
  const arrows = { first: [x, y, ...middle], second: [...middle, ...tip], sum: [x, y, ...tip] };
  const [one, two, sum] = [length(arrows.first), length(arrows.second), length(arrows.sum)];
  const longest = two > Math.max(one, sum) + 0.5 ? 'second' : one >= sum - 0.5 ? 'first' : 'sum';
  const size = Math.max(one, two, sum);
  if (size < 1) return { ...arrows, inLine: true };
  // Twice the area of the triangle, positive when the sum lies clockwise of the first arrow on the screen.
  const area = (middle[0] - x) * (tip[1] - y) - (middle[1] - y) * (tip[0] - x);
  if (Math.abs(area) / size >= near) return { ...arrows, inLine: false };
  const [x1, y1, x2, y2] = arrows[longest];
  const side = area / size < -1 ? -1 : 1;
  const normal = [-(y2 - y1) / size * side, (x2 - x1) / size * side];
  const rows = longest === 'second' ? { first: 2, second: 0, sum: 1 } : { first: -1, second: 0, sum: 1 };
  const move = name => { const [dx, dy] = normal.map(value => value * gap * rows[name]); const [a, b, c, d] = arrows[name]; return [a + dx, b + dy, c + dx, d + dy]; };
  return { first: move('first'), second: move('second'), sum: move('sum'), inLine: true };
}

/** Shortest distance from a box, given by its centre and half sizes, to the segment [x1, y1, x2, y2]. */
export function boxClearance([cx, cy, halfW, halfH], [x1, y1, x2, y2]) {
  let least = Infinity;
  for (let k = 0; k <= 24; k += 1) {
    const [x, y] = [x1 + (x2 - x1) * k / 24, y1 + (y2 - y1) * k / 24];
    least = Math.min(least, Math.hypot(Math.max(0, Math.abs(x - cx) - halfW), Math.max(0, Math.abs(y - cy) - halfH)));
  }
  return least;
}

const turns = Array.from({ length: 24 }, (_, k) => [Math.cos(k * Math.PI / 12), Math.sin(k * Math.PI / 12)]);

/**
 * Centre of a label for each named arrow, clear of every arrow and of the other labels, and nearest to the arrow it names.
 * The outer side of the arrow's middle comes first and the ends come last.
 */
export function arrowLabels(arrows, names, [left, top, right, bottom]) {
  const centre = [0, 1].map(k => names.reduce((sum, [name]) => sum + (arrows[name][k] + arrows[name][k + 2]) / 2, 0) / names.length);
  const placed = [];
  return names.map(([name, text]) => {
    const [halfW, halfH] = [text.length * 3.8, 7];
    const [x1, y1, x2, y2] = arrows[name];
    const outward = ([dx, dy]) => dx * ((x1 + x2) / 2 - centre[0]) + dy * ((y1 + y2) / 2 - centre[1]) >= 0;
    const spots = [0.5, 0.35, 0.65, 0.2, 0.8, 0, 1].flatMap(t => [true, false].flatMap(outer => [14, 18, 23, 30, 40].flatMap(r => turns.filter(turn => outward(turn) === outer).map(([dx, dy]) => [x1 + (x2 - x1) * t + r * dx, y1 + (y2 - y1) * t + r * dy]))))
      .filter(([x, y]) => x - halfW >= left && x + halfW <= right && y - halfH >= top && y + halfH <= bottom)
      .map(([x, y]) => {
        const own = boxClearance([x, y, halfW, halfH], arrows[name]);
        const others = Math.min(...names.filter(([other]) => other !== name).map(([other]) => boxClearance([x, y, halfW, halfH], arrows[other])));
        const apart = Math.min(...placed.map(([px, py, pw, ph]) => Math.max(Math.abs(x - px) - halfW - pw, Math.abs(y - py) - halfH - ph)));
        return { x, y, own, others, apart };
      }).filter(spot => spot.own >= 5 && spot.others >= 5 && spot.apart >= 3);
    const best = spots.find(spot => spot.own <= 14 && spot.others >= spot.own + 3)
      ?? spots.reduce((most, spot) => !most || spot.others - spot.own > most.others - most.own + 1e-9 ? spot : most, null);
    placed.push([best.x, best.y, halfW, halfH]);
    return { name, text, x: best.x, y: best.y };
  });
}

/**
 * Scale and starting point of the arrows in the quarter-wave lab. With the section from 50 to 110 Ω and the load
 * from 50 to 200 Ω, no reflection reaches beyond −0.60 and +0.66 on the real axis or ±0.60 on the imaginary one.
 */
export function matchFrame(width) {
  const scale = Math.min(220, (width - 40) / 1.26);
  return { scale, x: (width - 1.26 * scale) / 2 + 0.6 * scale, y: 157 + 0.6 * scale };
}
