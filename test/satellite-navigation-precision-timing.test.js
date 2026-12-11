import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { courses } from '../src/courses.js';
import course from '../src/courses/satellite-navigation-precision-timing/course.js';
import {
  correctionBudget, holdoverBudget, positionEstimate, rangeReading, timingDecision,
} from '../src/courses/satellite-navigation-precision-timing/labs/models.js';

const near = (value, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(value - expected) <= tolerance, value + ' differs from ' + expected);

test('satellite navigation follows its plan and prerequisites through the catalog', () => {
  const plan = readFileSync(new URL('../docs/satellite-navigation-precision-timing-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Lesson sequence')[1].split('## Lab design')[0];
  const plannedRows = outline.split('\n').filter(line => line.startsWith('|') && line.includes('`'));
  const { coursesById, resolveRoute } = createCatalog([...courses.filter(entry => entry.id !== course.id), course]);
  const indexed = coursesById.get(course.id);
  const visited = new Set();
  let index = 0;
  let minutes = 0;
  for (const { units } of course.curriculum) {
    for (const { lessons, assessment } of units) {
      assert.ok(lessons[0].intro);
      assert.ok(lessons.find(entry => !entry.intro).prerequisites.includes(lessons[0].id));
      assert.ok(assessment.questions.every(question => lessons.some(lesson => lesson.id === question.lessonId)));
      for (const lesson of lessons) {
        const [expectedId, ...expectedPrerequisites] =
          [...plannedRows[index].matchAll(/`([a-z-]+)`/g)].map(match => match[1]);
        assert.equal(lesson.id, expectedId);
        assert.deepEqual(lesson.prerequisites, expectedPrerequisites);
        assert.ok(lesson.prerequisites.every(id => visited.has(id)));
        assert.ok(lesson.sources.length && lesson.sources.every(source => source.url.startsWith('https://')));
        assert.equal(resolveRoute('#course/' + course.id + '/' + lesson.id).lesson.id, lesson.id);
        if (lesson.intro) {
          assert.deepEqual(lesson.questions, []);
          assert.equal(lesson.examples, undefined);
          assert.equal(lesson.knowledgeCheck, undefined);
          assert.equal(lesson.lab, undefined);
        } else {
          assert.equal(lesson.examples.length, 1);
          assert.equal(lesson.questions.length, 2);
          assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
        }
        if (lesson.lab) assert.ok(Object.keys(lesson.labOptions).length);
        minutes += lesson.minutes;
        visited.add(lesson.id);
        index += 1;
      }
    }
  }
  assert.equal(index, plannedRows.length);
  assert.equal(course.overview.minutes, minutes + 6 * 8 + 35);
  assert.equal(indexed.assessments.size, 25);
  assert.deepEqual(new Set(indexed.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])),
    new Set(Object.keys(course.labs)));
  for (const assessment of indexed.assessments.values()) {
    for (const question of assessment.questions) {
      assert.ok(question.correct >= 0 && question.correct < question.choices.length);
      assert.ok(question.explanation && visited.has(question.lessonId));
    }
  }
  for (const { courseId, lessonId } of course.overview.prerequisites.filter(item => item.courseId)) {
    assert.equal(resolveRoute('#course/' + courseId + '/' + lessonId).lesson.id, lessonId);
  }
});

test('one-way range uses SI seconds and a positive receiver bias increases the observation', () => {
  const result = rangeReading(70, 100);
  near(result.geometricM, 20985472.06);
  near(result.clockM, 29.9792458, 1e-10);
  near(result.observedM, 20985502.0392458);
  near(rangeReading(70, -100).clockM, -29.9792458, 1e-10);
  assert.equal(rangeReading(70, 0).observedM, rangeReading(70, 0).geometricM);
  for (const time of [60, 90]) {
    for (const bias of [-200, 200]) assert.ok(Object.values(rangeReading(time, bias)).every(Number.isFinite));
  }
  for (const [time, bias] of [[59, 0], [91, 0], [60, -201], [90, 201], [NaN, 1], [70, Infinity], ['70', 0]]) {
    assert.equal(rangeReading(time, bias), null);
  }
});

test('cardinal directions and zenith fit east, north, up and positive receiver clock together', () => {
  const result = positionEstimate(90, 'redundant', 0);
  assert.equal(result.rank, 4);
  assert.equal(result.status, 'within-example-threshold');
  assert.equal(result.residualDegrees, 1);
  result.stateM.forEach((value, index) => near(value, [12, -8, 5, 29.9792458][index]));
  result.covarianceDiagonal.forEach((value, index) => near(value, [2 / 3, 2 / 3, 5, 2][index]));
  near(result.clockOffsetNs, 100);
  near(result.pdop, 2.516611478423583);
  near(result.gdop, 2.8867513459481287);
  near(result.peakResidualM, 0);
  const lower = positionEstimate(60, 'redundant', 0);
  assert.ok(lower.pdop > result.pdop);
  lower.stateM.forEach((value, index) => near(value, result.stateM[index]));
  for (const set of ['redundant', 'minimum']) {
    for (const mismatch of [0, 12]) {
      const commonElevation = positionEstimate(30, set, mismatch);
      assert.equal(commonElevation.status, 'unresolved');
      assert.equal(commonElevation.rank, 3);
      for (const unavailable of ['stateM', 'pdop', 'rmsResidualM', 'clockOffsetNs']) {
        assert.equal(Object.hasOwn(commonElevation, unavailable), false);
      }
      assert.ok(commonElevation.observations.every(observation => !Object.hasOwn(observation, 'residualM')));
      const resolved = positionEstimate(35, set, mismatch);
      assert.ok([resolved.pdop, resolved.gdop, resolved.rmsResidualM, ...resolved.stateM].every(Number.isFinite));
    }
  }
});

