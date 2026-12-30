import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { courseEquationTerms } from './fixtures/equation-terms.js';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/computational-geometry/course.js';
import {
  cellJunctions, minimumMeshAngle, containmentTrace, convexHull, hullFixture, inCircle, orientation, polygonContainment, quadrilateralDelaunay,
  segmentIntersection, triangulateEars, twiceArea, voronoiCells,
} from '../src/courses/computational-geometry/labs/planar.js';
import { buildPointTree, collisionFixture, queryPointTree } from '../src/courses/computational-geometry/labs/spatial.js';
import { cellContour, circleDistance, meshInspection, sampleCircle, terrainMesh } from '../src/courses/computational-geometry/labs/surfaces.js';

const square = [[0, 0], [4, 0], [4, 4], [0, 4]];
const floor = [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]];
const bowTie = [[0, 0], [4, 4], [0, 4], [4, 0]];
const exampleSites = [[-2, -2], [2, -2], [2, 2], [-2, 2]];
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, actual + ' ≠ ' + expected);

test('lesson symbols use authored definitions instead of fragments inferred from prose', () => {
  const { courses: [indexed] } = indexCatalog([course]);
  const builtins = new Set(['cos', 'sin', 'log']);
  for (const { where, tex, id, explanation } of courseEquationTerms(indexed)) {
    const lesson = indexed.lessonsById.get(where);
    if (!lesson || builtins.has(id)) continue;
    assert.ok(Object.values(lesson.equationNotation ?? {}).includes(explanation), [where, tex, id, explanation].join(' '));
  }
  assert.match(indexed.lessonsById.get('nearest-and-range-queries').equationNotation.P, /query point.*metres/i);
  assert.match(indexed.lessonsById.get('area-volume-barycentrics').equationNotation.Z, /fourth vertex.*metres/);
});

test('course manifest matches the committed preparation sequence and unit review contract', () => {
  const { courses: [indexed] } = indexCatalog([course]);
  const plan = readFileSync(new URL('../docs/computational-geometry-course-plan.md', import.meta.url), 'utf8');
  const plannedIds = Array.from(plan.matchAll(/^\|.*?\| `([a-z-]+)` ·/gm), match => match[1]);
  assert.deepEqual(indexed.lessons.map(lesson => lesson.id), plannedIds);
  assert.deepEqual(course.curriculum.map(group => group.id), ['foundations', 'applied', 'advanced']);
  assert.equal(course.overview.discipline, 'applied-mathematics');
  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 8);
  assert.equal(indexed.lessons.length, 33);
  assert.equal(indexed.lessons.filter(lesson => lesson.illustration).length, 33);
  assert.equal(indexed.lessons.filter(lesson => lesson.lab).length, 18);
  assert.equal(new Set(indexed.lessons.flatMap(lesson => lesson.lab ?? [])).size, 15);
  assert.equal(indexed.assessments.size, 12);
  assert.deepEqual(indexed.lessons.filter(lesson => lesson.knowledgeCheck).map(lesson => lesson.id), [
    'robust-orientation', 'convex-hulls', 'collision-stages',
  ]);
  assert.equal(indexed.lessons[0].id, 'geometry-contracts');
  assert.equal(indexed.lessons.at(-1).id, 'geometry-verification');
  const seen = new Set();
  for (const unit of units) {
    const [intro, ...rest] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.equal(intro.lab, undefined);
    assert.deepEqual(intro.questions, []);
    const practice = rest.filter(lesson => !lesson.intro);
    assert.ok(practice[0].prerequisites.includes(intro.id));
    assert.ok(unit.assessment.questions.length >= 3);
    for (const item of unit.assessment.questions) assert.ok(practice.some(lesson => lesson.id === item.lessonId));
    for (const lesson of unit.lessons) {
      assert.ok(lesson.outcome && lesson.minutes >= 4 && lesson.sources.every(source => source.url.startsWith('https://')));
      for (const prerequisite of lesson.prerequisites ?? []) assert.ok(seen.has(prerequisite));
      seen.add(lesson.id);
      if (!lesson.intro) assert.ok(lesson.examples.length && lesson.questions.length >= 2);
      if (lesson.lab) assert.ok(lesson.labPrompt && Object.hasOwn(course.labs, lesson.lab));
    }
  }
  assert.equal(course.capstone.questions.length, 4);
  assert.equal(course.capstone.criteria.length, 4);
  assert.ok(course.glossary.length > 40);
});

