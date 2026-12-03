import { indexCatalog } from './catalog/manifest.js';

export { normalizeSearch } from './catalog/manifest.js';
export const progressKey = 'fieldbook-course-progress';

export function courseHref(course, lesson) {
  return '#course/' + course.id + (lesson ? '/' + lesson.id : '');
}

export function courseOverviewHref(course) {
  return courseHref(course) + '/overview';
}

export function assessmentHref(course, assessment) {
  return courseHref(course) + '/assessment/' + assessment.id;
}

export function createCatalog(definitions, { legacyCourseId, learningPaths = [] } = {}) {
  const indexed = indexCatalog(definitions, learningPaths);
  const { courses, coursesById } = indexed;
  const legacy = coursesById.get(legacyCourseId);

  function resolveRoute(hash) {
    const id = hash.slice(1);
    if (id.startsWith('course/')) {
      const [, courseId, lessonId, extra, unexpected] = id.split('/');
      const course = coursesById.get(courseId);
      if (course && lessonId === 'assessment' && extra && unexpected === undefined) {
        const assessment = course.assessments.get(extra);
        if (assessment && assessment.scope !== 'Knowledge check') return { page: 'assessment', course, assessment };
      }
      if (course && extra === undefined) {
        if (lessonId === 'sources' && course.Sources) return { page: 'sources', course };
        if (lessonId === 'overview') return { page: 'overview', course };
        if (lessonId === 'reference' && (course.glossary?.length || course.reference)) return { page: 'reference', course };
        const lesson = lessonId ? course.lessonsById.get(lessonId) : course.lessonsById.get(course.defaultLessonId) ?? course.lessons[0];
        if (lesson) return { page: 'lesson', course, lesson };
      }
    }
    if (legacy) {
      // The unqualified routes predate the catalog. Keep them scoped to their original course.
      if (id === 'sources' && legacy.Sources) return { page: 'sources', course: legacy };
      if (id === 'labs' || id.startsWith('lab/')) {
        const labId = id === 'labs' ? 'pulse' : id.slice(4);
        const lesson = legacy.lessons.find(entry => entry.lab === labId);
        if (lesson) return { page: 'lesson', course: legacy, lesson, section: 'illustrations' };
      }
      const lesson = legacy.lessonsById.get(id);
      if (lesson) return { page: 'lesson', course: legacy, lesson };
    }
    return { page: 'catalog' };
  }

  function readProgress(storage) {
    const saved = storage.getItem(progressKey);
    const previous = saved === null && legacy
      ? { [legacy.id]: JSON.parse(storage.getItem('radar-fieldbook-progress')) }
      : JSON.parse(saved);

    return Object.fromEntries(courses.flatMap(course => {
      const completed = previous?.[course.id];
      return Array.isArray(completed)
        ? [[course.id, [...new Set(completed.filter(id => course.lessonsById.has(id)))]]]
        : [];
    }));
  }

  return { ...indexed, resolveRoute, readProgress };
}
