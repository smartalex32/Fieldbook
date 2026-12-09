import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import measurements from '../browser/fixtures/measurements/course.js';
import { createCatalog, courseHref, progressKey } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import radar from '../src/courses/radar/course.js';

test('A second manifest registers independently and shares the catalog navigation', () => {
  const { courses, resolveRoute } = createCatalog([radar, measurements], { legacyCourseId: 'radar' });
  assert.deepEqual(courses.map(course => course.id), ['measurements', 'radar']);

  const [measurementCourse, radarCourse] = courses;
  const measurementLesson = resolveRoute(courseHref(measurementCourse));
  assert.equal(measurementLesson.lesson.id, 'pulse-echo');
  assert.equal(measurementLesson.lesson.title, 'Choose a unit');
  assert.equal(measurementLesson.lesson.position, 1);
  assert.match(measurementLesson.lesson.searchText, /scale factor/);
  assert.notEqual(measurementCourse.labs.pulse.Component, radarCourse.labs.pulse.Component);
  assert.equal(resolveRoute(courseHref(measurementCourse) + '/sources').course, measurementCourse);
  assert.equal(resolveRoute('#pulse-echo').course, radarCourse);
  assert.equal(resolveRoute('#lab/pulse').course, radarCourse);
  assert.equal(resolveRoute('#course/measurements/missing').page, 'catalog');
  assert.equal(Reflect.has(measurements, 'lessons'), false);
});

test('Courses without a discipline appear in a fallback domain', () => {
  const { domains, domainOf, resolveRoute } = createCatalog([radar, measurements], { legacyCourseId: 'radar' });
  assert.deepEqual(domains.map(domain => [domain.id, domain.courses.map(course => course.id)]),
    [['electromagnetics-photonics', ['radar']], ['other', ['measurements']]]);
  const [, measurementCourse] = domains;
  assert.equal(resolveRoute('#domain/other').domain, measurementCourse);
  assert.equal(domainOf(measurementCourse.courses[0]).id, 'other');
});

test('Progress stays scoped when two courses use the same lesson ID', () => {
  const { readProgress } = createCatalog([radar, measurements], { legacyCourseId: 'radar' });
  const stored = new Map([['radar-fieldbook-progress', '["pulse-echo"]']]);
  const storage = { getItem: key => stored.get(key) ?? null };

  assert.deepEqual(readProgress(storage), { radar: ['pulse-echo'] });

  stored.set(progressKey, JSON.stringify({ measurements: ['pulse-echo', 'pulse-echo', 'missing'] }));
  assert.deepEqual(readProgress(storage), { measurements: ['pulse-echo'] });
});

test('A catalog can omit legacy routing and sources', () => {
  const { Sources, ...courseWithoutSources } = measurements;
  const { resolveRoute, readProgress } = createCatalog([courseWithoutSources]);
  assert.equal(resolveRoute('#sources').page, 'catalog');
  assert.equal(resolveRoute('#lab/pulse').page, 'catalog');
  assert.equal(resolveRoute('#course/measurements/sources').page, 'catalog');
  assert.equal(resolveRoute('#course/measurements/').lesson.id, 'pulse-echo');
  assert.deepEqual(readProgress({ getItem: () => null }), {});
});

test('Invalid registrations identify broken navigation and lab references', () => {
  const [group] = measurements.curriculum;
  const [unit] = group.units;
  const [lesson] = unit.lessons;
  const withLessons = (...lessons) => ({
    ...measurements, curriculum: [{ ...group, units: [{ ...unit, lessons }] }],
  });

  assert.throws(() => createCatalog([measurements, measurements]), /Duplicate ID "measurements"/);
  assert.throws(() => createCatalog([withLessons(lesson, lesson)]), /Duplicate ID "pulse-echo"/);
  assert.throws(() => createCatalog([withLessons({ ...lesson, id: 'sources' })]), /"sources" is reserved/);
  assert.throws(() => createCatalog([withLessons({ ...lesson, lab: 'missing' })]), /Unknown lab "missing"/);
  assert.throws(
    () => createCatalog([withLessons({ ...lesson, concepts: [{ title: 'Reading a scale' }] })]),
    /Lesson "pulse-echo" in course "measurements", concept 1 needs a nonempty "text" string/,
  );
  assert.throws(
    () => createCatalog([withLessons({ ...lesson, applications: [{ title: 'Apply the scale', text: 'Read a value.' }] })]),
    /Lesson "pulse-echo" in course "measurements" needs a string for "applications"/,
  );
  assert.throws(
    () => createCatalog([{ ...measurements, labs: { pulse: { title: 'Scale control', Component: {} } } }]),
    /Lab "pulse" in course "measurements" needs a React Component/,
  );
});

test('All registered courses and the media fixture have renderable lesson text', () => {
  const { courses } = createCatalog([...definitions, measurements]);
  const equations = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  let inline = 0;
  let display = 0;

  for (const course of courses) {
    for (const [aliases, definition] of course.glossary ?? []) {
      assert.ok(Array.isArray(aliases) && aliases.length > 0, course.id + ' glossary aliases');
      assert.ok(aliases.every(alias => typeof alias === 'string' && alias.trim()), course.id + ' glossary alias');
      assert.ok(typeof definition === 'string' && definition.trim(), course.id + ' glossary definition');
    }

    for (const lesson of course.lessons) {
      const location = course.id + '/' + lesson.id;
      for (const { label, url } of lesson.sources ?? []) {
        assert.ok(typeof label === 'string' && label.trim(), location + ' reference label');
        if (url !== undefined) assert.match(url, /^https:\/\//, location + ' reference URL');
      }

      const fields = [
        lesson.title, lesson.summary, lesson.labPrompt,
        ...lesson.concepts.flatMap(({ title, text }) => [title, text]),
        ...lesson.questions.flatMap(({ prompt, answer }) => [prompt, answer]),
      ].filter(field => field !== undefined);
      for (const field of fields) {
        assert.equal(typeof field, 'string', location);
        assert.doesNotMatch(field.replace(equations, ''), /\\[()[\]]/, location);
        for (const [, math, block] of field.matchAll(equations)) {
          assert.doesNotMatch(math ?? block, /\\[()[\]]/, location);
          assert.doesNotThrow(() => katex.renderToString(math ?? block, {
            displayMode: block !== undefined,
            strict: 'error',
          }), location);
          if (block === undefined) inline++;
          else display++;
        }
      }
    }
  }

  assert.ok(inline > 0 && display > 0);
});

test('Course links in lesson prose resolve through the published catalog', () => {
  const catalog = createCatalog(definitions);
  for (const course of catalog.courses) {
    for (const lesson of course.lessons) {
      const prose = [
        lesson.outcome, lesson.relevance, lesson.intuition, lesson.applications, lesson.takeaways,
        ...lesson.concepts.flatMap(({ text, details, derivation }) => [text, details, derivation]),
        ...(lesson.examples ?? []).map(({ text }) => text),
        ...lesson.questions.map(({ answer }) => answer),
      ].filter(Boolean).join('\n');
      for (const [, destination] of prose.matchAll(/\]\((#course\/[^)]+)\)/g)) {
        const label = course.id + '/' + lesson.id + ' links to ' + destination;
        assert.ok(lesson.markdown, label + ' using Markdown');
        assert.notEqual(catalog.resolveRoute(destination).page, 'catalog', label);
      }
    }
  }
});
