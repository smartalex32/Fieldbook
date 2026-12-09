import { indexCatalog } from './catalog/manifest.js';
import { domainProfiles, otherDomain } from './catalog/domains.js';
import { legacyDisciplineOf, legacyDomains } from './catalog/legacy-domains.js';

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

export function domainHref(domain) {
  return '#domain/' + domain.id;
}

// Keep registry order within each domain, independently of the alphabetical course index.
function groupDomains(courses, planned) {
  const domains = [
    ...Object.entries(domainProfiles).map(([id, profile]) => ({ id, ...profile })),
    otherDomain,
  ].map(domain => ({
    ...domain,
    courses: courses.filter(course => (course.overview?.discipline ?? otherDomain.id) === domain.id),
    planned: planned.filter(course => course.discipline === domain.id),
  })).filter(domain => domain.courses.length || domain.planned.length);
  const domainsByCourse = new Map(domains.flatMap(domain => domain.courses.map(course => [course.id, domain])));
  return { domains, domainsByCourse };
}

export function createCatalog(definitions, { legacyCourseId, planned = [] } = {}) {
  const indexed = indexCatalog(definitions);
  const { courses, coursesById } = indexed;
  const { domains, domainsByCourse } = groupDomains(
    definitions.map(({ id }) => coursesById.get(id)),
    planned.filter(({ id }) => !coursesById.has(id)),
  );
  const previousDomains = legacyDomains.map(({ id, title, label, summary }) => ({
    id, title, label, summary, planned: [],
    courses: courses.filter(course => legacyDisciplineOf(course) === id),
  })).filter(domain => domain.courses.length);
  const domainsById = new Map([...domains, ...previousDomains].map(domain => [domain.id, domain]));
  const legacy = coursesById.get(legacyCourseId);

  function resolveRoute(hash) {
    const id = hash.slice(1);
    if (id.startsWith('domain/')) {
      const domain = domainsById.get(id.slice(7));
      if (domain) return { page: 'domain', domain };
    }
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
        const lesson = legacy.lessonsById.get(legacy.legacyLabLessons?.[labId])
          ?? legacy.lessons.find(entry => entry.lab === labId);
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

  return {
    ...indexed, domains, resolveRoute, readProgress,
    domainOf: course => domainsByCourse.get(course.id),
  };
}
