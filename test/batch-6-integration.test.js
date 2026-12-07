import assert from 'node:assert/strict';
import test from 'node:test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

const preparation = {
  gfx: ['applied-engineering-mathematics', 'coordinate-systems-transformations',
    'numerical-methods', 'human-computer-interaction'],
  gis: ['coordinate-systems-transformations', 'radar', 'electro-optical-infrared-engineering',
    'orbital-mechanics-space-systems', 'probability-statistics-data-analysis', 'database-engineering'],
  emb: ['guidance-navigation-control', 'concurrency-parallel-programming', 'computer-networking',
    'systems-engineering'],
  hpc: ['numerical-methods', 'applied-engineering-mathematics', 'modeling-simulation',
    'distributed-simulation', 'concurrency-parallel-programming'],
  os: ['containerization', 'security-plus', 'computer-networking',
    'concurrency-parallel-programming', 'devsecops-ci-cd'],
};

for (const [id, requiredCourses] of Object.entries(preparation)) {
  test(id + ' publishes its curriculum, preparation, media and assessments', () => {
    const course = catalog.coursesById.get(id);
    assert.ok(course, 'Registered course');
    const lessonLinks = [...JSON.stringify(course.lessons.map(({ group, unit, ...lesson }) => lesson)).matchAll(/#course\/([a-z-]+)\/([a-z0-9-]+)/g)]
      .map(([, courseId, lessonId]) => ({ courseId, lessonId, label: 'Lesson refresher' }));
    const links = [...course.overview.prerequisites.filter(link => link.courseId), ...lessonLinks];
    for (const required of requiredCourses) {
      assert.ok(links.some(link => link.courseId === required), 'Preparation in ' + required);
    }
    for (const link of links) {
      const suffix = link.lessonId ? '/' + link.lessonId : '/overview';
      const route = catalog.resolveRoute('#course/' + link.courseId + suffix);
      assert.equal(route.page, link.lessonId ? 'lesson' : 'overview', link.label);
      assert.equal(route.course.id, link.courseId);
      if (link.lessonId) assert.equal(route.lesson.id, link.lessonId);
    }

    const base = courseHref(course);
    assert.equal(catalog.resolveRoute(base).lesson.id, course.defaultLessonId ?? course.lessons[0].id);
    assert.equal(catalog.resolveRoute(base + '/sources').page, 'sources');
    assert.equal(catalog.resolveRoute(base + '/reference').page, 'reference');
    assert.ok(course.glossary.length);
    assert.ok(course.reference.sheet.length);
    assert.ok(course.reference.equations.length);
    assert.ok(course.Illustration && course.lessons.some(lesson => lesson.illustration !== false));

    const usedLabs = new Set();
    for (const lesson of course.lessons) {
      assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
      if (!lesson.intro) {
        assert.ok(lesson.knowledgeCheck, lesson.id + ' formative check');
        assert.ok(lesson.questions.length, lesson.id + ' independent practice');
      }
      assert.ok(lesson.sources?.length, lesson.id + ' sources');
      if (lesson.lab) {
        usedLabs.add(lesson.lab);
        assert.ok(lesson.labPrompt, lesson.id + ' lab directions');
      }
    }
    assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
    for (const group of course.curriculum) {
      for (const unit of group.units) assert.ok(unit.assessment, unit.id + ' cumulative check');
    }
    assert.ok(course.capstone?.criteria?.length, 'Capstone self-review');
    for (const assessment of course.assessments.values()) {
      if (assessment.scope === 'Knowledge check') continue;
      assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
    }
  });
}

test('Batch 6 preparation links have no cycles within the batch', () => {
  function visit(id, ancestors) {
    assert.ok(!ancestors.includes(id), [...ancestors, id].join(' → '));
    for (const { courseId } of catalog.coursesById.get(id).overview.prerequisites) {
      if (Object.hasOwn(preparation, courseId)) visit(courseId, [...ancestors, id]);
    }
  }
  for (const id of Object.keys(preparation)) visit(id, []);
});
