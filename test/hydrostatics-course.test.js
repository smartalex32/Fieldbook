import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import { definitions } from '../src/courses.js';
import course from '../src/courses/hydrostatics-buoyancy-floating-structures/course.js';

test('the course manifest follows the approved plan and has complete learning routes', () => {
  const catalog = indexCatalog([...definitions.filter(entry => entry.id !== course.id), course]);
  const indexed = catalog.coursesById.get(course.id);
  const plan = readFileSync(new URL('../docs/hydrostatics-buoyancy-floating-structures-course-plan.md', import.meta.url), 'utf8');
  const plannedIds = [...plan.matchAll(/\| \x60([a-z-]+)\x60 \| .+ \| (?:I|F|L)/g)].map(match => match[1]);
  assert.deepEqual(indexed.lessons.map(lesson => lesson.id), plannedIds);
  assert.equal(indexed.assessments.size, 25);
  const completed = new Set();
  for (const group of course.curriculum) {
    for (const unit of group.units) {
      const [opening, ...practice] = unit.lessons;
      assert.equal(opening.intro, true);
      assert.equal(opening.questions.length, 0);
      assert.ok(practice[0].prerequisites.includes(opening.id));
      for (const lesson of unit.lessons) {
        assert.ok(lesson.sources.length >= 1);
        assert.ok((lesson.prerequisites ?? []).every(id => completed.has(id)));
        if (lesson.lab) assert.ok(course.labs[lesson.lab] && lesson.labPrompt);
        if (!lesson.intro) assert.ok(lesson.questions.length && lesson.knowledgeCheck && lesson.examples.length);
        completed.add(lesson.id);
      }
    }
  }
  const drawings = indexed.lessons.flatMap(lesson => {
    const headings = lesson.concepts.map(concept => concept.title);
    assert.ok(lesson.illustration && headings.includes(lesson.figureAfter));
    for (const heading of Object.keys(lesson.conceptFigures)) assert.ok(headings.includes(heading));
    return [lesson.figureId, ...Object.values(lesson.conceptFigures).flat()];
  });
  assert.equal(drawings.length, 55);
  assert.equal(new Set(drawings).size, drawings.length);
  assert.equal(indexed.lessons.filter(lesson => lesson.lab).length, 18);
});
