import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { assessmentHref, courseOverviewHref, createCatalog, domainHref } from '../src/catalog.js';
import { updateDomainInterests } from '../src/catalog/legacy-domains.js';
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
  assert.deepEqual(catalog.domains.map(domain => [domain.id, domain.courses.length, domain.planned.length]), [
    ['applied-mathematics', 7, 0],
    ['physics-materials', 7, 0],
    ['energy', 3, 0],
    ['electromagnetics-photonics', 7, 0],
    ['signal-processing-sensing', 7, 0],
    ['space-systems', 5, 0],
    ['robotics-autonomy', 3, 0],
    ['simulation-computing', 5, 0],
    ['ai-data', 7, 0],
    ['software-development', 14, 0],
    ['computer-systems-networking', 5, 0],
    ['cloud-devops', 4, 0],
    ['cybersecurity', 4, 0],
    ['systems-lifecycle', 6, 0],
    ['technical-leadership', 6, 0],
  ]);
  assert.deepEqual(catalog.domains.flatMap(domain => domain.courses.map(course => course.id)).sort(),
    courses.map(course => course.id).sort());
  for (const domain of catalog.domains) {
    assert.equal(catalog.resolveRoute(domainHref(domain)).domain, domain);
    for (const course of domain.courses) assert.equal(catalog.domainOf(course), domain);
  }
  assert.deepEqual(catalog.domainOf(radar).courses.map(course => course.title), [
    'RF & Electromagnetic Engineering', 'Antenna & Microwave Engineering', 'Communications Engineering',
    'Radar Engineering', 'Electro-Optical & Infrared Engineering', 'Synthetic Aperture Radar (SAR) & Radar Imaging',
    'Photonics & Laser Engineering',
  ]);
  assert.equal(ai.title, 'AI & Machine Learning');
  assert.equal(catalog.resolveRoute('#courses').page, 'catalog');
  assert.equal(catalog.resolveRoute('#domain/').page, 'catalog');
  assert.equal(createCatalog([]).resolveRoute('#domain/energy').page, 'catalog');
});

test('planned listings match roadmap reservations and stay out of the playable registry', () => {
  const roadmap = readFileSync(new URL('../docs/course-roadmap.md', import.meta.url), 'utf8');
  const reservations = new Map([...roadmap.matchAll(/^\| `([a-z0-9-]+)` \| ([^|]+) \| ([^|]+) \|.* (Authorized · queued|Authorized · in development) \|$/gm)]
    .map(([, id, title, discipline, status]) => [id, {
      title, discipline, status: status === 'Authorized · in development' ? 'In development' : 'Planned',
    }]));
  const planned = catalog.domains.flatMap(domain => domain.planned);
  assert.equal(planned.length, reservations.size);
  for (const domain of catalog.domains) {
    for (const course of domain.planned) {
      assert.deepEqual(reservations.get(course.id), { title: course.title, discipline: domain.title, status: course.status });
      reservations.delete(course.id);
      assert.equal(catalog.coursesById.has(course.id), false);
      assert.equal(catalog.resolveRoute(courseOverviewHref(course)).page, 'catalog');
    }
  }
  const registered = createCatalog(definitions, {
    planned: [{ id: ai.id, title: ai.title, summary: ai.summary, discipline: 'ai-data', status: 'Planned' }],
  });
  assert.equal(registered.domainOf(ai).planned.length, 0);
});

test('legacy domain bookmarks retain their original collections', () => {
  const software = catalog.resolveRoute('#domain/software');
  assert.equal(software.page, 'domain');
  assert.deepEqual(software.domain.courses.map(course => course.id), [
    'algorithms-data-structures', 'computer-architecture', 'gfx', 'concurrency-parallel-programming', 'database-engineering',
    'distributed-systems', 'emb', 'game-simulation-engine-architecture', 'messaging-protocols-event-driven-architecture', 'programming-languages-compiler-engineering',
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
    'advanced-materials-nanotechnology', 'antenna-microwave-engineering', 'communications-engineering', 'computer-vision-image-processing', 'digital-image-signal-compression',
    'digital-signal-processing', 'electrical-engineering-fundamentals',
    'electro-optical-infrared-engineering', 'fluid-dynamics-computational-fluid-dynamics', 'gis', 'guidance-navigation-control',
    'hydrostatics-buoyancy-floating-structures', 'instrumentation-measurement-science', 'lidar-engineering-point-cloud-processing',
    'materials-characterization-failure-analysis', 'mechanical-engineering-materials-science', 'orbital-mechanics-space-systems', 'photonics-laser-engineering', 'radar',
    'rf-electromagnetic-engineering', 'robotics-autonomous-systems', 'satellite-navigation-precision-timing', 'sensor-fusion-state-estimation',
    'sonar-underwater-acoustics', 'space-environment-space-weather', 'space-mission-operations-ground-systems',
    'spacecraft-systems-engineering', 'synthetic-aperture-radar-imaging',
  ]);
  assert.ok(sensors.domain.courses.includes(radar));
  const energy = catalog.resolveRoute('#domain/energy');
  assert.equal(energy.page, 'domain');
  assert.deepEqual(energy.domain.courses.map(course => course.id), [
    'power-systems-engineering', 'renewable-energy-engineering', 'environmental-modeling',
  ]);
});

test('saved interests expand to successor domains and deduplicate newer selections', () => {
  const saved = { interests: ['modeling', 'energy', 'ai-data'], version: 2 };
  const migrated = updateDomainInterests(saved);
  assert.deepEqual(migrated, {
    interests: ['simulation-computing', 'ai-data', 'systems-lifecycle', 'energy'], version: 2,
  });
  assert.deepEqual(updateDomainInterests(migrated), migrated);
  assert.deepEqual(saved.interests, ['modeling', 'energy', 'ai-data']);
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
