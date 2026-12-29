import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/algorithms-data-structures/course.js';
import lowerBoundSource from '../src/courses/algorithms-data-structures/examples/lower-bound.js';
import { collisionOperations, deletedSlot, traceCollisions } from '../src/courses/algorithms-data-structures/labs/collisions.js';
import { modelGrowth, modelMemory } from '../src/courses/algorithms-data-structures/labs/cost.js';
import { traceBounds } from '../src/courses/algorithms-data-structures/labs/bounds.js';
import { huffman, traceMatch } from '../src/courses/algorithms-data-structures/labs/matching.js';
import { cableEdges, relayEdges, traceFlow, traceSpanning } from '../src/courses/algorithms-data-structures/labs/networks.js';
import { fewestMisses, pageTraces, tracePaging } from '../src/courses/algorithms-data-structures/labs/paging.js';
import { addToRing, removeFromRing, ringFrom, traceHeap } from '../src/courses/algorithms-data-structures/labs/queues.js';
import { buildFenwick, buildSegments, fenwickBlock, prefixPath, querySegments, updatePath } from '../src/courses/algorithms-data-structures/labs/ranges.js';
import { firstCopies, longestWindow, traceScan, traceWindow } from '../src/courses/algorithms-data-structures/labs/scans.js';
import { bloomState, falseAlarms, idealFalseAlarms, sensorKeys } from '../src/courses/algorithms-data-structures/labs/summaries.js';
import { decisionItems, tieItems, traceDecisions } from '../src/courses/algorithms-data-structures/labs/decisions.js';
import { orderFixtures, traceOrder } from '../src/courses/algorithms-data-structures/labs/ordering.js';
import { routeFixtures, traceRoutes } from '../src/courses/algorithms-data-structures/labs/routes.js';
import { treeCoordinates, treeFixtures, traceTrees } from '../src/courses/algorithms-data-structures/labs/trees.js';

const units = course.curriculum.flatMap(({ units }) => units);
const lessons = units.flatMap(({ lessons }) => lessons);

