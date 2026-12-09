import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

const added = {
  'antenna-microwave-engineering': 'electromagnetics-photonics',
  'computer-architecture': 'computer-systems-networking',
  'digital-image-signal-compression': 'signal-processing-sensing',
  'engineering-economics': 'technical-leadership',
  'engineering-ethics': 'technical-leadership',
  'engineering-process-cmmi': 'systems-lifecycle',
  'kubernetes-orchestration': 'cloud-devops',
  'mechanical-engineering-materials-science': 'physics-materials',
  'people-management-for-engineers': 'technical-leadership',
  'programming-languages-compiler-engineering': 'software-development',
  'risk-management-decision-analysis': 'systems-lifecycle',
  'root-cause-analysis': 'systems-lifecycle',
  'software-modernization': 'software-development',
  'technical-leadership': 'technical-leadership',
  'technical-project-management': 'technical-leadership',
  'technical-writing-communication': 'technical-leadership',
};

function destination(route) {
  const resolved = catalog.resolveRoute(route);
  assert.ok(['lesson', 'overview', 'reference', 'sources', 'assessment'].includes(resolved.page), route);
  return resolved;
}

for (const [id, domain] of Object.entries(added)) {
  test(id + ' has published preparation, ordered lessons and a reachable review', async () => {
    const course = catalog.coursesById.get(id);
    assert.ok(course, `Registered ${id}`);
    assert.equal(catalog.domainOf(course).id, domain);
    assert.equal(destination(courseHref(course)).lesson, course.lessons[0]);
    for (const page of ['overview', 'reference', 'sources']) {
      assert.equal(destination(courseHref(course) + '/' + page).page, page);
    }
    const optionalLessons = course.overview.prerequisites.filter(link => link.courseId && link.lessonId);
    assert.ok(optionalLessons.length);
    const preparationRoutes = new Set();
    for (const { courseId, lessonId } of optionalLessons) {
      const route = `#course/${courseId}/${lessonId}`;
      assert.ok(!preparationRoutes.has(route), 'Duplicate preparation link ' + route);
      const resolved = destination(route);
      assert.equal(resolved.course.id, courseId);
      assert.equal(resolved.lesson?.id, lessonId);
      preparationRoutes.add(route);
    }
    assert.ok(course.reference.sheet.length && course.glossary.length);
    assert.ok(course.capstone.task && course.capstone.criteria.length && course.capstone.questions.length);
    const plan = await readFile(new URL('../docs/' + id + '-course-plan.md', import.meta.url), 'utf8');
    const earlier = new Set();
    const visitedLabs = new Set();
    for (const unit of course.curriculum.flatMap(group => group.units)) {
      const [intro] = unit.lessons;
      assert.ok(intro.intro && intro.minutes > 0 && intro.concepts.length);
      assert.equal(intro.questions.length, 0);
      assert.ok(!intro.lab && !intro.knowledgeCheck);
      assert.ok(unit.lessons.find(lesson => !lesson.intro)?.prerequisites?.includes(intro.id));
      assert.ok(unit.assessment?.questions.length);
      for (const lesson of unit.lessons) {
        assert.ok(plan.includes(lesson.id), 'Plan maps ' + lesson.id);
        assert.equal(destination(courseHref(course, lesson)).lesson, course.lessonsById.get(lesson.id));
        assert.ok(lesson.sources?.length, lesson.id + ' cites sources');
        if (!lesson.intro) assert.ok(lesson.questions.length, lesson.id + ' includes practice');
        if (lesson.lab) {
          assert.ok(lesson.labPrompt, lesson.id + ' provides experiment directions');
          visitedLabs.add(lesson.lab);
        }
        for (const prerequisite of lesson.prerequisites ?? []) {
          assert.ok(earlier.has(prerequisite), lesson.id + ' follows ' + prerequisite);
        }
        for (const [route] of JSON.stringify(lesson).matchAll(/#course\/[a-z0-9-]+(?:\/[a-z0-9-]+){1,3}/g)) destination(route);
        earlier.add(lesson.id);
      }
    }
    assert.deepEqual(visitedLabs, new Set(Object.keys(course.labs ?? {})));
    for (const assessment of course.assessments.values()) {
      if (assessment.scope !== 'Knowledge check') {
        assert.equal(destination(assessmentHref(course, assessment)).assessment, assessment);
      }
    }
  });
}

test('new courses do not introduce cycles in overview preparation', () => {
  for (const id of Object.keys(added)) {
    const seen = new Set();
    function visit(course) {
      if (seen.has(course.id)) return;
      seen.add(course.id);
      for (const link of course.overview?.prerequisites ?? []) {
        if (!link.courseId) continue;
        const { course: preparedBy } = destination(`#course/${link.courseId}/${link.lessonId ?? 'overview'}`);
        assert.notEqual(preparedBy.id, id, `${course.id} points back to ${id}`);
        visit(preparedBy);
      }
    }
    visit(catalog.coursesById.get(id));
  }
});
