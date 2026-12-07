import assert from 'node:assert/strict';
import test from 'node:test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

const preparation = {
  'electrical-engineering-fundamentals': [
    'applied-engineering-mathematics', 'digital-signal-processing', 'rf-electromagnetic-engineering', 'emb',
  ],
  'robotics-autonomous-systems': [
    'coordinate-systems-transformations', 'guidance-navigation-control', 'sensor-fusion-state-estimation',
    'emb', 'modeling-simulation', 'gfx',
  ],
  'software-performance-engineering': [
    'os', 'concurrency-parallel-programming', 'distributed-systems', 'database-engineering',
    'hpc', 'software-testing-quality-engineering',
  ],
  'optimization-operations-research': [
    'applied-engineering-mathematics', 'probability-statistics-data-analysis',
    'numerical-methods', 'ai-ml', 'modeling-simulation',
  ],
  'data-engineering': [
    'database-engineering', 'distributed-systems', 'computer-networking', 'devsecops-ci-cd', 'ai-ml', 'hpc',
  ],
};

for (const [id, priorCourses] of Object.entries(preparation)) {
  test(id + ' exposes curriculum, preparation, media and assessment routes', () => {
    const course = catalog.coursesById.get(id);
    assert.ok(course, 'Course is registered');
    const base = courseHref(course);
    assert.equal(catalog.resolveRoute(base).lesson.id, course.defaultLessonId ?? course.lessons[0].id);
    for (const page of ['overview', 'reference', 'sources']) {
      assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
    }
    const destinations = course.overview.prerequisites.filter(item => item.courseId);
    for (const prior of priorCourses) {
      assert.ok(destinations.some(link => link.courseId === prior), 'Preparation in ' + prior);
    }
    for (const { courseId, lessonId, label } of destinations) {
      assert.ok(!Object.hasOwn(preparation, courseId), label + ' must link to an earlier batch');
      const route = catalog.resolveRoute('#course/' + courseId + (lessonId ? '/' + lessonId : '/overview'));
      assert.equal(route.page, lessonId ? 'lesson' : 'overview', label);
      assert.equal(route.course.id, courseId);
      if (lessonId) assert.equal(route.lesson.id, lessonId);
    }

    const usedLabs = new Set();
    for (const lesson of course.lessons) {
      assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
      if (!lesson.intro) {
        assert.ok(lesson.knowledgeCheck, lesson.id + ' scored check');
        assert.ok(lesson.questions.length, lesson.id + ' independent practice');
      }
      assert.ok(lesson.sources?.length, lesson.id + ' source references');
      for (const field of ['outcome', 'relevance', 'intuition', 'applications', 'takeaways']) {
        if (lesson[field] !== undefined) assert.equal(typeof lesson[field], 'string', lesson.id + ' ' + field);
      }
      if (lesson.lab) {
        usedLabs.add(lesson.lab);
        assert.ok(lesson.labPrompt, lesson.id + ' lab directions');
      }
    }
    assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
    assert.ok(course.glossary.length && course.reference.sheet.length);
    assert.ok(course.Illustration && course.lessons.some(lesson => lesson.illustration !== false));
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
