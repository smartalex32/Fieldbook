import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { courseEquationTerms } from './fixtures/equation-terms.js';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/graph-theory-network-science/course.js';
import { afterRemoval, cableTrees, chain, connection, degreeGrowth, messages, onwardContacts, packageSnapshot, pairs, refinementTree, relaxation, resolutionLines, traffic, trail } from '../src/courses/graph-theory-network-science/labs/cases.js';
import { betweenness, centralityBars, centralityRows, eigenvector, harmonic, layoutPositions, measures, pagerank, rank } from '../src/courses/graph-theory-network-science/labs/centrality-model.js';
import { communityLab, degreePairs, meanNeighbourDegrees, triangleCount } from '../src/courses/graph-theory-network-science/labs/community-model.js';
import { cutCapacity, flowLab, matchingLab, maxFlow, rerouteCrate } from '../src/courses/graph-theory-network-science/labs/flow-model.js';
import {
  bridgesOfKonigsberg, exams, centralityFixtures, dependencyGraph, hubBrokerCentre, smallWeb, twoClusterMesh, workerJobs,
} from '../src/courses/graph-theory-network-science/labs/fixtures.js';
import {
  bfsDistances, shortestRoute, bipartition, bridgesAndCutVertices, clustering, condensation, degreeAssortativity,
  degrees, distanceSummary, eulerStatus, greedyColoring, laplacian, makeGraph, modularity, symmetricEigen,
} from '../src/courses/graph-theory-network-science/labs/graph-core.js';
import { clockPosition, splitMesh, meanPhaseArrow, orderParameter, processFixtures, processSeries } from '../src/courses/graph-theory-network-science/labs/process-model.js';
import {
  barabasiAlbert, ccdf, erdosRenyi, erSweep, expectedEdges, expressRing, measure, ringLatticeClustering, wattsStrogatz,
} from '../src/courses/graph-theory-network-science/labs/random-model.js';
import { resilienceExperiment, survivors } from '../src/courses/graph-theory-network-science/labs/resilience-model.js';
import { spectralGraph, spectralSummary, spectralSweep } from '../src/courses/graph-theory-network-science/labs/spectral-model.js';

