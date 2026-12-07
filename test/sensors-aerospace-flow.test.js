import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { catalog, courseHref } from '../src/courses.js';
import { createCatalog } from '../src/catalog.js';
import { resumeLesson } from '../src/learning.js';

const documentedCourses = [
  'digital-signal-processing',
  'electrical-engineering-fundamentals',
  'electro-optical-infrared-engineering',
  'gis',
  'guidance-navigation-control',
  'orbital-mechanics-space-systems',
  'radar',
  'rf-electromagnetic-engineering',
  'robotics-autonomous-systems',
  'sensor-fusion-state-estimation',
].map(id => catalog.coursesById.get(id));

test('each course in the Sensors & aerospace concept maps opens with an explanation before practice', () => {
  for (const course of documentedCourses) {
    assert.equal(resumeLesson(course, []).id, course.lessons[0].id);
    assert.equal(catalog.resolveRoute(courseHref(course)).lesson.id, course.defaultLessonId);
    for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
      assert.ok(lessons[0].intro, course.id + '/' + lessons[0].id);
      const firstPractice = lessons.find(lesson => !lesson.intro);
      assert.ok(firstPractice.questions.length > 0, firstPractice.id);
    }
    for (const [index, lesson] of course.lessons.entries()) {
      if (!lesson.intro) continue;
      assert.ok(lesson.minutes > 0 && lesson.sources.length > 0, lesson.id);
      assert.ok(course.lessons[index + 1].prerequisites.includes(lesson.id), lesson.id);
    }
  }
});

test('the concept map lists every lesson and introduction in catalog order', async () => {
  const map = await readFile(new URL('../docs/sensors-aerospace-lesson-flow.md', import.meta.url), 'utf8');
  const sections = map.split(/^## /m).slice(1);
  assert.equal(sections.length, documentedCourses.length);
  for (const [index, course] of documentedCourses.entries()) {
    const section = sections[index];
    assert.ok(section.startsWith(course.title + '\n'), course.id);
    const rows = [...section.matchAll(/^- (?:Start →|↓) \*\*(.+?)\*\* · (.*)$/gm)];
    assert.deepEqual(rows.map(([, title]) => title.replace(/\\([*_])/g, '$1')), course.lessons.map(lesson => lesson.title), course.id);
    assert.deepEqual(rows.map(([, , concepts]) => concepts.startsWith('**Introduction** · ')), course.lessons.map(lesson => Boolean(lesson.intro)), course.id);
  }
});

test('a coming-soon prerequisite must describe a future course without a published route', () => {
  const course = catalog.coursesById.get('orbital-mechanics-space-systems');
  assert.throws(() => createCatalog([{
    ...course,
    overview: {
      ...course.overview,
      prerequisites: [{
        label: 'Future course',
        courseId: 'applied-engineering-mathematics',
        comingSoon: true,
      }],
    },
  }]), /coming soon without a route/);
});
