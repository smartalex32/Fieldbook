import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import course from '../src/courses/software-modernization/course.js';
import { advanceCutover, compareCutover, initialCutover, initialEvidence, phases, rollBackCutover } from '../src/courses/software-modernization/labs/cutover.js';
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
  const step = (state, action, writer = 'earlier') => stepNoticeData(state, action, writer);
  const expanded = step(initialNoticeData, 'expand');
  assert.ok(compareNoticeData(expanded.rows).every(row => row.status === 'Indeterminate'));
  assert.match(step(expanded, 'promote').message, /current comparison/);
  const comparedBeforeCopy = step(expanded, 'compare');
  assert.match(step(comparedBeforeCopy, 'promote', 'compatible').message, /integer value is missing/);
  const copied = step(expanded, 'copy');
  assert.deepEqual(step(copied, 'copy').rows, copied.rows);
  assert.equal(compareNoticeData(copied.rows)[0].status, 'Match');
  assert.match(step(step(copied, 'compare'), 'promote').message, /writer can still bypass/);
  const stale = step(copied, 'edit');
  assert.equal(stale.rows.length, 3);
  assert.equal(stale.rows.filter(row => row.candidate !== null).length, 3);
  assert.deepEqual(compareNoticeData(stale.rows).find(row => row.key === 'R2'),
    { key: 'R2', earlier: '9', candidate: 7, status: 'Divergence' });
  assert.match(step(step(stale, 'compare'), 'promote').message, /fields differ/);
  const repaired = step(stale, 'edit', 'compatible');
  assert.equal(step(repaired, 'promote', 'compatible').phase, 'Expanded');
  const promoted = step(step(repaired, 'compare'), 'promote', 'compatible');
  assert.equal(promoted.phase, 'Candidate reads');
  assert.equal(promoted.rows[1].candidate, 9);
  assert.equal(step(promoted, 'edit'), promoted);
});

test('cutover comparison binds the model share to the accepted phase', () => {
  const choose = (fields = {}) => ({ ...initialEvidence, ...fields });
  const matching = choose({ observation: 'matching' });
  const shadow = advanceCutover(initialCutover, initialEvidence);
  assert.equal(phases[shadow.phase].share, 0);
  assert.equal(compareCutover(shadow.phase, choose({ caseId: 'fee' }))[1].observed, '12.34');
  assert.equal(compareCutover(shadow.phase, choose({ caseId: 'notice' }))[1].observed, '7 days');
  assert.equal(advanceCutover(shadow, initialEvidence).decision, 'Promotion blocked');
  assert.equal(advanceCutover(shadow, choose({ observation: 'missing' })).decision, 'Promotion held');
  assert.equal(advanceCutover(shadow, { ...matching, overlap: false }).phase, 1);
  const canary = advanceCutover(shadow, matching);
  assert.equal(phases[canary.phase].share, 10);
  assert.equal(phases[advanceCutover(canary, initialEvidence).phase].share, 10);
  assert.equal(rollBackCutover(canary, { earlierReadable: false }).decision, 'Rollback blocked');
  assert.equal(phases[rollBackCutover(canary, matching).phase].share, 0);
  const cutover = advanceCutover(canary, matching);
  assert.equal(phases[cutover.phase].share, 100);
  assert.equal(advanceCutover(cutover, matching).decision, 'Retirement held');
  const retired = advanceCutover(cutover, { ...matching, retirementReady: true });
  assert.equal(retired.decision, 'Retirement approved');
  assert.equal(advanceCutover(retired, matching), retired);
  assert.equal(rollBackCutover(retired, matching).decision, 'Rollback blocked');
});
