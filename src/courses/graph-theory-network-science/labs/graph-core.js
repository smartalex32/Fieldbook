// Small, bounded graph utilities shared by the course labs and tests.
// A graph is { nodes: string[], edges: [u, v, weight?][], directed: boolean }.
// Vertex counts stay below 250, so the quadratic and cubic routines here are fast.

export function makeGraph(nodes, edges, directed = false) {
  return { nodes: [...nodes], edges: edges.map(([u, v, w = 1]) => [u, v, w]), directed };
}

// Neighbour lists. For a directed graph, `out` follows arrows and `in` reverses them.
export function adjacency(graph) {
  const out = new Map(graph.nodes.map(node => [node, []]));
  const incoming = new Map(graph.nodes.map(node => [node, []]));
  for (const [u, v, w] of graph.edges) {
    out.get(u).push([v, w]);
    if (graph.directed) incoming.get(v).push([u, w]);
    else out.get(v).push([u, w]);
  }
  return { out, in: graph.directed ? incoming : out };
}

export function degrees(graph) {
  const result = Object.fromEntries(graph.nodes.map(node => [node, { in: 0, out: 0, total: 0 }]));
  for (const [u, v] of graph.edges) {
    result[u].out += 1;
    result[v].in += 1;
    result[u].total += 1;
    result[v].total += 1;
  }
  return result;
}

// Breadth-first distances in edges (Infinity when unreachable).
export function bfsDistances(graph, source, { out } = adjacency(graph)) {
  const distance = Object.fromEntries(graph.nodes.map(node => [node, Infinity]));
  distance[source] = 0;
  const queue = [source];
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    for (const [v] of out.get(u)) {
      if (distance[v] === Infinity) {
        distance[v] = distance[u] + 1;
        queue.push(v);
      }
    }
  }
  return distance;
}

// Follow one descending sequence of breadth-first levels back to the source.
export function shortestRoute(graph, source, target) {
  const distance = bfsDistances(graph, source);
  if (!Number.isFinite(distance[target])) return [];
  const incoming = adjacency(graph).in;
  const route = [target];
  while (route.at(-1) !== source) {
    const end = route.at(-1);
    route.push(incoming.get(end).find(([u]) => distance[u] === distance[end] - 1)[0]);
  }
  return route.reverse();
}

// Components of the undirected reading (weak components for a directed graph).
export function components(graph) {
  const undirected = { ...graph, directed: false };
  const { out } = adjacency(undirected);
  const seen = new Set();
  const groups = [];
  for (const start of graph.nodes) {
    if (seen.has(start)) continue;
    const group = [];
    const stack = [start];
    seen.add(start);
    while (stack.length) {
      const u = stack.pop();
      group.push(u);
      for (const [v] of out.get(u)) if (!seen.has(v)) { seen.add(v); stack.push(v); }
    }
    groups.push(group);
  }
  return groups;
}

// Strongly connected components as mutual reachability classes (n is small).
export function stronglyConnected(graph) {
  if (!graph.directed) return components(graph);
  const reach = Object.fromEntries(graph.nodes.map(node => [node, bfsDistances(graph, node)]));
  const assigned = new Set();
  const groups = [];
  for (const u of graph.nodes) {
    if (assigned.has(u)) continue;
    const group = graph.nodes.filter(v => reach[u][v] < Infinity && reach[v][u] < Infinity);
    group.forEach(v => assigned.add(v));
    groups.push(group);
  }
  return groups;
}

export function condensation(graph) {
  const groups = stronglyConnected(graph);
  const index = new Map();
  groups.forEach((group, i) => group.forEach(node => index.set(node, i)));
  const arcs = new Set();
  for (const [u, v] of graph.edges) {
    if (index.get(u) !== index.get(v)) arcs.add(index.get(u) + '>' + index.get(v));
  }
  return { groups, edgeCount: arcs.size };
}

// Eccentricity and diameter on the reading given; Infinity when some pair is unreachable.
export function distanceSummary(graph) {
  const { out } = adjacency(graph);
  let diameter = 0;
  let total = 0;
  let pairs = 0;
  const eccentricity = {};
  for (const u of graph.nodes) {
    const distance = bfsDistances(graph, u, { out });
    eccentricity[u] = Math.max(0, ...graph.nodes.filter(v => v !== u).map(v => distance[v]));
    diameter = Math.max(diameter, eccentricity[u]);
    for (const v of graph.nodes) {
      if (v !== u && distance[v] < Infinity) { total += distance[v]; pairs += 1; }
    }
  }
  return { eccentricity, diameter, averagePath: pairs ? total / pairs : null, reachablePairs: pairs };
}

