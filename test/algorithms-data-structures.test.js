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
  assert.equal(lessons.filter(({ illustration }) => illustration).length, 6);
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
