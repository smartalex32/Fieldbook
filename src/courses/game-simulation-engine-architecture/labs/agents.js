import { cellCoordinates, isWalkable, neighbours } from '../examples/hex-world.js';

/** Steps between two tiles of an open hex grid. */
export function hexDistance(from, to) {
  const [a, b] = [cellCoordinates(from), cellCoordinates(to)];
  const [dq, dr] = [b.q - a.q, b.r - a.r];
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

/** Search in order of known cost, plus an estimate of the rest when `guided`. Equal steps cost one. */
export function searchRoute(terrain, start, goal, guided) {
  const cost = new Map([[start, 0]]);
  const parents = new Map([[start, null]]);
  const open = [{ cell: start, rank: 0, added: 0 }];
  const visited = [];
  let added = 1;
  while (open.length) {
    open.sort((a, b) => a.rank - b.rank || (guided ? hexDistance(a.cell, goal) - hexDistance(b.cell, goal) : 0) || a.added - b.added);
    const { cell } = open.shift();
    if (visited.includes(cell)) continue;
    visited.push(cell);
    if (cell === goal) {
      const path = [];
      for (let cursor = goal; cursor !== null; cursor = parents.get(cursor)) path.push(cursor);
      return { path: path.reverse(), visited, parents };
    }
    for (const next of neighbours(cell)) {
      const through = cost.get(cell) + 1;
      if (!isWalkable(terrain, next) || through >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, through);
      parents.set(next, cell);
      open.push({ cell: next, rank: through + (guided ? hexDistance(next, goal) : 0), added });
      added += 1;
    }
  }
  return { path: [], visited, parents };
}

/** Two scores that cross again and again. A new action must win by `margin` before the agent switches. */
export function scoreChoices(margin, count = 24) {
  let current = 'harvest';
  return Array.from({ length: count }, (_, tick) => {
    const wobble = [0.03, -0.05, 0.02, 0.05, -0.04, -0.01, 0.04, -0.03][tick % 8];
    const back = 0.5 + 0.009 * tick + wobble;
    const harvest = 0.6;
    if (current === 'harvest' ? back > harvest + margin : harvest > back + margin) current = current === 'harvest' ? 'return' : 'harvest';
    return { tick, back, harvest, action: current };
  });
}
