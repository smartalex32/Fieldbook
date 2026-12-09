import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import ethics from '../src/courses/engineering-ethics/course.js';
import { evaluateRelease, initialReleaseConditions } from '../src/courses/engineering-ethics/labs/release-model.js';

const plan = readFileSync(new URL('../docs/engineering-ethics-course-plan.md', import.meta.url), 'utf8');
const units = ethics.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const lessonIds = new Set(lessons.map(lesson => lesson.id));
const [, inventory, coverage, outline] = plan.split(/^## (?:Sources|Coverage map|Outline|Labs)$/m);
const plannedIds = Array.from(outline.matchAll(/^\| `([a-z-]+)` —/gm), match => match[1]);
const urls = text => new Set(text.match(/https:\/\/[^\s)]+/g));

test('the plan covers every lesson in reading order and cites the same public inventory', () => {
  assert.deepEqual(plannedIds, [...lessonIds]);
  assert.equal(lessonIds.size, lessons.length);
  for (const row of coverage.split('\n').filter(line => line.startsWith('| ') && line.includes('`'))) {
    const destinations = [...row.matchAll(/`([a-z-]+)`/g)];
    assert.ok(destinations.length > 0);
    for (const [, id] of destinations) assert.ok(lessonIds.has(id), id);
  }
  const lessonSources = new Set(lessons.flatMap(lesson => lesson.sources.map(source => source.url)));
  assert.deepEqual(lessonSources, urls(inventory));
});

test('unit openings teach before practice and assessment feedback leads back to the relevant lesson', () => {
  const seen = new Set();
  for (const unit of units) {
    const [intro, practice] = unit.lessons;
    assert.equal(intro.intro, true);
    for (const field of ['examples', 'lab', 'applications', 'knowledgeCheck']) {
      assert.equal(intro[field], undefined, `${intro.id} should introduce ideas before ${field}`);
    }
    assert.deepEqual(intro.questions, []);
    assert.ok(practice.prerequisites.includes(intro.id));

    const unitLessonIds = new Set(unit.lessons.map(lesson => lesson.id));
    for (const item of unit.assessment.questions) assert.ok(unitLessonIds.has(item.lessonId), item.id);

    for (const lesson of unit.lessons) {
      for (const prerequisite of lesson.prerequisites ?? []) assert.ok(seen.has(prerequisite), prerequisite);
      if (!lesson.intro) {
        assert.ok(lesson.examples.length > 0, lesson.id);
        assert.ok(lesson.questions.length > 0, lesson.id);
      }
      if (lesson.lab) assert.ok(ethics.labs[lesson.lab], lesson.lab);
      seen.add(lesson.id);
    }
  }

  const catalog = createCatalog([ethics]);
  assert.equal(catalog.resolveRoute('#course/engineering-ethics').lesson.id, lessons[0].id);
  assert.equal(catalog.resolveRoute('#course/engineering-ethics/assessment/' + ethics.capstone.id).assessment.id, ethics.capstone.id);

  const capstoneLinks = Array.from(ethics.capstone.task.matchAll(/#course\/engineering-ethics\/([a-z-]+)/g), match => match[1]);
  assert.ok(capstoneLinks.length > 0);
  for (const id of capstoneLinks) assert.ok(lessonIds.has(id), id);
  for (const item of ethics.capstone.questions) assert.ok(lessonIds.has(item.lessonId), item.id);
});

test('the release rehearsal holds when evidence or enforcement is missing even with sign-off', () => {
  assert.match(evaluateRelease(initialReleaseConditions).finding, /unresolved/);
  for (const evidence of ['open', 'staffed', 'full']) {
    for (const boundaryEnforceable of [false, true]) {
      for (const signOffRecorded of [false, true]) {
        const record = evaluateRelease({ evidence, boundaryEnforceable, signOffRecorded });
        const supported = evidence === 'full' || (evidence === 'staffed' && boundaryEnforceable);
        assert.equal(record.canSignOff, supported);
        if (!supported) assert.equal(record.decision, 'Hold the change');
        else if (!signOffRecorded) assert.equal(record.decision, 'Ready for an authority review');
        else if (evidence === 'staffed') assert.match(record.decision, /staffed scope/);
        else assert.match(record.decision, /full verified scope/);

        assert.ok(record.finding);
        assert.ok(record.nextAction);
        assert.ok(record.reviewTrigger);
        assert.deepEqual(evaluateRelease({ evidence, boundaryEnforceable, signOffRecorded }), record);
      }
    }
  }
  assert.equal(evaluateRelease({ ...initialReleaseConditions, evidence: 'unknown' }).decision, 'Hold the change');
});
