import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import { assessmentHref, courseHref } from '../src/catalog.js';

const preparation = {
  'concurrency-parallel-programming': {
    'distributed-systems': 'happens-before',
    'software-architecture-system-design': 'state-and-invariants',
    'numerical-methods': 'binary-floating-point',
    'modeling-simulation': 'discrete-events',
  },
  'software-design-patterns': {
    'software-architecture-system-design': 'modules-and-dependencies',
    'software-testing-quality-engineering': 'doubles-and-isolation',
    'concurrency-parallel-programming': 'conc-mutual-exclusion-primitives',
  },
  'database-engineering': {
    'software-architecture-system-design': 'state-and-invariants',
    'distributed-systems': 'replication-and-sharding',
    'computer-networking': 'latency-and-capacity',
    'concurrency-parallel-programming': 'conc-races-deadlocks-liveness',
  },
  'requirements-engineering': {
    'systems-engineering': 'measurable-requirements',
    'digital-engineering-mbse': 'requirements-and-traceability',
    'verification-validation-accreditation': 'acceptance-and-traceability',
    'software-testing-quality-engineering': 'traceability',
  },
  'human-computer-interaction': {
    'requirements-engineering': 'req-stakeholder-analysis-elicitation',
    'software-architecture-system-design': 'software-contracts',
    'software-testing-quality-engineering': 'ui-and-accessibility',
    'probability-statistics-data-analysis': 'randomised-experiments',
  },
};

for (const [id, links] of Object.entries(preparation)) {
  test(id + ' publishes lessons, preparation and assessments', () => {
    const course = catalog.coursesById.get(id);
    assert.ok(course);
    for (const [courseId, lessonId] of Object.entries(links)) {
      assert.ok(course.overview.prerequisites.some(link => link.courseId === courseId && link.lessonId === lessonId),
        'Missing preparation link to ' + courseId + '/' + lessonId);
    }

    assert.equal(catalog.resolveRoute(courseHref(course)).lesson.id, course.lessons[0].id);
    const usedLabs = new Set();
    for (const lesson of course.lessons) {
      assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
      assert.ok(lesson.knowledgeCheck, lesson.id + ' needs a formative check');
      assert.ok(lesson.questions.length, lesson.id + ' needs worked practice');
      assert.ok(lesson.sources?.length, lesson.id + ' needs lesson sources');
      for (const key of ['applications', 'takeaways']) {
        if (lesson[key] !== undefined) assert.equal(typeof lesson[key], 'string', lesson.id + ' ' + key);
      }
      for (const example of lesson.examples ?? []) {
        assert.ok(typeof example.title === 'string' && example.title, lesson.id + ' example title');
        assert.ok(typeof example.text === 'string' && example.text, lesson.id + ' example text');
      }
      if (lesson.lab) usedLabs.add(lesson.lab);
    }
    assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
    for (const group of course.curriculum) {
      for (const unit of group.units) assert.ok(unit.assessment, unit.id + ' needs a cumulative check');
    }

    assert.ok(course.capstone?.criteria.length, 'The cumulative project needs review criteria');
    for (const assessment of course.assessments.values()) {
      if (assessment.scope === 'Knowledge check') continue;
      assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
    }
  });
}

test('the five Batch 5 workstreams have no circular preparation links', () => {
  function visit(id, ancestors) {
    assert.ok(!ancestors.includes(id), [...ancestors, id].join(' → '));
    for (const link of catalog.coursesById.get(id).overview.prerequisites) {
      if (Object.hasOwn(preparation, link.courseId)) visit(link.courseId, [...ancestors, id]);
    }
  }

  for (const id of Object.keys(preparation)) visit(id, []);
});
