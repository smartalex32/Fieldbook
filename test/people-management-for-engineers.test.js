import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import course from '../src/courses/people-management-for-engineers/course.js';
import { createCatalog } from '../src/catalog.js';
import { catalog, definitions } from '../src/courses.js';
import { feedbackCase } from '../src/courses/people-management-for-engineers/labs/feedback-model.js';
import { workloadCase } from '../src/courses/people-management-for-engineers/labs/workload-model.js';

const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const plan = readFileSync(new URL('../docs/people-management-for-engineers-course-plan.md', import.meta.url), 'utf8');
const outline = plan.split('## Outline')[1].split('## Labs')[0];

test('the management sequence matches the plan and introduces each unit before practice', () => {
  const plannedIds = [...outline.matchAll(/^\|[^|`]*\| `([^\x60]+)` · /gm)].map(match => match[1]);
  assert.deepEqual(plannedIds, lessons.map(lesson => lesson.id));
  const earlier = new Set();
  for (const unit of units) {
    const [intro, firstPractice] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    for (const field of ['examples', 'lab', 'applications', 'knowledgeCheck']) assert.equal(intro[field], undefined);
    assert.ok(firstPractice.prerequisites.includes(intro.id));
    for (const lesson of unit.lessons) {
      assert.ok((lesson.prerequisites ?? []).every(id => earlier.has(id)), lesson.id);
      assert.ok(lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id);
      earlier.add(lesson.id);
    }
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const [, id] of coverage.matchAll(/`([a-z0-9-]+)`/g)) assert.ok(earlier.has(id), id);
  assert.equal(course.overview.minutes, lessons.reduce((total, lesson) => total + lesson.minutes, 0) + units.length * 5 + 35);
});

test('the optional published refreshers and fresh capstone entry all resolve', () => {
  assert.deepEqual(course.overview.prerequisites.filter(item => item.courseId).map(item => item.courseId + '/' + item.lessonId), [
    'technical-writing-communication/constructive-review',
    'engineering-process-cmmi/assign-process-ownership',
  ]);
  for (const { courseId, lessonId } of course.overview.prerequisites.filter(item => item.courseId)) {
    assert.ok(catalog.coursesById.get(courseId)?.lessonsById.has(lessonId));
  }
  const courseCatalog = catalog.coursesById.has(course.id) ? catalog : createCatalog([...definitions, course]);
  const routes = [...course.capstone.task.matchAll(/\]\(#course\/people-management-for-engineers\/([\w-]+)\)/g)].map(match => match[1]);
  assert.equal(routes.length, 5);
  for (const id of routes) assert.equal(courseCatalog.resolveRoute('#course/' + course.id + '/' + id).lesson?.id, id);
  const packet = lessons.find(lesson => lesson.id === 'reconcile-a-people-decision');
  for (const id of ['E1', 'E2', 'E3', 'E4']) assert.ok(packet.examples.some(example => example.title.startsWith(id + ' ·')));
});

test('changing the feedback wording and receiving an alternate record affect different parts of the case', () => {
  const initial = feedbackCase('assumption', false);
  const revisedOpening = feedbackCase('observation', false);
  assert.equal(revisedOpening.evidence, initial.evidence);
  assert.equal(revisedOpening.nextStep, initial.nextStep);
  assert.notEqual(revisedOpening.wordingCheck, initial.wordingCheck);
  assert.match(initial.nextStep, /Keep verification open/);

  const alternate = feedbackCase('observation', true);
  assert.equal(alternate.opening, revisedOpening.opening);
  assert.match(alternate.evidence, /approved before the day-5 review/);
  assert.match(alternate.nextStep, /approved alternate satisfied verification/);
  assert.notEqual(alternate.revisit, initial.revisit);
  assert.throws(() => feedbackCase('prototype', false), RangeError);
});

test('the workload case retains protected work across the baseline, exact fit and remaining shortage', () => {
  assert.deepEqual(workloadCase(0, false), { dashboard: 6, demand: 28, headroom: 0, shortage: 4 });
  assert.deepEqual(workloadCase(0, true), { dashboard: 0, demand: 22, headroom: 2, shortage: 0 });
  assert.deepEqual(workloadCase(2, true), { dashboard: 0, demand: 24, headroom: 0, shortage: 0 });
  assert.deepEqual(workloadCase(4, true), { dashboard: 0, demand: 26, headroom: 0, shortage: 2 });
  assert.deepEqual(workloadCase(8, false), { dashboard: 6, demand: 36, headroom: 0, shortage: 12 });
  for (const invalid of [-1, 9, 0.5, NaN, 2.2]) assert.throws(() => workloadCase(invalid, true), RangeError);
});
