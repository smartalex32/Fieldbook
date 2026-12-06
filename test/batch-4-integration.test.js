import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog } from '../src/courses.js';

const preparationCourses = {
  'orbital-mechanics-space-systems': [
    'applied-engineering-mathematics', 'coordinate-systems-transformations', 'numerical-methods', 'modeling-simulation',
  ],
  'guidance-navigation-control': [
    'applied-engineering-mathematics', 'digital-signal-processing', 'sensor-fusion-state-estimation',
    'coordinate-systems-transformations', 'numerical-methods',
  ],
  'distributed-simulation': [
    'modeling-simulation', 'computer-networking', 'distributed-systems', 'coordinate-systems-transformations',
    'verification-validation-accreditation',
  ],
  'software-testing-quality-engineering': [
    'software-architecture-system-design', 'devsecops-ci-cd', 'systems-engineering', 'verification-validation-accreditation',
  ],
  'distributed-systems': [
    'computer-networking', 'software-architecture-system-design', 'containerization', 'devsecops-ci-cd',
  ],
};

test('Batch 4 preparation resolves without circular dependencies among the new courses', () => {
  function checkPreparation(courseId, path = []) {
    assert.ok(!path.includes(courseId), [...path, courseId].join(' → '));
    const course = catalog.coursesById.get(courseId);
    assert.ok(course, courseId);
    const linked = course.overview.prerequisites.map(link => link.courseId).filter(Boolean);
    const lessonLinks = [...JSON.stringify(course.lessons.map(({ group, unit, ...lesson }) => lesson)).matchAll(/#course\/([a-z-]+)\/[a-z0-9-]+/g)].map(([, courseId]) => courseId);
    for (const expected of preparationCourses[courseId]) {
      assert.ok([...linked, ...lessonLinks].includes(expected), courseId + ' → ' + expected);
    }
    for (const next of linked.filter(id => Object.hasOwn(preparationCourses, id))) {
      checkPreparation(next, [...path, courseId]);
    }
  }

  for (const id of Object.keys(preparationCourses)) checkPreparation(id);
});
