import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import course from '../src/courses/robotics-autonomous-systems/course.js';
import {
  armJacobian, armPose, composeTransforms, inverseArm, inverseTransform, radians, transformPoint,
} from '../src/courses/robotics-autonomous-systems/labs/geometry.js';
import { gateBelief, rayOccupancy } from '../src/courses/robotics-autonomous-systems/labs/evidence.js';
import {
  blockedCells, cellMetres, cubicRun, findGridRoute, minimumRunTime, straightRuns, surveyGrid,
} from '../src/courses/robotics-autonomous-systems/labs/route.js';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${actual} near ${expected}`);
}

function nearVector(actual, expected, tolerance) {
  assert.equal(actual.length, expected.length);
  expected.forEach((value, index) => near(actual[index], value, tolerance));
}

test('Robot frame composition agrees with independent right-angle geometry and round trips', () => {
  const base = { translation: [1, 2], heading: radians(90) };
  const mount = { translation: [0.5, 0], heading: radians(-90) };
  const inMap = composeTransforms(base, mount);
  nearVector(inMap.translation, [1, 2.5]);
  near(inMap.heading, 0);
  const point = [2, 0];
  nearVector(transformPoint(inMap, point), [3, 2.5]);
  nearVector(transformPoint(inverseTransform(base), [1, 4]), [2, 0]);
  nearVector(transformPoint(inverseTransform(inMap), [3, 2.5]), point);
  const reversed = composeTransforms(mount, base);
  assert.notDeepEqual(reversed.translation, inMap.translation);
});

test('Arm model matches a matrix-composition oracle and enumerates each valid branch', () => {
  // Two 2 m and 1 m link displacements, one along +y and the next +x.
  const pose = armPose([Math.PI / 2, -Math.PI / 2], [2, 1]);
  nearVector(pose.tip, [1, 2]);
  nearVector(pose.joint, [0, 2]);
  near(pose.heading, 0);
  const inverse = inverseArm([1, 2], [2, 1]);
  assert.equal(inverse.status, 'reachable');
  assert.equal(inverse.solutions.length, 2);
  near(inverse.solutions[0][1], Math.PI / 2);
  near(inverse.solutions[1][1], -Math.PI / 2);
  for (const jointAngles of inverse.solutions) nearVector(armPose(jointAngles, [2, 1]).tip, [1, 2]);
});

test('The position Jacobian predicts numerical derivatives and loses radial rank at full extension', () => {
  const angles = [0.42, -0.73];
  const { matrix, determinant, singular } = armJacobian(angles, [2, 1]);
  assert.equal(singular, false);
  assert.ok(determinant < 0, 'Signed determinant keeps the elbow branch orientation');
  for (let column = 0; column < 2; column++) {
    const delta = 1e-5;
    const plus = angles.map((angle, index) => angle + (index === column ? delta : 0));
    const minus = angles.map((angle, index) => angle - (index === column ? delta : 0));
    const tipPlus = armPose(plus, [2, 1]).tip;
    const tipMinus = armPose(minus, [2, 1]).tip;
    const derivative = tipPlus.map((value, index) => (value - tipMinus[index]) / (2 * delta));
    nearVector(matrix.map(row => row[column]), derivative, 1e-8);
  }
  const straight = armJacobian([0, 0], [2, 1]);
  nearVector(armPose([0, 0], [2, 1]).tip, [3, 0]);
  nearVector(straight.matrix[0], [0, 0]);
  nearVector(straight.matrix[1], [3, 1]);
  assert.equal(straight.singular, true);
  assert.equal(armJacobian([0, Math.PI], [2, 1]).singular, true);
});

test('Arm inverse distinguishes outer and inner failure, reach boundaries and the equal-link degeneracy', () => {
  for (const target of [[3.1, 0], [0.9, 0]]) {
    assert.deepEqual(inverseArm(target, [2, 1]), { status: 'unreachable', solutions: [] });
  }
  for (const target of [[0, 3], [0, 1]]) {
    const result = inverseArm(target, [1, 2]);
    assert.equal(result.status, 'boundary');
    assert.equal(result.solutions.length, 1);
    nearVector(armPose(result.solutions[0], [1, 2]).tip, target);
  }
  const collapsed = inverseArm([0, 0], [1, 1]);
  assert.equal(collapsed.status, 'underdetermined');
  nearVector(armPose(collapsed.solutions[0], [1, 1]).tip, [0, 0]);
});

test('The bent arm tip force maps to signed joint torques consistent with moments about each pivot', () => {
  const joints = [0, Math.PI / 2];
  const { joint, tip } = armPose(joints);
  const { matrix } = armJacobian(joints);
  const [fx, fy] = [3, 2];
  const actuatorTorque = [0, 1].map(i => matrix[0][i] * fx + matrix[1][i] * fy);
  const moments = [[0, 0], joint].map(([x, y]) => (tip[0] - x) * fy - (tip[1] - y) * fx);
  nearVector(actuatorTorque, [0, -1.2]);
  nearVector(actuatorTorque, moments);
  nearVector(armJacobian([0, Math.PI], [1, 1]).matrix.map(row => row[0]), [0, 0]);
});

test('The capstone goal pose reaches the nominal map target and rejects the alternate', () => {
  const [column, row] = surveyGrid(false).goal;
  const base = { translation: [cellMetres * column - 4, 3 - cellMetres * row], heading: radians(90) };
  nearVector(base.translation, [1, 2]);
  nearVector(transformPoint(base, [2.5, 0]), [1, 4.5]);
  const target = [0.60, 2.60];
  const localTarget = transformPoint(inverseTransform(base), target);
  nearVector(localTarget, [0.60, 0.40]);
  const nominal = inverseArm(localTarget);
  assert.equal(nominal.status, 'reachable');
  nearVector(nominal.solutions[0], [0, Math.PI / 2]);
  nearVector(transformPoint(base, armPose(nominal.solutions[0]).tip), target);
  const alternate = transformPoint(inverseTransform(base), [1, 3.05]);
  nearVector(alternate, [1.05, 0]);
  assert.equal(inverseArm(alternate).status, 'unreachable');
});

test('Independent cue weights and beam odds preserve the unknown-space distinction', () => {
  nearVector(gateBelief(0.8, 0), [0.5, 0.5]);
  nearVector(gateBelief(0.8, 2), [16 / 17, 1 / 17]);
  nearVector(gateBelief(0.8, 2, 1), [1 / 17, 16 / 17]);
  nearVector(gateBelief(0.5, 6), [0.5, 0.5]);
  nearVector(gateBelief(1, 1), [1, 0]);
  const hit = rayOccupancy(5, 2, 2);
  nearVector(hit.map(cell => cell.probability), [0.1, 0.1, 0.9, 0.5, 0.5]);
  assert.deepEqual(hit.map(cell => cell.observed), [true, true, true, false, false]);
  for (const cell of rayOccupancy(5, null, 1)) {
    assert.equal(cell.observed, true);
    near(cell.probability, 0.25);
  }
  assert.ok(rayOccupancy(5, null, 0).every(cell => !cell.observed && cell.probability === 0.5));
});

function shortestByBreadthFirst({ width, height, start, goal }, blocked) {
  const visit = [...Array(height)].map(() => Array(width).fill(false));
  const queue = [[start, 0]];
  visit[start[1]][start[0]] = true;
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const [[x, y], depth] = queue[cursor];
    if (x === goal[0] && y === goal[1]) return depth;
    for (const [nx, ny] of [[x, y - 1], [x, y + 1], [x - 1, y], [x + 1, y]]) {
      if (visit[ny]?.[nx] !== false || blocked.has(`${nx},${ny}`)) continue;
      visit[ny][nx] = true;
      queue.push([[nx, ny], depth + 1]);
    }
  }
  return Infinity;
}

test('A* and Dijkstra agree with hand-counted direct and detour costs and an independent frontier', () => {
  for (const [closed, expected] of [[false, 8], [true, 14]]) {
    const grid = surveyGrid(closed);
    const blocked = blockedCells(grid, 0);
    assert.equal(shortestByBreadthFirst(grid, blocked), expected);
    const astar = findGridRoute(grid, blocked, 'astar');
    const dijkstra = findGridRoute(grid, blocked, 'dijkstra');
    assert.ok(astar.expanded.length < dijkstra.expanded.length);
    for (const search of [astar, dijkstra]) {
      assert.equal(search.status, 'route found');
      assert.equal(search.path.length - 1, expected);
      assert.deepEqual(search.path[0], grid.start);
      assert.deepEqual(search.path.at(-1), grid.goal);
      assert.equal(straightRuns(search.path).reduce((total, size) => total + size, 0), expected);
      search.path.forEach(([x, y], index) => {
        assert.equal(blocked.has(`${x},${y}`), false);
        if (index === 0) return;
        const [lastX, lastY] = search.path[index - 1];
        assert.equal(Math.abs(x - lastX) + Math.abs(y - lastY), 1);
      });
    }
  }
});

test('A footprint margin can disconnect both routes without blocking either endpoint', () => {
  const grid = surveyGrid(true);
  const blocked = blockedCells(grid, 1);
  assert.equal(blocked.has('0,0'), true);
  assert.equal(blocked.has(grid.start.join(',')), false);
  assert.equal(blocked.has(grid.goal.join(',')), false);
  assert.equal(shortestByBreadthFirst(grid, blocked), Infinity);
  for (const algorithm of ['astar', 'dijkstra']) {
    assert.equal(findGridRoute(grid, blocked, algorithm).status, 'no route');
    assert.equal(findGridRoute({ ...grid, start: [0, 0] }, blocked, algorithm).status, 'blocked endpoint');
    assert.deepEqual(findGridRoute({ ...grid, start: grid.goal }, blocked, algorithm).path, [grid.goal]);
  }
});

test('The open gate admits the point route but its square walls overlap a 0.26 m disc', () => {
  const grid = surveyGrid(false);
  const gate = [6, 2];
  const direct = findGridRoute(grid, blockedCells(grid, 0), 'astar');
  assert.deepEqual(direct.path[4], gate);
  const obstacleDistance = Math.min(...grid.obstacles.map(([column, row]) => Math.hypot(
    Math.max(0, Math.abs(column - gate[0]) - 0.5),
    Math.max(0, Math.abs(row - gate[1]) - 0.5),
  ) * cellMetres));
  near(obstacleDistance, 0.25);
  assert.ok(obstacleDistance < 0.26);
  assert.equal(findGridRoute(grid, blockedCells(grid, 1), 'astar').status, 'no route');
  near(minimumRunTime(straightRuns(direct.path)[0] * cellMetres, 0.6, 0.5), 10);
});

test('Cubic run meets analytic derivative and timing oracles', () => {
  const duration = 5;
  const distance = 2;
  const start = cubicRun(distance, duration, 0);
  const middle = cubicRun(distance, duration, duration / 2);
  const end = cubicRun(distance, duration, duration);
  nearVector([start.position, start.speed, start.acceleration], [0, 0, 0.48]);
  nearVector([middle.position, middle.speed, middle.acceleration], [1, 0.6, 0]);
  nearVector([end.position, end.speed, end.acceleration], [2, 0, -0.48]);
  near(minimumRunTime(distance, 0.6, 0.5), duration);
  near(minimumRunTime(distance, 1, 0.24), Math.sqrt(50));
  const derivative = (cubicRun(distance, duration, 1.00001).position - cubicRun(distance, duration, 0.99999).position) / 0.00002;
  near(cubicRun(distance, duration, 1).speed, derivative, 1e-8);
});

test('Curriculum, coverage destinations and scored review links are internally consistent', () => {
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  const plan = readFileSync(new URL('../docs/robotics-autonomous-systems-course-plan.md', import.meta.url), 'utf8');
  const ids = new Set(lessons.map(lesson => lesson.id));
  assert.equal(course.overview.discipline, 'robotics-autonomy');
  assert.equal(lessons.length, ids.size);
  const covered = new Set();
  const coverage = plan.slice(plan.indexOf('## Coverage map'), plan.indexOf('## Outline'));
  for (const [, lessonId] of coverage.matchAll(/\x60([a-z-]+)\x60/g)) {
    assert.ok(ids.has(lessonId), lessonId);
    covered.add(lessonId);
  }
  assert.deepEqual(covered, ids);

  const previous = new Set();
  const usedLabs = new Set();
  const assessments = [...units.map(unit => unit.assessment), course.capstone];
  for (const lesson of lessons) {
    assert.ok(plan.includes(`\x60${lesson.id}\x60`), lesson.id);
    for (const id of lesson.prerequisites ?? []) assert.ok(previous.has(id), `${lesson.id}: ${id}`);
    previous.add(lesson.id);
    assert.ok(lesson.sources.every(source => source.url.startsWith('https://')), lesson.id);
    if (!lesson.intro) {
      assert.ok(lesson.intuition && lesson.outcome && lesson.concepts.length >= 3 && lesson.examples.length && lesson.questions.length);
      assessments.push(lesson.knowledgeCheck);
    }
    if (lesson.lab) {
      assert.ok(course.labs[lesson.lab] && lesson.labPrompt && lesson.labModelNote, lesson.id);
      usedLabs.add(lesson.lab);
    }
  }
  assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
  assert.equal(new Set(assessments.map(assessment => assessment.id)).size, assessments.length);
  for (const assessment of assessments) {
    assert.ok(assessment.questions.length > 0);
    for (const question of assessment.questions) {
      assert.ok(ids.has(question.lessonId));
      assert.ok(question.explanation && question.choices[question.correct]);
    }
  }
  assert.ok(course.capstone.task && course.capstone.criteria.length > 0);

  const expressions = lessons.flatMap(lesson => lesson.concepts.flatMap(concept =>
    [...concept.text.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g)].map(match => match[1] ?? match[2])));
  assert.ok(expressions.length >= 60);
  for (const expression of expressions) assert.doesNotThrow(() => katex.renderToString(expression, { strict: 'error' }), expression);
});
