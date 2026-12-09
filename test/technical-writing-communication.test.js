import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import writing from '../src/courses/technical-writing-communication/course.js';
import { elapsedLabel, expectedIds, runs } from '../src/courses/technical-writing-communication/content/parkline.js';
import { revisionCase, summariseRun, timingClass } from '../src/courses/technical-writing-communication/labs/revision-model.js';

const plan = readFileSync(new URL('../docs/technical-writing-communication-course-plan.md', import.meta.url), 'utf8');

test('technical writing follows the planned units and resolves its preparation links', () => {
  const catalog = createCatalog([...definitions.filter(course => course.id !== writing.id), writing]);
  const course = catalog.coursesById.get(writing.id);
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const coveredLessons = [...outline.matchAll(/^\| `([a-z-]+)` ·/gm)].map(([, id]) => id);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), coveredLessons);
  assert.equal(course.lessons.reduce((total, lesson) => total + lesson.minutes, 0), writing.overview.minutes);
  assert.equal(course.overview.discipline, 'technical-leadership');
  assert.equal(catalog.resolveRoute('#course/' + writing.id).lesson.id, 'writing-for-a-decision');

  const known = new Set();
  const registeredLabs = new Set(Object.keys(writing.labs));
  for (const unit of writing.curriculum.flatMap(group => group.units)) {
    const [intro, firstPractice] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    assert.ok(firstPractice.prerequisites.includes(intro.id));
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));

    for (const lesson of unit.lessons) {
      assert.ok(lesson.sources.length > 0, lesson.id);
      for (const ref of lesson.sources) assert.ok(plan.includes(ref.url), ref.url);
      for (const prerequisite of lesson.prerequisites ?? []) assert.ok(known.has(prerequisite), lesson.id);
      for (const [, courseId, lessonId] of (lesson.relevance ?? '').matchAll(/#course\/([^/]+)\/([a-z\d-]+)/g)) {
        assert.equal(catalog.resolveRoute(`#course/${courseId}/${lessonId}`).lesson.id, lessonId);
      }
      if (lesson.lab) assert.ok(registeredLabs.delete(lesson.lab));
      known.add(lesson.id);
    }
  }
  assert.equal(registeredLabs.size, 0);

  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const line of coverage.split('\n').filter(line => line.startsWith('|'))) {
    const destinations = line.split('|')[3];
    for (const [id] of destinations.matchAll(/\b[a-z]+(?:-[a-z]+){2,}\b/g)) {
      assert.ok(known.has(id), 'Coverage destination ' + id);
    }
  }
});

test('Parkline classifies inclusive bounds and preserves absent measurements', () => {
  assert.deepEqual([19, 20, 21, 22, null].map(timingClass), ['timely', 'unresolved', 'unresolved', 'late', 'absent']);
  assert.equal(elapsedLabel(null), 'No ack by 30 s');
  const expected = [
    { timely: 2, late: 2, unresolved: 0, absent: 0 },
    { timely: 4, late: 0, unresolved: 0, absent: 0 },
    { timely: 2, late: 0, unresolved: 1, absent: 1 },
  ];
  for (const [index, run] of Object.values(runs).entries()) {
    assert.equal(run.elapsed.length, expectedIds.length);
    assert.deepEqual(summariseRun(run), expected[index]);
  }
  assert.deepEqual(summariseRun({ elapsed: [13, 18, 21, 28] }), { timely: 2, late: 1, unresolved: 1, absent: 0 });
  assert.deepEqual(summariseRun({ elapsed: [11, 16, 19, 20] }), { timely: 3, late: 0, unresolved: 1, absent: 0 });
});

test('the revision task changes the supported scope and requested action', () => {
  const normal = revisionCase('normal', 'verifier');
  const busy = revisionCase('busy', 'verifier');
  const sponsor = revisionCase('busy', 'sponsor');
  assert.deepEqual(normal.runs, [runs.baseline, runs.normal]);
  assert.deepEqual(busy.runs, [runs.baseline, runs.normal, runs.busy]);
  assert.match(busy.result, /ID 43 spans 19–21 s.*ID 44 has no acknowledgement/);
  assert.match(busy.example, /no busy-load baseline/);
  assert.equal(sponsor.result, busy.result);
  assert.match(sponsor.example, /^Approve matched busy-load bench tests/);
  assert.notDeepEqual(sponsor.choices, busy.choices);
});
