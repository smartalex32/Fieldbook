import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import course from '../src/courses/software-modernization/course.js';
import { advanceCutover, changeCutoverEvidence, compareCutover, initialCutover, phases, recordCutoverWindow, rollBackCutover } from '../src/courses/software-modernization/labs/cutover.js';
import { compareNoticeData, initialNoticeData, stepNoticeData } from '../src/courses/software-modernization/labs/notice-data.js';

const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);

test('planned Software Modernization sequence and coverage match the course', async () => {
  const plan = await readFile(new URL('../docs/software-modernization-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Labs and figures')[0];
  const planned = [...outline.matchAll(/`([a-z-]+)` · /g)].map(match => match[1]);
  assert.deepEqual(planned, lessons.map(lesson => lesson.id));

  const ordered = new Set();
  for (const { lessons: unitLessons } of units) {
    const intro = unitLessons[0];
    assert.equal(intro.intro, true);
    assert.ok(unitLessons.find(lesson => !lesson.intro).prerequisites.includes(intro.id));
    for (const lesson of unitLessons) {
      assert.ok(!ordered.has(lesson.id), lesson.id);
      for (const prerequisite of lesson.prerequisites ?? []) assert.ok(ordered.has(prerequisite), prerequisite);
      ordered.add(lesson.id);
      assert.ok(lesson.sources.every(source => source.url.startsWith('https://')), lesson.id);
      if (lesson.intro) {
        assert.deepEqual(lesson.questions, []);
        for (const field of ['lab', 'knowledgeCheck', 'examples', 'applications']) assert.equal(lesson[field], undefined);
      } else {
        assert.ok(lesson.examples.length > 0, lesson.id);
        assert.equal(lesson.questions.length, 2, lesson.id);
      }
    }
  }
  assert.deepEqual(lessons.filter(lesson => lesson.intro && !units.some(unit => unit.lessons[0] === lesson)).map(lesson => lesson.id),
    ['read-a-behaviour-contract', 'read-the-build-and-runtime']);
  assert.ok(lessons.find(lesson => lesson.id === 'characterise-before-change').prerequisites.includes('read-a-behaviour-contract'));
  assert.ok(lessons.find(lesson => lesson.id === 'upgrade-the-java-runtime').prerequisites.includes('read-the-build-and-runtime'));

  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const [, destination] of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(ordered.has(destination), destination);
  assert.deepEqual(new Set(lessons.flatMap(lesson => lesson.lab ?? [])), new Set(Object.keys(course.labs)));
});

test('each scored assessment balances answer positions and points to review material', () => {
  const assessments = [course.capstone, ...units.map(unit => unit.assessment), ...lessons.flatMap(lesson => lesson.knowledgeCheck ?? [])];
  assert.equal(assessments.length, 8);
  for (const assessment of assessments) {
    const distribution = [0, 0, 0];
    for (const question of assessment.questions) {
      assert.ok(lessons.some(lesson => lesson.id === question.lessonId));
      assert.equal(new Set(question.choices).size, 3);
      assert.ok(question.explanation.length > 0);
      distribution[question.correct]++;
    }
    assert.deepEqual(distribution, Array(3).fill(assessment.questions.length / 3), assessment.id);
  }
});

test('the notice runner passes earlier and corrected fixtures and rejects a typed zero-to-default change', () => {
  const runner = fileURLToPath(new URL('../src/courses/software-modernization/cases/notice-check.mjs', import.meta.url));
  for (const mode of ['baseline', 'matching']) {
    const result = spawnSync(process.execPath, [runner, mode], { encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), mode + ': 0 mismatches in 10 fixtures');
  }
  const divergent = spawnSync(process.execPath, [runner, 'divergent'], { encoding: 'utf8' });
  assert.ifError(divergent.error);
  assert.equal(divergent.status, 1, divergent.stderr);
  assert.deepEqual(divergent.stdout.trim().split('\n'), [
    '{"noticeDays":0} expected 0 observed 7',
    'divergent: 1 mismatches in 10 fixtures',
  ]);
});

test('notice copy and late-writer comparisons hold, block and approve for different evidence', () => {
  const step = stepNoticeData;
  const compatible = state => step(state, 'select-writer', 'compatible');
  const expanded = step(initialNoticeData, 'expand');
  assert.ok(compareNoticeData(expanded.rows).every(row => row.status === 'Indeterminate'));
  assert.match(step(expanded, 'promote').message, /current comparison/);
  const comparedBeforeCopy = step(expanded, 'compare');
  assert.match(step(compatible(comparedBeforeCopy), 'promote').message, /integer value is missing/);
  const copied = step(expanded, 'copy');
  assert.deepEqual(step(copied, 'copy').rows, copied.rows);
  assert.equal(compareNoticeData(copied.rows)[0].status, 'Match');
  assert.match(step(step(copied, 'compare'), 'promote').message, /writer can still bypass/);
  const assumed = compatible(step(copied, 'compare'));
  assert.equal(assumed.compared, true);
  assert.equal(assumed.writerWitness, null);
  assert.match(step(assumed, 'promote').message, /observe a compatible writer edit/i);
  const stale = step(copied, 'edit');
  assert.equal(stale.rows.length, 3);
  assert.equal(stale.rows.filter(row => row.candidate !== null).length, 3);
  assert.deepEqual(compareNoticeData(stale.rows).find(row => row.key === 'R2'),
    { key: 'R2', earlier: '9', candidate: 7, status: 'Divergence' });
  assert.match(step(step(stale, 'compare'), 'promote').message, /fields differ/);
  const repaired = step(compatible(stale), 'edit');
  assert.match(repaired.writerWitness, /R2 → 11 days in both fields/);
  assert.match(step(repaired, 'promote').message, /current comparison/);
  const compared = step(repaired, 'compare');
  const reselected = compatible(step(compared, 'select-writer', 'earlier'));
  assert.equal(reselected.compared, true);
  assert.match(step(reselected, 'promote').message, /observe a compatible writer edit/i);
  const promoted = step(compared, 'promote');
  assert.equal(promoted.phase, 'Candidate reads');
  assert.equal(promoted.rows[1].candidate, 11);
  assert.equal(step(promoted, 'edit'), promoted);

  const firstCompatibleEdit = step(compatible(copied), 'edit');
  const oldOnlyEdit = step(step(firstCompatibleEdit, 'select-writer', 'earlier'), 'edit');
  assert.deepEqual(oldOnlyEdit.rows[1], { key: 'R2', earlier: '11', candidate: 9 });
  assert.deepEqual(step(compatible(oldOnlyEdit), 'edit').rows[1], { key: 'R2', earlier: '13', candidate: 13 });
});

test('cutover comparison binds the model share to the accepted phase', () => {
  const change = changeCutoverEvidence;
  const record = recordCutoverWindow;
  const observe = (state, observation) => record(change(state, 'observation', observation));
  const shadow = advanceCutover(initialCutover);
  assert.equal(phases[shadow.phase].share, 0);
  assert.equal(compareCutover(shadow)[1].observed, null);
  assert.match(advanceCutover(shadow).message, /record the shadow window/i);
  assert.equal(compareCutover(record(shadow))[1].observed, '12.34');
  const notice = record(advanceCutover(change(initialCutover, 'caseId', 'notice')));
  assert.equal(compareCutover(notice)[1].observed, '7 days');
  assert.equal(advanceCutover(record(shadow)).decision, 'Promotion blocked');
  assert.match(advanceCutover(observe(shadow, 'missing')).message, /no usable observation/);
  const shadowMatch = observe(shadow, 'matching');
  const unresolvedOverlap = change(shadowMatch, 'overlap', false);
  assert.match(advanceCutover(unresolvedOverlap).message, /record the shadow window/i);
  assert.equal(advanceCutover(record(unresolvedOverlap)).decision, 'Promotion blocked');
  const canary = advanceCutover(shadowMatch);
  assert.equal(phases[canary.phase].share, 10);
  assert.equal(canary.evidence.observation, 'missing');
  const unrecorded = advanceCutover(change(canary, 'observation', 'matching'));
  assert.match(unrecorded.message, /record the candidate cohort window/i);
  assert.equal(phases[unrecorded.phase].share, 10);
  const divergent = advanceCutover(observe(canary, 'divergent'));
  assert.equal(divergent.decision, 'Promotion blocked');
  assert.equal(phases[divergent.phase].share, 10);
  assert.equal(rollBackCutover(change(canary, 'earlierCompatible', false)).decision, 'Rollback blocked');
  const rolledBack = rollBackCutover(canary);
  assert.equal(phases[rolledBack.phase].share, 0);
  assert.match(advanceCutover(rolledBack).message, /record the shadow window/i);
  const cutover = advanceCutover(observe(canary, 'matching'));
  assert.equal(phases[cutover.phase].share, 100);
  assert.deepEqual(Object.keys(cutover.windows), ['Shadow window', 'Candidate cohort window']);
  assert.equal(advanceCutover(cutover).decision, 'Retirement held');
  const retired = advanceCutover(change(cutover, 'retirementReady', true));
  assert.equal(retired.decision, 'Retirement approved');
  assert.equal(advanceCutover(retired), retired);
  assert.equal(rollBackCutover(retired).decision, 'Rollback blocked');
});
