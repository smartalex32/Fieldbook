import assert from 'node:assert/strict';
import test from 'node:test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

const preparation = {
  'power-systems-engineering': [
    'electrical-engineering-fundamentals', 'numerical-methods', 'optimization-operations-research',
    'modeling-simulation', 'distributed-simulation', 'hpc',
  ],
  'renewable-energy-engineering': [
    'electrical-engineering-fundamentals', 'power-systems-engineering', 'probability-statistics-data-analysis',
    'optimization-operations-research', 'modeling-simulation',
  ],
  'applied-cryptography': [
    'security-plus', 'computer-networking', 'applied-engineering-mathematics', 'distributed-systems', 'devsecops-ci-cd',
  ],
  'observability-reliability-engineering': [
    'os', 'software-performance-engineering', 'distributed-systems', 'computer-networking', 'data-engineering',
    'containerization', 'database-engineering', 'devsecops-ci-cd',
  ],
  'generative-ai-agentic-systems': [
    'ai-ml', 'probability-statistics-data-analysis', 'data-engineering', 'database-engineering',
    'software-architecture-system-design', 'hpc', 'security-plus',
  ],
};

for (const [id, preparatoryCourses] of Object.entries(preparation)) {
  test(id + ' exposes course materials and resolves preparation', () => {
    const course = catalog.coursesById.get(id);
    assert.ok(course, 'Course is registered');
    const base = courseHref(course);
    assert.equal(catalog.resolveRoute(base).lesson.id, course.lessons[0].id);
    for (const page of ['overview', 'reference', 'sources']) {
      assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
    }
    const destinations = course.overview.prerequisites.filter(link => link.courseId);
    const lessonLinks = [...JSON.stringify(course.lessons.map(({ group, unit, ...lesson }) => lesson)).matchAll(/#course\/([a-z-]+)\/([a-z0-9-]+)/g)]
      .map(([, courseId, lessonId]) => ({ courseId, lessonId }));
    for (const prerequisite of preparatoryCourses) {
      assert.ok([...destinations, ...lessonLinks].some(link => link.courseId === prerequisite && link.lessonId), 'Preparation in ' + prerequisite);
    }
    for (const { courseId, lessonId, label } of destinations) {
      if (Object.hasOwn(preparation, courseId)) {
        assert.equal(id, 'renewable-energy-engineering', 'Sibling preparation must be one-way');
        assert.equal(courseId, 'power-systems-engineering', 'Renewables points to network fundamentals');
      }
      const route = catalog.resolveRoute('#course/' + courseId + '/' + lessonId);
      assert.equal(route.course?.id, courseId, label);
      assert.equal(route.lesson?.id, lessonId, label);
    }

    const usedLabs = new Set();
    for (const lesson of course.lessons) {
      assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
      assert.ok(lesson.knowledgeCheck && lesson.questions.length, lesson.id + ' practice and feedback');
      assert.ok(lesson.sources?.length, lesson.id + ' references');
      if (lesson.lab) {
        usedLabs.add(lesson.lab);
        assert.ok(lesson.labPrompt, lesson.id + ' lab directions');
      }
    }
    assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
    assert.ok(usedLabs.size);
    assert.ok(course.Illustration && course.lessons.some(lesson => lesson.illustration !== false));
    assert.ok(course.glossary.length && course.reference.sheet.length);
    assert.ok(course.capstone?.task && course.capstone.criteria?.length);
    for (const unit of course.curriculum.flatMap(group => group.units)) {
      assert.ok(unit.assessment, unit.id + ' cumulative assessment');
    }
    for (const assessment of course.assessments.values()) {
      if (assessment.scope === 'Knowledge check') continue;
      assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
    }
  });
}
