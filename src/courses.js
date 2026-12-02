import { lazy } from 'react';
import { curriculum } from './content/curriculum.js';

const definitions = [
  {
    id: 'radar',
    title: 'Radar',
    summary: 'Learn how radar works, from the first echo through signal processing and real-world applications.',
    curriculum,
    Sources: lazy(() => import('./Sources.jsx')),
    Illustration: lazy(() => import('./StaticIllustration.jsx')),
  },
];

export function normalizeSearch(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const byTitle = new Intl.Collator('en', { sensitivity: 'base' });

export const courses = definitions.map(course => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit =>
    unit.lessons.map((lesson, index) => ({
      ...lesson, group, unit, position: index + 1,
      searchText: normalizeSearch([
        lesson.title, lesson.summary, ...lesson.concepts.flatMap(({ title, text }) => [title, text]),
      ].join(' ')),
    })),
  ));
  return { ...course, lessons, lessonsById: new Map(lessons.map(lesson => [lesson.id, lesson])) };
}).sort((a, b) => byTitle.compare(a.title, b.title));

const coursesById = new Map(courses.map(course => [course.id, course]));

export function courseHref(course, lesson) {
  return '#course/' + course.id + (lesson ? '/' + lesson.id : '');
}

export function resolveRoute(hash) {
  const id = hash.slice(1);
  const [, courseId, lessonId, extra] = id.split('/');
  if (id.startsWith('course/') && extra === undefined) {
    const course = coursesById.get(courseId);
    if (course) {
      if (lessonId === 'sources' && course.Sources) return { page: 'sources', course };
      const lesson = lessonId ? course.lessonsById.get(lessonId) : course.lessons[0];
      if (lesson) return { page: 'lesson', course, lesson };
    }
  }

  // Original links belong to Radar, including links published in the source audit.
  const radar = coursesById.get('radar');
  if (id === 'sources') return { page: 'sources', course: radar };
  if (id === 'labs' || id.startsWith('lab/')) {
    const lesson = radar.lessons.find(entry => entry.lab === (id === 'labs' ? 'pulse' : id.slice(4)));
    if (lesson) return { page: 'lesson', course: radar, lesson, section: 'illustrations' };
  }
  const lesson = radar.lessonsById.get(id);
  return lesson ? { page: 'lesson', course: radar, lesson } : { page: 'catalog' };
}

export const progressKey = 'fieldbook-course-progress';

export function readProgress(storage) {
  const saved = storage.getItem(progressKey);
  const previous = saved === null
    ? { radar: JSON.parse(storage.getItem('radar-fieldbook-progress')) }
    : JSON.parse(saved);

  return Object.fromEntries(courses.flatMap(course => {
    const completed = previous?.[course.id];
    return Array.isArray(completed)
      ? [[course.id, [...new Set(completed.filter(id => course.lessonsById.has(id)))]]]
      : [];
  }));
}