test('the standalone lesson order, prerequisites, media and timed study match the committed plan', async () => {
  const plan = await readFile(new URL('../docs/algorithms-data-structures-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const plannedIds = [...outline.matchAll(/\| `([a-z-]+)` · /g)].map(([, id]) => id);
  const earlier = new Set();
  const labs = new Set();
  assert.deepEqual(lessons.map(({ id }) => id), plannedIds);
  assert.deepEqual(course.curriculum.map(({ id }) => id), ['foundations', 'applied', 'advanced']);
  assert.equal(units.length, 8);
  assert.equal(lessons.length, 38);
  assert.equal(lessons.filter(({ intro }) => intro).length, 14);
  assert.equal(lessons.filter(({ illustration }) => illustration).length, 38);
  assert.equal(lessons.reduce((sum, { minutes }) => sum + minutes, 200), course.overview.minutes);
  for (const unit of units) {
    const [intro, ...rest] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.ok(rest.find((lesson) => !lesson.intro).prerequisites.includes(intro.id));
    for (const lesson of unit.lessons) {
      assert.equal(earlier.has(lesson.id), false);
      for (const prerequisite of lesson.prerequisites ?? []) assert.ok(earlier.has(prerequisite), prerequisite);
      assert.ok(lesson.sources.every(({ label, url }) => label && new URL(url).protocol === 'https:'));
      if (lesson.intro) {
        assert.equal(lesson.questions.length, 0);
        assert.equal(lesson.lab, undefined);
      } else {
        assert.equal(lesson.concepts.length, 3);
        assert.ok(lesson.examples[0].text && lesson.questions[0].answer);
      }
      if (lesson.lab) labs.add(lesson.lab);
      earlier.add(lesson.id);
    }
    for (const { lessonId } of unit.assessment.questions) assert.ok(earlier.has(lessonId));
  }
  assert.deepEqual([...labs].sort(), Object.keys(course.labs).sort());
  for (const assessment of [...units.map(({ assessment }) => assessment), course.capstone]) {
    assert.ok(assessment.questions.length >= 3);
    for (const { choices, correct, explanation, lessonId } of assessment.questions) {
      assert.ok(choices[correct] && explanation);
      assert.ok(earlier.has(lessonId));
    }
  }
  for (const entry of [...course.reference.sheet, ...course.reference.equations]) {
    assert.ok(earlier.has(entry.lessonId));
  }
  const coverage = plan.split('## Coverage map')[1].split('## Preparation')[0];
  for (const [, id] of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(earlier.has(id), id);
});

test('standalone catalog resolves lesson, review, capstone and support routes', () => {
  const catalog = createCatalog([course]);
  const base = '#course/' + course.id;
  assert.equal(catalog.resolveRoute(base).lesson.id, 'algorithms-in-practice');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }
  for (const { id } of lessons) {
    assert.equal(catalog.resolveRoute(base + '/' + id).lesson.id, id);
  }
  for (const { id } of [...units.map(({ assessment }) => assessment), course.capstone]) {
    assert.equal(catalog.resolveRoute(base + '/assessment/' + id).assessment.id, id);
  }
});

test('all equations in lesson prose and the reference sheet parse in KaTeX', () => {
  function checkMath(text, pattern) {
    for (const [, expression] of text?.matchAll(pattern) ?? []) {
      assert.doesNotThrow(() => katex.renderToString(expression, { throwOnError: true }), expression);
    }
  }
  for (const lesson of lessons) {
    const paragraphs = [
      ...lesson.concepts.flatMap(({ text, details }) => [text, details]),
      ...lesson.examples?.map(({ text }) => text) ?? [],
      ...lesson.questions.map(({ answer }) => answer),
    ];
    for (const paragraph of paragraphs) checkMath(paragraph, /\$([^$]+)\$/g);
  }
  for (const { text } of course.reference.equations) {
    const expressions = [...text.matchAll(/\\\((.*?)\\\)/g)];
    assert.ok(expressions.length);
    checkMath(text, /\\\((.*?)\\\)/g);
  }
});

test('TypeScript lower bound executes and agrees with a linear reference, including empty and duplicate arrays', async () => {
  const js = stripTypeScriptTypes(lowerBoundSource);
  const { lowerBound } = await import('data:text/javascript,' + encodeURIComponent(js));
  for (const array of [[], [0], [-5, -3, 0, 3, 3, 5], ...Object.values(orderFixtures).map((a) => [...a].sort((x, y) => x - y))]) {
    for (let target = -6; target <= 7; target++) {
      const expected = array.findIndex((value) => value >= target);
      const boundary = expected === -1 ? array.length : expected;
      assert.equal(lowerBound(array, target), boundary);
      assert.equal(traceOrder(array, 'binary', target).at(-1).boundary, boundary);
    }
  }
});

test('sort traces match stable reference results where promised and retain all tagged records', () => {
  for (const input of [[], [7], ...Object.values(orderFixtures)]) {
    const stable = input.map((key, i) => ({ key, tag: String.fromCharCode(65 + i) })).sort((a, b) => a.key - b.key);
    for (const algorithm of ['insertion', 'merge', 'selection']) {
      const result = traceOrder(input, algorithm).at(-1);
      assert.deepEqual(result.records.map(({ key }) => key), stable.map(({ key }) => key));
      assert.deepEqual(result.records.map(({ tag }) => tag).sort(), stable.map(({ tag }) => tag).sort());
      if (algorithm !== 'selection') assert.deepEqual(result.records, stable);
    }
  }
  assert.deepEqual(traceOrder(orderFixtures.instability, 'selection').at(-1).records.map(({ tag }) => tag), ['C', 'B', 'A']);
});

test('probing wraps, preserves lookup after deletion, terminates when full and updates existing keys', () => {
  const steps = traceCollisions('linear', 5, collisionOperations('collision', 5));
  assert.deepEqual(steps[3].visited, [4, 0, 1]);
  assert.equal(steps[4].slots[0], deletedSlot);
  assert.equal(steps[5].found, true);
  assert.equal(steps[6].found, false);
  const full = traceCollisions('linear', 1, [
    { kind: 'Insert', key: 0 }, { kind: 'Insert', key: 1 }, { kind: 'Insert', key: 0 },
    { kind: 'Delete', key: 0 }, { kind: 'Insert', key: 1 },
  ]);
  assert.deepEqual(full.slice(1).map(({ outcome }) => outcome), ['stored in slot 0', 'table full', 'already present', 'deleted', 'stored in slot 0']);
  const chaining = traceCollisions('chaining', 5, collisionOperations('collision', 5));
  assert.deepEqual(chaining[5].slots[4], [4, 14]);
});

test('tree insertion and deletion preserve key order, height and AVL balance', () => {
  function inspect(node, strategy, floor = -Infinity, ceiling = Infinity) {
    if (!node) return 0;
    assert.ok(node.key > floor && node.key < ceiling);
    const left = inspect(node.left, strategy, floor, node.key);
    const right = inspect(node.right, strategy, node.key, ceiling);
    assert.equal(node.height, 1 + Math.max(left, right));
    if (strategy === 'avl') assert.ok(Math.abs(left - right) <= 1);
    return node.height;
  }
  for (const strategy of ['bst', 'avl']) {
    for (const keys of [[], ...Object.values(treeFixtures)]) {
      for (const key of [...keys, -1, null]) {
        const steps = traceTrees(keys, strategy, key);
        for (const { root } of steps) inspect(root, strategy);
        assert.deepEqual(treeCoordinates(steps.at(-1).root).map(({ key }) => key), [...keys].filter((n) => n !== key).sort((a, b) => a - b));
      }
    }
  }
  let seed = 28;
  for (let run = 0; run < 48; run++) {
    const keys = Array.from({ length: 17 }, (_, i) => i);
    for (let i = keys.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
      const pick = seed % (i + 1);
      [keys[i], keys[pick]] = [keys[pick], keys[i]];
    }
    const removed = run % keys.length;
    const steps = traceTrees(keys, 'avl', removed);
    for (const { root } of steps) inspect(root, 'avl');
    assert.deepEqual(treeCoordinates(steps.at(-1).root).map(({ key }) => key),
      keys.filter(key => key !== removed).sort((a, b) => a - b));
  }
  assert.equal(traceTrees(treeFixtures.ascending, 'bst').at(-1).root.height, 6);
  assert.deepEqual(traceTrees(treeFixtures.inside, 'avl').at(-1).repairs, ['rotate left at 10', 'rotate right at 30']);
  assert.deepEqual(traceTrees(treeFixtures.deletion, 'avl', 40).at(-1).repairs, ['rotate right at 30']);
  assert.match(traceTrees(treeFixtures.deletion, 'bst', 30).at(-1).message, /successor 40/);
  const turns = traceTrees(treeFixtures.inside, 'avl', null, true);
  assert.deepEqual(turns.slice(3).map(({ message }) => message), ['Insert 20. One side of 30 is now two levels taller than the other.', 'Rotate left at 10.', 'Rotate right at 30.']);
  assert.equal(turns[3].root.left.right.key, 20);
  assert.deepEqual(turns.at(-1).root, traceTrees(treeFixtures.inside, 'avl').at(-1).root);
  for (const keys of Object.values(treeFixtures)) for (const key of [null, ...keys]) assert.deepEqual(traceTrees(keys, 'avl', key, true).at(-1).root, traceTrees(keys, 'avl', key).at(-1).root);
});

test('traversal handles cycles and unreachable vertices, and weighted paths match a tiny exhaustive oracle', () => {
  function shortest(edges, target, algorithm) {
    function search(from, path) {
      if (from === target) return 0;
      return Math.min(...edges
        .filter(([a, b]) => a === from && !path.includes(b))
        .map(([, b, w]) => (algorithm === 'bfs' ? 1 : w) + search(b, [...path, from])));
    }
    return search('A', []);
  }

  for (const [fixture, edges] of Object.entries(routeFixtures)) {
    for (const algorithm of ['bfs', 'dijkstra', 'astar']) {
      for (const target of ['A', 'B', 'C', 'D', 'E', 'F', 'G']) {
        const result = traceRoutes(fixture, algorithm, target).at(-1);
        assert.equal(result.distance[target], shortest(edges, target, algorithm));
        if (!result.path.length) continue;
        let cost = 0;
        for (const [i, from] of result.path.slice(0, -1).entries()) {
          const edge = edges.find(([a, b]) => a === from && b === result.path[i + 1]);
          assert.ok(edge);
          cost += algorithm === 'bfs' ? 1 : edge[2];
        }
        assert.equal(result.path.at(-1), target);
        assert.equal(result.distance[target], cost);
      }
    }
  }
  const dfs = traceRoutes('cycle', 'dfs', 'F');
  assert.ok(dfs.some(({ message }) => message.includes('directed cycle')));
  assert.deepEqual(dfs.at(-1).path, []);
  const reopen = traceRoutes('reopening', 'astar', 'G');
  assert.equal(reopen.at(-1).distance.G, 4);
  const revised = reopen.find(({ message }) => message.includes('Reopen B'));
  assert.equal(revised.distance.B, 2);
  assert.equal(revised.distance.G, 5);
  assert.deepEqual(revised.path, ['A', 'B', 'G']);
  assert.equal(traceRoutes('reopening', 'closed', 'G').at(-1).distance.G, 5);
});

test('the residual review fixture reaches its cut bound using a reverse edge', () => {
  const edges = new Map(['SA', 'SB', 'AB', 'AT', 'BT'].map((edge) => [edge, 0]));
  for (const path of ['SABT', 'SBAT']) {
    for (let i = 0; i < path.length - 1; i++) {
      const arc = path.slice(i, i + 2);
      const reverse = arc[1] + arc[0];
      if (edges.has(arc)) {
        assert.equal(edges.get(arc), 0);
        edges.set(arc, 1);
      } else {
        assert.equal(edges.get(reverse), 1);
        edges.set(reverse, 0);
      }
    }
  }
  assert.equal(edges.get('AB'), 0);
  assert.equal(edges.get('SA') + edges.get('SB'), 2);
  assert.equal(edges.get('AT') + edges.get('BT'), 2);
});

test('memoisation and tabulation agree with subset enumeration and tie handling', () => {
  for (const items of [[], decisionItems, tieItems]) {
    for (let capacity = 0; capacity <= 6; capacity++) {
      const feasible = Array.from({ length: 2 ** items.length }, (_, mask) => {
        const subset = items.filter((_, index) => mask & (1 << index));
        return {
          names: subset.map(({ name }) => name),
          cost: subset.reduce((sum, item) => sum + item.cost, 0),
          value: subset.reduce((sum, item) => sum + item.value, 0),
        };
      }).filter(({ cost }) => cost <= capacity);
      const optimum = Math.max(...feasible.map(({ value }) => value));
      for (const method of ['table', 'memo']) {
        const final = traceDecisions(items, capacity, method).at(-1);
        assert.equal(final.table[items.length][capacity], optimum);
        assert.ok(feasible.some(({ names, value }) => value === optimum && names.join(',') === final.witness.join(',')));
      }
    }
  }
  for (const method of ['table', 'memo']) {
    assert.deepEqual(traceDecisions(tieItems, 6, method).at(-1).witness, ['B', 'C']);
  }
});

test('operation counts match direct copies, uneven recursion and cache reuse limits', () => {
  assert.deepEqual(modelGrowth(0).levels, []);
  assert.equal(modelGrowth(1).mergeWork, 0);
  assert.deepEqual([1, 2, 3].map(size => modelGrowth(size).triangular), [0, 1, 3]);
  assert.deepEqual(modelGrowth(5).levels, [
    { calls: 1, bases: 0, work: 5 }, { calls: 2, bases: 0, work: 5 },
    { calls: 4, bases: 3, work: 2 }, { calls: 2, bases: 2, work: 0 },
  ]);
  assert.equal(modelGrowth(16).mergeWork, 64);
  assert.equal(modelGrowth(8).writes, 15);
  assert.equal(modelGrowth(9).lastCopies, 8);
  assert.equal(modelGrowth(9).writes, 24);
  assert.deepEqual(modelMemory(0, 'scattered', 1, 'strided'), { accesses: 0, fills: 0, hits: 0, allocations: 0, reservedBytes: 0 });
  assert.equal(modelMemory(32, 'packed', 2, 'sequential').fills, 4);
  assert.equal(modelMemory(32, 'packed', 2, 'strided').fills, 32);
  assert.equal(modelMemory(32, 'packed', 4, 'strided').fills, 4);
  assert.equal(modelMemory(32, 'scattered', 2, 'sequential').allocations, 33);
  assert.equal(modelMemory(8, 'scattered', 1, 'sequential').fills, 16);
});

test('the drawings and labs agree with exhaustive answers for the new models', () => {
  for (const batch of [[], [8, 8, 3], [18, 23, 18, 5, 23]]) {
    const right = traceScan(batch, 'correct');
    assert.ok(right.every(({ holds }) => holds));
    assert.deepEqual(right.at(-1).output, firstCopies(batch));
    assert.equal(right.at(-1).left, 0);
  }
  assert.equal(traceScan([8, 8, 3], 'unchecked').at(-1).holds, false);
  const stuck = traceScan([8, 8, 3], 'stuck');
  assert.ok(stuck.every(({ holds }) => holds) && stuck.at(-1).left > 0);
  const retries = traceScan([18, 23, 18, 5, 23], 'stuck').slice(-3);
  assert.deepEqual(retries.map(({ comparisons, left }) => [comparisons, left]), [[2, 3], [3, 3], [4, 3]]);
  assert.deepEqual(traceScan([8, 3, 3], 'stuck').slice(-3).map(step => step.comparisons), [3, 5, 7]);

  let ring = ringFrom(4, 3, 2);
  assert.deepEqual(ring.slots, [2, null, null, 1]);
  ring = addToRing(ring);
  assert.equal(ring.slots[1], 3);
  ring = addToRing(addToRing(ring));
  assert.equal(ring.length, 4);
  assert.equal(removeFromRing(ring).front, 0);

  for (const keys of [[6, 2, 8, 4, 7, 1], [8, 7, 6, 4, 2, 1], [1, 2, 4, 6, 7, 8]]) {
    const steps = traceHeap(keys, 6);
    assert.deepEqual(steps.at(-1).removed, [...keys].sort((a, b) => a - b));
  }

  const entries = [3, 1, 4, 2, 5, 0, 6, 2];
  const tree = buildFenwick(entries);
  const nodes = buildSegments(entries);
  for (let from = 0; from <= 8; from++) for (let to = from; to <= 8; to++) {
    const wanted = entries.slice(from, to).reduce((a, b) => a + b, 0);
    const part = count => prefixPath(count).reduce((sum, i) => sum + tree[i], 0);
    assert.equal(part(to) - part(from), wanted);
    assert.equal(querySegments(nodes, from, to).sum, wanted);
  }
  for (let entry = 1; entry <= 8; entry++) {
    const holding = tree.map((_, i) => i).filter(i => i && fenwickBlock(i)[0] <= entry && entry <= i);
    assert.deepEqual(updatePath(entry, 8), holding);
  }

  for (let budget = 0; budget <= 12; budget++) {
    const samples = [2, 1, 4, 1, 1, 3];
    const last = traceWindow(samples, budget).at(-1);
    assert.equal(last.best[1] - last.best[0], longestWindow(samples, budget));
    assert.ok(last.moves <= 2 * samples.length);
  }
  const rescued = traceWindow([6, -2, -1, 1, 4, -3], 5).at(-1).best;
  assert.ok(rescued[1] - rescued[0] < longestWindow([6, -2, -1, 1, 4, -3], 5));
});

test('network, search, matching, filter and paging models agree with exhaustive answers', () => {
  assert.equal(traceFlow(relayEdges, true).at(-1).total, 2);
  assert.equal(traceFlow(relayEdges, true).at(-1).cut, 2);
  assert.equal(traceFlow(relayEdges, false).at(-1).total, 1);

  for (let direct = 1; direct <= 9; direct++) {
    const edges = cableEdges.map(([a, b, cost]) => [a, b, a + b === 'AC' ? direct : cost]);
    let least = Infinity;
    for (let mask = 0; mask < 2 ** edges.length; mask++) {
      const chosen = edges.filter((_, k) => mask >> k & 1);
      const reached = new Set(['A']);
      for (let round = 0; round < 5; round++) for (const [a, b] of chosen) if (reached.has(a) || reached.has(b)) reached.add(a).add(b);
      if (reached.size === 5) least = Math.min(least, chosen.reduce((sum, [, , cost]) => sum + cost, 0));
    }
    assert.equal(traceSpanning(edges, 'kruskal').at(-1).cost, least);
    assert.equal(traceSpanning(edges, 'prim').at(-1).cost, least);
  }

  for (let capacity = 0; capacity <= 9; capacity++) {
    const items = [...decisionItems].reverse();
    const pruned = traceBounds(items, capacity, true);
    const full = traceBounds(items, capacity, false);
    assert.equal(pruned.best, full.best);
    assert.equal(pruned.best, traceDecisions(decisionItems, capacity, 'table').at(-1).table.at(-1).at(-1));
    assert.ok(pruned.nodes.length <= full.nodes.length);
  }

  for (const [text, pattern] of [['ABABABCABABC', 'ABABC'], ['AAAAAAAAAAAB', 'AAAAB'], ['CBDCABDBCABC', 'ABC']]) {
    const places = [...text].map((_, k) => k).filter(k => text.startsWith(pattern, k));
    assert.deepEqual(traceMatch(text, pattern, 'kmp').at(-1).found, places);
    assert.deepEqual(traceMatch(text, pattern, 'restart').at(-1).found, places);
  }
  assert.deepEqual(huffman({ A: 5, B: 2, C: 1, D: 1 }).codes, { B: '00', C: '010', D: '011', A: '1' });

  for (const hashes of [1, 2, 3, 4]) for (const key of sensorKeys) assert.equal(bloomState(sensorKeys, hashes, 32, key).maybe, true);
  for (const hashes of [1, 2, 3, 4]) for (let n = 1; n <= 24; n += 1) assert.ok(Math.abs(falseAlarms(sensorKeys.slice(0, n), hashes, 32) - idealFalseAlarms(n, hashes, 32)) < 0.09);
  const six = sensorKeys.slice(0, 6);
  assert.equal(bloomState(six, 2, 32, 'e19').maybe, false);
  assert.ok(sensorKeys.slice(6).some(key => bloomState(six, 2, 32, key).maybe));

  for (const requests of Object.values(pageTraces)) for (const slots of [1, 2, 3]) {
    const best = fewestMisses(requests, slots);
    assert.equal(tracePaging(requests, slots, 'farthest').at(-1).misses, best);
    assert.ok(tracePaging(requests, slots, 'lru').at(-1).misses >= best);
  }
});
