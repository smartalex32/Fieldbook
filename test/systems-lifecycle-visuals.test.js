import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { courses } from '../src/courses.js';

const rebuilt = ['systems-engineering', 'requirements-engineering', 'digital-engineering-mbse', 'risk-management-decision-analysis', 'root-cause-analysis', 'engineering-process-cmmi'];

for (const id of rebuilt) {
  test(`${id} places every captioned drawing once beside an existing concept`, async () => {
    const { diagrams } = await import(`../src/courses/${id}/content/diagrams.js`);
    const course = courses.find(candidate => candidate.id === id);
    const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
    const folder = new URL(`../src/courses/${id}/figures/`, import.meta.url);
    const source = readdirSync(folder).map(file => readFileSync(new URL(file, folder), 'utf8')).join('\n');
    const placed = [];
    for (const lesson of lessons) {
      const titles = lesson.concepts.map(concept => concept.title);
      assert.ok(titles.includes(lesson.figureAfter), `${lesson.id} places its main drawing after a missing concept`);
      placed.push(lesson.id);
      for (const [title, figures] of Object.entries(lesson.conceptFigures ?? {})) {
        assert.ok(titles.includes(title), `${lesson.id} has no concept called ${title}`);
        placed.push(...[figures].flat());
      }
      assert.ok(lesson.intuition, `${lesson.id} has no everyday opening`);
      if (lesson.lab) assert.ok(course.labs[lesson.lab], `${lesson.id} names an unknown lab`);
    }
    assert.deepEqual([...placed].sort(), Object.keys(diagrams).sort());
    for (const figure of placed) {
      assert.ok(new RegExp(`(^|[\\s{,])'?${figure}'?: \\[`, 'm').test(source), `${figure} is not drawn`);
      const [title, caption] = diagrams[figure];
      assert.ok(title && caption, `${figure} needs a title and a caption`);
    }
    assert.deepEqual([...new Set(lessons.flatMap(({ lab }) => lab ?? []))].sort(), Object.keys(course.labs).sort());
  });
}
