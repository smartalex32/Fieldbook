import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import { diagrams } from '../src/courses/spacecraft-systems-engineering/content/diagrams.js';
import spacecraft from '../src/courses/spacecraft-systems-engineering/course.js';

const planPath = new URL('../docs/spacecraft-systems-engineering-course-plan.md', import.meta.url);
const plan = readFileSync(planPath, 'utf8');
const catalog = createCatalog([...definitions.filter(course => course.id !== spacecraft.id), spacecraft]);
const course = catalog.coursesById.get(spacecraft.id);
const units = course.curriculum.flatMap(group => group.units);

test('spacecraft curriculum follows the plan and every first practice names its opening', () => {
  const outline = plan.slice(plan.indexOf('## Outline'), plan.indexOf('## Labs'));
  const plannedIds = [...outline.matchAll(/^\d+\. `([a-z0-9-]+)`/gm)].map(match => match[1]);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), plannedIds);
  assert.equal(units.length, 12);
  const history = new Set();
  for (const unit of units) {
    const [opening, firstPractice] = unit.lessons;
    assert.equal(opening.intro, true, unit.id);
    assert.ok(firstPractice.prerequisites.includes(opening.id), firstPractice.id);
    for (const lesson of unit.lessons) {
      for (const id of lesson.prerequisites ?? []) assert.ok(history.has(id), lesson.id + ' → ' + id);
      assert.ok(lesson.sources.length > 0, lesson.id);
      if (!lesson.intro) assert.ok(lesson.questions.length && lesson.examples.length && lesson.knowledgeCheck, lesson.id);
      history.add(lesson.id);
    }
    assert.ok(unit.assessment.questions.length >= 3, unit.id);
    for (const question of unit.assessment.questions) {
      assert.ok(unit.lessons.some(lesson => lesson.id === question.lessonId), question.id);
    }
  }
  assert.equal(course.capstone.questions.length, 5);
  assert.ok(course.capstone.task && course.capstone.criteria.length >= 5);
  assert.equal(course.overview.minutes, course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 90 + 6 * units.length));
});

test('spacecraft coverage, refreshers and media resolve from the isolated course module', () => {
  const coverage = plan.slice(plan.indexOf('## Coverage map'), plan.indexOf('## Outline'));
  for (const match of coverage.matchAll(/`([a-z0-9-]+)`/g)) assert.ok(course.lessonsById.has(match[1]), match[1]);
  const overviewLinks = course.overview.prerequisites.filter(item => item.courseId);
  assert.equal(overviewLinks.length, 4);
  for (const { courseId, lessonId } of overviewLinks) assert.ok(catalog.coursesById.get(courseId)?.lessonsById.has(lessonId), lessonId);
  for (const match of plan.matchAll(/#course\/([a-z0-9-]+)\/([a-z0-9-]+)/g)) {
    const destination = catalog.coursesById.get(match[1]);
    assert.ok(match[2] === 'overview' ? destination : destination?.lessonsById.has(match[2]), match[0]);
  }
  assert.deepEqual(new Set(course.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])), new Set(Object.keys(course.labs)));
  const figures = plan.slice(plan.indexOf('## Static figures'), plan.indexOf('## Technical verification register'));
  const plannedFigures = [...figures.matchAll(/^\| `([a-z0-9-]+)`/gm)].map(match => match[1]);
  const visualPlan = readFileSync(new URL('../docs/spacecraft-systems-engineering-visual-plan.md', import.meta.url), 'utf8');
  const planned = [...visualPlan.matchAll(/^- (?:Keep|Add) `([a-z0-9-]+)` after “([^”]+)”/gm)];
  const placements = course.lessons.flatMap(lesson => lesson.concepts.flatMap(({ title }) => [
    ...(lesson.figureAfter === title ? [lesson.figureId ?? lesson.id] : []),
    ...[lesson.conceptFigures?.[title] ?? []].flat(),
  ].map(id => [id, title])));
  for (const id of plannedFigures) assert.ok(placements.some(([key]) => key === id), id);
  // Reviewed additions to the original sequence, including a separate mechanical alignment check.
  const additions = new Map([
    ['fourth-power', ['earth-view', 'Separate the environmental inputs']],
    ['wheel-limit', ['magnetic-torque', 'Exchange momentum with the environment']],
    ['radio-spread', ['link-ledger', 'Include receiver noise']],
    ['sweep-peak', ['thermal-tests', 'Separate operation in vacuum from model correlation']],
  ]);
  const expected = planned.flatMap(([, id, title]) => [
    [id, id === 'alignment-shift' ? 'Check the aim after vibration' : title],
    ...(additions.has(id) ? [additions.get(id)] : []),
  ]);
  assert.deepEqual(placements, expected);
  assert.deepEqual(Object.keys(diagrams), placements.map(([id]) => id));
  assert.equal(placements.length, 123);
  assert.equal(course.lessons.filter(lesson => lesson.lab).length, 26);
  for (const lesson of course.lessons) {
    assert.ok(lesson.illustration);
    assert.ok(lesson.intro || lesson.intuition, lesson.id);
  }
  for (const component of [course.Illustration, course.Sources, ...Object.values(course.labs).map(lab => lab.Component)]) {
    assert.equal(component.$$typeof, Symbol.for('react.lazy'));
  }
});
