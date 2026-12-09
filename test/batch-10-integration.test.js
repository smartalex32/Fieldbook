import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

const domains = {
  'algorithms-data-structures': 'software-development',
  'communications-engineering': 'electromagnetics-photonics',
  'computational-geometry': 'applied-mathematics',
  'environmental-modeling': 'energy',
  'game-simulation-engine-architecture': 'software-development',
};

function checkPreparation(course, route) {
  const resolved = catalog.resolveRoute(route);
  assert.ok(['lesson', 'overview', 'reference', 'sources'].includes(resolved.page), course.id + ' links to ' + route);
  return resolved.course;
}

for (const [id, domain] of Object.entries(domains)) {
  test(id + ' registers complete, navigable curriculum, preparation, assessments and labs', async () => {
    const course = catalog.coursesById.get(id);
    assert.ok(course, 'Registered course');
    assert.equal(catalog.domainOf(course).id, domain);
    assert.equal(catalog.resolveRoute(courseHref(course)).lesson, course.lessons[0]);
    for (const page of ['overview', 'reference', 'sources']) {
      assert.equal(catalog.resolveRoute(courseHref(course) + '/' + page).page, page);
    }
    assert.ok(course.overview.prerequisites.some(link => link.courseId && link.lessonId), 'Point to published preparation');
    assert.ok(course.reference.sheet.length && course.glossary.length && course.Illustration);
    assert.ok(course.capstone.task && course.capstone.criteria.length > 0 && course.capstone.questions.length > 0);
    const usedLabs = new Set();
    const plan = await readFile(new URL('../docs/' + id + '-course-plan.md', import.meta.url), 'utf8');
    const earlierLessons = new Set();
    for (const lesson of course.lessons) {
      assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson, lesson);
      assert.ok(plan.includes(lesson.id), 'Planned lesson ' + lesson.id);
      assert.ok(lesson.sources?.length, lesson.id + ' references');
      const { group, unit, ...content } = lesson;
      for (const [route] of JSON.stringify(content).matchAll(/#course\/[a-z0-9-]+\/[a-z0-9-]+/g)) {
        checkPreparation(course, route);
      }
      for (const prerequisite of lesson.prerequisites ?? []) {
        assert.ok(earlierLessons.has(prerequisite), lesson.id + ' follows ' + prerequisite);
      }
      if (!lesson.intro) {
        assert.ok(lesson.questions.length, lesson.id + ' worked practice');
      }
      if (lesson.lab) {
        assert.ok(lesson.labPrompt, lesson.id + ' experiment directions');
        usedLabs.add(lesson.lab);
      }
      earlierLessons.add(lesson.id);
    }
    assert.ok(usedLabs.size > 0);
    assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));

    const units = course.curriculum.flatMap(group => group.units);
    for (const unit of units) {
      const [intro] = unit.lessons;
      const firstPractice = unit.lessons.find(lesson => !lesson.intro);
      assert.ok(intro.intro && intro.concepts.length >= 2 && intro.minutes > 0, unit.id + ' orientation');
      assert.equal(intro.questions.length, 0, intro.id);
      assert.ok(!intro.lab && !intro.knowledgeCheck, intro.id);
      assert.ok(firstPractice?.prerequisites?.includes(intro.id), unit.id + ' links its first practice to the unit introduction');
      assert.ok(unit.assessment?.questions.length, unit.id + ' cumulative assessment');
    }
    for (const assessment of course.assessments.values()) {
      if (assessment.scope !== 'Knowledge check') {
        assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment, assessment);
      }
    }
  });
}

test('Batch 10 overview prerequisites resolve and introduce no cycle', () => {
  for (const id of Object.keys(domains)) {
    const visited = new Set([id]);
    function visit(course) {
      for (const { courseId, lessonId } of course.overview?.prerequisites ?? []) {
        if (!courseId) continue;
        const target = checkPreparation(course, '#course/' + courseId + '/' + (lessonId ?? 'overview'));
        assert.notEqual(target.id, id, course.id + ' points back to ' + id);
        if (visited.has(target.id)) continue;
        visited.add(target.id);
        visit(target);
      }
    }
    visit(catalog.coursesById.get(id));
  }
});
