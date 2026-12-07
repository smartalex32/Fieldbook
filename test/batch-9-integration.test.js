import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

const preparation = {
  'physics-for-engineers': [
    'applied-engineering-mathematics', 'numerical-methods', 'electrical-engineering-fundamentals', 'modeling-simulation',
  ],
  'computer-vision-image-processing': [
    'ai-ml', 'digital-signal-processing', 'electro-optical-infrared-engineering',
    'coordinate-systems-transformations', 'robotics-autonomous-systems', 'gfx',
  ],
  'secure-software-engineering': [
    'security-plus', 'applied-cryptography', 'computer-networking', 'software-architecture-system-design', 'devsecops-ci-cd',
  ],
  'infrastructure-cloud-architecture': [
    'os', 'containerization', 'computer-networking', 'distributed-systems', 'hpc',
    'observability-reliability-engineering', 'devsecops-ci-cd',
  ],
  'data-visualization-analysis': [
    'probability-statistics-data-analysis', 'data-engineering', 'human-computer-interaction', 'gfx', 'hpc',
  ],
};

for (const [id, prerequisiteIds] of Object.entries(preparation)) {
  test(id + ' publishes its curriculum, preparation, lab registry and assessment routes', () => {
    const course = catalog.coursesById.get(id);
    assert.ok(course, 'Registered course');
    const base = courseHref(course);
    assert.equal(catalog.resolveRoute(base).course, course);
    for (const page of ['overview', 'reference', 'sources']) {
      assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
    }
    const links = course.overview.prerequisites.filter(link => link.courseId);
    const prose = JSON.stringify(course.lessons.map(({ group, unit, ...lesson }) => lesson));
    const proseLinks = [...prose.matchAll(/#course\/([a-z0-9-]+)\/([a-z0-9-]+)/g)]
      .map(([, courseId, lessonId]) => ({ courseId, lessonId }));
    for (const prior of prerequisiteIds) {
      assert.ok([...links, ...proseLinks].some(link => link.courseId === prior && link.lessonId), 'Direct preparation for ' + prior);
    }
    for (const link of [...links, ...proseLinks]) {
      const route = catalog.resolveRoute('#course/' + link.courseId + '/' + (link.lessonId ?? 'overview'));
      assert.equal(route.course?.id, link.courseId);
      if (link.lessonId && link.lessonId !== 'overview') assert.equal(route.lesson?.id, link.lessonId);
    }

    const usedLabs = new Set();
    for (const lesson of course.lessons) {
      assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson, lesson);
      assert.ok(lesson.sources?.length, lesson.id + ' references');
      if (!lesson.intro) {
        assert.ok(lesson.questions.length, lesson.id + ' worked practice');
      }
      if (lesson.lab) {
        usedLabs.add(lesson.lab);
        assert.ok(lesson.labPrompt, lesson.id + ' lab directions');
      }
    }
    assert.ok(usedLabs.size);
    assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
    assert.ok(course.glossary.length && course.reference.sheet.length);
    assert.ok(course.Illustration && course.lessons.some(lesson => lesson.illustration !== false));
    assert.ok(course.capstone.task && course.capstone.criteria.length);
    for (const unit of course.curriculum.flatMap(group => group.units)) {
      assert.ok(unit.assessment, unit.id + ' cumulative assessment');
      const [intro, firstPractice] = unit.lessons;
      assert.ok(intro.intro && intro.concepts.length >= 2 && intro.minutes > 0, intro.id);
      assert.ok(intro.relevance || intro.outcome, intro.id + ' lesson orientation');
      assert.equal(intro.questions.length, 0, intro.id);
      assert.ok(!intro.lab && !intro.knowledgeCheck, intro.id);
      assert.ok(firstPractice.prerequisites.includes(intro.id) && firstPractice.questions.length, firstPractice.id);
    }
    for (const assessment of course.assessments.values()) {
      if (assessment.scope !== 'Knowledge check') {
        assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment, assessment);
      }
    }
  });
}

test('Batch 9 concept maps match lesson order and distinguish introductions from practice', async () => {
  const map = await readFile(new URL('../docs/batch-09/lesson-flow.md', import.meta.url), 'utf8');
  const sections = map.split(/^## /m).slice(1);
  assert.equal(sections.length, Object.keys(preparation).length);
  for (const [index, id] of Object.keys(preparation).entries()) {
    const course = catalog.coursesById.get(id);
    const section = sections[index];
    assert.ok(section.startsWith(course.title + '\n'));
    const rows = [...section.matchAll(/^- (?:Start →|↓) \*\*(.+?)\*\* · (.*)$/gm)];
    assert.deepEqual(rows.map(([, title]) => title), course.lessons.map(lesson => lesson.title));
    assert.deepEqual(rows.map(([, , rest]) => rest.startsWith('**Introduction** · ')),
      course.lessons.map(lesson => Boolean(lesson.intro)));
  }
});

test('no new course belongs to a course overview prerequisite cycle', () => {
  for (const id of Object.keys(preparation)) {
    const visited = new Set();
    function visit(course) {
      for (const link of course.overview.prerequisites ?? []) {
        if (!link.courseId) continue;
        assert.notEqual(link.courseId, id, course.id + ' points back to ' + id);
        if (visited.has(link.courseId)) continue;
        visited.add(link.courseId);
        visit(catalog.coursesById.get(link.courseId));
      }
    }
    visit(catalog.coursesById.get(id));
  }
});

test('mechanics preparation for orbital dynamics, control and robotics resolves to Physics for Engineers', () => {
  for (const [id, lessonId] of [
    ['orbital-mechanics-space-systems', 'angular-momentum-and-gravity'],
    ['guidance-navigation-control', 'rigid-body-rotation'],
    ['robotics-autonomous-systems', 'rigid-body-rotation'],
  ]) {
    const course = catalog.coursesById.get(id);
    const link = course.overview.prerequisites.find(item => item.label === 'Physics for Engineers');
    assert.equal(link.courseId, 'physics-for-engineers');
    assert.equal(link.lessonId, lessonId);
    assert.equal(catalog.resolveRoute('#course/' + link.courseId + '/' + link.lessonId).lesson?.id, lessonId);
  }
});
