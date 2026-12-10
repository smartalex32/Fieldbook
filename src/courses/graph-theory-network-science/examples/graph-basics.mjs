// Run with: node graph-basics.mjs
import assert from 'node:assert/strict';

const vertices = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const mesh = [
  ['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'],
  ['E', 'F'], ['E', 'G'], ['F', 'G'], ['G', 'H'], ['F', 'H'],
];

function adjacency(vertices, edges, directed = false) {
  const neighbours = new Map(vertices.map(vertex => [vertex, []]));
  for (const [from, to] of edges) {
    neighbours.get(from).push(to);
    if (!directed) neighbours.get(to).push(from);
  }
  return neighbours;
}

function distances(neighbours, source) {
  const hopCount = new Map([[source, 0]]);
  const queue = [source];
  for (let head = 0; head < queue.length; head += 1) {
    const vertex = queue[head];
    for (const next of neighbours.get(vertex)) {
      if (hopCount.has(next)) continue;
      hopCount.set(next, hopCount.get(vertex) + 1);
      queue.push(next);
    }
  }
  return hopCount;
}

function pageRankStep(neighbours, current, damping) {
  const n = neighbours.size;
  const next = new Map([...neighbours.keys()].map(vertex => [vertex, (1 - damping) / n]));
  for (const [vertex, links] of neighbours) {
    const targets = links.length ? links : [...neighbours.keys()];
    const contribution = damping * current.get(vertex) / targets.length;
    for (const target of targets) next.set(target, next.get(target) + contribution);
  }
  return next;
}

const neighbours = adjacency(vertices, mesh);
const degreeSum = [...neighbours.values()].reduce((total, links) => total + links.length, 0);
assert.equal(degreeSum, 2 * mesh.length);
assert.equal(distances(neighbours, 'A').get('H'), 5);
console.log('Mesh edges, degree sum, diameter witness:', mesh.length, degreeSum, distances(neighbours, 'A').get('H'));

const web = adjacency(['A', 'B'], [['A', 'B']], true);
assert.equal(distances(web, 'B').has('A'), false);
const scores = pageRankStep(web, new Map([['A', 0.5], ['B', 0.5]]), 0.8);
assert.ok(Math.abs(scores.get('A') - 0.30) < 1e-12 && Math.abs(scores.get('B') - 0.70) < 1e-12);
console.log('B reaches:', [...distances(web, 'B').keys()]);
console.log('PageRank after one step:', Object.fromEntries(scores));
