import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { assessmentHref, courseHref, createCatalog } from '../src/catalog.js';
import definition from '../src/courses/engineering-process-cmmi/course.js';
import { sources } from '../src/courses/engineering-process-cmmi/content/sources.js';
import { changes, controlLimits, firstSignals, usualWeeks, weeks } from '../src/courses/engineering-process-cmmi/labs/drift-model.js';
import { buildLedger, evaluateRelease, recordMarks } from '../src/courses/engineering-process-cmmi/labs/evidence-model.js';
import { releaseCheck, revisions } from '../src/courses/engineering-process-cmmi/labs/release-model.js';
import { cohorts, summarizeCohort } from '../src/courses/engineering-process-cmmi/labs/turnaround-model.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);

test('engineering process follows the committed outline, resolves preparation and review, and cites planned sources', async () => {
  assert.equal(catalog.domainOf(course).id, 'systems-lifecycle');
  const plan = await readFile(new URL('../docs/engineering-process-cmmi-course-plan.md', import.meta.url), 'utf8');
  const [, coverage, outline] = plan.split(/^## (?:Coverage map|Outline|Labs)$/m);
  const plannedLessons = [...outline.matchAll(/^\| [^\n]*?`([a-z0-9-]+)` — /gm)].map(match => match[1]);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), plannedLessons);
  assert.equal(course.overview.minutes, course.lessons.reduce((total, lesson) => total + lesson.minutes, 0) + 30);
  for (const match of coverage.matchAll(/`([a-z0-9-]+)`/g)) {
    assert.ok(course.lessonsById.has(match[1]), match[1]);
  }

  const earlier = new Set();
  const labs = new Set();
  for (const unit of course.curriculum.flatMap(group => group.units)) {
    const [orientation] = unit.lessons;
    assert.ok(orientation.intro);
    assert.equal(orientation.questions.length, 0);
    assert.ok(unit.lessons.find(lesson => !lesson.intro).prerequisites.includes(orientation.id));
    assert.ok(unit.assessment.questions.length);
    for (const lesson of unit.lessons) {
      assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
      for (const id of lesson.prerequisites ?? []) assert.ok(earlier.has(id), id);
      earlier.add(lesson.id);
      for (const source of lesson.sources) assert.ok(plan.includes(source.url), source.url);
      if (lesson.lab) {
        assert.ok(lesson.labPrompt && lesson.labModelNote);
        labs.add(lesson.lab);
      }
    }
  }
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));
  assert.ok(course.lessonsById.get('compare-process-performance').prerequisites.includes('read-counts-before-percentages'));
  for (const source of Object.values(sources)) assert.equal(new URL(source.url).protocol, 'https:');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(courseHref(course) + '/' + page).page, page);
  }
  for (const assessment of course.assessments.values()) {
    assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
    for (const question of assessment.questions) assert.ok(course.lessonsById.has(question.lessonId));
  }
  for (const example of [...course.reference.sheet, ...course.reference.equations]) {
    assert.ok(course.lessonsById.has(example.lessonId));
  }
  for (const [route, id] of course.capstone.task.matchAll(/#course\/[a-z0-9-]+\/([a-z0-9-]+)/g)) {
    assert.equal(catalog.resolveRoute(route).lesson?.id, id, route);
  }
});

test('turnaround witnesses separate work mix from performance and preserve the rework limit', () => {
  const [baseline, mix, pilot] = Object.values(cohorts).map(cohort => summarizeCohort(cohort));
  for (const [summary, expected] of [
    [baseline, [19, 30, .9, .5, '63.3', '63.3', .1]],
    [mix, [23, 30, .9, .5, '76.7', '63.3', .1]],
    [pilot, [26, 30, .95, .7, '86.7', '78.3', 4 / 30]],
  ]) {
    assert.deepEqual([
      summary.onTime, summary.total, summary.routineRate, summary.elevatedRate,
      (summary.pooledRate * 100).toFixed(1), (summary.fixedMixRate * 100).toFixed(1),
      summary.reworkRate,
    ], expected);
  }
  assert.equal(((pilot.fixedMixRate - baseline.fixedMixRate) * 100).toFixed(0), '15');
  assert.ok(baseline.reworkRate <= .1 && pilot.reworkRate > .1);
});

test('zero observations stay explicit at denominator and fixed-weight boundaries', () => {
  const emptyGroup = { onTime: 0, eligible: 0 };
  const routineOnly = { ...cohorts.baseline, elevated: emptyGroup };
  const empty = { routine: emptyGroup, elevated: emptyGroup, rework: 0 };
  assert.equal(summarizeCohort(routineOnly).fixedMixRate, null);
  assert.equal(summarizeCohort(routineOnly, routineOnly).fixedMixRate, .9);
  assert.equal(summarizeCohort(routineOnly, empty).fixedMixRate, null);
  const { pooledRate, reworkRate } = summarizeCohort(empty);
  assert.equal(pooledRate, null);
  assert.equal(reworkRate, null);
});

