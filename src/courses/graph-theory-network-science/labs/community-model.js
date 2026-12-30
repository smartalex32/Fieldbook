import { clustering, degrees, degreeAssortativity, makeGraph, modularity, seededRandom } from './graph-core.js';

// Planted partition (stochastic block model): blocks of equal size, link probability
// pIn inside a block and pOut between blocks.
export function plantedPartition({ blocks = 3, size = 10, pIn, pOut, seed }) {
  const random = seededRandom(seed);
  const nodes = [];
  const planted = {};
  for (let b = 0; b < blocks; b++) for (let i = 0; i < size; i++) { const name = String.fromCharCode(65 + b) + (i + 1); nodes.push(name); planted[name] = b; }
  const edges = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (random() < (planted[nodes[i]] === planted[nodes[j]] ? pIn : pOut)) edges.push([nodes[i], nodes[j]]);
    }
  }
  return { ...makeGraph(nodes, edges), planted };
}

// First phase of Louvain repeated with aggregation: move each vertex to the neighbouring
// community with the largest modularity gain, in fixed vertex order, until nothing moves.
// Deterministic order replaces the random order of the published method.
export function louvain(graph, resolution = 1) {
  const m = graph.edges.length;
  let community = Object.fromEntries(graph.nodes.map((node, i) => [node, i]));
  if (m === 0) return { community, passes: 0 };
  let level = { nodes: graph.nodes.map(String), weights: new Map(), self: new Map(), members: new Map(graph.nodes.map(node => [node, [node]])) };
  for (const [u, v] of graph.edges) addWeight(level.weights, u, v, 1);
  let passes = 0;
  for (; passes < 10; passes++) {
    const { assignment, moved } = localMoving(level, m, resolution);
    if (!moved) break;
    for (const [superNode, members] of level.members) for (const node of members) community[node] = assignment[superNode];
    level = aggregate(level, assignment);
  }
  // Renumber communities by first appearance for stable display.
  const labels = new Map();
  community = Object.fromEntries(graph.nodes.map(node => {
    if (!labels.has(community[node])) labels.set(community[node], labels.size);
    return [node, labels.get(community[node])];
  }));
  return { community, passes };
}

function addWeight(weights, u, v, w) {
  if (!weights.has(u)) weights.set(u, new Map());
  if (!weights.has(v)) weights.set(v, new Map());
  weights.get(u).set(v, (weights.get(u).get(v) ?? 0) + w);
  weights.get(v).set(u, (weights.get(v).get(u) ?? 0) + w);
}

function localMoving(level, m, resolution) {
  const strength = new Map(level.nodes.map(node => {
    const links = [...(level.weights.get(node) ?? new Map()).values()].reduce((s, w) => s + w, 0);
    return [node, links + 2 * (level.self.get(node) ?? 0)];
  }));
  const assignment = Object.fromEntries(level.nodes.map(node => [node, node]));
  const total = new Map(level.nodes.map(node => [node, strength.get(node)]));
  let moved = false;
  for (let sweep = 0; sweep < 50; sweep++) {
    let changed = false;
    for (const node of level.nodes) {
      const current = assignment[node];
      const linksTo = new Map();
      for (const [other, w] of level.weights.get(node) ?? new Map()) {
        linksTo.set(assignment[other], (linksTo.get(assignment[other]) ?? 0) + w);
      }
      total.set(current, total.get(current) - strength.get(node));
      const gain = target => (linksTo.get(target) ?? 0) - (resolution * strength.get(node) * total.get(target)) / (2 * m);
      let best = current;
      let bestGain = gain(current);
      for (const target of linksTo.keys()) {
        const value = gain(target);
        if (value > bestGain + 1e-12) { best = target; bestGain = value; }
      }
      total.set(best, total.get(best) + strength.get(node));
      if (best !== current) { assignment[node] = best; changed = true; moved = true; }
    }
    if (!changed) break;
  }
  return { assignment, moved };
}

function aggregate(level, assignment) {
  const weights = new Map();
  const self = new Map();
  const members = new Map();
  for (const node of level.nodes) {
    const c = assignment[node];
    if (!members.has(c)) members.set(c, []);
    members.get(c).push(...level.members.get(node));
    self.set(c, (self.get(c) ?? 0) + (level.self.get(node) ?? 0));
  }
  for (const [u, row] of level.weights) {
    for (const [v, w] of row) {
      if (u >= v) continue;
      const cu = assignment[u];
      const cv = assignment[v];
      if (cu === cv) self.set(cu, (self.get(cu) ?? 0) + w);
      else addWeight(weights, cu, cv, w);
    }
  }
  return { nodes: [...members.keys()], weights, self, members };
}

// Fraction of vertex pairs on which two partitions agree (Rand index).
export function randIndex(nodes, first, second) {
  let agree = 0;
  let pairs = 0;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const same1 = first[nodes[i]] === first[nodes[j]];
      const same2 = second[nodes[i]] === second[nodes[j]];
      if (same1 === same2) agree += 1;
      pairs += 1;
    }
  }
  return pairs ? agree / pairs : 1;
}

// Each undirected link supplies both ordered degree pairs, including two
// identical observations when its endpoints have the same degree.
export function degreePairs(graph) {
  const degree = degrees(graph);
  const counts = new Map();
  for (const [u, v] of graph.edges) {
    for (const [a, b] of [[u, v], [v, u]]) {
      const x = degree[a].total, y = degree[b].total;
      const key = x + ',' + y;
      if (!counts.has(key)) counts.set(key, { x, y, count: 0 });
      counts.get(key).count++;
    }
  }
  return [...counts.values()];
}

export function meanNeighbourDegrees(pairs) {
  const totals = new Map();
  for (const {x, y, count} of pairs) {
    const row = totals.get(x) ?? {sum: 0, count: 0};
    row.sum += y*count;
    row.count += count;
    totals.set(x, row);
  }
  return [...totals].sort(([a],[b])=>a-b).map(([x,row])=>[x,row.sum/row.count]);
}

// Randomly permuting one partition preserves each group's size. A random
// pair agrees when both partitions put it together, or both put it apart.
export function chanceAgreement(nodes, first, second) {
  const same = labels => {
    const sizes = new Map();
    for (const node of nodes) sizes.set(labels[node], (sizes.get(labels[node]) ?? 0) + 1);
    return [...sizes.values()].reduce((sum, n)=>sum+n*(n-1),0)/(nodes.length*(nodes.length-1));
  };
  const a = same(first), b = same(second);
  return a*b + (1-a)*(1-b);
}

// Count triangles after collapsing direction and multiplicity and dropping loops.
export function triangleCount(graph) {
  return clustering(graph).triangles;
}

export function communityLab({ pIn, pOut, resolution, seed }) {
  const graph = plantedPartition({ pIn, pOut, seed });
  const { community } = louvain(graph, resolution);
  const singletons = Object.fromEntries(graph.nodes.map((node, i) => [node, i]));
  return {
    graph,
    community,
    detectedCount: new Set(Object.values(community)).size,
    detectedQ: modularity(graph, community, resolution),
    plantedQ: modularity(graph, graph.planted, resolution),
    singletonQ: modularity(graph, singletons, resolution),
    chance: chanceAgreement(graph.nodes, community, graph.planted),
    agreement: randIndex(graph.nodes, community, graph.planted),
    assortativity: degreeAssortativity(graph),
    triangles: triangleCount(graph),
  };
}
