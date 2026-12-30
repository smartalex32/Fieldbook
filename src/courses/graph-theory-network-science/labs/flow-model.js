// Maximum flow by shortest augmenting paths (Edmonds–Karp) on a small directed network.
// Capacities are in units per hour. The course uses the result as a certified value,
// and Algorithms & Data Structures owns the algorithm itself.

import { makeGraph, shortestRoute } from './graph-core.js';

// Each road can carry one crate per hour. Reverse every booked road to find
// the possible cancellations, then toggle bookings along one residual path.
export function rerouteCrate() {
  const booked = ['SA', 'AB', 'BT'];
  const spare = ['SB', 'AT'];
  const residual = [...spare, ...booked.map(([u, v]) => v + u)];
  const route = shortestRoute(makeGraph([...'SABT'], residual, true), 'S', 'T');
  const change = route.slice(1).map((v, i) => route[i] + v);
  const after = [
    ...booked.filter(([u, v]) => !change.includes(v + u)),
    ...spare.filter(uv => change.includes(uv)),
  ];
  return { roads: [...booked, ...spare], booked, change, after };
}

export const flowNetwork = {
  nodes: ['S', 'A', 'B', 'C', 'T'],
  arcs: [['S', 'A', 5], ['S', 'B', 4], ['A', 'B', 2], ['A', 'C', 3], ['B', 'C', 2], ['B', 'T', 3], ['C', 'T', 6]],
  positions: { S: [50, 130], A: [200, 50], B: [200, 210], C: [360, 130], T: [510, 130] },
};

export function maxFlow(nodes, arcs, source = 'S', sink = 'T') {
  // This bounded teaching solver gives per-arc flows for one arc per unordered pair.
  if (source === sink || !nodes.includes(source) || !nodes.includes(sink)) {
    throw new RangeError('Choose two distinct vertices as source and sink.');
  }
  const residual = new Map(nodes.map(node => [node, new Map()]));
  for (const [u, v, c] of arcs) {
    if (!residual.has(u) || !residual.has(v) || u === v || residual.get(u).has(v) || !Number.isSafeInteger(c) || c < 0) {
      throw new RangeError('Use loopless, non-parallel, non-antiparallel arcs with nonnegative integer capacities.');
    }
    residual.get(u).set(v, c);
    residual.get(v).set(u, 0);
  }
  let value = 0;
  for (;;) {
    const parent = new Map([[source, null]]);
    const queue = [source];
    for (let head = 0; head < queue.length && !parent.has(sink); head++) {
      const u = queue[head];
      for (const [v, c] of residual.get(u)) if (c > 0 && !parent.has(v)) { parent.set(v, u); queue.push(v); }
    }
    if (!parent.has(sink)) break;
    let bottleneck = Infinity;
    for (let v = sink; parent.get(v) !== null; v = parent.get(v)) bottleneck = Math.min(bottleneck, residual.get(parent.get(v)).get(v));
    for (let v = sink; parent.get(v) !== null; v = parent.get(v)) {
      const u = parent.get(v);
      residual.get(u).set(v, residual.get(u).get(v) - bottleneck);
      residual.get(v).set(u, residual.get(v).get(u) + bottleneck);
    }
    value += bottleneck;
  }
  // The vertices still reachable in the residual network form the source side of a minimum cut.
  const reachable = new Set([source]);
  const stack = [source];
  while (stack.length) {
    const u = stack.pop();
    for (const [v, c] of residual.get(u)) if (c > 0 && !reachable.has(v)) { reachable.add(v); stack.push(v); }
  }
  const flow = arcs.map(([u, v, c]) => [u, v, c, Math.max(0, c - residual.get(u).get(v))]);
  return { value, minCutSide: nodes.filter(node => reachable.has(node)), flow };
}

export function cutCapacity(arcs, sourceSide) {
  const side = new Set(sourceSide);
  return arcs.filter(([u, v]) => side.has(u) && !side.has(v)).reduce((sum, [, , c]) => sum + c, 0);
}

export function flowLab({ bottleneck, sourceSide }) {
  const arcs = flowNetwork.arcs.map(([u, v, c]) => [u, v, u === 'C' && v === 'T' ? bottleneck : c]);
  const side = ['S', ...sourceSide.filter(node => node !== 'S' && node !== 'T')];
  const result = maxFlow(flowNetwork.nodes, arcs);
  const capacity = cutCapacity(arcs, side);
  return { arcs, side, capacity, ...result, minimum: capacity === result.value };
}

// Bipartite matching as unit flow: source → worker → job → sink, every arc capacity 1.
export const workerJobEdges = [['W1', 'J1'], ['W1', 'J2'], ['W2', 'J1'], ['W3', 'J1'], ['W3', 'J2'], ['W4', 'J3'], ['W4', 'J4']];

export function matchingLab(extraEdges = []) {
  const edges = [...workerJobEdges, ...extraEdges];
  const workers = ['W1', 'W2', 'W3', 'W4'];
  const jobs = ['J1', 'J2', 'J3', 'J4'];
  const arcs = [
    ...workers.map(w => ['S', w, 1]),
    ...edges.map(([w, j]) => [w, j, 1]),
    ...jobs.map(j => [j, 'T', 1]),
  ];
  const { value, flow, minCutSide } = maxFlow(['S', ...workers, ...jobs, 'T'], arcs);
  const matching = flow.filter(([u, v, , f]) => u.startsWith('W') && v.startsWith('J') && f > 0).map(([u, v]) => [u, v]);
  // König: from the min cut, cover = workers outside the source side plus jobs inside it.
  const side = new Set(minCutSide);
  const cover = [...workers.filter(w => !side.has(w)), ...jobs.filter(j => side.has(j))];
  // A Hall violator: workers on the source side have fewer neighbours than members when the matching is not perfect.
  const violator = workers.filter(w => side.has(w));
  const neighbours = [...new Set(edges.filter(([w]) => violator.includes(w)).map(([, j]) => j))];
  return { edges, matching, size: value, cover, violator, neighbours, perfect: value === workers.length };
}