// Bridges and cut vertices of the undirected reading, by removal and recount (n is small).
export function bridgesAndCutVertices(graph) {
  const base = components(graph).length;
  const undirected = { ...graph, directed: false };
  const bridges = undirected.edges.filter((edge, index) =>
    components({ ...undirected, edges: undirected.edges.filter((_, j) => j !== index) }).length > base)
    .map(([u, v]) => [u, v]);
  const cutVertices = graph.nodes.filter(node => {
    const rest = { nodes: graph.nodes.filter(v => v !== node), edges: undirected.edges.filter(([u, v]) => u !== node && v !== node), directed: false };
    const isolatedLoss = undirected.edges.some(([u, v]) => u === node || v === node) ? 0 : 1;
    return components(rest).length > base - isolatedLoss;
  });
  return { bridges, cutVertices };
}

// Two-colour by BFS. Returns an odd cycle as evidence when the graph is not bipartite.
export function bipartition(graph) {
  const { out } = adjacency({ ...graph, directed: false });
  const side = {};
  const parent = {};
  for (const start of graph.nodes) {
    if (start in side) continue;
    side[start] = 0;
    parent[start] = null;
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
      const u = queue[head];
      for (const [v] of out.get(u)) {
        if (!(v in side)) { side[v] = 1 - side[u]; parent[v] = u; queue.push(v); }
        else if (side[v] === side[u]) return { bipartite: false, oddCycle: oddCycle(parent, u, v) };
      }
    }
  }
  return { bipartite: true, side };
}

function oddCycle(parent, u, v) {
  const pathTo = node => { const path = []; for (let x = node; x !== null; x = parent[x]) path.push(x); return path; };
  const a = pathTo(u);
  const b = pathTo(v);
  const common = a.find(x => b.includes(x));
  return [...a.slice(0, a.indexOf(common) + 1), ...b.slice(0, b.indexOf(common)).reverse()];
}

// Euler status for the undirected reading of a connected multigraph.
export function eulerStatus(graph) {
  const deg = degrees(graph);
  const odd = graph.nodes.filter(node => deg[node].total % 2 === 1);
  const withEdges = graph.nodes.filter(node => deg[node].total > 0);
  const connected = components({ ...graph, nodes: withEdges }).length <= 1;
  let status;
  if (!connected) status = 'No Euler trail (edges are disconnected)';
  else if (odd.length === 0) status = 'Euler tour exists';
  else if (odd.length === 2) status = 'Euler trail exists (between the two odd vertices)';
  else status = 'No Euler trail (' + odd.length + ' odd vertices)';
  return { odd, connected, status };
}

// By default the lab visits higher-degree vertices first. A timetable may specify its own order.
export function greedyColoring(graph, visitOrder) {
  const { out } = adjacency({ ...graph, directed: false });
  const order = visitOrder ?? [...graph.nodes].sort((a, b) => out.get(b).length - out.get(a).length || a.localeCompare(b));
  const colour = {};
  for (const u of order) {
    const used = new Set(out.get(u).map(([v]) => colour[v]).filter(c => c !== undefined));
    let c = 0;
    while (used.has(c)) c += 1;
    colour[u] = c;
  }
  return { colour, order, count: graph.nodes.length ? Math.max(...Object.values(colour)) + 1 : 0 };
}

// Seeded Mulberry32 generator: identical seeds give identical graphs.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Dense symmetric eigen-decomposition by cyclic Jacobi rotations.
// Returns ascending eigenvalues and matching unit eigenvectors (columns as arrays).
export function symmetricEigen(matrix, tolerance = 1e-10, maxSweeps = 100) {
  const n = matrix.length;
  const a = matrix.map(row => [...row]);
  const v = a.map((_, i) => a.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
    if (off < tolerance * tolerance) break;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = a[k][p];
          const akq = a[k][q];
          a[k][p] = c * akp - s * akq;
          a[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p][k];
          const aqk = a[q][k];
          a[p][k] = c * apk - s * aqk;
          a[q][k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k][p];
          const vkq = v[k][q];
          v[k][p] = c * vkp - s * vkq;
          v[k][q] = s * vkp + c * vkq;
        }
      }
    }
  }
  const order = a.map((row, i) => [row[i], i]).sort((x, y) => x[0] - y[0]);
  return {
    values: order.map(([value]) => (Math.abs(value) < 1e-9 ? 0 : value)),
    vectors: order.map(([, i]) => v.map(row => row[i])),
  };
}