test('lesson and reference equations parse under the shared KaTeX dialect', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const texts = lessons.flatMap(lesson => [
    ...lesson.concepts.map(concept => concept.text),
    ...(lesson.examples ?? []).map(example => example.text),
    ...lesson.questions.map(question => question.answer),
  ]);
  const parse = equation => katex.renderToString(equation, { throwOnError: true, strict: 'error' });
  for (const text of texts) {
    for (const [, equation] of text.matchAll(/\$([^$]+)\$/g)) parse(equation);
  }
  for (const item of course.reference.equations) {
    const equations = [...item.text.matchAll(/\\\((.*?)\\\)/g)];
    assert.ok(equations.length > 0);
    for (const [, equation] of equations) parse(equation);
  }
});

test('capstone scores agree with an independent portal and terrain calculation', () => {
  const inflation = 0.55 + 0.10;
  const clearance = width => width / 2 - inflation;
  close(clearance(1.30), 0);
  close(clearance(1.50), 0.10);
  close(2 * clearance(1.50), 0.20);
  const triangleHeight = (2 * 2 + 6 + 4) / 4;
  close(triangleHeight, 2 + 1 + 0.5 * 1);
  const keyed = Object.fromEntries(course.capstone.questions.map(item => [item.id, item.choices[item.correct]]));
  assert.match(keyed.portal, /only centre position touches/);
  assert.equal(keyed.wide, '0.20 m');
  assert.equal(keyed.height, '3.5 m');
});

test('the first rounding example pairs exact cancellation with two products that round to the same value', () => {
  const { courses: [indexed] } = indexCatalog([course]);
  const lesson = indexed.lessonsById.get('numbers-and-decisions');
  assert.equal(lesson.mainFigure, 'close-products');
  assert.equal(lesson.conceptFigures[lesson.figureAfter], 'rounded-products');
  const n = 1_000_000_000n;
  const product = n * (n - 2n);
  assert.equal((n - 1n) ** 2n, product + 1n);
  assert.equal(product % 128n, 0n);
  assert.equal(2 ** (Math.floor(Math.log2(Number(product))) - 52), 128);
  assert.equal(Number(product + 1n), Number(product));
});

test('exact clockwise turn survives cancellation and a 1 nm near band', () => {
  const n = 1_000_000_000;
  const a = [0, 0];
  const b = [n, n - 1];
  const c = [n - 1, n - 2];
  const result = orientation(a, b, c, 1e-9);
  assert.equal(result.exact, -1n);
  assert.equal(result.ordinary, 0);
  assert.equal(result.sign, -1);
  close(result.distance * 1e9, -1_000_000_000 / Math.hypot(n, n - 1));
  assert.equal(result.near, true);
  assert.equal(orientation(a, b, c, 0).near, false);
  assert.equal(orientation(a, c, b, 1e-9).sign, 1);
  assert.equal(orientation(a, [2, 2], [1, 1]).sign, 0);
  assert.equal(orientation(a, a, c).distance, null);
});

test('integer predicates reject fractional, out-of-bound, nonfinite and sparse tuples', () => {
  for (const bad of [[0.1, 1], [1_000_000_001, 0], [Infinity, 0], [NaN, 0], new Array(2), [1, 2, 3]]) {
    assert.equal(orientation([0, 0], [1, 1], bad), null);
    assert.equal(segmentIntersection([0, 0], [1, 1], [1, 0], bad).kind, 'invalid');
    assert.equal(convexHull([bad]), null);
  }
  assert.equal(orientation([0, 0], [0, 1], [1, 0], -1), null);
});

