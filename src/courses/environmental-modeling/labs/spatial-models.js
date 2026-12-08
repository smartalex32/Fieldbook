import { partitionRain } from './water-models.js';

export const patches = [
  { name: 'West pool', x: 59, y: 99, textY: 125 },
  { name: 'North cover', x: 166, y: 37, textY: 16 },
  { name: 'Road verge', x: 280, y: 37, textY: 16 },
  { name: 'Restored strip', x: 184, y: 150, textY: 177 },
  { name: 'East pool', x: 409, y: 99, textY: 125 },
];

// Nonnegative dimensionless costs. Equal-cost relaxations retain the first discovered path.
export function corridorEdges(roadCost, restored) {
  return [
    [0, 4, roadCost], [0, 1, 3], [1, 2, 2], [2, 4, 2],
    [3, 4, 2], ...(restored ? [[0, 3, 2]] : []),
  ];
}

export function leastCostRoute(nodeCount, edges, start, destination) {
  const costs = Array(nodeCount).fill(Infinity);
  const previous = Array(nodeCount).fill(-1);
  const remaining = new Set(Array.from({ length: nodeCount }, (_, index) => index));
  costs[start] = 0;
  while (remaining.size) {
    let current = -1;
    for (const node of remaining) {
      if (costs[node] < (costs[current] ?? Infinity)) current = node;
    }
    if (current === -1) break;
    if (current === destination) {
      const path = [];
      for (let node = destination; node !== -1; node = previous[node]) path.push(node);
      return { cost: costs[destination], path: path.reverse() };
    }
    remaining.delete(current);
    for (const [a, b, cost] of edges) {
      const neighbour = a === current ? b : b === current ? a : -1;
      if (remaining.has(neighbour) && costs[current] + cost < costs[neighbour]) {
        costs[neighbour] = costs[current] + cost;
        previous[neighbour] = current;
      }
    }
  }
  return { cost: null, path: [] };
}

const trialCount = 256;

function rainFractions() {
  // Fixed-seed Park–Miller generator supplies paired uniform draws for teaching.
  let seed = 71;
  return Array.from({ length: trialCount }, () => {
    seed = (16_807 * seed) % 2_147_483_647;
    return seed / 2_147_483_647;
  });
}

const draws = rainFractions();

function summarise(volumes, thresholdM3) {
  const sorted = [...volumes].sort((a, b) => a - b);
  const quantile = probability => sorted[Math.ceil(probability * sorted.length) - 1];
  return {
    sortedVolumes: sorted,
    exceedances: volumes.filter(volume => volume > thresholdM3).length,
    lowerM3: quantile(0.05),
    medianM3: quantile(0.5),
    upperM3: quantile(0.95),
  };
}

export function compareStormUncertainty({ meanRainMm, spreadMm, thresholdM3 }) {
  const rainDepths = draws.map(draw => Math.max(0, meanRainMm + (2 * draw - 1) * spreadMm));
  const simulate = perviousLossMm => summarise(rainDepths.map(rainMm =>
    partitionRain({ rainMm, imperviousFraction: 0.3, perviousLossMm }).runoffM3), thresholdM3);
  return { trials: trialCount, baseline: simulate(12), restored: simulate(20) };
}