export function adjacencyMatrix(graph) {
  const index = new Map(graph.nodes.map((node, i) => [node, i]));
  const a = graph.nodes.map(() => graph.nodes.map(() => 0));
  for (const [u, v, w] of graph.edges) {
    a[index.get(u)][index.get(v)] += w;
    if (!graph.directed) a[index.get(v)][index.get(u)] += w;
  }
  return a;
}

export function laplacian(graph, normalized = false) {
  const a = adjacencyMatrix({ ...graph, directed: false });
  const d = a.map(row => row.reduce((sum, value) => sum + value, 0));
  return a.map((row, i) => row.map((value, j) => {
    if (!normalized) return (i === j ? d[i] : 0) - value;
    if (i === j) return d[i] > 0 ? 1 - value / d[i] : 0;
    return d[i] > 0 && d[j] > 0 ? -value / Math.sqrt(d[i] * d[j]) : 0;
  }));
}

// Unweighted, loopless undirected input. Modularity Q = (1/2m) Σ_ij [A_ij − γ k_i k_j / 2m] δ(c_i, c_j) for an undirected graph.
export function modularity(graph, community, resolution = 1) {
  const m = graph.edges.length;
  if (m === 0) return 0;
  const deg = degrees({ ...graph, directed: false });
  const inside = {};
  const degreeSum = {};
  for (const [u, v] of graph.edges) if (community[u] === community[v]) inside[community[u]] = (inside[community[u]] ?? 0) + 1;
  for (const node of graph.nodes) degreeSum[community[node]] = (degreeSum[community[node]] ?? 0) + deg[node].total;
  return Object.keys(degreeSum).reduce((q, c) => q + (inside[c] ?? 0) / m - resolution * (degreeSum[c] / (2 * m)) ** 2, 0);
}

// Local clustering and transitivity for the simple undirected projection.
export function clustering(graph) {
  const { out } = adjacency({ ...graph, directed: false });
  const neighbours = new Map(graph.nodes.map(node => [node, new Set(out.get(node).map(([v]) => v).filter(v => v !== node))]));
  const local = {};
  let triangles = 0;
  let triples = 0;
  for (const u of graph.nodes) {
    const list = [...neighbours.get(u)];
    const k = list.length;
    let links = 0;
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) if (neighbours.get(list[i]).has(list[j])) links += 1;
    local[u] = k < 2 ? 0 : (2 * links) / (k * (k - 1));
    triangles += links;
    triples += (k * (k - 1)) / 2;
  }
  const values = Object.values(local);
  return {
    local,
    average: values.length ? values.reduce((s, x) => s + x, 0) / values.length : 0,
    transitivity: triples ? triangles / triples : 0,
    triangles: triangles / 3,
  };
}

// Newman's degree assortativity: Pearson correlation of degrees at either end of each edge.
export function degreeAssortativity(graph) {
  const deg = degrees({ ...graph, directed: false });
  const xs = [];
  const ys = [];
  for (const [u, v] of graph.edges) {
    xs.push(deg[u].total, deg[v].total);
    ys.push(deg[v].total, deg[u].total);
  }
  if (!xs.length) return null;
  const mean = xs.reduce((s, x) => s + x, 0) / xs.length;
  let cov = 0;
  let variance = 0;
  xs.forEach((x, i) => { cov += (x - mean) * (ys[i] - mean); variance += (x - mean) ** 2; });
  return variance === 0 ? null : cov / variance;
}

export function largestComponentFraction(graph) {
  if (!graph.nodes.length) return 0;
  return Math.max(...components(graph).map(group => group.length)) / graph.nodes.length;
}

export const format = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return 'not defined';
  if (value === Infinity) return '∞';
  return Number(value.toFixed(digits)).toString();
};
