import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import { createGuestStore } from '../src/learning-store/guest.js';
import course from '../src/courses/space-mission-operations-ground-systems/course.js';

const plan = readFileSync(new URL('../docs/space-mission-operations-ground-systems-course-plan.md', import.meta.url), 'utf8');
const outline = plan.split('## Outline\n')[1].split('## Labs\n')[0];
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const lessonIds = new Set(lessons.map(lesson => lesson.id));
const definitionsWithCourse = [...definitions.filter(item => item.id !== course.id), course];
const catalog = createCatalog(definitionsWithCourse);

test('Larkspur course follows the approved syllabus in order and accounts for study time', () => {
  assert.equal(course.id, 'space-mission-operations-ground-systems');
  assert.equal(course.curriculum.length, 5);
  assert.equal(units.length, 11);
  assert.equal(lessons.length, 45);
  const plannedLessons = [...outline.matchAll(/^\| `([\w-]+)` — /gm)].map(match => match[1]);
  const plannedUnits = [...outline.matchAll(/^#### Unit `([\w-]+)`/gm)].map(match => match[1]);
  assert.deepEqual(units.map(unit => unit.id), plannedUnits);
  assert.deepEqual([...lessonIds], plannedLessons);
  const coverage = plan.split('## Coverage map\n')[1].split('## Outline\n')[0];
  for (const row of coverage.split('\n').filter(line => line.startsWith('| '))) {
    for (const match of row.split('|')[3].matchAll(/`([\w-]+)`/g)) assert.ok(lessonIds.has(match[1]), match[1]);
  }
  for (const unit of units) {
    const [opening, ...practice] = unit.lessons;
    assert.ok(opening.intro);
    assert.deepEqual(opening.questions, []);
    assert.equal(opening.knowledgeCheck, undefined);
    assert.equal(opening.lab, undefined);
    const seen = new Set([opening.id]);
    for (const lesson of practice) {
      assert.ok(!lesson.intro);
      assert.ok(lesson.prerequisites.length && lesson.prerequisites.every(id => seen.has(id)), lesson.id);
      seen.add(lesson.id);
      assert.ok(lesson.concepts.length >= 3 && lesson.examples.length >= 1, lesson.id);
      assert.ok(lesson.questions.length >= 2 && lesson.questions.length <= 4, lesson.id);
      assert.equal(lesson.knowledgeCheck.questions.length, 1);
      assert.ok(lesson.outcome?.trim(), lesson.id);
      assert.notEqual(lesson.outcome, lesson.summary, lesson.id);
    }
    assert.deepEqual(unit.assessment.questions.map(question => question.lessonId), practice.map(lesson => lesson.id));
  }
  assert.equal(course.overview.minutes, lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 5 * units.length + 90);
});

test('Larkspur assessments and published preparation resolve alongside the catalog', () => {
  const indexed = catalog.coursesById.get(course.id);
  assert.equal(indexed.assessments.size, 46);
  for (const assessment of indexed.assessments.values()) {
    for (const entry of assessment.questions) assert.ok(lessonIds.has(entry.lessonId), entry.id);
  }
  assert.equal(course.capstone.questions.length, 4);
  assert.equal(course.capstone.criteria.length, 6);
  for (const item of course.overview.prerequisites.filter(item => item.courseId)) {
    const target = catalog.coursesById.get(item.courseId);
    assert.ok(target, item.label);
    if (item.lessonId) assert.ok(target.lessonsById.has(item.lessonId), item.label);
  }
  const related = ['spacecraft-systems-engineering', 'space-environment-space-weather'];
  const reading = course.reference.sheet.find(entry => entry.title === 'Further study');
  for (const id of related) {
    assert.ok(reading.text.includes('#course/' + id + '/overview'));
    assert.ok(!course.overview.prerequisites.some(item => item.courseId === id));
  }
  for (const lesson of lessons) {
    for (const match of (lesson.relevance ?? '').matchAll(/\(#course\/([\w-]+)\/([\w-]+)\)/g)) {
      assert.ok(catalog.coursesById.get(match[1]).lessons.some(link => link.id === match[2]), lesson.id);
    }
    assert.ok(lesson.sources.length > 0 && lesson.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
  }
});

test('revised choice indexes invalidate prior scores and retain lesson completion', () => {
  const entries = new Map();
  const storage = { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
  const saved = createGuestStore(storage, catalog);
  const indexed = catalog.coursesById.get(course.id);
  const lessonId = 'station-scheduling';
  const assessment = indexed.lessonsById.get(lessonId).knowledgeCheck;
  assert.ok([...indexed.assessments.values()].every(assessment => assessment.revision === 2));
  saved.setComplete(course.id, lessonId, true);
  saved.visit(course.id, lessonId);
  saved.saveScore(course.id, assessment.id, { correct: 1, total: 1, revision: 1 });
  const reloaded = createGuestStore(storage, catalog).getSnapshot();
  assert.deepEqual(reloaded.progress[course.id], [lessonId]);
  assert.deepEqual(reloaded.records[course.id], { lastLesson: lessonId, scores: {} });
});

test('course media follows the outline and lazy-loads away from the catalog', () => {
  const labLessons = lessons.filter(lesson => lesson.lab);
  assert.equal(labLessons.length, 20);
  assert.deepEqual(new Set(Object.keys(course.labs)), new Set(labLessons.map(lesson => lesson.lab)));
  for (const lesson of labLessons) {
    assert.ok(Object.keys(lesson.labOptions).length && lesson.labPrompt && lesson.labModelNote, lesson.id);
    assert.equal(course.labs[lesson.lab].Component.$$typeof, Symbol.for('react.lazy'));
  }
  assert.equal(lessons.filter(lesson => lesson.illustration).length, 45);
  assert.equal(course.Illustration.$$typeof, Symbol.for('react.lazy'));
  assert.equal(course.Sources.$$typeof, Symbol.for('react.lazy'));
});

test('all planned drawings and the review additions follow the concepts named in the visual plan', () => {
  const document = readFileSync(new URL('../docs/space-mission-operations-ground-systems-visual-plan.md', import.meta.url), 'utf8');
  const sections = document.split(/^### \d+\. /m).slice(1);
  assert.equal(sections.length, lessons.length);
  const ids = new Set();
  for (const [i, lesson] of lessons.entries()) {
    const expected = [...sections[i].matchAll(/^- (?:Replace|Add) `([\w-]+)` after “(.+?)”\. /gm)]
      .map(([, id, after]) => [after, id]);
    if (lesson.id === 'link-during-a-pass') expected.splice(1, 0, ['Keep the decibel ledger', 'link-ledger']);
    if (lesson.id === 'end-of-life-operations') expected.splice(1, 0, ['Work from the approved disposal plan', 'disposal-orbits']);
    const positions = [[lesson.figureAfter, lesson.figureId], ...Object.entries(lesson.conceptFigures)];
    assert.deepEqual(positions, expected, lesson.id);
    for (const [after, id] of positions) {
      assert.ok(lesson.concepts.some(section => section.title === after), after);
      ids.add(id);
    }
  }
  assert.equal(ids.size, 95);
});