test('a redundant north observation can trigger a consistency warning without proving fault identity', () => {
  const warning = positionEstimate(90, 'redundant', 8);
  assert.equal(warning.status, 'warning');
  warning.stateM.forEach((value, index) => near(value, [12, -12.6188021535, 9, 33.9792458][index]));
  warning.observations.forEach(({ residualM }, index) => near(residualM, [2, -2, 2, -2, 0][index]));
  near(warning.rmsResidualM, 1.7888543819998317);
  assert.equal(positionEstimate(90, 'redundant', 6).status, 'within-example-threshold');
  assert.equal(positionEstimate(90, 'redundant', 7).status, 'warning');
  const minimum = positionEstimate(90, 'minimum', 8);
  assert.equal(minimum.status, 'no-redundancy');
  assert.equal(minimum.residualDegrees, 0);
  near(minimum.peakResidualM, 0);
  for (const [elevation, set, mismatch] of [[29, 'redundant', 0], [91, 'minimum', 0],
    [90, 'unknown', 0], [90, 'minimum', 13], [90, 'redundant', -1], [NaN, 'minimum', 0], [90, 'minimum', Infinity]]) {
    assert.equal(positionEstimate(elevation, set, mismatch), null);
  }
});

test('reference estimates subtract with a sign and leave uncertainty in a separate budget', () => {
  const before = correctionBudget(6, false);
  assert.equal(before.rawM, 8);
  assert.equal(before.correctedM, 8);
  assert.equal(before.rangeStdM, 13);
  const after = correctionBudget(6, true);
  assert.equal(after.appliedM, -6);
  assert.equal(after.correctedM, 2);
  assert.equal(after.rangeStdM, 13);
  assert.equal(correctionBudget(-6, true).correctedM, 14);
  assert.equal(correctionBudget(12, true).correctedM, -4);
  const unavailable = correctionBudget(6, true, false);
  assert.equal(unavailable.rawM, 8);
  assert.equal(unavailable.appliedM, null);
  assert.equal(unavailable.correctedM, null);
  assert.equal(correctionBudget(-7, true), null);
  assert.equal(correctionBudget(13, true), null);
  assert.equal(correctionBudget(6, 'true'), null);
  assert.equal(correctionBudget(6, true, 'false'), null);
});

test('holdover counts the inclusive limit and passive discrepancies without changing frozen readings', () => {
  assert.deepEqual(holdoverBudget(30, 2), { initialNs: 20, growthNs: 60, allowanceNs: 80, usable: true });
  assert.equal(holdoverBudget(40, 2).allowanceNs, 100);
  assert.equal(holdoverBudget(40, 2).usable, true);
  assert.equal(holdoverBudget(41, 2).allowanceNs, 102);
  assert.equal(holdoverBudget(41, 2).usable, false);
  assert.equal(holdoverBudget(120, 0).allowanceNs, 20);
  assert.equal(holdoverBudget(120, 10).allowanceNs, 1220);
  assert.equal(timingDecision(0, 2, 'valid').status, 'accepted');
  assert.equal(timingDecision(1, 2, 'valid').status, 'holdover');
  assert.equal(timingDecision(0, 2, 'unavailable').status, 'holdover');
  assert.equal(timingDecision(41, 2, 'unavailable').status, 'withhold');
  assert.equal(timingDecision(0, 2, 'inconsistent').status, 'withhold');
  assert.deepEqual(timingDecision(30, 0, 'unavailable').checked, [
    { elapsedS: 0, offsetNs: 10, withinBound: true },
    { elapsedS: 30, offsetNs: 62, withinBound: false },
  ]);
  assert.equal(timingDecision(30, 2, 'unavailable').checked[1].withinBound, true);
  assert.equal(timingDecision(29, 0, 'unavailable').status, 'holdover');
  assert.equal(timingDecision(30, 0, 'unavailable').status, 'withhold');
  for (const [time, rate] of [[-1, 2], [121, 2], [0, -1], [0, 11], [NaN, 2], [0, Infinity]]) {
    assert.equal(holdoverBudget(time, rate), null);
  }
  assert.equal(timingDecision(0, 2, 'unknown'), null);
});
