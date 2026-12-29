/** Impulse along the outward normal. A separating body needs none. */
export function wallImpulse({ mass, normalSpeed, restitution }) {
  return normalSpeed >= 0 ? 0 : -mass * (1 + restitution) * normalSpeed;
}

/** Path of a cart that rolls at a wall at x = 0 with outward normal (1, 0). `mode` is bounce or slide. */
export function wallContact({ mass, speed, angle, restitution, mode, duration = 2, start = 3, step = 0.05 }) {
  const direction = angle * Math.PI / 180;
  const into = [-speed * Math.cos(direction), speed * Math.sin(direction)];
  const impact = into[0] < 0 ? start / -into[0] : Infinity;
  const e = mode === 'bounce' ? restitution : 0;
  const impulse = wallImpulse({ mass, normalSpeed: into[0], restitution: e });
  const out = [into[0] + impulse / mass, into[1]];
  const at = time => time <= impact ? [start + into[0] * time, into[1] * time]
    : [out[0] * (time - impact), into[1] * impact + out[1] * (time - impact)];
  return { into, out, impulse, impact, at, path: Array.from({ length: Math.round(duration / step) + 1 }, (_, index) => at(index * step)) };
}

/** Length of a run in seconds: at least 2 s, and long enough to show the cart for a while after a late contact. */
export const contactDuration = ({ speed, angle, start = 3 }) => Math.max(2, Math.ceil(20 * (start / (speed * Math.cos(angle * Math.PI / 180)) + 0.75) - 1e-6) / 20);

/** A mass on a spring, one second for each radian. Returns positions after each step. */
export function springRun(method, h, steps) {
  let [x, v] = [1, 0];
  const points = [[0, x]];
  for (let index = 1; index <= steps; index += 1) {
    const old = v;
    v -= h * x;
    x += h * (method === 'explicit' ? old : v);
    points.push([index * h, x]);
  }
  return points;
}

/** Crates resting on each other. One pass visits every contact once, from the ground up. Returns the fastest closing speed left. */
export function settleStack(crates, passes, fall = 1) {
  const v = Array(crates).fill(-fall);
  const push = Array(crates).fill(0);
  const left = [fall];
  for (let pass = 0; pass < passes; pass += 1) {
    for (let index = 0; index < crates; index += 1) {
      const below = index === 0 ? 0 : v[index - 1];
      const closing = below - v[index];
      const effective = index === 0 ? 1 : 0.5;
      const next = Math.max(0, push[index] + closing * effective);
      const change = next - push[index];
      push[index] = next;
      v[index] += change;
      if (index) v[index - 1] -= change;
    }
    left.push(Math.max(...v.map((speed, index) => (index ? v[index - 1] : 0) - speed), 0));
  }
  return left;
}

function noise(seed) {
  let state = seed >>> 0;
  return () => {
    state = state + 0x6d2b79f5 >>> 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 2 ** 32;
  };
}

/** Workers on a square field of 80 m. `crowd` from 0 to 1 pulls them towards one place. */
export function field(count, crowd, seed = 5) {
  const random = noise(seed);
  const centre = [28, 34];
  return Array.from({ length: count }, () => {
    const free = [random() * 80, random() * 80];
    const angle = random() * 2 * Math.PI;
    const near = Math.sqrt(random()) * 6;
    const close = [centre[0] + near * Math.cos(angle), centre[1] + near * Math.sin(angle)];
    return free.map((value, axis) => Math.min(79.99, Math.max(0, value * (1 - crowd) + close[axis] * crowd)));
  });
}

/** Pairs of points that a grid offers for a closer look. Every cell is paired with itself and with its eight neighbours, once. */
export function gridPairs(points, cell, reach = 2) {
  const cells = new Map();
  points.forEach(([x, y], index) => {
    const key = Math.floor(x / cell) + ',' + Math.floor(y / cell);
    cells.set(key, [...cells.get(key) ?? [], index]);
  });
  const near = (a, b) => Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]) <= reach;
  let candidates = 0;
  let touching = 0;
  for (const [key, members] of cells) {
    const [cx, cy] = key.split(',').map(Number);
    members.forEach((a, position) => {
      const others = members.slice(position + 1);
      for (const [dx, dy] of [[1, 0], [-1, 1], [0, 1], [1, 1]]) others.push(...cells.get((cx + dx) + ',' + (cy + dy)) ?? []);
      candidates += others.length;
      touching += others.filter(b => near(a, b)).length;
    });
  }
  const sizes = [...cells.values()].map(members => members.length);
  return { cells, candidates, touching, fullest: Math.max(0, ...sizes), all: points.length * (points.length - 1) / 2 };
}

