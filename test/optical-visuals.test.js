import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog, courses } from '../src/courses.js';
import { courseEquationTerms } from './fixtures/equation-terms.js';

const rebuilt = ['photonics-laser-engineering', 'electro-optical-infrared-engineering', 'synthetic-aperture-radar-imaging'];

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
      if (lesson.figureAfter) {
        assert.ok(titles.includes(lesson.figureAfter), `${lesson.id} places its main drawing after a missing concept`);
        placed.push(lesson.id);
      }
      for (const [title, figures] of Object.entries(lesson.conceptFigures ?? {})) {
        assert.ok(titles.includes(title), `${lesson.id} has no concept called ${title}`);
        placed.push(...[figures].flat());
      }
      assert.ok(lesson.figureAfter || lesson.conceptFigures, `${lesson.id} has no drawing`);
      assert.ok(lesson.intuition, `${lesson.id} has no everyday opening`);
    }
    assert.deepEqual([...placed].sort(), Object.keys(diagrams).sort());
    for (const figure of placed) {
      assert.ok(new RegExp(`(^|[\\s{,])'?${figure}'?: \\[`, 'm').test(source), `${figure} is not drawn`);
      const [title, caption] = diagrams[figure];
      assert.ok(title && caption, `${figure} needs a title and a caption`);
      assert.doesNotMatch(caption, /—/, `${figure} uses a dash in its caption`);
    }
  });

  test(`${id} explains every symbol in its equations`, () => {
    const missing = courseEquationTerms(catalog.coursesById.get(id)).filter(term => !term.explanation);
    assert.deepEqual(missing.map(({ where, key }) => `${where}: ${key}`), []);
  });
}
