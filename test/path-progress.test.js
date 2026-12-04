import assert from 'node:assert/strict';
import test from 'node:test';
import { loadPathSeeds } from '../server/cli/seed-paths.ts';
import { continueLearning, courseProgressById, pathProgress } from '../shared/learning/progress.ts';
import { recommend } from '../shared/learning/recommend.ts';
import { projectCatalog } from '../scripts/build-catalog-index.mjs';
import { catalog } from '../src/courses.js';

const at = '2026-12-04T00:00:00Z';
const complete = (...ids) => ({ epoch: 0, completed: ids.map(lessonId => ({ lessonId, at })), latest: {} });
const course = (id, overrides = {}) => ({
  id, title: id, discipline: 'sensors', difficulty: 'Foundations', minutes: 30, summary: '',
  lessonIds: ['one', 'two'], prerequisiteCourseIds: [], assessments: [], ...overrides,
});

test('seed paths use distinct keys, slugs and courses in the published catalog', async () => {
  const seeds = await loadPathSeeds();
  assert.equal(seeds.length, 5);
  const ids = new Set(projectCatalog(catalog).courses.map(item => item.id));
  for (const seed of seeds) {
    assert.ok(seed.courseIds.length >= 2);
    for (const id of seed.courseIds) assert.ok(ids.has(id), `${seed.seedKey}: ${id}`);
  }
});

test('course and path progress use only current lessons and available courses', () => {
  const index = { courses: [course('radar'), course('rf'), course('empty'), course('constructor')] };
  const state = { courses: {
    radar: complete('one', 'two', 'removed'),
    rf: { ...complete('one', 'one'), lastLessonId: 'removed' },
    empty: complete('removed'),
  } };
  const progress = courseProgressById(index, state);
  assert.equal(progress.get('radar').status, 'completed');
  assert.equal(progress.get('radar').completedCount, 2);
  assert.equal(progress.get('rf').status, 'in_progress');
  assert.equal(progress.get('rf').resumeLessonId, 'two');
  assert.equal(progress.get('empty').status, 'not_started');
  assert.equal(progress.get('constructor').status, 'not_started');

  const first = pathProgress({ courseIds: ['radar', 'removed', 'rf', 'empty'] }, progress);
  assert.equal(first.completedCount, 1);
  assert.equal(first.availableCount, 3);
  assert.equal(first.nextCourseId, 'rf');
  const reordered = pathProgress({ courseIds: ['empty', 'radar', 'rf'] }, progress);
  assert.equal(reordered.completedCount, 1);
  assert.equal(reordered.nextCourseId, 'empty');
  const unavailable = pathProgress({ courseIds: ['removed'] }, progress);
  assert.equal(unavailable.availableCount, 0);
  assert.equal(unavailable.nextCourseId, undefined);

  const later = courseProgressById(index, { courses: { ...state.courses, rf: complete('one', 'two') } });
  assert.equal(pathProgress({ courseIds: ['radar', 'rf'] }, later).nextCourseId, undefined);
  assert.equal(pathProgress({ courseIds: ['rf', 'empty'] }, later).completedCount, 1);
});

test('continue learning selects unfinished courses with activity and resumes valid incomplete lessons', () => {
  const index = { courses: ['older', 'recent', 'new', 'done'].map(id => course(id)) };
  const state = { courses: {
    recent: { ...complete(), lastLessonId: 'two', lastActivityAt: '2026-12-04T01:00:00+00:00' },
    older: complete('one'),
    done: complete('one', 'two'),
  } };
  assert.deepEqual(continueLearning(index, state).map(item => [item.courseId, item.resumeLessonId]), [
    ['recent', 'two'], ['older', 'two'],
  ]);
});

test('recommendations explain bounded graph matches and break ties deterministically', () => {
  const courses = [
    course('goal', { title: 'Goal', difficulty: 'Advanced', prerequisiteCourseIds: ['top', 'missing'] }),
    course('top', { title: 'Top', difficulty: 'Applied', prerequisiteCourseIds: ['base-a', 'base-b', 'base-c', 'goal', 'middle'] }),
    course('middle', { title: 'Middle', discipline: 'software', prerequisiteCourseIds: ['far', 'top'] }),
    course('far', { title: 'Same', discipline: 'software' }),
    course('also-far', { title: 'Same', discipline: 'software' }),
    ...['base-a', 'base-b', 'base-c'].map(id => course(id)),
  ];
  const input = {
    index: { courses },
    snapshot: { courses: { 'base-a': complete('one', 'two'), 'base-b': complete('one', 'two'), 'base-c': complete('one', 'two') } },
    preferences: { interests: ['sensors'], experienceLevel: null, goals: ['goal', 'goal'] },
    paths: [
      { id: 'current', name: 'Current', courseIds: ['base-a', 'middle', 'removed'] },
      { id: 'saved', name: 'Saved', courseIds: ['goal'] },
      { id: 'done', name: 'Done', courseIds: ['base-a'] },
      { id: 'empty', name: 'Empty', courseIds: ['removed'] },
    ],
    savedPathIds: ['saved'],
  };
  const result = recommend(input);
  assert.deepEqual(result.courses.map(({ id, score }) => [id, score]), [
    ['top', 11], ['goal', 3], ['middle', 2], ['also-far', 0], ['far', 0],
  ]);
  assert.deepEqual(result.courses[0].reasons, [
    { code: 'interest_match', params: { discipline: 'sensors' } },
    { code: 'level_fit', params: { difficulty: 'Applied' } },
    { code: 'builds_on', params: { courseId: 'base-a' } },
    { code: 'builds_on', params: { courseId: 'base-b' } },
    { code: 'prepares_for_goal', params: { goalId: 'goal' } },
  ]);
  assert.deepEqual(result.paths, [{
    id: 'current', score: 2.5, reasons: [
      { code: 'interest_match', params: { matchingCount: 1, availableCount: 2 } },
      { code: 'partially_complete', params: { completedCount: 1, availableCount: 2 } },
    ],
  }]);
  assert.deepEqual(recommend({ ...input, index: { courses: [...courses].reverse() } }), result);
});