test('segment classifier covers point segments, contact and collinear intervals', () => {
  const a = [-3, 0];
  const b = [3, 0];
  const fixtures = [
    [[0, -2], [0, 2], { kind: 'crossing', points: [[0, 0]] }],
    [[3, -2], [3, 2], { kind: 'touch', points: [[3, 0]] }],
    [[7, 0], [2, 0], { kind: 'overlap', points: [[2, 0], [3, 0]] }],
    [[4, 0], [7, 0], { kind: 'disjoint', points: [] }],
    [[1, 0], [1, 0], { kind: 'touch', points: [[1, 0]] }],
    [[1, 1], [1, 1], { kind: 'disjoint', points: [] }],
  ];
  for (const [c, d, expected] of fixtures) {
    assert.deepEqual(segmentIntersection(a, b, c, d), expected);
    assert.deepEqual(segmentIntersection(b, a, d, c), expected);
    assert.deepEqual(segmentIntersection(c, d, a, b), expected);
  }
  const fractional = segmentIntersection([0, 0], [2, 0], [0, -1], [1, 2]);
  assert.equal(fractional.kind, 'crossing');
  close(fractional.points[0][0], 1 / 3);
});

test('containment resolves edges, vertex-height rays and hole policy on valid rings', () => {
  const hole = [[1, 1], [3, 1], [3, 3], [1, 3]];
  for (const [point, expected] of [
    [[2, 2], 'outside'], [[1, 2], 'boundary'], [[0, 1], 'boundary'], [[4, 4], 'boundary'],
    [[4, 5], 'outside'], [[-1, 3], 'outside'],
  ]) assert.equal(polygonContainment(point, square, [hole]), expected);
  assert.equal(polygonContainment([1, 2], square), 'inside');
  assert.equal(polygonContainment([1, 2], [...square].reverse()), 'inside');
  assert.equal(polygonContainment([1, 2], floor), 'inside');
  assert.equal(polygonContainment([3, 2], floor), 'boundary');
  assert.equal(polygonContainment([3, 3], floor), 'outside');
  assert.equal(polygonContainment([1, 1], bowTie), 'invalid');
  assert.equal(polygonContainment([1, 1], [square[0], ...square]), 'invalid');
  assert.equal(polygonContainment([2, 0], square, [[[3, 3], [5, 3], [5, 5], [3, 5]]]), 'invalid');
  assert.equal(polygonContainment([2, 2], square, [hole, hole]), 'invalid');
});

test('the parity drawing counts both parcel and hole edges and skips a boundary query', () => {
  const hole = [[1, 1], [3, 1], [3, 3], [1, 3]];
  const trace = point => containmentTrace(point, square, [hole]);
  assert.deepEqual(trace([2, 2]), { kind: 'outside', crossings: [[4, 2], [3, 2]] });
  assert.deepEqual(trace([1, 2]), { kind: 'boundary', crossings: [] });
  assert.deepEqual(trace([2, 0]), { kind: 'boundary', crossings: [] });
  assert.equal(trace([-1, 3]).crossings.length, 2);
  assert.equal(trace([-1, 1]).crossings.length, 4);
  assert.deepEqual(containmentTrace([3, 3], bowTie), { kind: 'invalid', crossings: [] });
});

test('the collinear hull marker follows the slider even beside a duplicate endpoint', () => {
  for (const [x, extreme] of [[0, false], [4, true], [2, true], [-4, true]]) {
    const scene = hullFixture('collinear', x);
    assert.deepEqual(scene.movable, [x, 0]);
    assert.equal(scene.extreme, extreme);
    assert.equal(scene.points.length, 5);
    assert.deepEqual(scene.hull, [[Math.min(-3, x), 0], [Math.max(2, x), 0]]);
  }
});

