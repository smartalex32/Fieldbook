import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { catalogIndex } from '../shared/catalog-index.ts';
import { importProgress, learningOperation } from '../shared/contracts/learning.ts';
import { pathWrite } from '../shared/contracts/paths.ts';
import { projectCatalog } from '../scripts/build-catalog-index.mjs';
import { catalog } from '../src/courses.js';

test('the generated platform index matches the published curriculum and its scoring keys', async () => {
  const raw = await readFile(new URL('../shared/generated/catalog-index.json', import.meta.url), 'utf8');
  const generated = catalogIndex.parse(JSON.parse(raw));
  assert.deepEqual(generated, projectCatalog(catalog));
  assert.deepEqual(generated.courses.map(course => course.id), catalog.courses.map(course => course.id));
  const expected = catalog.coursesById.get('ai-ml');
  const indexed = generated.courses.find(course => course.id === expected.id);
  assert.deepEqual(indexed.lessonIds, expected.lessons.map(lesson => lesson.id));
  const assessment = expected.assessments.values().next().value;
  assert.deepEqual(
    indexed.assessments.find(item => item.id === assessment.id).questions.map(question => question.correct),
    assessment.questions.map(question => question.correct),
  );
});

test('the platform preserves published course, lesson and assessment identifiers', async () => {
  const published = JSON.parse(await readFile(new URL('./fixtures/published-catalog-ids.json', import.meta.url), 'utf8'));
  for (const [courseId, ids] of Object.entries(published)) {
    const course = catalog.coursesById.get(courseId);
    assert.ok(course, 'Missing published course ' + courseId);
    for (const lessonId of ids.lessons) assert.ok(course.lessonsById.has(lessonId), `Missing published lesson ${courseId}/${lessonId}`);
    for (const assessmentId of ids.assessments) assert.ok(course.assessments.has(assessmentId), `Missing published assessment ${courseId}/${assessmentId}`);
  }
});

test('learning writes require an explicit epoch and reject request-level ownership fields', () => {
  const operation = {
    type: 'lesson.set', opId: '7030dc55-e908-4cd7-8336-6adb35f33132',
    occurredAt: '2026-12-04T00:00:00Z', courseId: 'radar', lessonId: 'pulse',
    epoch: 0, completed: false,
  };
  assert.deepEqual(learningOperation.parse(operation), operation);
  assert.equal(learningOperation.safeParse({ ...operation, epoch: undefined }).success, false);
  assert.equal(learningOperation.safeParse({ ...operation, userId: 'another-learner' }).success, false);
});

test('portable imports carry an observed epoch and reject scores above the question count', () => {
  const progress = {
    format: 'fieldbook-progress', version: 1, exportedAt: '2026-12-04T00:00:00Z',
    completion: { radar: ['pulse'] }, resume: {}, latestScores: {},
  };
  assert.equal(importProgress.safeParse({ progress, epochs: { radar: 0 } }).success, true);
  assert.equal(importProgress.safeParse({ progress }).success, false);
  const latestScores = { radar: { practice: { correct: 3, total: 2, revision: 1 } } };
  assert.equal(importProgress.safeParse({ progress: { ...progress, latestScores }, epochs: { radar: 0 } }).success, false);
});

test('draft paths can be empty and reject duplicate course IDs', () => {
  const draft = { slug: 'study-radar', name: 'Study radar', description: '', courseIds: [] };
  assert.deepEqual(pathWrite.parse(draft), draft);
  assert.equal(pathWrite.safeParse({ ...draft, courseIds: ['radar', 'radar'] }).success, false);
});