test('release ledger reconciles every supplied witness under each evidence scope', () => {
  assert.deepEqual(buildLedger('convenience', false).counts, { Supported: 0, Unresolved: 4, Contradicted: 0 });
  assert.deepEqual(buildLedger('convenience', true).counts, { Supported: 4, Unresolved: 0, Contradicted: 0 });
  assert.deepEqual(buildLedger('elevated', true).counts, { Supported: 2, Unresolved: 2, Contradicted: 0 });
  assert.deepEqual(buildLedger('all', false).counts, { Supported: 0, Unresolved: 8, Contradicted: 0 });
  const ledger = buildLedger('all', true);
  assert.deepEqual(ledger.counts, { Supported: 4, Unresolved: 3, Contradicted: 1 });
  assert.deepEqual(ledger.rows.map(row => [row.id, row.finding.status, row.finding.reason]), [
    [41, 'Supported', 'Standard review'],
    [42, 'Unresolved', 'No matching prior automated check'],
    [43, 'Supported', 'Approved substitute'],
    [44, 'Unresolved', 'Required artifact unavailable'],
    [45, 'Contradicted', 'Documented review skip'],
    [46, 'Supported', 'Standard review'],
    [47, 'Unresolved', 'Prior exception approval unconfirmed'],
    [48, 'Supported', 'Standard review'],
  ]);
});

test('ledger checks event order and distinguishes planned actions from confirmed records', () => {
  const [regular, , substitute, , skipped] = buildLedger('all', true).rows;
  const status = record => evaluateRelease(record, true).status;
  assert.equal(status({ ...regular, review: { ...regular.review, time: regular.time } }), 'Unresolved');
  assert.equal(status({ ...regular, review: { ...regular.review, independent: false } }), 'Unresolved');
  assert.equal(status({ ...regular, review: { ...regular.review, decision: 'Rejected' } }), 'Contradicted');
  assert.equal(status({ ...regular, review: { ...regular.review, decision: 'Pending' } }), 'Unresolved');
  assert.equal(status({ ...regular, review: { ...regular.review, revision: 'r40', decision: 'Rejected' } }), 'Unresolved');
  assert.equal(status({ ...regular, check: { ...regular.check, time: '16:01' } }), 'Unresolved');
  assert.equal(status({ ...regular, check: { ...regular.check, outcome: 'Failed' } }), 'Contradicted');
  assert.equal(status({ ...regular, review: null, check: { ...regular.check, outcome: 'Failed' } }), 'Contradicted');
  assert.equal(status({ ...substitute, exception: { ...substitute.exception, revision: 'r42' } }), 'Unresolved');
  assert.equal(status({ ...substitute, review: { ...substitute.review, decision: undefined } }), 'Unresolved');
  assert.equal(status({ ...skipped, skip: { confirmedAt: '15:55' } }), 'Unresolved');
});

test('the drawn marks of each release agree with its finding', () => {
  for (const row of buildLedger('all', true).rows) {
    const { review, check } = recordMarks(row);
    const expected = review === 'no' ? 'Contradicted' : review === 'yes' && check === 'yes' ? 'Supported' : 'Unresolved';
    assert.equal(row.finding.status, expected, String(row.id));
  }
});

test('a package may go out only when both records name its revision', () => {
  const settings = revisions.flatMap(review => revisions.flatMap(check => revisions.map(released => ({ review, check, released }))));
  assert.equal(settings.length, 27);
  assert.deepEqual(settings.filter(setting => releaseCheck(setting).ready).map(({ released }) => released), revisions);
  assert.deepEqual(releaseCheck({ review: 43, check: 42, released: 43 }), { reviewed: true, checked: false, ready: false });
});

test('control limits follow the steady weeks and larger changes are never noticed later', () => {
  const limits = controlLimits(usualWeeks);
  assert.deepEqual([limits.centre, limits.usualStep, limits.lower.toFixed(1), limits.upper.toFixed(1)], [21, 3, '13.0', '29.0']);
  const signals = (change, size) => firstSignals(weeks(change, size), limits);
  assert.deepEqual(signals('none', 6), { outside: null, sameSide: null });
  assert.deepEqual(signals('drift', 6), { outside: null, sameSide: 22 });
  assert.deepEqual(signals('step', 6), { outside: 15, sameSide: 20 });
  assert.deepEqual(signals('drift', 2), { outside: null, sameSide: null });
  for (const change of Object.keys(changes)) {
    let last = Infinity;
    for (let size = 2; size <= 12; size++) {
      const { outside, sameSide } = signals(change, size);
      const first = Math.min(outside ?? Infinity, sameSide ?? Infinity);
      assert.ok(first <= last && first > usualWeeks.length);
      last = first;
    }
  }
  assert.deepEqual(firstSignals([1, 1, 0, 1, 1, 1], { centre: 0, lower: -9, upper: 9 }, 3), { outside: null, sameSide: 6 });
});

test('a point is outside the limits shown at two decimals exactly when the chart says so', () => {
  const limits = controlLimits(usualWeeks);
  const [lower, upper] = [limits.lower, limits.upper].map(limit => Number(limit.toFixed(2)));
  for (const change of Object.keys(changes)) for (let size = 2; size <= 12; size++) {
    const values = weeks(change, size);
    assert.ok(Math.max(...values) < 38, 'the week labels sit above every point');
    for (const value of values) assert.equal(value > upper || value < lower, value > limits.upper || value < limits.lower);
  }
});
