import { adjacency, makeGraph, seededRandom } from './graph-core.js';
import { twoClusterMesh } from './fixtures.js';

const path = {
  id: 'path', name: 'Path (four vertices)', nodes: ['A', 'B', 'C', 'D'],
  edges: [['A', 'B'], ['B', 'C'], ['C', 'D']],
  positions: { A: [60, 130], B: [205, 130], C: [350, 130], D: [500, 130] },
};

export const processFixtures = [twoClusterMesh, path];

export const splitMesh = {
  ...twoClusterMesh,
  name: 'Mesh without D–E',
  edges: twoClusterMesh.edges.filter(([a,b]) => a !== 'D' || b !== 'E'),
};

export const clockPosition = phase => ((phase % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

export const processModes = {
  walk: 'Random walk', consensus: 'Average consensus', sir: 'Susceptible–infectious–recovered',
  cascade: 'Threshold cascade', synchrony: 'Kuramoto phases',
};

export function meanPhaseArrow(phases) {
  if (!phases.length) return null;
  const meanCos = phases.reduce((sum, phase) => sum + Math.cos(phase), 0) / phases.length;
  const meanSin = phases.reduce((sum, phase) => sum + Math.sin(phase), 0) / phases.length;
  return { x: meanCos, y: meanSin, length: Math.min(1, Math.hypot(meanCos, meanSin)) };
}

export function orderParameter(phases) {
  return meanPhaseArrow(phases)?.length ?? null;
}

export function processSeries({
  fixture, mode, lazy = false, infection = 0.45, threshold = 0.5, coupling = 1, seed = 4, steps = 24,
}) {
  const graph = makeGraph(fixture.nodes, fixture.edges);
  const { out } = adjacency(graph);
  const index = new Map(graph.nodes.map((node, i) => [node, i]));
  const neighbours = graph.nodes.map(node => out.get(node).map(([other]) => index.get(other)));
  const degree = neighbours.map(list => list.length);
  const maxDegree = Math.max(1, ...degree);
  const totalDegree = degree.reduce((sum, value) => sum + value, 0);
  const stationary = degree.map(value => totalDegree ? value / totalDegree : 0);
  const random = seededRandom(seed);
  const frequencies = degree.map((_, i) => 0.6 + 0.06 * i);
  const initial = degree.map((_, i) => {
    if (mode === 'consensus') return i % 2 ? 14 : 10 + i / 2;
    if (mode === 'synchrony') return i * 1.55;
    return Number(i === 0);
  });

  function update(values) {
    if (mode === 'walk') {
      const next = values.map(() => 0);
      const hold = lazy ? 0.5 : 0;
      neighbours.forEach((list, i) => {
        next[i] += list.length ? hold * values[i] : values[i];
        for (const j of list) next[j] += (1 - hold) * values[i] / list.length;
      });
      return next;
    }
    return values.map((value, i) => {
      const list = neighbours[i];
      if (mode === 'consensus') {
        const net = list.reduce((sum, j) => sum + values[j] - value, 0);
        return value + 0.5 * net / maxDegree;
      }
      if (mode === 'cascade') {
        return Number(value === 1 || (list.length > 0 && list.filter(j => values[j] === 1).length / list.length >= threshold));
      }
      if (mode === 'sir') {
        if (value === 2) return 2;
        if (value === 1) return random() < 0.35 ? 2 : 1;
        const infectious = list.filter(j => values[j] === 1).length;
        return Number(random() < 1 - (1 - infection) ** infectious);
      }
      const drift = list.reduce((sum, j) => sum + Math.sin(values[j] - value), 0);
      return value + 0.1 * (frequencies[i] + coupling * drift);
    });
  }

  const history = [initial];
  for (let tick = 0; tick < steps; tick += 1) history.push(update(history[tick]));
  return { history, stationary, stepSeconds: 0.1 };
}