test('monotone hull excludes duplicate, interior and collinear non-extreme sites', () => {
  assert.deepEqual(convexHull([square[2], [2, 2], ...square, [2, 0]]), square);
  assert.deepEqual(convexHull([[2, 2], [0, 0], [1, 1], [0, 0]]), [[0, 0], [2, 2]]);
  assert.deepEqual(convexHull([[0, 0], [0, 0]]), [[0, 0]]);
  assert.deepEqual(convexHull([]), []);
});

test('ear clipping normalises winding and covers the floor with four positive-area faces', () => {
  const referenceAreas = [4n, 4n, 8n, 8n];
  for (const ring of [floor, [...floor].reverse()]) {
    const faces = triangulateEars(ring);
    assert.equal(faces.length, 4);
    assert.deepEqual(faces.map(twiceArea).sort(), referenceAreas);
    const uniqueEdges = new Map();
    for (const triangle of faces) {
      for (let i = 0; i < 3; i++) {
        const key = [triangle[i].join(','), triangle[(i + 1) % 3].join(',')].sort().join('/');
        uniqueEdges.set(key, (uniqueEdges.get(key) ?? 0) + 1);
      }
    }
    assert.equal([...uniqueEdges.values()].filter(count => count === 1).length, 6);
    assert.equal([...uniqueEdges.values()].filter(count => count === 2).length, 3);
  }
  assert.equal(triangulateEars(bowTie), null);
  assert.equal(triangulateEars([[0, 0], [1, 0], ...square.slice(1)]), null);
});

test('cocircular sites offer two diagonals but the chosen triangulation has only one', () => {
  const [a, b, c, d] = exampleSites;
  assert.equal(inCircle(a, b, c, d), 0);
  assert.equal(inCircle(a, b, c, [0, 0]), 1);
  assert.equal(inCircle(c, b, a, [0, 0]), -1);
  assert.equal(inCircle(a, b, c, [4, 4]), -1);
  assert.equal(inCircle(a, a, b, c), null);
  const result = quadrilateralDelaunay(exampleSites);
  assert.deepEqual(result.choices, [[0, 2], [1, 3]]);
  assert.deepEqual(result.diagonal, [0, 2]);
  assert.deepEqual(result.faces, [[0, 1, 2], [0, 2, 3]]);
  for (const height of [0, 1, 2, 3]) {
    const sites = [a, b, c, [-2, height]];
    const mesh = quadrilateralDelaunay(sites);
    assert.equal(mesh.choices.length, height === 2 ? 2 : 1);
    assert.deepEqual(mesh.diagonal, height < 2 ? [1, 3] : [0, 2]);
    for (const face of mesh.faces) {
      const triangle = face.map(id => sites[id]);
      const other = sites.find((_, id) => !face.includes(id));
      assert.ok(twiceArea(triangle) > 0n && inCircle(...triangle, other) <= 0);
    }
  }
  assert.equal(quadrilateralDelaunay([a, b, a, b]), null);
});

test('cell junctions coalesce exactly when both mesh minimum angles agree', () => {
  for (const h of [0,1,2,3]) {
    const sites = sitesAt(h);
    const corners = cellJunctions(voronoiCells(sites,-4,4),4);
    assert.equal(corners.length, h === 2 ? 1 : 2);
    const ac = minimumMeshAngle(sites,[0,2]);
    const bd = minimumMeshAngle(sites,[1,3]);
    if (h === 2) {
      close(ac,45);
      close(bd,45);
      close(Math.hypot(...corners[0]),0);
    } else assert.ok(h < 2 ? ac < bd : ac > bd);
  }
});

test('clipped Voronoi cells reproduce the analytic bisectors and reject duplicate sites', () => {
  const cells = voronoiCells(exampleSites, -4, 4);
  assert.equal(cells.length, 4);
  const areas = cells.map(cell => Number(twiceArea(cell)) / 2);
  assert.deepEqual(areas, [16, 16, 16, 16]);
  assert.ok(cells.every(cell => cell.some(([x, y]) => x === 0 && y === 0)));
  const unequal = voronoiCells([[-3, 2], [1, 2]], -4, 4);
  assert.ok(unequal.every(cell => cell.filter(([x]) => x === -1).length === 2));
  assert.equal(voronoiCells([[1, 1], [1, 1]], -4, 4), null);
});

