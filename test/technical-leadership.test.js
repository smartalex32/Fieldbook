import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCatalog } from '../src/catalog.js';
import { readLearningRecords, scoreAssessment } from '../src/learning.js';
import technicalLeadership from '../src/courses/technical-leadership/course.js';
import systemsEngineering from '../src/courses/systems-engineering/course.js';
import architecture from '../src/courses/software-architecture-system-design/course.js';
import writing from '../src/courses/technical-writing-communication/course.js';
import projectManagement from '../src/courses/technical-project-management/course.js';
import engineeringProcess from '../src/courses/engineering-process-cmmi/course.js';
import { buildCombination, reviewPackets } from '../src/courses/technical-leadership/content/case.js';
import { compareDebt } from '../src/courses/technical-leadership/labs/debt-model.js';
import {
  approvalsFor, catchUp, compareReplay, openExceptions, packetReady, reworkDays, upkeepChoice,
} from '../src/courses/technical-leadership/labs/models.js';
import { reviewEvidence } from '../src/courses/technical-leadership/labs/review-model.js';

const catalog = createCatalog([
  technicalLeadership, systemsEngineering, architecture, writing, projectManagement, engineeringProcess,
]);
const course = catalog.coursesById.get(technicalLeadership.id);
const units = technicalLeadership.curriculum.flatMap(group => group.units);
const assessments = [...units.map(unit => unit.assessment), technicalLeadership.capstone];

test('the leadership plan and course follow the same prerequisite-first sequence', () => {
  const plan = readFileSync(new URL('../docs/technical-leadership-course-plan.md', import.meta.url), 'utf8');
  const [, coverage, outline] = plan.split(/^## (?:Coverage map|Outline)$/m);
  for (const [, id] of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(course.lessonsById.has(id));
  const plannedIds = [...outline.matchAll(/^\| `([a-z-]+)` · /gm)].map(match => match[1]);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), plannedIds);
  const isolated = createCatalog([technicalLeadership]);
  assert.equal(isolated.resolveRoute('#course/' + course.id).lesson.id, plannedIds[0]);
  assert.equal(course.overview.minutes, course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 41));
  const earlier = new Set();
  for (const { lessons, assessment } of units) {
    assert.equal(lessons[0].intro, true);
    assert.ok(lessons.find(lesson => !lesson.intro).prerequisites.includes(lessons[0].id));
    for (const lesson of lessons) {
      for (const id of lesson.prerequisites ?? []) assert.ok(earlier.has(id), `${id} must precede ${lesson.id}`);
      earlier.add(lesson.id);
      assert.ok(lesson.sources.length > 0);
      for (const source of lesson.sources) assert.equal(new URL(source.url).protocol, 'https:');
      if (lesson.intro) {
        assert.equal(lesson.questions.length, 0);
        assert.equal(lesson.examples, undefined);
        assert.equal(lesson.lab, undefined);
      } else {
        assert.ok(lesson.examples.length && lesson.questions.length);
      }
    }
    for (const { lessonId } of assessment.questions) assert.ok(lessons.some(lesson => lesson.id === lessonId));
  }
  assert.ok(course.lessonsById.get('lead-the-design-review').prerequisites.includes('read-the-interface-evidence'));
  assert.deepEqual(Object.keys(course.labs).sort(), course.lessons.flatMap(lesson => lesson.lab ?? []).sort());
});

