export const vertices = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

export const routeFixtures = {
  cycle: [
    ['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['B', 'E', 1],
    ['C', 'B', 1], ['D', 'C', 1], ['E', 'D', 1],
  ],
  reopening: [
    ['A', 'B', 3], ['A', 'C', 1], ['C', 'B', 1], ['B', 'G', 2],
  ],
  weighted: [
    ['A', 'B', 4], ['A', 'C', 1], ['B', 'D', 3], ['B', 'E', 2],
    ['C', 'B', 1], ['C', 'D', 8], ['E', 'D', 2],
  ],
};

export function traceRoutes(fixture, algorithm, target) {
  const edges = routeFixtures[fixture];
  const isAstar = algorithm === 'astar' || algorithm === 'closed';
  const neighbours = Object.fromEntries(vertices.map((vertex) => [
    vertex, edges.filter(([from]) => from === vertex),
  ]));
  const distance = Object.fromEntries(vertices.map((vertex) => [vertex, Infinity]));
  const paths = { A: ['A'] };
  let heuristic = {};
  if (isAstar && target === 'D' && fixture === 'weighted') {
    heuristic = { A: 4, B: 3, C: 3, E: 2 };
  } else if (isAstar && target === 'G' && fixture === 'reopening') {
    heuristic = { C: 3 };
  }
  const priority = (node) => distance[node] + (heuristic[node] ?? 0);
  const visited = [];
  const frontier = [];
  const steps = [];
  distance.A = 0;

  function capture(message, current = null) {
    steps.push({
      message,
      current,
      frontier: [...frontier],
      visited: [...visited],
      distance: { ...distance },
      heuristic,
      path: paths[target] ?? [],
    });
  }

  frontier.push('A');
  capture('Start at A.');
  if (algorithm === 'dfs') {
    function visit(node) {
      frontier.push(node);
      visited.push(node);
      capture(`Enter ${node}. The frontier lists the active calls.`, node);
      for (const [, to] of neighbours[node]) {
        if (!Number.isFinite(distance[to])) {
          distance[to] = distance[node] + 1;
          paths[to] = [...paths[node], to];
          visit(to);
        } else if (frontier.includes(to)) {
          capture(`Edge ${node} → ${to} returns to an active vertex and marks a directed cycle.`, node);
        }
      }
      frontier.pop();
      capture(`Finish ${node}.`, node);
    }
    frontier.pop();
    visit('A');
  } else {
    while (frontier.length) {
      if (algorithm !== 'bfs') {
        frontier.sort((a, b) => priority(a) - priority(b) || a.localeCompare(b));
      }
      const node = frontier.shift();
      visited.push(node);
      if (isAstar && node === target) {
        capture(`Remove goal ${node} from the priority frontier. Report the route selected by this variant.`, node);
        return steps;
      }
      for (const [, to, cost] of neighbours[node]) {
        const next = distance[node] + (algorithm === 'bfs' ? 1 : cost);
        if (algorithm === 'closed' && visited.includes(to)) continue;
        if (next < distance[to]) {
          distance[to] = next;
          paths[to] = [...paths[node], to];
          if (!frontier.includes(to)) frontier.push(to);
        }
      }
      const reopens = frontier.filter((vertex) => visited.includes(vertex));
      capture(`Process ${node}. ${reopens.length ? `Reopen ${reopens.join(', ')} after finding a better route.` : 'Update the frontier with improving neighbours.'}`, node);
    }
  }
  capture(Number.isFinite(distance[target]) ? `Search complete. Reached ${target}.` : `Search complete. ${target} is unreachable.`);
  return steps;
}