test('k-d tree results match an independent direct scan for ranges, ties and duplicates', () => {
  const points = [[-2, 0], [2, 0], [-3, 2], [3, 3], [0, -3], [-4, -4], [4, -3], [1, 4], [-2, 0]];
  const tree = buildPointTree(points);
  assert.deepEqual(queryPointTree(tree, [0, 0], 2).nearest, [0, 1, 8]);
  assert.deepEqual(queryPointTree(tree, [0, 0], 2).hits, [0, 1, 8]);
  for (let x = -4; x <= 4; x += 1) {
    for (let y = -4; y <= 4; y += 1) {
      for (let radius = 0; radius <= 3; radius += 1) {
        const squared = points.map(([px, py]) => (px - x) ** 2 + (py - y) ** 2);
        const best = Math.min(...squared);
        const expectedNearest = points.flatMap((_, i) => squared[i] === best ? [i] : []);
        const expectedRange = points.flatMap(([px, py], i) =>
          x - radius <= px && px <= x + radius && y - radius <= py && py <= y + radius ? [i] : []);
        const result = queryPointTree(tree, [x, y], radius);
        assert.deepEqual(result.nearest, expectedNearest);
        assert.deepEqual(result.hits, expectedRange);
      }
    }
  }
  assert.equal(queryPointTree(null, [0, 0]).squaredDistance, null);
  assert.equal(buildPointTree([[0, NaN]]), null);
  assert.equal(queryPointTree(tree, [0, 0], -1), null);
});

test('a skip records the outer box and its bound before descending into children', () => {
  const sensors = [[-2,0],[2,0],[-3,2],[3,3],[0,-3],[-4,-4],[4,-3],[1,4]];
  const tree = buildPointTree(sensors);
  const result = queryPointTree(tree,[0,0],2);
  assert.equal(result.nearestVisited[0],7);
  const group = result.nearestSkipped.find(({node}) => node.id === 4);
  assert.equal(group.lower,9);
  assert.equal(group.best,4);
  for (const skipped of [result.nearestSkipped,result.rangeSkipped]) {
    assert.ok(skipped.some(({node}) => node.id === 4));
    assert.ok(!skipped.some(({node}) => node.id === 5));
  }
});

test('rotated bounding boxes can be candidates with an exact half-metre gap', () => {
  assert.equal(collisionFixture('aligned', 19).kind, 'overlap');
  assert.equal(collisionFixture('aligned', 20).kind, 'touch');
  assert.equal(collisionFixture('aligned', 21).candidate, false);
  assert.equal(collisionFixture('rotated', 5).kind, 'touch');
  const fixture = collisionFixture('rotated', 10);
  assert.equal(fixture.candidate, true);
  assert.equal(fixture.kind, 'separated');
  assert.equal(fixture.axis, 'Short axis');
  assert.equal(fixture.gapMetres, 0.5);
  assert.deepEqual(fixture.intervalsMetres, [[-0.25, 0.25], [0.75, 1.25]]);
  for (const mode of ['rotated', 'aligned']) {
    for (let step = 0; step <= 35; step++) {
      const { intervalsMetres: [a, b], gapMetres } = collisionFixture(mode, step);
      close(b[0] - a[1], gapMetres);
      close(b[1] - b[0], a[1] - a[0]);
    }
  }
  assert.equal(collisionFixture('rotated', 36), null);
});

