import assert from 'node:assert/strict';
import test from 'node:test';
import { applications } from '../src/content/applications.js';
import { course } from '../src/content/course.js';
import { technology } from '../src/content/technology.js';
import { labs } from '../src/labs/registry.js';

const groups = [...Object.values(course), technology, applications];
const lessons = groups.flat();

test('Every lesson has a unique route, substantive content, a lab, and a source', () => {
  assert.ok(groups.every(group => group.length > 0));
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
  for (const lesson of lessons) {
    assert.match(lesson.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(lesson.title && lesson.summary && labs[lesson.lab], lesson.id);
    assert.ok(lesson.concepts.length > 0 && lesson.concepts.every(({ title, text }) => title && text), lesson.id);
    assert.ok(lesson.questions.length > 0 && lesson.questions.every(({ prompt, answer }) => prompt && answer), lesson.id);
    assert.ok(lesson.sources.length > 0 && lesson.sources.every(({ label, url }) => label && (!url || url.startsWith('https://'))), lesson.id);
  }
});

test('All 64 numbered sections appear in the corresponding coursebook track', () => {
  for (const [track, lessons] of Object.entries(course)) {
    const firstPhase = track === 'foundations' ? 0 : 8;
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
    for (let phase = firstPhase; phase < firstPhase + 8; phase++) {
      for (let section = 1; section <= 4; section++) {
        assert.ok(sections.has(phase + '.' + section), track + ' §' + phase + '.' + section);
      }
    }
  }
});

test('Each lab supports at least one lesson', () => {
  for (const id of Object.keys(labs)) {
    assert.ok(lessons.some(lesson => lesson.lab === id), id);
  }
});
