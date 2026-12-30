import { adjacency, bfsDistances, degrees, format } from './graph-core.js';

// Unweighted Brandes betweenness. Undirected scores count each unordered pair once,
// matching NetworkX betweenness_centrality(G, normalized=False).
export function betweenness(graph) {
  const { out } = adjacency(graph);
  const score = Object.fromEntries(graph.nodes.map(node => [node, 0]));
  for (const s of graph.nodes) {
    const stack = [];
    const predecessors = new Map(graph.nodes.map(node => [node, []]));
    const paths = Object.fromEntries(graph.nodes.map(node => [node, 0]));
    const distance = Object.fromEntries(graph.nodes.map(node => [node, -1]));
    paths[s] = 1;
    distance[s] = 0;
    const queue = [s];
    for (let head = 0; head < queue.length; head++) {
      const v = queue[head];
      stack.push(v);
      for (const [w] of out.get(v)) {
        if (distance[w] < 0) { distance[w] = distance[v] + 1; queue.push(w); }
        if (distance[w] === distance[v] + 1) { paths[w] += paths[v]; predecessors.get(w).push(v); }
      }
    }
    const dependency = Object.fromEntries(graph.nodes.map(node => [node, 0]));
    while (stack.length) {
      const w = stack.pop();
      for (const v of predecessors.get(w)) dependency[v] += (paths[v] / paths[w]) * (1 + dependency[w]);
      if (w !== s) score[w] += dependency[w];
    }
  }
  if (!graph.directed) for (const node of graph.nodes) score[node] /= 2;
  return score;
}

// Closeness with the Wasserman–Faust correction for unreachable vertices (as in NetworkX),
// measured along incoming paths for a directed graph.
export function closeness(graph) {
  const n = graph.nodes.length;
  const reversed = graph.directed ? { ...graph, edges: graph.edges.map(([u, v, w]) => [v, u, w]) } : graph;
  return Object.fromEntries(graph.nodes.map(u => {
    const distance = bfsDistances(reversed, u);
    const reached = graph.nodes.filter(v => v !== u && distance[v] < Infinity);
    const total = reached.reduce((sum, v) => sum + distance[v], 0);
    if (!total || n < 2) return [u, 0];
    return [u, (reached.length / total) * (reached.length / (n - 1))];
  }));
}

export function harmonic(graph) {
  // Follow incoming paths on directed graphs, as in NetworkX.
  const reversed = graph.directed ? { ...graph, edges: graph.edges.map(([u, v, w]) => [v, u, w]) } : graph;
  return Object.fromEntries(graph.nodes.map(u => {
    const distance = bfsDistances(reversed, u);
    return [u, graph.nodes.reduce((sum, v) => (v === u || distance[v] === Infinity ? sum : sum + 1 / distance[v]), 0)];
  }));
}

// PageRank by power iteration: x ← α xP + (α·dangling + 1 − α)/n, stopping when the
// L1 change falls below n·tolerance (the NetworkX rule) or after 200 iterations.
export function pagerank(graph, alpha = 0.85, tolerance = 1e-10) {
  const n = graph.nodes.length;
  const { out } = adjacency(graph);
  let x = Object.fromEntries(graph.nodes.map(node => [node, 1 / n]));
  let iterations = 0;
  for (; iterations < 200; iterations++) {
    const next = Object.fromEntries(graph.nodes.map(node => [node, 0]));
    let dangling = 0;
    for (const u of graph.nodes) {
      const links = out.get(u);
      if (!links.length) { dangling += x[u]; continue; }
      for (const [v] of links) next[v] += (alpha * x[u]) / links.length;
    }
    for (const node of graph.nodes) next[node] += (alpha * dangling + 1 - alpha) / n;
    const change = graph.nodes.reduce((sum, node) => sum + Math.abs(next[node] - x[node]), 0);
    x = next;
    if (change < n * tolerance) { iterations += 1; break; }
  }
  return { scores: x, iterations };
}

// Eigenvector centrality of the undirected reading, by power iteration on (A + I),
// which has the same leading eigenvector as A and avoids oscillation on bipartite graphs.
export function eigenvector(graph, tolerance = 1e-12) {
  // A pair of opposite arrows contributes one neighbour at each end.
  const neighbours = new Map(graph.nodes.map(node => [node, new Set()]));
  for (const [u, v] of graph.edges) {
    neighbours.get(u).add(v);
    neighbours.get(v).add(u);
  }
  let x = Object.fromEntries(graph.nodes.map(node => [node, 1]));
  for (let step = 0; step < 1000; step++) {
    const next = Object.fromEntries(graph.nodes.map(node => [node, x[node]]));
    for (const u of graph.nodes) for (const v of neighbours.get(u)) next[u] += x[v];
    const norm = Math.hypot(...Object.values(next)) || 1;
    for (const node of graph.nodes) next[node] /= norm;
    const change = graph.nodes.reduce((sum, node) => sum + Math.abs(next[node] - x[node]), 0);
    x = next;
    if (change < tolerance) break;
  }
  return x;
}

export const measures = {
  degree: { label: 'Degree', question: 'How many direct contacts?', score: graph => Object.fromEntries(Object.entries(degrees(graph)).map(([k, d]) => [k, graph.directed ? d.in : d.total])) },
  closeness: { label: 'Closeness', question: 'How few steps connect this vertex with others?', score: closeness },
  harmonic: { label: 'Harmonic closeness', question: 'Closeness that tolerates unreachable vertices', score: harmonic },
  betweenness: { label: 'Betweenness', question: 'How many shortest routes pass through?', score: betweenness },
  eigenvector: { label: 'Eigenvector', question: 'Connected to well-connected vertices?', score: graph => eigenvector(graph) },
  pagerank: { label: 'PageRank', question: 'Where does a random surfer spend time?', score: (graph, alpha) => pagerank(graph, alpha).scores },
};

export function centralityBars(graph, measure, alpha) {
  const result = measure === 'pagerank' ? pagerank(graph, alpha) : { scores: measures[measure].score(graph) };
  const bars = rank(result.scores).map(([id, value]) => [id, value, format(value, 6)]);
  return { ...result, bars };
}

export function centralityRows(graph, alpha, choices) {
  const scores = choices.map(([,entry]) => entry.score(graph, alpha));
  return graph.nodes.map(node => [node, ...scores.map(score => format(score[node], 6))]);
}

export function rank(scores) {
  return Object.entries(scores).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

// Layouts used to show that a drawing changes while every score stays the same.
export function layoutPositions(graph, layout, scores) {
  const n = graph.nodes.length;
  if (layout === 'circular') {
    return Object.fromEntries(graph.nodes.map((node, i) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [node, [280 + 200 * Math.cos(angle), 130 + 105 * Math.sin(angle)]];
    }));
  }
  if (layout === 'radial') {
    const ordered = rank(scores);
    const top = ordered[0][1] || 1;
    return Object.fromEntries(ordered.map(([node, value], i) => {
      // Reserve room for tied leaders, even with nine equally ranked vertices.
      const radius = 78 + 32 * (1 - value / top);
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [node, [280 + radius * 2 * Math.cos(angle), 130 + radius * Math.sin(angle)]];
    }));
  }
  return graph.positions;
}