/** Knee position of a two-part leg. The foot stops at full stretch when the target is too far away. */
export function solveLeg(hip, target, upper, lower) {
  const away = [target[0] - hip[0], target[1] - hip[1]];
  const wanted = Math.hypot(...away) || 1e-6;
  const distance = Math.min(upper + lower - 1e-6, Math.max(Math.abs(upper - lower) + 1e-6, wanted));
  const unit = away.map(value => value / wanted);
  const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance);
  const side = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
  return { knee: [hip[0] + unit[0] * along + unit[1] * side, hip[1] + unit[1] * along - unit[0] * side],
    foot: hip.map((value, axis) => value + unit[axis] * distance), miss: Math.abs(wanted - distance) };
}

/** Angles of a drawn leg whose hip is at (0, 0): the hip from straight down, and the knee as the turn of the shin against the thigh. */
export function legAngles(knee, foot) {
  const angle = ([x, y]) => Math.atan2(x, y) * 180 / Math.PI;
  const hip = angle(knee);
  return { hip, knee: angle([foot[0] - knee[0], foot[1] - knee[1]]) - hip };
}

/** Joint angles of a simple walk in degrees from straight down, forward positive. `phase` runs from 0 to 1. */
export function walkPose(phase) {
  const swing = Math.sin(phase * 2 * Math.PI);
  const lift = Math.max(0, Math.cos(phase * 2 * Math.PI));
  const other = Math.max(0, -Math.cos(phase * 2 * Math.PI));
  return { hipA: 28 * swing, kneeA: -6 - 44 * lift, hipB: -28 * swing, kneeB: -6 - 44 * other, armA: -24 * swing, armB: 24 * swing };
}
export const idlePose = { hipA: 5, kneeA: -4, hipB: -5, kneeB: -4, armA: 4, armB: -4 };
export const blendPose = (from, to, share) => Object.fromEntries(Object.keys(from).map(joint => [joint, from[joint] + share * (to[joint] - from[joint])]));

/** Visible reeds in groups of `size` along a 24 m strip, with a camera that looks right from its own place. */
export function cullReeds({ camera, view = 9, group, stems = 240, length = 24, middle = 6, far = 9 }) {
  const spacing = length / stems;
  const all = Array.from({ length: stems }, (_, index) => (index + 0.5) * spacing);
  const seen = x => Math.abs(x - camera) <= view;
  // Edges and centres come from whole numbers of stems. The tolerance keeps mirrored camera places equal.
  const tiny = 1e-9;
  const groups = [];
  for (let from = 0; from < stems; from += group) {
    const members = all.slice(from, from + group);
    const [start, end] = [from * spacing, (from + members.length) * spacing];
    const drawn = end > camera - view + tiny && start < camera + view - tiny;
    const near = Math.abs((from + members.length / 2) * spacing - camera) + tiny;
    groups.push({ from: start, to: end, count: members.length, drawn, level: near < middle ? 0 : near < far ? 1 : 2 });
  }
  return { all, seen: all.filter(seen).length, groups, calls: groups.filter(item => item.drawn).length,
    submitted: groups.filter(item => item.drawn).reduce((sum, item) => sum + item.count, 0) };
}

/** Level of detail for a list of camera distances. Two thresholds stop the level from flickering. */
export function detailLevels(distances, { nearer, farther }) {
  let level = distances[0] > (nearer + farther) / 2 ? 1 : 0;
  return distances.map(distance => {
    if (distance > farther) level = 1;
    if (distance < nearer) level = 0;
    return level;
  });
}
export const switches = levels => levels.slice(1).filter((level, index) => level !== levels[index]).length;

/** Work for one picture of the reed bed. Simple shapes are optional and have fewer corners. */
export function reedWork({ camera, group, simple }) {
  const work = cullReeds({ camera, group });
  const corners = work.groups.filter(item => item.drawn).reduce((sum, item) => sum + item.count * [60, 20, 6][simple ? item.level : 0], 0);
  return { ...work, corners };
}
