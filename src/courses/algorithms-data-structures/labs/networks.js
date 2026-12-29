/** Unit-capacity relay network of the flow lesson. */
export const relayEdges = [['S', 'A'], ['S', 'B'], ['A', 'X'], ['A', 'Y'], ['B', 'X'], ['X', 'T'], ['Y', 'T']];

function findPath(edges, flow, allowUndo) {
  const from = { S: null };
  const queue = ['S'];
  while (queue.length && !from.T) {
    const node = queue.shift();
    edges.forEach(([a, b, room = 1], k) => {
      if (a === node && flow[k] < room && !(b in from)) { from[b] = [k, 1]; queue.push(b); }
      if (allowUndo && b === node && flow[k] > 0 && !(a in from)) { from[a] = [k, -1]; queue.push(a); }
    });
  }
  const reached = Object.keys(from);
  if (!from.T) return { reached, path: null };
  const path = [];
  for (let node = 'T'; from[node];) {
    const [k, way] = from[node];
    path.unshift([k, way]);
    node = way > 0 ? edges[k][0] : edges[k][1];
  }
  return { reached, path };
}

/** Send flow along shortest open routes until none is left. With `allowUndo` a route may cancel earlier flow. */
export function traceFlow(edges, allowUndo) {
  const flow = edges.map(() => 0);
  const steps = [{ flow: [...flow], path: [], total: 0, reached: [], message: 'Every link is empty. Each link can carry one unit.' }];
  let total = 0;
  for (;;) {
    const { path, reached } = findPath(edges, flow, allowUndo);
    if (!path) {
      const cut = edges.reduce((sum, [a, b, room = 1]) => sum + (reached.includes(a) && !reached.includes(b) ? room : 0), 0);
      steps.push({ flow: [...flow], path: [], total, reached, cut, message: allowUndo
        ? `No open route is left. From S only ${reached.join(', ')} can still be reached, and the links leaving that group hold ${cut}. So ${total} is the most possible.`
        : `No route has room left, so this method stops at ${total}. It cannot tell whether more is possible.` });
      return steps;
    }
    const nodes = ['S', ...path.map(([k, way]) => edges[k][way > 0 ? 1 : 0])];
    const undone = path.filter(([, way]) => way < 0);
    for (const [k, way] of path) flow[k] += way;
    total++;
    steps.push({ flow: [...flow], path, total, reached: [], message: `Send one unit along ${nodes.join(' → ')}.${undone.length ? ` The step ${undone.map(([k]) => `${edges[k][1]} → ${edges[k][0]}`).join(', ')} takes back the unit on ${undone.map(([k]) => edges[k].slice(0, 2).join(' → ')).join(', ')}.` : ''}` });
  }
}

/** Undirected stations with cable costs for the spanning-tree lab. */
export const cableEdges = [['A', 'B', 2], ['B', 'C', 3], ['A', 'C', 4], ['C', 'D', 5], ['B', 'D', 6], ['D', 'E', 1], ['C', 'E', 7]];

export function traceSpanning(edges, method) {
  const nodes = [...new Set(edges.flatMap(([a, b]) => [a, b]))].sort();
  const state = edges.map(() => 'open');
  const group = Object.fromEntries(nodes.map(node => [node, node]));
  const steps = [];
  let cost = 0;
  const capture = (message, active = null) => steps.push({ state: [...state], group: { ...group }, cost, active, message });
  const join = (a, b) => { const [keep, drop] = [group[a], group[b]].sort(); for (const node of nodes) if (group[node] === drop) group[node] = keep; };
  if (method === 'kruskal') {
    capture('Every station starts as its own group.');
    for (const [k, [a, b, w]] of [...edges.entries()].sort((p, q) => p[1][2] - q[1][2])) {
      if (group[a] === group[b]) {
        state[k] = 'skipped';
        capture(`${a}–${b} costs ${w}. Both ends are already connected, so this cable would only close a loop. Skip it.`, k);
      } else {
        state[k] = 'taken';
        cost += w;
        join(a, b);
        capture(`${a}–${b} costs ${w} and joins two separate groups. Take it.`, k);
      }
    }
  } else {
    capture('Start from station A alone.');
    const inside = new Set(['A']);
    while (inside.size < nodes.length) {
      const crossing = [...edges.entries()].filter(([, [a, b]]) => inside.has(a) !== inside.has(b));
      if (!crossing.length) break;
      const [k, [a, b, w]] = crossing.reduce((best, edge) => edge[1][2] < best[1][2] ? edge : best);
      state[k] = 'taken';
      cost += w;
      join(a, b);
      inside.add(a).add(b);
      capture(`${crossing.length} ${crossing.length === 1 ? 'cable leaves' : 'cables leave'} the connected group. The cheapest is ${a}–${b} at ${w}, so take it.`, k);
    }
  }
  return steps;
}
