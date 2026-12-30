import { adjacency, components, degrees, eulerStatus, makeGraph } from './graph-core.js';

// Enumerate all spanning trees of the three-building network. Lengths in metres.
export function cableTrees(ac) {
  const cables = [
    ['A', 'B', 4],
    ['B', 'C', 6],
    ['A', 'C', ac],
  ];
  const trees = cables.map((unused, i) => {
    const edges = cables.filter((_, j) => i !== j);
    return { edges, unused: unused.slice(0, 2).join(''), length: edges[0][2] + edges[1][2] };
  });
  const minimum = Math.min(...trees.map((tree) => tree.length));
  return { cables, trees, minimum, winners: trees.filter((t) => t.length === minimum) };
}

// Identical drivers take equal-time routes. The zero-cost link is one-way.
export function traffic(open) {
  const drivers = open ? 4000 : 2000;
  const delay = drivers / 100;
  return {
    drivers,
    delay,
    minutes: open ? 2 * delay : delay + 45,
    fixedRoute: delay + 45,
    roads: [['S', 'A', delay], ['A', 'T', 45], ['S', 'B', 45], ['B', 'T', delay], ...(open ? [['A', 'B', 0]] : [])],
  };
}

export function connection(transfer) {
  const arrival = 12,
    departure = 18,
    ready = arrival + transfer;
  return { arrival, departure, ready, spare: departure - ready, boards: ready <= departure };
}

// One graph convolution with one self-loop term per vertex and a unit weight.
export function messages(end, input = { A: 2, B: 0, C: end }) {
  const graph = makeGraph(
    ['A', 'B', 'C'],
    [
      ['A', 'B'],
      ['B', 'C'],
    ],
  );
  const { out } = adjacency(graph);
  const degree = degrees(graph);
  const terms = graph.nodes.map((v) =>
    [v, ...out.get(v).map(([u]) => u)].map((u) => input[u] / Math.sqrt((degree[u].total + 1) * (degree[v].total + 1))),
  );
  return {
    graph,
    input,
    terms,
    output: terms.map((row) =>
      Math.max(
        0,
        row.reduce((a, b) => a + b, 0),
      ),
    ),
  };
}

// Hierholzer's walk. Track edge indices so even identical bridges are distinct.
export function trail(graph) {
  const { connected, odd } = eulerStatus(graph);
  if (!connected || odd.length > 2) return { path: [], order: [] };
  const stack = [odd[0] ?? graph.edges[0]?.[0]],
    used = new Set(),
    incoming = [], order = [], path = [];
  while (stack.length) {
    const u = stack.at(-1);
    const index = graph.edges.findIndex(([a, b], i) => !used.has(i) && (a === u || b === u));
    if (index === -1) {
      path.push(stack.pop());
      if (incoming.length) order.push(incoming.pop());
    } else {
      incoming.push(index);
      const [a, b] = graph.edges[index];
      stack.push(a === u ? b : a);
      used.add(index);
    }
  }
  return { path: path.reverse(), order: order.reverse() };
}

// Use edge indices so removing one parallel crossing leaves the other intact.
export function afterRemoval(graph, key) {
  const nodes = graph.nodes.filter(node => node !== key);
  const removed = (u, v, i) => u === key || v === key || key === String(i);
  const edges = graph.edges.filter(([u,v], i) => !removed(u, v, i));
  const groups = components(makeGraph(nodes, edges)).map(group => nodes.filter(node => group.includes(node)));
  return { removed, groups };
}

// The two trees differ only in which vertex carries leaf E.
export function refinementTree(longArm) {
  const graph = makeGraph('ABCDEF', ['AB', 'AC', 'AD', longArm ? 'FE' : 'CE', 'DF']);
  const degree = degrees(graph);
  const marks = Object.fromEntries(graph.nodes.map(node => [node, degree[node].total]));
  const neighbours = adjacency(graph).out.get('A').map(([node]) => marks[node]).sort((a, b) => a - b);
  return { edges: graph.edges, marks, neighbours };
}

export const chain = (nodes) =>
  Array.from(nodes)
    .slice(1)
    .map((v, i) => [nodes[i], v]);
export const cycle = (nodes) => [...chain(nodes), [nodes.at(-1), nodes[0]]];
export const pairs = (nodes) =>
  Array.from(nodes).flatMap((n, i) =>
    Array.from(nodes)
      .slice(i + 1)
      .map((m) => [n, m]),
  );
export const across = (left, right) => Array.from(left).flatMap((n) => Array.from(right).map((m) => [n, m]));
export const row = (nodes, y, x0 = 38, x1 = 362) =>
  Object.fromEntries(Array.from(nodes).map((v, i) => [v, [x0 + ((x1 - x0) * i) / Math.max(nodes.length - 1, 1), y]]));
export const column = (nodes, x, y0, y1) =>
  Object.fromEntries(Object.entries(row(nodes, x, y0, y1)).map(([id, [y]]) => [id, [x, y]]));
export const ring = (nodes, x, y, r) =>
  Object.fromEntries(
    Array.from(nodes).map((id, i) => {
      const angle = (2 * Math.PI * i) / nodes.length;
      return [id, [x + r * Math.sin(angle), y - r * Math.cos(angle)]];
    }),
  );
export const series = (end, fn, start = 0) =>
  Array.from({ length: 101 }, (_, i) => {
    const t = start + ((end - start) * i) / 100;
    return [t, fn(t)];
  });
export const degreeGrowth = (start) => series(100, (t) => 2 * Math.sqrt(t / start), start);
export const relaxation = (rate, initial, end) => series(end, (t) => initial * Math.exp(-rate * t));

export const resolutionLines = () => [series(2, (g) => 12 / 13 - g / 2), series(2, (g) => 1 - g)];
export const onwardContacts = (degree) => series(1, (fraction) => (1 - fraction) * (degree - 1));
export const packageSnapshot = (complete) => {
  const nodes = ['app', 'parser', 'lexer'];
  const edges = chain(nodes).slice(0, complete ? 2 : 1);
  return { nodes, edges, reached: edges.length + 1 };
};