test('mesh incidence reports reversed, boundary and non-manifold edges independently of normals', () => {
  const vertices = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [1.5, 0.5, 0.5]];
  const good = meshInspection(vertices, [[0, 1, 2], [0, 2, 3]]);
  assert.deepEqual(good.incidence, { boundary: 4, shared: 1, reversed: 0, nonManifold: 0 });
  assert.deepEqual(good.normals, [[0, 0, 1], [0, 0, 1]]);
  const backwards = meshInspection(vertices, [[0, 1, 2], [0, 3, 2]]);
  assert.equal(backwards.incidence.reversed, 1);
  assert.equal(backwards.normals[1][2], -1);
  assert.equal(meshInspection(vertices, [[0, 1, 2], [0, 2, 3], [0, 2, 4]]).incidence.nonManifold, 1);
  assert.equal(meshInspection(vertices, [[0, 4, 7]]), null);
  assert.equal(meshInspection(vertices, [[0, , 2]]), null);
  assert.equal(meshInspection([[0, 0, 0], [1, 0, 0], [2, 0, 0]], [[0, 1, 2]]).normals[0], null);
});

test('indexed terrain generation conserves projected area and changes the interpolation with its diagonal', () => {
  for (let n = 1; n <= 4; n += 1) {
    for (const diagonal of ['rising', 'falling']) {
      const mesh = terrainMesh(n, diagonal);
      assert.equal(mesh.vertices.length, (n + 1) ** 2);
      assert.equal(mesh.faces.length, 2 * n ** 2);
      const result = meshInspection(mesh.vertices, mesh.faces);
      close(result.projectedArea, 4);
      assert.equal(result.incidence.boundary, 4 * n);
      assert.equal(result.incidence.shared, 3 * n ** 2 - 2 * n);
      assert.equal(result.incidence.reversed, 0);
      assert.equal(result.incidence.nonManifold, 0);
      assert.ok(result.normals.every(normal => normal[2] > 0));
    }
  }
  assert.deepEqual(terrainMesh(1, 'rising').faces, [[0, 1, 3], [0, 3, 2]]);
  assert.deepEqual(terrainMesh(1, 'falling').faces, [[0, 1, 2], [1, 3, 2]]);
  assert.equal(terrainMesh(1, 'rising').midpointHeight, 1);
  assert.equal(terrainMesh(1, 'falling').midpointHeight, 0);
  assert.equal(terrainMesh(5, 'rising'), null);
});

test('circle field signs and extraction agree with exact reference positions and spacing', () => {
  assert.equal(circleDistance(1, 0, 1), 0);
  assert.equal(circleDistance(0, 0, 1), -1);
  assert.equal(circleDistance(2, 0, 1), 1);
  assert.equal(sampleCircle(9, 0).spacing, 0.75);
  assert.equal(sampleCircle(9, 0.5).expectedRadius, 2);
  const coarse = sampleCircle(3, 0);
  const fine = sampleCircle(17, 0);
  assert.ok(fine.segments.length > coarse.segments.length);
  assert.ok(fine.segments.flat().some(([x, y]) => x === 1.5 && y === 0));
  assert.equal(sampleCircle(2, 0), null);
  assert.equal(sampleCircle(9, 1), null);
});

test('marching squares interpolates crossings and resolves an off-centre saddle', () => {
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
  assert.deepEqual(cellContour(corners, [-1, 3, 3, -1], 0).segments, [[[0.25, 0], [0.25, 1]]]);
  const asymmetric = [2, -1, 3, -6];
  const tie = cellContour(corners, asymmetric, 0);
  assert.equal(tie.topology, 'saddle');
  assert.equal(tie.segments.length, 4);
  close(tie.saddle[0], 2 / 3);
  close(tie.saddle[1], 1 / 4);
  for (const [, point] of tie.segments) assert.deepEqual(point, tie.saddle);
  assert.equal(cellContour(corners, asymmetric, -0.25).topology, 'pair-01');
  assert.equal(cellContour(corners, asymmetric, 0.25).topology, 'pair-03');
  assert.deepEqual(cellContour(corners, [0, -1, -1, -1], 0).segments, []);
  assert.deepEqual(cellContour(corners, [0, -1, 0, -1], 0), { segments: [], topology: 'vertex-only' });
  assert.deepEqual(cellContour(corners, [0, 0, 1, 1], 0).segments, []);
  assert.deepEqual(cellContour(corners, [0, 0, -1, -1], 0).segments, [[[1, 0], [0, 0]]]);
  const epsilon = 2 ** -52;
  assert.equal((1 + epsilon) * (1 - epsilon), 1);
  assert.equal(cellContour(corners, [1, -(1 + epsilon), 1, -(1 - epsilon)], 0).topology, 'pair-01');
  assert.equal(cellContour(corners, [1 + epsilon, -1, 1 - epsilon, -1], 0).topology, 'pair-03');
  assert.equal(cellContour(corners, [0, 0, 0, 0], 0).topology, 'no-crossing');
  assert.equal(cellContour(corners, [1, 2, NaN, 4], 0), null);
});

