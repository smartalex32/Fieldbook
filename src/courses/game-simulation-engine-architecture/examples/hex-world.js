export const worldWidth = 7;
export const depot = 3 * worldWidth + 3;
export const directions = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];

export function cellCoordinates(cell) {
  return { q: cell % worldWidth, r: Math.floor(cell / worldWidth) };
}

export function neighbours(cell) {
  const { q, r } = cellCoordinates(cell);
  return directions.flatMap(([dq, dr]) => {
    const nextQ = q + dq;
    const nextR = r + dr;
    return nextQ >= 0 && nextQ < worldWidth && nextR >= 0 && nextR < worldWidth
      ? [nextR * worldWidth + nextQ]
      : [];
  });
}

// Stable integer hash of lattice coordinates. The unsigned result is mapped to [0, 1).
function latticeValue(seed, q, r) {
  let bits = seed ^ Math.imul(q, 0x9e3779b1) ^ Math.imul(r, 0x85ebca77);
  bits = Math.imul(bits ^ (bits >>> 16), 0x7feb352d);
  bits = Math.imul(bits ^ (bits >>> 15), 0x846ca68b);
  return ((bits ^ (bits >>> 16)) >>> 0) / 2 ** 32;
}

function heightAt(seed, q, r) {
  const x = Math.floor(q / 3);
  const y = Math.floor(r / 3);
  const u = (q % 3) / 3;
  const v = (r % 3) / 3;
  const upper = (1 - u) * latticeValue(seed, x, y) + u * latticeValue(seed, x + 1, y);
  const lower = (1 - u) * latticeValue(seed, x, y + 1) + u * latticeValue(seed, x + 1, y + 1);
  return (1 - v) * upper + v * lower;
}

// A 7 × 7 axial parallelogram. Each smoothing pass reads the previous pass in full.
export function generateTerrain(seed, passes = 1) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError('Use an unsigned 32-bit seed.');
  if (!Number.isInteger(passes) || passes < 0 || passes > 3) throw new RangeError('Use zero to three smoothing passes.');
  const heights = Array.from({ length: worldWidth ** 2 }, (_, cell) => {
    const { q, r } = cellCoordinates(cell);
    return heightAt(seed, q, r);
  });
  // Reserve the depot and starter beds as dry cells visible to every pass.
  const starterPatches = [depot - 1, depot + 1];
  const reserved = new Set([depot, ...starterPatches]);
  let water = heights.map((value, cell) => !reserved.has(cell) && value < 0.39);
  for (let pass = 0; pass < passes; pass += 1) {
    water = water.map((wasWet, cell) => {
      if (reserved.has(cell)) return false;
      const adjacent = neighbours(cell);
      const wet = adjacent.filter(next => water[next]).length;
      return wet * 2 === adjacent.length ? wasWet : wet * 2 > adjacent.length;
    });
  }

  return heights.map((height, cell) => {
    if (cell === depot) return { kind: 'depot', stock: 0 };
    if (starterPatches.includes(cell)) return { kind: 'reed', stock: 3 };
    if (water[cell]) return { kind: 'water', stock: 0 };
    return height >= 0.57 ? { kind: 'reed', stock: 3 } : { kind: 'land', stock: 0 };
  });
}

export function isWalkable(terrain, cell) {
  return Number.isInteger(cell) && Boolean(terrain[cell]) && terrain[cell].kind !== 'water';
}

// A breadth-first search visits each traversable cell at most once. Neighbour order breaks ties.
export function findRoute(terrain, start, accepts) {
  if (!isWalkable(terrain, start)) return { path: [], visited: [] };
  const parents = new Map([[start, null]]);
  const frontier = [start];
  for (let index = 0; index < frontier.length; index += 1) {
    const cell = frontier[index];
    if (accepts(cell)) {
      const path = [];
      for (let cursor = cell; cursor !== null; cursor = parents.get(cursor)) path.push(cursor);
      return { path: path.reverse(), visited: frontier.slice(0, index + 1) };
    }
    for (const next of neighbours(cell)) {
      if (isWalkable(terrain, next) && !parents.has(next)) {
        parents.set(next, cell);
        frontier.push(next);
      }
    }
  }
  return { path: [], visited: frontier };
}
