import { components, degrees, laplacian, makeGraph, modularity, symmetricEigen } from './graph-core.js';

// Spectral family generators. Every graph has at most 14 vertices.
export const families = {
  barbell: { label: 'Two cliques' },
  three: { label: 'Three 4-vertex clusters in a ring' },
  path: { label: 'Path' },
  cycle: { label: 'Cycle' },
};

export function minimumSize(family) {
  if (family === 'barbell') return 3;
  // Paths and cycles have twice the selected size. A simple cycle needs at least three vertices.
  return family === 'cycle' ? 2 : 1;
}

export function spectralGraph({ family, size = 4, bridges = 1 }) {
  const boundedSize = Math.max(minimumSize(family), Math.min(7, size));
  if (family === 'path' || family === 'cycle') {
    const n = 2 * boundedSize;
    const nodes = Array.from({ length: n }, (_, i) => String(i + 1));
    const edges = nodes.slice(1).map((node, i) => [nodes[i], node]);
    if (family === 'cycle') edges.push([nodes[n - 1], nodes[0]]);
    const positions = Object.fromEntries(nodes.map((node, i) => {
      if (family === 'path') {
        // Fold the longest paths once so neighbouring labels stay separate.
        const across = n <= 9 ? n : n / 2;
        const col = i < across ? i : n - 1 - i;
        return [node, [40 + 480 * col / (across - 1), n <= 9 ? 130 : i < across ? 70 : 190]];
      }
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [node, [280 + 190 * Math.cos(angle), 130 + 118 * Math.sin(angle)]];
    }));
    return { ...makeGraph(nodes, edges), positions, planted: Object.fromEntries(nodes.map((node, i) => [node, i < n / 2 ? 0 : 1])) };
  }
  const blocks = family === 'three' ? 3 : 2;
  const k = family === 'three' ? 4 : boundedSize;
  const nodes = [];
  const edges = [];
  const planted = {};
  const positions = {};
  for (let b = 0; b < blocks; b++) {
    const centre = blocks === 2 ? [b === 0 ? 150 : 410, 130] : [[100, 178], [280, 82], [460, 178]][b];
    for (let i = 0; i < k; i++) {
      const name = String.fromCharCode(65 + b) + (i + 1);
      nodes.push(name);
      planted[name] = b;
      // Put the first three connectors on the facing side in matching rows.
      const slot = i % 2 ? (i+1)/2 : -i/2;
      const angle = 2 * Math.PI * slot / k;
      positions[name] = [centre[0] + (b === 0 ? 70 : -70) * Math.cos(angle), centre[1] + 70 * Math.sin(angle) * 0.85];
      for (let j = 0; j < i; j++) edges.push([String.fromCharCode(65 + b) + (j + 1), name]);
    }
  }
  // Links between groups join vertex i of one block to vertex i of the next, so every count is reproducible.
  const pairs = blocks === 2 ? [[0, 1]] : [[0, 1], [1, 2], [2, 0]];
  for (const [b, c] of pairs) {
    for (let i = 0; i < Math.min(bridges, k); i++) {
      edges.push([String.fromCharCode(65 + b) + (i + 1), String.fromCharCode(65 + c) + (i + 1)]);
    }
  }
  return { ...makeGraph(nodes, edges), positions, planted };
}

// Sweep all nonempty proper prefixes in the degree-adjusted eigenvector order.
export function spectralSweep(graph) {
  const { vector } = spectralSummary(graph, true);
  if (!vector) return [];
  const degree = degrees(graph);
  const order = graph.nodes.map((v, i) => ({ v, score: vector[i] / Math.sqrt(degree[v].total) }))
    .sort((a, b) => a.score - b.score).map(({ v }) => v);
  const left = new Set();
  let volume = 0;
  return order.slice(0, -1).map(v => {
    left.add(v);
    volume += degree[v].total;
    const crossing = graph.edges.filter(([a, b]) => left.has(a) !== left.has(b)).length;
    const smaller = Math.min(volume, 2 * graph.edges.length - volume);
    return { left: [...left], smaller, crossing, conductance: crossing / smaller };
  });
}

export function spectralSummary(graph, normalized = false) {
  const { values, vectors } = symmetricEigen(laplacian(graph, normalized));
  const zeroCount = values.filter(value => Math.abs(value) < 1e-8).length;
  const groups = components(graph).map(members => graph.nodes.filter(node => members.includes(node)));
  const lambda2 = values[1] ?? 0;
  if (groups.length !== 1 || graph.nodes.length < 2) {
    return { values, lambda2, zeroCount, groups, vector: null, side: null, cutEdges: null, conductance: null, modularity: null };
  }
  const fiedler = vectors[1];
  // Fix the sign so the first vertex is on the negative side; the split itself does not depend on sign.
  const flip = fiedler[0] > 0 ? -1 : 1;
  const vector = fiedler.map(x => x * flip);
  const side = Object.fromEntries(graph.nodes.map((node, i) => [node, vector[i] < 0 ? 0 : 1]));
  const cutEdges = graph.edges.filter(([u, v]) => side[u] !== side[v]);
  const degree = Object.fromEntries(graph.nodes.map(node => [node, 0]));
  for (const [u, v] of graph.edges) { degree[u] += 1; degree[v] += 1; }
  const volume = [0, 1].map(s => graph.nodes.filter(node => side[node] === s).reduce((sum, node) => sum + degree[node], 0));
  const conductance = Math.min(...volume) > 0 ? cutEdges.length / Math.min(...volume) : null;
  return {
    values,
    lambda2,
    zeroCount,
    groups,
    vector,
    side,
    cutEdges,
    conductance,
    modularity: modularity(graph, side),
  };
}
