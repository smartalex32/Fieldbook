import { components, degrees, seededRandom } from './graph-core.js';
import { barabasiAlbert, erdosRenyi, wattsStrogatz } from './random-model.js';

export const resilienceModels = {
  er: 'Erdős–Rényi (mean degree 4)',
  ws: 'Watts–Strogatz (ring degree 4)',
  ba: 'Barabási–Albert (2 new edges per vertex)',
};

function removalOrder(nodes, seed) {
  const random = seededRandom(seed);
  const order = [...nodes];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function survivors(graph, order, removed) {
  const gone = new Set(order.slice(0, removed));
  return {
    ...graph,
    nodes: graph.nodes.filter(node => !gone.has(node)),
    edges: graph.edges.filter(([u, v]) => !gone.has(u) && !gone.has(v)),
  };
}

export function removalCurve(graph, order) {
  return [0, ...order.map((_, i) => i + 1)].map(removed => {
    const groups = components(survivors(graph, order, removed));
    return Math.max(0, ...groups.map(group => group.length)) / graph.nodes.length;
  });
}

export function resilienceExperiment(model, seed, n = 48) {
  const graph = model === 'ba' ? barabasiAlbert(n, 2, seed)
    : model === 'ws' ? wattsStrogatz(n, 4, 0.12, seed)
    : erdosRenyi(n, 4 / (n - 1), seed);
  const degree = degrees(graph);
  const values = Object.values(degree).map(d => d.total);
  const total = values.reduce((sum, k) => sum + k, 0);
  const ratio = total ? values.reduce((sum, k) => sum + k * k, 0) / total : null;
  const rankedOrder = [...graph.nodes].sort((u, v) => degree[v].total - degree[u].total || u.localeCompare(v));
  const randomOrders = Array.from({ length: 8 }, (_, i) => removalOrder(graph.nodes, seed * 19 + i + 1));
  const randomCurves = randomOrders.map(order => removalCurve(graph, order));
  const random = randomCurves[0].map((_, i) => randomCurves.reduce((sum, curve) => sum + curve[i], 0) / randomCurves.length);
  return {
    graph, ratio, threshold: ratio > 2 ? 1 - 1 / (ratio - 1) : null,
    rankedOrder, randomOrder: randomOrders[0], random, ranked: removalCurve(graph, rankedOrder),
  };
}