import { doorway, gapProfile, plots, quadratic, quarterCircle, rail, sitesAt, surveyWall, triangleAreas } from '../src/courses/computational-geometry/labs/constructions.js';
import { scanSensors } from '../src/courses/computational-geometry/labs/spatial.js';

test('all inline drawings have unique names and attach to an actual concept', () => {
  const ids = [];
  for (const lesson of course.curriculum.flatMap(g => g.units.flatMap(u => u.lessons))) {
    const anchors = [[lesson.figureAfter, lesson.mainFigure], ...Object.entries(lesson.conceptFigures)];
    for (const [title, id] of anchors) {
      assert.ok(lesson.concepts.some(c => c.title === title), lesson.id+' '+title);
      ids.push(...[id].flat());
    }
  }
  assert.equal(ids.length,86);
  assert.equal(new Set(ids).size,86);
});

test('the five-point wall loses its peak at exactly twelve centimetres', () => {
  for (let cm = 0; cm <= 20; cm++) {
    const { samples, chosen, remainingGap } = surveyWall(cm);
    assert.equal(chosen.length, cm < 12 ? 3 : 2);
    assert.equal(samples.length, 5);
    assert.ok(remainingGap <= cm / 100);
    assert.equal(remainingGap, cm < 12 ? 0 : 0.12);
  }
});

test('rail limits, rectangle contact and the strict doorway rule', () => {
  for (const x of [-2,-1,0,2,4,5,6]) {
    const brute = Math.min(...[0,1,2,3,4].map(i=>Math.hypot(x-i,3)));
    close(rail(x).length,brute);
  }
  assert.deepEqual([0,2,4,5].map(x=>plots(x).area),[8,4,0,0]);
  assert.equal(plots(4).kind,'Shared edge');
  assert.equal(plots(5).kind,'Disjoint');
  assert.deepEqual([0,10,15,20].map(x=>doorway(x).spare),[.3,.1,0,-.1]);
  assert.equal(doorway(15).kind,'Touching');
});

test('independent polynomial and circular arc checks, and measured joins', () => {
  for (let i=0;i<=20;i++) {
    const t=i/20;
    const {point:[x,y]}=quadratic(t);
    close(x,4*t);
    close(y,4*t*(1-t));
    close(Math.hypot(...quarterCircle(t)),1);
  }
  assert.deepEqual([-1,0,1].map(gapProfile),[0,.2,0]);
  assert.deepEqual(triangleAreas([[0,0],[4,0],[0,4]],[1,1]).weights,[.5,.25,.25]);
});

test('a fixed terrain probe and independent nearest and range scans', () => {
  for(const n of [1,2,3,4]) for(const d of ['rising','falling']) {
    const {vertices,faces,midpointHeight}=terrainMesh(n,d);
    const delta=n%2 ? .5/n**2 : 0;
    close(midpointHeight,.5+(d==='rising'?delta:-delta));
    const {surfaceArea,projectedArea}=meshInspection(vertices,faces);
    close(projectedArea,4);
    assert.ok(surfaceArea>4);
  }
  for(const h of [0,1,2,3]) {
    const sites=sitesAt(h);
    assert.deepEqual(scanSensors(sites,[0,0],null),h<2?[3]:h===2?[0,1,2,3]:[0,1,2]);
    assert.deepEqual(scanSensors(sites,[0,0],1),[]);
  }
});
