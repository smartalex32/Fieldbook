import assert from 'node:assert/strict';
import test from 'node:test';
import { applications } from '../src/courses/radar/content/applications.js';
import { course } from '../src/courses/radar/content/course.js';
import { technology } from '../src/courses/radar/content/technology.js';
import { curriculum } from '../src/courses/radar/content/curriculum.js';
import { courseHref, courses, progressKey, readProgress, resolveRoute } from '../src/courses.js';
import { labs } from '../src/courses/radar/labs/registry.js';

const units = curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);

test('The curriculum starts with no prerequisites and preserves each existing lesson', () => {
  assert.equal(curriculum[0].id, 'foundations');
  assert.equal(lessons[0].id, 'listening-for-an-echo');
  assert.ok(units.every(unit => unit.lessons[0].intro));
  assert.ok(lessons.findIndex(lesson => lesson.id === 'pulse-echo') > 1);
  const ids = new Set(lessons.map(lesson => lesson.id));
  for (const lesson of [...Object.values(course).flat(), ...technology, ...applications]) {
    assert.ok(ids.has(lesson.id), lesson.id);
  }
  assert.ok(curriculum.every(group => group.units.length > 1));
  assert.ok(units.every(unit => unit.lessons.length > 1));
  assert.equal(new Set([...curriculum, ...units].map(entry => entry.id)).size, curriculum.length + units.length);
});

test('Radartutorial lessons share primary units with coursebook material', () => {
  const coursebookIds = new Set(Object.values(course).flat().map(lesson => lesson.id));
  const tutorialIds = new Set(technology.map(lesson => lesson.id));
  const relatedUnits = units.filter(unit => unit.lessons.some(lesson => tutorialIds.has(lesson.id)));
  assert.ok(relatedUnits.length > 1);
  for (const unit of relatedUnits) {
    assert.ok(unit.lessons.some(lesson => coursebookIds.has(lesson.id)), unit.title);
  }
});

test('Every Radar lesson has a unique route, substantive content and a source, with labs and practice in applied lessons', () => {
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
  for (const lesson of lessons) {
    assert.match(lesson.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(lesson.title && lesson.summary, lesson.id);
    assert.ok(lesson.concepts.length > 0 && lesson.concepts.every(({ title, text }) => title && text), lesson.id);
    if (!lesson.intro) {
      assert.ok(labs[lesson.lab], lesson.id);
      assert.ok(lesson.questions.length > 0 && lesson.questions.every(({ prompt, answer }) => prompt && answer), lesson.id);
    }
    assert.ok(lesson.sources.length > 0 && lesson.sources.every(({ label, url }) => label && (!url || url.startsWith('https://'))), lesson.id);
  }
});

test('The published curriculum retains all 64 numbered coursebook sections', () => {
  const sections = new Set();
  for (const lesson of lessons) {
    for (const { label } of lesson.sources.filter(source => !source.label.includes('Answer Key'))) {
      for (const match of label.matchAll(/§\s*(\d+)\.(\d+)(?:–(?:\d+\.)?(\d+))?/g)) {
        const [, phase, first, last = first] = match;
        for (let section = Number(first); section <= Number(last); section++) {
          sections.add(phase + '.' + section);
        }
      }
    }
  }
  for (let phase = 0; phase < 16; phase++) {
    for (let section = 1; section <= 4; section++) {
      assert.ok(sections.has(phase + '.' + section), '§' + phase + '.' + section);
    }
  }
});

test('Each lab supports at least one lesson', () => {
  for (const id of Object.keys(labs)) {
    assert.ok(lessons.some(lesson => lesson.lab === id), id);
  }
});

test('Course links keep lesson navigation and legacy Radar bookmarks working', () => {
  const radar = courses.find(course => course.id === 'radar');
  const lesson = radar.lessons.find(lesson => lesson.id === 'pulse-echo');
  assert.equal(resolveRoute('').page, 'catalog');
  assert.equal(resolveRoute('#courses').page, 'catalog');
  assert.equal(resolveRoute(courseHref(radar)).lesson.id, 'what-is-radar');
  assert.deepEqual(resolveRoute(courseHref(radar, lesson)), resolveRoute('#pulse-echo'));
  assert.deepEqual(resolveRoute('#course/radar/sources'), resolveRoute('#sources'));
  assert.equal(resolveRoute('#lab/geometry').section, 'illustrations');
  for (const [labId, lessonId] of [
    ['range', 'radar-history-and-bands'],
    ['propagation', 'waves-polarization-farfield'],
    ['weather', 'clutter-statistics-attribution'],
    ['detection', 'frequency-diversity'],
    ['pipeline', 'interfaces-lifecycle-safety'],
  ]) {
    const route = resolveRoute('#lab/' + labId);
    assert.equal(route.lesson.id, lessonId);
    assert.equal(route.section, 'illustrations');
  }
});

test('Existing Radar progress is restored and newer course progress takes precedence', () => {
  const stored = new Map([[
    'radar-fieldbook-progress',
    JSON.stringify(['pulse-echo', 'pulse-echo', 'removed-lesson']),
  ]]);
  const storage = { getItem: key => stored.get(key) ?? null };

  assert.deepEqual(readProgress(storage), { radar: ['pulse-echo'] });
  stored.set(progressKey, JSON.stringify({ radar: ['what-is-radar'] }));
  assert.deepEqual(readProgress(storage), { radar: ['what-is-radar'] });
  stored.set(progressKey, '{}');
  assert.deepEqual(readProgress(storage), {});
});