const near = (actual, expected, tolerance = 1e-8) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`);
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);

test('lesson symbols use authored definitions instead of fragments inferred from prose', () => {
  const { courses: [indexed] } = createCatalog([course]);
  const builtins = new Set(['∑', 'sin', 'ln', 'e', 'differential:d']);
  for (const { where, tex, id, explanation } of courseEquationTerms(indexed)) {
    const lesson = indexed.lessonsById.get(where);
    if (!lesson || builtins.has(id)) continue;
    assert.ok(Object.values(lesson.equationNotation ?? {}).includes(explanation), [where, tex, id, explanation].join(' '));
  }
  assert.match(indexed.lessonsById.get('random-walks-markov').equationNotation.P_uv, /to v.*at u/);
  assert.match(indexed.lessonsById.get('synchrony-controllability').equationNotation['\\dot x'], /per second/);
});

test('course matches the planned order, assessments and lazy interfaces', () => {
  const plan = readFileSync(new URL('../docs/graph-theory-network-science-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('### Curriculum and prerequisites')[1].split('### Unit openings')[0];
  const ids = [...outline.matchAll(/\| `([a-z-]+)` \|/g)].map(match => match[1]);
  assert.deepEqual(lessons.map(lesson => lesson.id), ids);
  assert.match(plan, /^## Coverage map$/m);
  assert.equal(units.length, 9);
  assert.equal(lessons.length, 44);
  const catalog = createCatalog([course]);
  const seen = new Set();
  const labs = new Set();
  for (const unit of units) {
    assert.equal(unit.assessment.questions.length, 3);
    const [intro, first] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    for (const field of ['lab', 'examples', 'knowledgeCheck', 'applications']) assert.equal(intro[field], undefined);
    assert.ok(first.prerequisites.includes(intro.id));
    for (const lesson of unit.lessons) {
      assert.equal(seen.has(lesson.id), false);
      for (const id of lesson.prerequisites ?? []) assert.ok(seen.has(id), `${lesson.id} requires later lesson ${id}`);
      seen.add(lesson.id);
      assert.ok(lesson.sources.length > 0);
      if (lesson.intro) continue;
      assert.equal(lesson.examples.length, 2);
      assert.equal(lesson.questions.length, 2);
      assert.equal(lesson.knowledgeCheck.questions.length, 1);
      if (lesson.lab) {
        labs.add(lesson.lab);
        assert.ok(lesson.labPrompt);
      }
    }
  }
  assert.deepEqual([...labs].sort(), Object.keys(course.labs).sort());
  for (const { Component } of Object.values(course.labs)) assert.equal(Component.$$typeof, Symbol.for('react.lazy'));
  assert.equal(course.capstone.questions.length, 5);
  assert.equal(course.capstone.criteria.length, 5);
  assert.equal(catalog.courses[0].id, course.id);
});

test('lesson math parses independently of the browser', () => {
  const degree = lessons.find(lesson => lesson.id === 'degree-and-handshake');
  assert.ok(degree.concepts[0].text.includes(String.raw`\sum_{v\in V}`));
  assert.ok(degree.examples[0].text.includes(String.raw`\approx`));
  let formulas = 0;
  for (const lesson of lessons) {
    const texts = [
      ...lesson.concepts.flatMap(concept => [concept.text, concept.derivation]),
      ...(lesson.examples ?? []).map(example => example.text),
      ...lesson.questions.map(question => question.answer),
    ];
    for (const text of texts.filter(Boolean)) {
      for (const [, formula] of text.matchAll(/\$([^$\n]+)\$/g)) {
        assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true }), `${lesson.id}: ${formula}`);
        formulas += 1;
      }
    }
  }
  assert.ok(formulas > 100);
});

test('only one scored pair in the capstone dependencies is mutually reachable', () => {
  const entries = course.capstone.task.match(/\*\*Dependency arrows\.\*\* (.+)\./)[1].split(', ');
  const edges = entries.map(entry => entry.split('→'));
  const graph = makeGraph([...new Set(edges.flat())], edges, true);
  const question = course.capstone.questions.find(item => item.id === 'cycles');
  const valid = question.choices.filter(choice => {
    const [from, to] = choice.split(' and ');
    return Number.isFinite(bfsDistances(graph, from)[to]) && Number.isFinite(bfsDistances(graph, to)[from]);
  });
  assert.deepEqual(valid, [question.choices[question.correct]]);
});

test('synthetic mesh conserves edge ends and confirms shortest paths, cut vertices and triangle counts', () => {
  const graph = makeGraph(twoClusterMesh.nodes, twoClusterMesh.edges);
  assert.equal(Object.values(degrees(graph)).reduce((sum, degree) => sum + degree.total, 0), 22);
  assert.equal(distanceSummary(graph).diameter, 5);
  const shortcut = makeGraph(graph.nodes, [...graph.edges, ['A', 'H']]);
  assert.deepEqual(shortestRoute(shortcut, 'A', 'H'), ['A', 'H']);
  assert.deepEqual(shortestRoute(shortcut, 'B', 'G'), ['B', 'D', 'E', 'G']);
  assert.equal(distanceSummary(shortcut).diameter, 3);
  assert.deepEqual(shortestRoute({ ...shortcut, directed: true }, 'H', 'A'), []);
  assert.equal(bfsDistances(graph, 'A').H, 5);
  assert.deepEqual(bridgesAndCutVertices(graph), { bridges: [['D', 'E']], cutVertices: ['D', 'E'] });
  const joined = makeGraph(graph.nodes, [...graph.edges, ['A', 'H']]);
  assert.deepEqual(bridgesAndCutVertices(joined), { bridges: [], cutVertices: [] });
  assert.equal(triangleCount(graph), 4);
  near(clustering(graph).average, 2 / 3);
  near(clustering(graph).transitivity, 0.6);
  near(degreeAssortativity(graph), -2 / 9);
});

test('directed reach, Euler parity and bipartition use distinct graph readings', () => {
  const dag = makeGraph(dependencyGraph.nodes, dependencyGraph.edges, true);
  assert.equal(bfsDistances(dag, 'json').app, Infinity);
  assert.equal(condensation(dag).groups.length, 7);
  const cycle = makeGraph(dag.nodes, [...dag.edges, ['tls', 'web']], true);
  const { groups, edgeCount } = condensation(cycle);
  assert.equal(groups.length, 5);
  assert.equal(edgeCount, 5);
  assert.ok(groups.some(group => group.slice().sort().join(',') === 'http,tls,web'));
  const bridges = makeGraph(bridgesOfKonigsberg.nodes, bridgesOfKonigsberg.edges);
  assert.equal(eulerStatus(bridges).odd.length, 4);
  assert.equal(triangleCount(bridges), 2);
  assert.equal(eulerStatus(makeGraph(bridges.nodes, [...bridges.edges, ['North', 'South']])).odd.length, 2);
  const assignment = makeGraph(workerJobs.nodes, workerJobs.edges);
  assert.equal(bipartition(assignment).bipartite, true);
  const triangle = makeGraph(assignment.nodes, [...assignment.edges, ['W1', 'W2']]);
  const witness = bipartition(triangle).oddCycle;
  assert.equal(witness.length, 3);
  assert.equal(greedyColoring(triangle).count, 3);
});

test('every chosen cut bounds the teaching flow and optimal cuts have conservation witnesses', () => {
  for (const capacity of [0, 4, 6, 9]) {
    const results = Array.from({ length: 8 }, (_, mask) => flowLab({
      bottleneck: capacity, sourceSide: ['A', 'B', 'C'].filter((_, i) => mask & (1 << i)),
    }));
    for (const result of results) {
      assert.ok(result.capacity >= result.value);
      assert.equal(cutCapacity(result.arcs, result.minCutSide), result.value);
      const balance = { S: 0, A: 0, B: 0, C: 0, T: 0 };
      for (const [u, v, c, f] of result.flow) {
        assert.ok(Number.isInteger(f) && f >= 0 && f <= c);
        balance[u] -= f;
        balance[v] += f;
      }
      assert.deepEqual(balance, { S: -result.value, A: 0, B: 0, C: 0, T: result.value });
    }
    assert.equal(results.filter(result => result.minimum).length, 1);
  }
  assert.deepEqual(flowLab({ bottleneck: 6, sourceSide: [] }).minCutSide, ['S', 'A', 'B']);
  assert.equal(flowLab({ bottleneck: 6, sourceSide: [] }).value, 8);
  assert.deepEqual(flowLab({ bottleneck: 4, sourceSide: [] }).minCutSide, ['S', 'A', 'B', 'C']);
  assert.equal(flowLab({ bottleneck: 4, sourceSide: [] }).value, 7);
  for (const arcs of [[['S', 'T', 1], ['S', 'T', 2]], [['S', 'T', 1], ['T', 'S', 2]], [['S', 'S', 1]]]) {
    assert.throws(() => maxFlow(['S', 'T'], arcs), RangeError);
  }
});

test('the matching, Hall violator and König cover each certify the rota', () => {
  const base = matchingLab();
  assert.equal(base.size, 3);
  assert.deepEqual(base.violator, ['W1', 'W2', 'W3']);
  assert.equal(base.neighbours.length, 2);
  assert.deepEqual(base.cover, ['W4', 'J1', 'J2']);
  for (const [u, v] of base.edges) assert.ok(base.cover.includes(u) || base.cover.includes(v));
  assert.equal(new Set(base.matching.flat()).size, 6);
  assert.equal(matchingLab([['W2', 'J3']]).size, 4);
});

test('switching from the smallest path to a cycle gives a closed simple cycle', () => {
  const path = spectralGraph({ family: 'path', size: 1 });
  assert.equal(path.nodes.length, 2);
  const cycle = spectralGraph({ family: 'cycle', size: 1 });
  assert.equal(cycle.nodes.length, 4);
  assert.equal(cycle.edges.length, 4);
  assert.deepEqual(Object.values(degrees(cycle)).map(d => d.total), [2, 2, 2, 2]);
  assert.deepEqual(bridgesAndCutVertices(cycle).bridges, []);
});

test('path, barbell and mesh verify exact spectral and modularity witnesses', () => {
  const path = spectralGraph({ family: 'path', size: 2 });
  const pathSpectrum = spectralSummary(path).values;
  [0, 2 - Math.sqrt(2), 2, 2 + Math.sqrt(2)].forEach((value, i) => near(pathSpectrum[i], value));
  const barbell = spectralGraph({ family: 'barbell' });
  near(modularity(barbell, barbell.planted), 11 / 26);
  near(spectralSummary(barbell).conductance, 1 / 13);
  const mesh = makeGraph(twoClusterMesh.nodes, twoClusterMesh.edges);
  const result = spectralSummary(mesh);
  near(result.lambda2, 0.2907, 5e-5);
  near(result.modularity, 9 / 22);
  assert.equal(result.cutEdges.length, 1);
  const cofactorSpectrum = symmetricEigen(laplacian(mesh).slice(1).map(row => row.slice(1))).values;
  near(cofactorSpectrum.reduce((product, value) => product * value, 1), 64, 1e-6);
  const isolated = makeGraph(['a'], []);
  assert.deepEqual(laplacian(isolated, true), [[0]]);
  const disconnected = spectralGraph({ family: 'barbell', bridges: 0 });
  for (const normalized of [false, true]) {
    const summary = spectralSummary(disconnected, normalized);
    assert.equal(summary.lambda2, 0);
    assert.equal(summary.zeroCount, 2);
    assert.deepEqual(summary.groups, [['A1', 'A2', 'A3', 'A4'], ['B1', 'B2', 'B3', 'B4']]);
    assert.equal(summary.side, null);
    assert.equal(summary.vector, null);
  }
});

test('spectral layouts and tied centrality scores leave room for labelled vertices', () => {
  function check(positions) {
    const points = Object.values(positions);
    for (const [i, [x, y]] of points.entries()) {
      // Network stages span x = 0…560 and y = −20…280. Allow 24 units around each vertex.
      assert.ok(x >= 24 && x <= 536 && y >= 4 && y <= 256);
      for (const [a, b] of points.slice(i + 1)) assert.ok(Math.hypot(x - a, y - b) >= 48);
    }
  }
  for (const family of ['barbell', 'three', 'path', 'cycle']) {
    for (let size = 1; size <= 7; size++) check(spectralGraph({ family, size }).positions);
  }
  for (const graph of centralityFixtures) {
    const { scores } = pagerank(graph, 0);
    for (const value of Object.values(scores)) near(value, 1 / graph.nodes.length);
    check(layoutPositions(graph, 'radial', scores));
  }
});

test('eigenvector scores count the reciprocal web link once and agree with the simple adjacency matrix', () => {
  const scores = eigenvector(smallWeb);
  const matrix = [
    [0, 1, 1, 0, 0],
    [1, 0, 1, 0, 0],
    [1, 1, 0, 1, 0],
    [0, 0, 1, 0, 1],
    [0, 0, 0, 1, 0],
  ];
  const leading = symmetricEigen(matrix).vectors.at(-1);
  smallWeb.nodes.forEach((node, i) => near(scores[node], Math.abs(leading[i])));
  near(scores.A, scores.B);
  near(Math.hypot(...Object.values(scores)), 1);
});

test('the radial layout follows the score bars clockwise from the top', () => {
  for (const graph of centralityFixtures) {
    for (const key of Object.keys(measures)) {
      for (const alpha of key === 'pagerank' ? [0, 0.5, 0.85, 0.95] : [0.85]) {
        const { scores, bars } = centralityBars(graph, key, alpha);
        const points = layoutPositions(graph, 'radial', scores);
        const angle = ([x, y]) => Math.atan2(x - 280, 130 - y);
        const clockwise = bars.map(([id]) => (angle(points[id]) + 2 * Math.PI) % (2 * Math.PI));
        near(clockwise[0], 0);
        assert.ok(clockwise.slice(1).every((angle, i) => angle > clockwise[i]), graph.id + ' ' + key);
      }
    }
  }
});

test('each centrality table value agrees with its bar at every tested damping on all three networks', () => {
  assert.equal(centralityFixtures.length, 3);
  for (const graph of centralityFixtures) {
    for (const alpha of [0, 0.85, 0.95]) {
      const choices = Object.entries(measures);
      const rows = centralityRows(graph, alpha, choices);
      assert.equal(rows.length, graph.nodes.length);
      for (const [column, [key]] of choices.entries()) {
        const { bars } = centralityBars(graph, key, alpha);
        const byId = new Map(bars.map(([id, , text]) => [id, text]));
        for (const [id, ...cells] of rows) {
          assert.equal(cells[column], byId.get(id), graph.id + ' ' + key + ' at ' + id + ' damping ' + alpha);
        }
      }
    }
  }
});

test('centrality distinguishes hub, centre and broker and ranks the mesh with unit total mass', () => {
  const winners = ['degree', 'closeness', 'betweenness'].map(name => rank(measures[name].score(hubBrokerCentre))[0][0]);
  assert.deepEqual(winners, ['H', 'C', 'B']);
  near(betweenness(twoClusterMesh).D, 12);
  const page = pagerank(twoClusterMesh);
  near(Object.values(page.scores).reduce((sum, value) => sum + value, 0), 1);
  near(page.scores.B, 0.1355, 0.00006);
  near(page.scores.D, 0.1333, 0.00006);
  const dangling = makeGraph(['A', 'B'], [['A', 'B']], true);
  near(pagerank(dangling, 0.8).scores.A, 5 / 14);
  assert.deepEqual(harmonic(dangling), { A: 0, B: 1 });
  assert.deepEqual(pagerank(dangling, 0).scores, { A: 0.5, B: 0.5 });
});

test('random models are seeded, bounded and distinguish theoretical counts from observations', () => {
  const emptyGraph = measure(makeGraph([], []));
  assert.equal(emptyGraph.meanDegree, null);
  assert.equal(emptyGraph.giantFraction, 0);
  assert.deepEqual(erSweep(1, 9), [[0, 1]]);
  assert.deepEqual(erSweep(4, 1).at(-1), [3, 1]);
  assert.throws(() => expectedEdges('ws', { n: 10, k: 3 }), RangeError);
  assert.deepEqual(erdosRenyi(20, 0.2, 42), erdosRenyi(20, 0.2, 42));
  assert.equal(expectedEdges('er', { n: 20, p: 0.2 }), 38);
  assert.equal(expectedEdges('er', { n: 20, p: 1 / 19 }), 10);
  const empty = measure(erdosRenyi(20, 0, 42));
  assert.equal(empty.averagePath, null);
  assert.equal(empty.clustering, 0);
  assert.equal(empty.reachableFraction, 0);
  assert.equal(erdosRenyi(20, 1, 42).edges.length, 190);
  const sweep = erSweep(20, 3);
  near(sweep[0][1], 0.05);
  assert.equal(sweep.at(-1)[0], 8, 'Sweep covers the entire mean-degree slider');
  const ring = measure(wattsStrogatz(40, 4, 0, 42));
  near(ring.clustering, ringLatticeClustering(4));
  assert.equal(wattsStrogatz(40, 4, 1, 42).edges.length, 80);
  const ba = measure(barabasiAlbert(40, 2, 8));
  assert.equal(ba.m, expectedEdges('ba', { n: 40, m: 2 }));
  assert.deepEqual(ccdf(ba.histogram, ba.n)[0], [0, 1]);
  assert.throws(() => barabasiAlbert(8, 8, 1), RangeError);
  assert.throws(() => wattsStrogatz(8, 3, 0.5, 1), RangeError);
  assert.throws(() => wattsStrogatz(8, 8, 0.5, 1), RangeError);
  assert.throws(() => erdosRenyi(20, 1.1, 1), RangeError);
  const disconnected = measure(makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C']]));
  near(disconnected.averagePath, 4 / 3);
  near(disconnected.reachableFraction, 0.5);
});

test('degree pairs retain both orientations, ties and the two requested motif draws', () => {
  const edge = makeGraph(['A', 'B'], [['A', 'B']]);
  assert.deepEqual(degreePairs(edge), [{ x: 1, y: 1, count: 2 }]);
  for (const [seed, count, r] of [[6, 85, 0.34478], [7, 88, -0.02391]]) {
    const { graph, triangles, assortativity } = communityLab({ pIn: 0.65, pOut: 0.07, resolution: 1, seed });
    assert.equal(triangles, count);
    assert.equal(Number(assortativity.toFixed(5)), r);
    assert.equal(degreePairs(graph).reduce((sum, pair) => sum + pair.count, 0), graph.edges.length * 2);
  }
});

test('community search respects seeds, empty graphs and the singleton baseline', () => {
  const params = { pIn: 1, pOut: 0, resolution: 1, seed: 6 };
  const result = communityLab(params);
  assert.deepEqual(communityLab(params), result);
  assert.equal(result.detectedCount, 3);
  assert.equal(result.agreement, 1);
  near(result.detectedQ, 2 / 3);
  near(result.detectedQ, modularity(result.graph, result.community));
  assert.ok(result.detectedQ >= result.singletonQ);
  assert.equal(result.triangles, 360);
  const empty = communityLab({ ...params, pIn: 0 });
  assert.equal(empty.detectedQ, 0);
  assert.equal(empty.detectedCount, 30);
  assert.equal(empty.assortativity, null);
});

test('process witnesses distinguish mixing, conserved readings, seeded spread and phase alignment', () => {
  assert.equal(orderParameter([]), null);
  const fixture = processFixtures.find(entry => entry.id === 'path');
  const walk = processSeries({ fixture, mode: 'walk' });
  assert.deepEqual(walk.history[1], [0, 1, 0, 0]);
  assert.deepEqual(walk.history[2], [0.5, 0, 0.5, 0]);
  const lazy = processSeries({ fixture, mode: 'walk', lazy: true, steps: 60 });
  assert.deepEqual(lazy.stationary, [1 / 6, 1 / 3, 1 / 3, 1 / 6]);
  for (const row of lazy.history) near(row.reduce((sum, x) => sum + x, 0), 1);
  lazy.history.at(-1).forEach((value, i) => near(value, lazy.stationary[i], 1e-7));
  const consensus = processSeries({ fixture, mode: 'consensus', steps: 60 }).history;
  for (const row of consensus) near(row.reduce((sum, x) => sum + x, 0), 49);
  for (const reading of consensus.at(-1)) near(reading, 12.25, 0.0002);
  const sir = processSeries({ fixture, mode: 'sir', infection: 0, seed: 7 });
  assert.deepEqual(sir, processSeries({ fixture, mode: 'sir', infection: 0, seed: 7 }));
  assert.ok(sir.history.every(row => row.slice(1).every(value => value === 0)));
  assert.deepEqual(processSeries({ fixture, mode: 'cascade', threshold: 0.5 }).history[3], [1, 1, 1, 1]);
  assert.deepEqual(processSeries({ fixture, mode: 'cascade', threshold: 0.75 }).history.at(-1), [1, 0, 0, 0]);
  near(orderParameter([0, Math.PI]), 0);
  const arrow = meanPhaseArrow([0, Math.PI / 2]);
  near(arrow.x, 0.5);
  near(arrow.y, 0.5);
  near(arrow.length, Math.SQRT1_2);
  near(orderParameter([2, 2, 2]), 1);
  for (const row of processSeries({ fixture, mode: 'synchrony', coupling: 4 }).history) {
    assert.ok(orderParameter(row) >= 0 && orderParameter(row) <= 1);
  }
});

test('both removal curves are reproducible and never gain surviving vertices', () => {
  const result = resilienceExperiment('ba', 12);
  assert.deepEqual(resilienceExperiment('ba', 12), result);
  assert.equal(result.random.length, 49);
  near(result.threshold, 1 - 1 / (result.ratio - 1));
  for (const curve of [result.random, result.ranked]) {
    assert.equal(curve[0], 1);
    assert.equal(curve.at(-1), 0);
    assert.ok(curve.every((value, i) => i === 0 || value <= curve[i - 1]));
  }
  assert.deepEqual(survivors(result.graph, result.rankedOrder, 48).edges, []);
});

test('all graph drawings follow a named concept and the lesson keeps its own lab mode', () => {
  const ids = [];
  for (const lesson of lessons) {
    const titles = lesson.concepts.map(concept => concept.title);
    assert.equal(lesson.illustration, true);
    assert.ok(titles.includes(lesson.figureAfter), lesson.id);
    ids.push(lesson.mainFigure);
    assert.ok(Object.keys(lesson.conceptFigures).length > 0, lesson.id);
    for (const [title, figure] of Object.entries(lesson.conceptFigures)) {
      assert.ok(titles.includes(title), title);
      ids.push(...[figure].flat());
    }
  }
  assert.equal(ids.length, 111);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(lessons.filter(lesson => lesson.lab).length, 29);
  assert.deepEqual(lessons.filter(l => l.lab === 'process').map(l => l.labOptions.initialMode),
    ['walk', 'consensus', 'sir', 'cascade', 'synchrony']);
});

test('degree-adjusted sweep checks both endpoint cuts and the middle of a path', () => {
  const cuts = spectralSweep(makeGraph([...'ABCD'], chain('ABCD')));
  assert.deepEqual(cuts.map(cut => cut.left.join('')), ['A', 'AB', 'ABC']);
  assert.deepEqual(cuts.map(cut => cut.conductance), [1, 1/3, 1]);
});

test('first available slots depend on booking order for the same path', () => {
  const exams = makeGraph([...'ABCD'], chain('ABCD'));
  assert.deepEqual(greedyColoring(exams, 'ABCD'), { order: 'ABCD', colour: { A: 0, B: 1, C: 0, D: 1 }, count: 2 });
  assert.deepEqual(greedyColoring(exams, 'ADBC'), { order: 'ADBC', colour: { A: 0, D: 0, B: 1, C: 2 }, count: 3 });
});

test('a backward residual step cancels AB while doubling the flow into T', () => {
  const { booked, change, after } = rerouteCrate();
  assert.deepEqual(booked, ['SA', 'AB', 'BT']);
  assert.deepEqual(change, ['SB', 'BA', 'AT']);
  assert.deepEqual(after.sort(), ['AT', 'BT', 'SA', 'SB']);
});

test('three cable choices include ties and traffic counts both congested roads', () => {
  for (let length = 1; length <= 10; length++) {
    const { minimum, winners } = cableTrees(length);
    assert.equal(minimum, 10 + length - Math.max(6, length));
    assert.equal(winners.length, length === 6 ? 2 : 1);
  }
  assert.deepEqual([traffic(false).minutes, traffic(true).minutes, traffic(true).fixedRoute], [65, 80, 85]);
});

test('colour refinement labels every tree vertex by its degree before comparing the centres', () => {
  for (const longArm of [false, true]) {
    const { edges, marks, neighbours } = refinementTree(longArm);
    for (const node of 'ABCDEF') {
      assert.equal(marks[node], edges.filter(([u, v]) => u === node || v === node).length, node);
    }
    assert.deepEqual(Object.values(marks).sort(), [1, 1, 1, 2, 2, 3]);
    assert.deepEqual(neighbours, longArm ? [1, 1, 2] : [1, 2, 2]);
  }
});

test('conflicts use two then three slots and the mesh reroutes after either failure', () => {
  const {nodes, edges, optional} = exams;
  assert.equal(greedyColoring(makeGraph(nodes,edges)).count, 2);
  assert.equal(greedyColoring(makeGraph(nodes,[...edges,...optional])).count, 3);
  const mesh = twoClusterMesh;
  const sizes = (key, extra = false) => afterRemoval(makeGraph(mesh.nodes,
    extra ? [...mesh.edges,mesh.optional[0]] : mesh.edges), key).groups.map(g=>g.length);
  assert.deepEqual(afterRemoval(mesh, '').groups, [mesh.nodes]);
  assert.deepEqual(afterRemoval(mesh, '5').groups, [['A', 'B', 'C', 'D'], ['E', 'F', 'G', 'H']]);
  assert.deepEqual(sizes('5'), [4,4]);
  assert.deepEqual(sizes('D'), [3,4]);
  assert.deepEqual(sizes('5',true), [8]);
  assert.deepEqual(sizes('D',true), [7]);
});

test('breaking the mesh preserves each half’s mean and phases wrap onto the clock', () => {
  const {history} = processSeries({fixture:splitMesh,mode:'consensus',steps:24});
  const last = history.at(-1);
  last.forEach((reading,i)=>near(reading,i<4 ? 12.25 : 13.25,0.001));
  near(clockPosition(7*1.55),7*1.55-2*Math.PI);
});

test('a bridge walk consumes every parallel edge exactly once when possible', () => {
  const { nodes, edges, optional } = bridgesOfKonigsberg;
  assert.deepEqual(trail(makeGraph(nodes, edges)), { path: [], order: [] });
  for (const extra of [optional.slice(0, 1), optional]) {
    const remaining = [...edges, ...extra];
    const {path: walk, order} = trail(makeGraph(nodes, remaining));
    assert.equal(new Set(order).size, remaining.length);
    chain(walk).forEach(([u,v],i)=>assert.deepEqual([...remaining[order[i]]].sort(),[u,v].sort()));
    assert.equal(walk.length, remaining.length + 1);
    for (const [u, v] of chain(walk)) {
      const index = remaining.findIndex(([a,b]) => a === u && b === v || a === v && b === u);
      assert.ok(index >= 0);
      remaining.splice(index, 1);
    }
    assert.equal(remaining.length, 0);
  }
});

test('connection equality counts and a single graph layer cannot carry a reading two hops', () => {
  for (let t = 0; t <= 10; t++) {
    assert.equal(connection(t).boards, t <= 6);
    assert.equal(connection(t).spare, 6 - t);
  }
  for (let end = 0; end <= 8; end++) {
    const {output} = messages(end);
    near(output[0], 1);
    near(output[1], (2 + end) / Math.sqrt(6));
    near(output[2], end / 2);
  }
  assert.deepEqual([true, false].map(complete => packageSnapshot(complete).reached), [3, 2]);
});

test('samples in the age, resolution, relaxation and removal diagrams match independent values', () => {
  assert.deepEqual([4, 25].map(start => degreeGrowth(start).at(-1)[1]), [10, 4]);
  const [two, one] = resolutionLines();
  near(two[50][1], 11/26);
  near(two.at(-1)[1], -1/13);
  near(one.at(-1)[1], -1);
  near(relaxation(2, 4, 2)[25][1], 4 / Math.E);
  near(relaxation(.290725, 1, 1/.290725).at(-1)[1], 1 / Math.E);
  near(onwardContacts(4)[0][1], 3);
  near(onwardContacts(4).at(-1)[1], 0);
  assert.equal(pairs('ABCDE').length, 10);
  assert.equal(pairs(Array.from({ length: 20 }, (_,i) => i)).length, 190);
});

test('seeded draws match the claims at both ends of each comparison', () => {
  assert.deepEqual([1, 2, 4].map(c => {
    const {m, giantFraction} = measure(erdosRenyi(40,c/39,12));
    return [m, giantFraction];
  }), [[21,.2],[43,.725],[92,1]]);
  const ring = measure(wattsStrogatz(40,4,0,12));
  const initial = measure(wattsStrogatz(40,4,.1,22));
  near(initial.averagePath / ring.averagePath, .68, .01);
  near(initial.clustering / ring.clustering, .90, .01);
  const changed = measure(wattsStrogatz(40,4,.1,12));
  near(changed.averagePath / ring.averagePath, .628, .001);
  near(changed.clustering / ring.clustering, .602, .001);
  assert.deepEqual([12,14].map(seed => {const draw = measure(barabasiAlbert(40,2,seed)); return [draw.maxDegree,draw.m]}), [[12,76],[20,76]]);
  const community = (seed,pOut=.07,resolution=1) => communityLab({seed,pOut,resolution,pIn:.65});
  assert.deepEqual([6,7].map(seed => community(seed).triangles), [85,88]);
  assert.equal(community(6,.65,2).detectedCount,22);
  near(community(6,.65).agreement,.55862,.00001);
  // 3 groups of 10 give 135 same-group pairs out of 435. The detected
  // groups have sizes (8,12,10), then three triples, two pairs and singles.
  const expected = n => (135*n + 300*(435-n))/435**2;
  near(community(6,.65).chance,expected(28+66+45));
  near(community(6,.65,2).chance,expected(3*3+2));
  const means = seed => meanNeighbourDegrees(degreePairs(community(seed).graph)).map(([,mean])=>mean);
  near(means(6)[0],6.25);
  near(means(6).at(-1),7.82222222);
  near(Math.min(...means(7)),6.5);
  near(Math.max(...means(7)),43/6);
});

test('the express route replaces just one of eighty links and the close-up shows three neighbour pairs', () => {
  for (const shortcut of [false, true]) {
    const { nodes, links, detail } = expressRing(shortcut);
    const graph = makeGraph(nodes, links);
    assert.equal(links.length, 80);
    assert.equal(detail.filter(edge => !edge.includes('v0')).length, 3);
    assert.equal(detail.some(([a, b]) => a === 'v0' && b === 'v2'), !shortcut);
    assert.equal(bfsDistances(graph, 'v0').v20, shortcut ? 1 : 10);
    if (!shortcut) near(clustering(graph).local.v0, 0.5);
  }
});
