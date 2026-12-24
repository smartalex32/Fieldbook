export const cellMetres = 0.5;
export const surveySpeedLimit = 0.6; // m/s
export const surveyAccelerationLimit = 0.5; // m/s²

const directions = [[1, 0], [0, -1], [-1, 0], [0, 1]];
const gridDistance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
export const gridCellKey = ([x, y]) => `${x},${y}`;

export function surveyGrid(gateClosed) {
  const width = 13;
  const height = 9;
  const wallRows = gateClosed ? [0, 1, 2, 3, 4, 7, 8] : [0, 1, 3, 4, 7, 8];
  return {
    width, height, start: [2, 2], goal: [10, 2],
    obstacles: wallRows.map(row => [6, row]),
  };
}

// Margin uses Manhattan distance in integer cells. The exterior is occupied.
export function blockedCells({ width, height, obstacles }, margin) {
  const blocked = new Set();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nearEdge = Math.min(x + 1, y + 1, width - x, height - y) <= margin;
      if (nearEdge || obstacles.some(obstacle => gridDistance([x, y], obstacle) <= margin)) {
        blocked.add(gridCellKey([x, y]));
      }
    }
  }
  return blocked;
}

// Unit-cost four-neighbour graph. A stable priority order is sufficient for this small map.
export function findGridRoute({ width, height, start, goal }, blocked, algorithm) {
  const inside = ([x, y]) => x >= 0 && x < width && y >= 0 && y < height;
  const canVisit = cell => inside(cell) && !blocked.has(gridCellKey(cell));
  if (!canVisit(start) || !canVisit(goal)) return { status: 'blocked endpoint', path: [], expanded: [] };

  const estimate = cell => algorithm === 'astar' ? gridDistance(cell, goal) : 0;
  const distances = new Map([[gridCellKey(start), 0]]);
  const frontier = [{ cell: start, cost: 0, estimate: estimate(start), previous: null }];
  const expanded = [];
  while (frontier.length > 0) {
    frontier.sort((a, b) => (a.cost + a.estimate) - (b.cost + b.estimate) || a.estimate - b.estimate);
    const current = frontier.shift();
    const currentKey = gridCellKey(current.cell);
    if (current.cost !== distances.get(currentKey)) continue;

    expanded.push(current.cell);
    if (currentKey === gridCellKey(goal)) {
      const path = [];
      for (let item = current; item; item = item.previous) path.push(item.cell);
      return { status: 'route found', path: path.reverse(), expanded };
    }
    const [x, y] = current.cell;
    for (const [dx, dy] of directions) {
      const cell = [x + dx, y + dy];
      if (!canVisit(cell)) continue;
      const cost = current.cost + 1;
      const cellKey = gridCellKey(cell);
      if (cost >= (distances.get(cellKey) ?? Infinity)) continue;
      distances.set(cellKey, cost);
      frontier.push({ cell, cost, estimate: estimate(cell), previous: current });
    }
  }

  return { status: 'no route', path: [], expanded };
}

// Split a four-neighbour path into straight runs, with a stop before each heading change.
export function straightRuns(path) {
  const runs = [];
  let lastDirection;
  for (let index = 1; index < path.length; index++) {
    const [x, y] = path[index];
    const previous = path[index - 1];
    const direction = gridCellKey([x - previous[0], y - previous[1]]);
    if (direction === lastDirection) {
      runs[runs.length - 1]++;
    } else {
      runs.push(1);
      lastDirection = direction;
    }
  }
  return runs;
}

// Rest-to-rest cubic on one straight run. Distance in metres, positive duration in seconds.
export function cubicRun(distance, duration, time) {
  const u = Math.max(0, Math.min(1, time / duration));
  return {
    position: distance * (3 * u ** 2 - 2 * u ** 3),
    speed: 6 * distance / duration * u * (1 - u),
    acceleration: 6 * distance / duration ** 2 * (1 - 2 * u),
  };
}

export function minimumRunTime(distance, speedLimit, accelerationLimit) {
  return Math.max(1.5 * distance / speedLimit, Math.sqrt(6 * distance / accelerationLimit));
}

/** Rover position in cells, heading in degrees and speed in m/s while driving each straight run in `duration` seconds. */
export function routeState(path, duration, time) {
  const runs = straightRuns(path);
  if (!runs.length) return null;
  const index = Math.min(runs.length - 1, Math.floor(time / duration + 1e-9));
  const from = path[runs.slice(0, index).reduce((sum, cells) => sum + cells, 0)];
  const next = path[path.indexOf(from) + 1];
  const direction = [next[0] - from[0], next[1] - from[1]];
  const { position, speed, acceleration } = cubicRun(runs[index] * cellMetres, duration, time - index * duration);
  return {
    cell: from.map((value, axis) => value + direction[axis] * position / cellMetres),
    heading: Math.atan2(-direction[1], direction[0]) * 180 / Math.PI, speed, acceleration, run: index,
  };
}