test('optional refreshers resolve to published lessons and capstone links reach the evidence', () => {
  const linkedRefreshers = course.lessons.flatMap(lesson =>
    [...(lesson.relevance ?? '').matchAll(/#course\/([a-z-]+)\/([a-z-]+)/g)],
  );
  assert.deepEqual(linkedRefreshers.map(([, courseId, lessonId]) => courseId + '/' + lessonId), [
    'systems-engineering/interface-contracts',
    'software-architecture-system-design/architecture-decisions',
    'technical-writing-communication/constructive-review',
    'technical-project-management/build-a-release-gate',
    'engineering-process-cmmi/assign-process-ownership',
  ]);
  for (const [, courseId, lessonId] of linkedRefreshers) {
    assert.ok(catalog.coursesById.get(courseId).lessonsById.has(lessonId));
  }
  const task = course.capstone.task;
  for (const [id, marker] of [
    ['map-decision-rights', 'Alder pilot charter'],
    ['read-the-interface-evidence', 'E-17'],
    ['lead-the-design-review', 'Decision record A-04'],
    ['coordinate-the-pilot', 'A-04 handoff'],
    ['delegate-an-engineering-outcome', 'Sol’s assignment for the next build'],
    ['mentor-through-a-review', 'Review comments on Sol’s reconciliation'],
    ['set-an-engineering-standard', 'Alder evidence standard S-02'],
    ['prioritise-technical-debt', 'Alder debt and capacity ledger'],
    ['work-through-disagreement', 'E-20'],
  ]) {
    assert.ok(task.includes(`#course/${course.id}/${id}`));
    assert.ok(JSON.stringify(course.lessonsById.get(id)).includes(marker));
  }
});

test('the design review screens fixed, versioned records and distinguishes missing and failed evidence', () => {
  const records = Object.values(reviewPackets).flatMap(packet =>
    Object.values(packet.outcomes).map(record => ({ record, result: reviewEvidence(record) })),
  );
  assert.deepEqual(records.map(({ record, result }) => [record.id, result.eligible, result.findings.length]), [
    ['E-17', true, 0],
    ['E-18', false, 2],
    ['E-19', false, 1],
    ['E-20', false, 1],
    ['E-21', true, 0],
    ['E-22', true, 0],
  ]);
  assert.deepEqual(records[1].result.findings.map(item => item.evidence), [
    'The receiver receipts do not reconcile.',
    'Recovery evidence is missing.',
  ]);
  assert.equal(records[2].result.findings[0].evidence, 'Replay exceeded the time limit.');
  assert.equal(records[3].result.findings[0].evidence, 'Recovery evidence is missing.');
  assert.equal(buildCombination(reviewPackets.change, reviewPackets.change.outcomes.direct), 'Direct 3.1 / Import 1.5 / View 2.0');
  const atLimit = reviewPackets.repeat.outcomes.adapter;
  assert.equal(reviewEvidence(atLimit).eligible, true);
  assert.equal(reviewEvidence({ ...atLimit, archive: 199 }).eligible, false);
  assert.equal(reviewEvidence({ ...atLimit, dashboard: 199 }).eligible, false);
});

test('a qualifying E-21 receipt cannot substitute for observed replay timing or successful recovery', () => {
  const { minutes, recovery, ...receipts } = reviewPackets.repeat.outcomes.adapter;
  const timingCases = [
    [undefined, 'Replay timing is missing.'],
    [null, 'Replay timing is missing.'],
    [NaN, 'Replay timing is invalid.'],
    [Infinity, 'Replay timing is invalid.'],
    ['15', 'Replay timing is invalid.'],
    [-1, 'Replay timing is invalid.'],
    [0, 'Replay timing is invalid.'],
    [16, 'Replay exceeded the time limit.'],
  ];
  for (const [duration, evidence] of timingCases) {
    const timedReceipts = duration === undefined ? receipts : { ...receipts, minutes: duration };
    const result = reviewEvidence({ ...timedReceipts, recovery });
    assert.equal(result.eligible, false, String(duration));
    assert.deepEqual(result.findings.map(item => item.evidence), [evidence]);
  }

  for (const [status, evidence] of [
    [undefined, 'Recovery evidence is missing.'],
    ['missing', 'Recovery evidence is missing.'],
    ['failed', 'The rollback rehearsal failed.'],
  ]) {
    const result = reviewEvidence({ ...receipts, minutes, recovery: status });
    assert.equal(result.eligible, false, String(status));
    assert.deepEqual(result.findings.map(item => item.evidence), [evidence]);
  }
});

test('debt alternatives respect protected capacity and change optimum with the activity forecast', () => {
  const combinations = [
    [], ['adapter'], ['fixture'], ['lookup'], ['adapter', 'fixture'],
    ['adapter', 'lookup'], ['fixture', 'lookup'], ['adapter', 'fixture', 'lookup'],
  ];
  const cases = [
    ['pilot', 16, [0, 2, 5, 3, 7, 5, 8, 10], ['fixture', 'lookup']],
    ['expansion', 16, [0, 10, 3, 3, 13, 13, 6, 16], ['adapter', 'fixture']],
    ['reduced', 10, [0, 10, 3, 3, 13, 13, 6, 16], ['adapter']],
  ];
  for (const [window, allowance, avoided, optimum] of cases) {
    const plans = combinations.map(selected => ({ selected, ...compareDebt(window, selected) }));
    assert.ok(plans.every(plan => plan.allowance === allowance));
    assert.deepEqual(plans.map(plan => plan.cost), [0, 10, 6, 8, 16, 18, 14, 24]);
    assert.deepEqual(plans.map(plan => plan.avoided), avoided);
    assert.deepEqual(plans.map(plan => plan.remaining), [
      allowance, allowance - 10, allowance - 6, allowance - 8,
      allowance - 16, allowance - 18, allowance - 14, allowance - 24,
    ]);
    const feasible = plans.filter(plan => plan.remaining >= 0).sort((a, b) => b.avoided - a.avoided);
    assert.deepEqual(feasible[0].selected, optimum);
    assert.ok(feasible[0].avoided > feasible[1].avoided);
  }
});

test('retiring the adapter leaves a tie between individual items in the reduced window', () => {
  const fixture = compareDebt('reduced', ['fixture']);
  const links = compareDebt('reduced', ['lookup']);
  const pair = compareDebt('reduced', ['fixture', 'lookup']);
  assert.deepEqual([fixture.cost, fixture.avoided, fixture.remaining], [6, 3, 4]);
  assert.deepEqual([links.cost, links.avoided, links.remaining], [8, 3, 2]);
  assert.deepEqual([pair.cost, pair.avoided, pair.remaining], [14, 6, -4]);
});

test('the independently checked case decisions match the scored choices', () => {
  const keys = [
    [1, 0, 2], // Contract, missing archive evidence, staffing.
    [1, 2, 0], // Identity, inclusive threshold, new version.
    [1, 2, 0], // Test method, first reconciliation, field-level transfer.
    [2, 1, 0], // Readable copy, best feasible pilot pair, joint field test.
    [2, 0, 1, 2], // Both hold, contract and activation, mappings, storage only.
  ];
  for (const [index, { questions }] of assessments.entries()) {
    const answers = Object.fromEntries(questions.map(({ id }, question) => [id, keys[index][question]]));
    assert.equal(scoreAssessment(questions, answers), questions.length);
    for (const { explanation, lessonId } of questions) {
      assert.ok(explanation.length > 0 && course.lessonsById.has(lessonId));
    }
  }
});

test('the revised activation premise expires only the previous capstone score', () => {
  const scores = Object.fromEntries(assessments.map(({ id, questions }) =>
    [id, { correct: questions.length, total: questions.length, revision: 1 }],
  ));
  const lastLesson = 'coordinate-the-pilot';
  const storage = {
    getItem: () => JSON.stringify({ [course.id]: { lastLesson, scores } }),
  };
  const capstoneId = course.capstone.id;
  const { [capstoneId]: previous, ...unitScores } = scores;
  assert.deepEqual(readLearningRecords(storage, [course])[course.id], { lastLesson, scores: unitScores });

  scores[capstoneId] = { ...previous, revision: 2 };
  assert.deepEqual(readLearningRecords(storage, [course])[course.id], { lastLesson, scores });
});

test('the approval route follows the pilot charter', () => {
  const names = change => approvalsFor(change).filter(gate => gate.needed).map(gate => gate.name);
  assert.deepEqual(names({}), []);
  assert.deepEqual(names({ live: true }), ['Mara', 'Nadia']);
  assert.deepEqual(names({ contract: true, live: true }), ['Mara', 'Ivo', 'Nadia']);
  assert.deepEqual(names({ scope: true, staff: true, contract: true, live: true, versions: true }), ['Ruth', 'Leena', 'Mara', 'Ivo', 'Nadia']);
});

test('a backlog clears at the difference between sending and arriving', () => {
  assert.equal(catchUp({ backlog: 200, sending: 21, arriving: 1 }).minutes, 10);
  assert.equal(catchUp({ backlog: 200, sending: 4, arriving: 4 }).minutes, Infinity);
  assert.equal(catchUp({ backlog: 200, sending: 4, arriving: 6 }).net, -2);
});

test('a shared slot shortens the chain to its longest check', () => {
  const plan = { versionDay: 5, replay: 2, rehearsal: 2 };
  assert.equal(packetReady({ ...plan, together: false }).ready, 9);
  assert.equal(packetReady({ ...plan, together: true }).ready, 7);
});

test('a checkpoint before the wrong turn finds nothing', () => {
  assert.deepEqual(reworkDays({ wrongTurn: 3, checkpoint: 4, length: 10 }), { seen: 4, rework: 1 });
  assert.deepEqual(reworkDays({ wrongTurn: 3, checkpoint: 2, length: 10 }), { seen: 10, rework: 7 });
  assert.equal(reworkDays({ wrongTurn: 3, checkpoint: 3, length: 10 }).rework, 0);
});

test('each comparison notices only the faults it looks at', () => {
  const passing = fault => ['count', 'ids', 'fields'].filter(check => compareReplay(fault, check).passes);
  assert.deepEqual(passing('none'), ['count', 'ids', 'fields']);
  assert.deepEqual(passing('lost'), []);
  assert.deepEqual(passing('swapped'), ['count']);
  assert.deepEqual(passing('unit'), ['count', 'ids']);
  assert.equal(compareReplay('none', 'count').fooled, false);
  assert.equal(compareReplay('swapped', 'count').fooled, true);
});

test('exceptions with an end date level off', () => {
  assert.equal(openExceptions({ perMonth: 2, life: null }).at(-1), 24);
  assert.deepEqual(openExceptions({ perMonth: 2, life: 3, months: 5 }), [0, 2, 4, 6, 6, 6]);
});

test('a dispute matters only when the estimates fall on different sides', () => {
  const year = { branches: 6, upgrade: 40 };
  assert.equal(upkeepChoice({ ...year, low: 2, high: 5 }).verdict, 'adapter');
  assert.equal(upkeepChoice({ ...year, low: 2, high: 9 }).verdict, 'depends');
  assert.equal(upkeepChoice({ ...year, low: 9, high: 8 }).verdict, 'direct');
  assert.equal(upkeepChoice({ ...year, branches: 4, low: 2, high: 5 }).even, 10);
  // The prompt: both keep the adapter at 6 branches, one ties at 8, and they favour different designs from 9.
  assert.deepEqual([6, 7, 8, 9].map(branches => upkeepChoice({ branches, upgrade: 40, low: 2, high: 5 }).verdict), ['adapter', 'adapter', 'edge', 'depends']);
  assert.equal(upkeepChoice({ branches: 8, upgrade: 40, low: 5, high: 7 }).verdict, 'edge');
  assert.equal(upkeepChoice({ branches: 8, upgrade: 40, low: 5, high: 5 }).verdict, 'tie');
});

test('the pilot prompts lead where they say', () => {
  const plan = { versionDay: 5, replay: 2, rehearsal: 2 };
  assert.equal(packetReady({ ...plan, together: false }).ready, 9);
  assert.equal(packetReady({ ...plan, together: true }).ready, 7);
  assert.ok(catchUp({ backlog: 250, sending: 18, arriving: 1 }).minutes < 15);
  assert.ok(catchUp({ backlog: 300, sending: 18, arriving: 1 }).minutes > 15);
  assert.ok(catchUp({ backlog: 200, sending: 15, arriving: 1 }).minutes < 15);
  assert.ok(catchUp({ backlog: 200, sending: 14, arriving: 1 }).minutes > 15);
  const longest = Math.max(...[4, 40].map(sending => { const { net } = catchUp({ backlog: 600, sending, arriving: 12 }); return 600 - net * 30; }));
  assert.ok(longest <= 900, 'the fixed axis covers the largest queue');
});
