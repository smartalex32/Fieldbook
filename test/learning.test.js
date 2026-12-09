import assert from 'node:assert/strict';
import test from 'node:test';
import { assessmentHref, courseOverviewHref, createCatalog } from '../src/catalog.js';
import { catalog, courses, definitions, readProgress } from '../src/courses.js';
import { learningRecordKey, readLearningRecords, resumeLesson, scoreAssessment } from '../src/learning.js';

const ai = courses.find(course => course.id === 'ai-ml');
const radar = courses.find(course => course.id === 'radar');

test('overview navigation preserves bare course routes and existing Radar aliases', () => {
  assert.equal(catalog.resolveRoute(courseOverviewHref(ai)).page, 'overview');
  assert.equal(catalog.resolveRoute('#course/ai-ml').lesson.id, 'foundations-math-vectors');
  assert.equal(resumeLesson(ai, []).id, 'foundations-sup-framing');
  assert.equal(catalog.resolveRoute('#course/radar/reference').page, 'reference');
  assert.equal(catalog.resolveRoute('#sources').course, radar);
  assert.equal(catalog.resolveRoute('#lab/overview').lesson.id, 'what-is-radar');
  assert.equal(catalog.resolveRoute(assessmentHref(radar, radar.capstone)).page, 'assessment');
  assert.equal(catalog.resolveRoute(assessmentHref(radar, radar.capstone) + '/surplus').page, 'catalog');
  assert.equal(Reflect.has(catalog, 'learningPaths'), false);
});

test('domains group courses by discipline and resolve their own routes', () => {
  assert.deepEqual(catalog.domains.map(domain => domain.id),
    ['mathematics', 'sensors', 'modeling', 'software', 'infrastructure', 'professional', 'energy']);
  const software = catalog.resolveRoute('#domain/software');
  assert.equal(software.page, 'domain');
  assert.deepEqual(software.domain.courses.map(course => course.id), [
    'algorithms-data-structures', 'computer-architecture', 'gfx', 'concurrency-parallel-programming', 'database-engineering',
    'distributed-systems', 'emb', 'game-simulation-engine-architecture', 'programming-languages-compiler-engineering',
    'software-architecture-system-design', 'software-design-patterns', 'software-modernization', 'software-performance-engineering',
    'software-testing-quality-engineering', 'human-computer-interaction',
  ]);
  const professional = catalog.resolveRoute('#domain/professional');
  assert.deepEqual(professional.domain.courses.map(course => course.id), [
    'engineering-economics', 'engineering-ethics', 'engineering-process-cmmi', 'people-management-for-engineers', 'requirements-engineering', 'risk-management-decision-analysis', 'root-cause-analysis', 'systems-engineering',
    'technical-leadership', 'technical-project-management', 'technical-writing-communication',
  ]);
  const sensors = catalog.resolveRoute('#domain/sensors');
  assert.equal(sensors.page, 'domain');
  assert.deepEqual(sensors.domain.courses.map(course => course.id), [
    'antenna-microwave-engineering', 'communications-engineering', 'computer-vision-image-processing', 'digital-image-signal-compression',
    'digital-signal-processing', 'electrical-engineering-fundamentals',
    'electro-optical-infrared-engineering', 'gis', 'guidance-navigation-control',
    'mechanical-engineering-materials-science', 'orbital-mechanics-space-systems', 'radar',
    'rf-electromagnetic-engineering', 'robotics-autonomous-systems', 'sensor-fusion-state-estimation',
  ]);
  assert.equal(catalog.domainOf(radar), sensors.domain);
  const energy = catalog.resolveRoute('#domain/energy');
  assert.equal(energy.page, 'domain');
  assert.deepEqual(energy.domain.courses.map(course => course.id), [
    'environmental-modeling', 'power-systems-engineering', 'renewable-energy-engineering',
  ]);
  assert.equal(createCatalog([]).resolveRoute('#domain/energy').page, 'catalog');
  assert.equal(catalog.resolveRoute('#domain/').page, 'catalog');
  assert.equal(catalog.resolveRoute('#courses').page, 'catalog');
  assert.equal(catalog.resolveRoute('').page, 'catalog');
  assert.equal(catalog.resolveRoute('#course/radar').lesson.id, radar.lessons.find(l => l.id === radar.defaultLessonId)?.id ?? radar.lessons[0].id);
});

test('resume selects a visited unfinished lesson before a first unfinished fallback', () => {
  const [first, second, third] = ai.lessons;
  assert.equal(resumeLesson(ai, [], third.id), third);
  assert.equal(resumeLesson(ai, [first.id], first.id), second);
  assert.equal(resumeLesson(ai, [], 'unknown-id'), first);
});

test('assessment records are independent of lesson completion and honor item revision', () => {
  const [check] = ai.assessments.values();
  const score = { correct: 1, total: check.questions.length, revision: 1 };
  const storage = { getItem: key => key === learningRecordKey ? JSON.stringify({
    'ai-ml': {
      lastLesson: ai.lessons[0].id,
      scores: {
        [check.id]: score,
        'supervised-learning-assessment': { correct: 2, total: 3, revision: 0 },
        'removed-check': { correct: 0, total: 1 },
      },
    },
  }) : null };
  assert.deepEqual(readLearningRecords(storage, courses), {
    'ai-ml': { lastLesson: ai.lessons[0].id, scores: { [check.id]: score } },
  });
  assert.deepEqual(readProgress(storage), {});
  assert.equal(scoreAssessment(check.questions, { 'prediction-time': 2 }), 1);
  assert.deepEqual(readLearningRecords({ getItem: () => '{' }, courses), {});
});

test('invalid references and grading keys fail at course registration', () => {
  const [manifest] = definitions;
  assert.throws(() => createCatalog([{
    ...manifest,
    overview: { ...manifest.overview, prerequisites: [{ label: 'Missing', courseId: 'unknown' }] },
  }]), /Invalid prerequisite/);
  assert.throws(() => createCatalog([{
    ...manifest,
    capstone: {
      ...manifest.capstone,
      questions: [{ ...manifest.capstone.questions[0], correct: -1 }],
    },
  }]), /valid correct choice index/);
});
