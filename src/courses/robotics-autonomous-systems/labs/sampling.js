/** Repeatable random numbers in [0, 1), so a run can be repeated from its seed. */
export function seededRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Floor of 10 m by 6 m with a wall that has one gap. Rectangles are [x, y, width, height]. */
export function courtyard(gap) {
  const low = 3 - gap / 2;
  return { width: 10, height: 6, start: [1.2, 1.2], goal: [8.8, 4.8], obstacles: [[4.7, 0, 0.6, low], [4.7, low + gap, 0.6, 6 - low - gap]] };
}

export const pointBlocked = ({ width, height, obstacles }, [x, y]) => x < 0 || y < 0 || x > width || y > height
  || obstacles.some(([left, bottom, w, h]) => x >= left && x <= left + w && y >= bottom && y <= bottom + h);

export function segmentBlocked(scene, from, to, spacing = 0.05) {
  const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / spacing));
  for (let index = 0; index <= count; index += 1) {
    if (pointBlocked(scene, from.map((value, axis) => value + (to[axis] - value) * index / count))) return true;
  }
  return false;
}

/** Rapidly-exploring random tree. Every tenth sample aims at the goal. Stops at the goal or the sample budget. */
export function growTree(scene, { samples, seed = 1, step = 0.8 }) {
  const random = seededRandom(seed);
  const nodes = [{ at: scene.start, parent: -1 }];
  let rejected = 0;
  let last = null;
  for (let index = 1; index <= samples; index += 1) {
    const sample = index % 10 === 0 ? scene.goal : [random() * scene.width, random() * scene.height];
    let nearest = 0;
    let best = Infinity;
    nodes.forEach(({ at }, node) => {
      const distance = Math.hypot(sample[0] - at[0], sample[1] - at[1]);
      if (distance < best) { best = distance; nearest = node; }
    });
    const from = nodes[nearest].at;
    const share = Math.min(1, step / best);
    const next = from.map((value, axis) => value + (sample[axis] - value) * share);
    const blocked = segmentBlocked(scene, from, next);
    last = { sample, from, next, blocked };
    if (blocked) { rejected += 1; continue; }
    nodes.push({ at: next, parent: nearest });
    if (Math.hypot(next[0] - scene.goal[0], next[1] - scene.goal[1]) < step && !segmentBlocked(scene, next, scene.goal)) {
      nodes.push({ at: scene.goal, parent: nodes.length - 1 });
      const path = [];
      for (let node = nodes.length - 1; node >= 0; node = nodes[node].parent) path.unshift(nodes[node].at);
      return { nodes, rejected, last, path, used: index };
    }
  }
  return { nodes, rejected, last, path: null, used: samples };
}

/** Chance that `count` independent samples hit a region holding `share` of the space at least once. */
export const hitChance = (share, count) => 1 - (1 - share) ** count;
