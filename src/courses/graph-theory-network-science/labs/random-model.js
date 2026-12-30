import { clustering, components, distanceSummary, largestComponentFraction, makeGraph, seededRandom } from './graph-core.js';

const names = n => {
  if (!Number.isInteger(n) || n < 1 || n > 200) {
    throw new RangeError('Use an integer graph size between 1 and 200 vertices.');
  }
  return Array.from({ length: n }, (_, i) => 'v' + i);
};

function checkProbability(p) {
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError('Use a probability from zero to one.');
}

function checkRingDegree(n, k) {
  if (!Number.isInteger(k) || k % 2 !== 0 || k < 2 || k >= n) {
    throw new RangeError('Use an even ring degree of at least two and smaller than the graph size.');
  }
}

// G(n, p): each of the n(n−1)/2 pairs is linked independently with probability p.
export function erdosRenyi(n, p, seed) {
  checkProbability(p);
  const random = seededRandom(seed);
  const nodes = names(n);
  const edges = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (random() < p) edges.push([nodes[i], nodes[j]]);
  return makeGraph(nodes, edges);
}

// Watts–Strogatz: ring lattice with k neighbours per vertex (k even), then each clockwise
// edge is rewired with probability p to a uniformly chosen vertex, avoiding loops and duplicates.
export function wattsStrogatz(n, k, p, seed) {
  checkProbability(p);
  checkRingDegree(n, k);
  const random = seededRandom(seed);
  const nodes = names(n);
  const key = (a, b) => (a < b ? a + ',' + b : b + ',' + a);
  const present = new Set();
  const edges = [];
  for (let i = 0; i < n; i++) {
    for (let j = 1; j <= k / 2; j++) {
      const target = (i + j) % n;
      present.add(key(i, target));
      edges.push([i, target]);
    }
  }
  for (const edge of edges) {
    if (random() >= p) continue;
    const [i, old] = edge;
    let candidate = Math.floor(random() * n);
    let tries = 0;
    while ((candidate === i || present.has(key(i, candidate))) && tries < 4 * n) {
      candidate = Math.floor(random() * n);
      tries += 1;
    }
    if (candidate === i || present.has(key(i, candidate))) continue;
    present.delete(key(i, old));
    present.add(key(i, candidate));
    edge[1] = candidate;
  }
  return makeGraph(nodes, edges.map(([a, b]) => [nodes[a], nodes[b]]));
}

// Barabási–Albert: start from a star on m + 1 vertices (m edges), then each new vertex links
// to m distinct existing vertices chosen with probability proportional to degree.
export function barabasiAlbert(n, m, seed) {
  if (!Number.isInteger(m) || m < 1 || m >= n) throw new RangeError('Use at least one new edge and fewer than the graph size.');

  const random = seededRandom(seed);
  const nodes = names(n);
  const edges = [];
  const targets = [];
  for (let i = 1; i <= m; i++) { edges.push([nodes[0], nodes[i]]); targets.push(0, i); }
  for (let v = m + 1; v < n; v++) {
    const chosen = new Set();
    while (chosen.size < m) chosen.add(targets[Math.floor(random() * targets.length)]);
    for (const u of chosen) { edges.push([nodes[v], nodes[u]]); targets.push(v, u); }
  }
  return makeGraph(nodes, edges);
}

export function expectedEdges(model, { n, p, k, m }) {
  if (model === 'er') return (p * n * (n - 1)) / 2;
  if (model === 'ws') {
    checkRingDegree(n, k);
    return (n * k) / 2;
  }
  return m + m * (n - m - 1);
}

export function ringLatticeClustering(k) {
  return k < 4 ? 0 : (3 * (k - 2)) / (4 * (k - 1));
}

export function measure(graph) {
  const n = graph.nodes.length;
  const degree = Object.fromEntries(graph.nodes.map(node => [node, 0]));
  for (const [u, v] of graph.edges) { degree[u] += 1; degree[v] += 1; }
  const values = Object.values(degree);
  const mean = n ? values.reduce((s, x) => s + x, 0) / n : null;
  const meanSquare = n ? values.reduce((s, x) => s + x * x, 0) / n : null;
  const groups = components(graph).sort((a, b) => b.length - a.length);
  const { averagePath, reachablePairs } = distanceSummary(graph);
  const histogram = [];
  for (const d of values) histogram[d] = (histogram[d] ?? 0) + 1;
  return {
    n,
    m: graph.edges.length,
    meanDegree: mean,
    meanSquareDegree: meanSquare,
    maxDegree: n ? Math.max(...values) : null,
    giantFraction: n ? groups[0].length / n : 0,
    componentCount: groups.length,
    clustering: clustering(graph).average,
    averagePath,
    reachableFraction: n > 1 ? reachablePairs / (n * (n - 1)) : 0,
    histogram: Array.from(histogram, count => count ?? 0),
    degree,
  };
}

// Sweeps for the diagnostic chart. Each point averages three seeds to tame finite-size noise.
export function erSweep(n, seed) {
  return [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8]
    .filter(meanDegree => meanDegree <= n - 1)
    .map(meanDegree => {
      const p = n === 1 ? 0 : meanDegree / (n - 1);
      const fraction = [0, 1, 2].reduce((sum, s) => sum + largestComponentFraction(erdosRenyi(n, p, seed * 7 + s)), 0) / 3;
      return [meanDegree, fraction];
    });
}

export const rewiringSteps = [0, 0.01, 0.03, 0.1, 0.3, 1];

export function wsSweep(n, k, seed) {
  const base = measure(wattsStrogatz(n, k, 0, seed));
  return rewiringSteps.map((p, index) => {
    const result = measure(wattsStrogatz(n, k, p, seed));
    return {
      p, index,
      clusteringRatio: base.clustering ? result.clustering / base.clustering : 0,
      pathRatio: base.averagePath && result.averagePath ? result.averagePath / base.averagePath : null,
    };
  });
}

// Complementary cumulative distribution P(K ≥ k) for the measured degrees and a Poisson reference.
export function ccdf(histogram, n) {
  const result = [];
  let tail = n;
  for (let k = 0; k < histogram.length; k++) {
    result.push([k, tail / n]);
    tail -= histogram[k];
  }
  return result;
}

export function poissonCcdf(mean, maxK) {
  const result = [];
  let pmf = Math.exp(-mean);
  let cumulative = 0;
  for (let k = 0; k <= maxK; k++) {
    result.push([k, Math.max(0, 1 - cumulative)]);
    cumulative += pmf;
    pmf *= mean / (k + 1);
  }
  return result;
}

// Keep the neighbourhood of stop zero visible when a single link is replaced.
export function expressRing(shortcut = false) {
  const { nodes, edges } = wattsStrogatz(40, 4, 0, 12);
  const local = new Set(['v38', 'v39', 'v0', 'v1', 'v2']);
  const links = edges.map(([a, b]) => [a, shortcut && a === 'v0' && b === 'v2' ? 'v20' : b]);
  const detail = links.filter(([a, b]) => local.has(a) && local.has(b));
  return { nodes, links, detail };
}
