import { normalizeSearch } from '../../catalog.js';

const indexes = new WeakMap();

export function recommendationIndex(catalog) {
  if (!indexes.has(catalog)) {
    indexes.set(catalog, {
      courses: catalog.courses.map(course => ({
        id: course.id,
        title: course.title,
        discipline: catalog.domainOf(course).id,
        difficulty: course.overview?.difficulty ?? null,
        lessonIds: course.lessons.map(lesson => lesson.id),
        prerequisiteCourseIds: [...new Set((course.overview?.prerequisites ?? [])
          .map(link => link.courseId)
          .filter(id => id !== course.id && catalog.coursesById.has(id)))],
        assessments: [...course.assessments.values()].map(({ id }) => ({ id })),
      })),
    });
  }
  return indexes.get(catalog);
}

// The view includes pending completion and resume changes. Keep snapshot timestamps
// where available and use an undated value for guest and still-pending completions.
export function learningSnapshot(view) {
  const saved = view.snapshot?.courses ?? {};
  const ids = new Set([...Object.keys(view.progress), ...Object.keys(view.records), ...Object.keys(saved)]);
  return {
    courses: Object.fromEntries([...ids].map(id => {
      const record = view.records[id];
      const previous = saved[id];
      const timestamps = new Map(previous?.completed.map(lesson => [lesson.lessonId, lesson.at]));
      return [id, {
        lastActivityAt: previous?.lastActivityAt,
        lastLessonId: record?.lastLesson,
        completed: (view.progress[id] ?? []).map(lessonId => ({
          lessonId, at: timestamps.get(lessonId) ?? '1970-01-01T00:00:00.000Z',
        })),
        latest: { ...previous?.latest, ...record?.scores },
      }];
    })),
  };
}

export function practiceFallback(view, accountId) {
  const rows = accountId
    ? Object.entries(view.snapshot?.courses ?? {}).flatMap(([courseId, course]) =>
      Object.entries(course.latest).map(([assessmentId, score]) => ({
        ...score, id: score.attemptId, courseId, assessmentId,
      })))
    : Object.entries(view.records).flatMap(([courseId, record]) =>
      Object.entries(record.scores ?? {}).map(([assessmentId, score]) => ({
        ...score, id: courseId + '/' + assessmentId, courseId, assessmentId,
      })));
  return accountId ? rows.sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt)) : rows;
}

export function matchesSearch(query, ...fields) {
  const text = normalizeSearch(fields.join(' '));
  return normalizeSearch(query).split(' ').every(word => text.includes(word));
}

export function starterCourses(index, paths, progress) {
  const starts = new Map();
  for (const path of paths) {
    const id = path.courseIds[0];
    if (id) starts.set(id, (starts.get(id) ?? 0) + 1);
  }
  return index.courses.filter(course => !course.prerequisiteCourseIds.length
      && progress.get(course.id).status === 'not_started')
    .map(course => ({
      id: course.id,
      title: course.title,
      pathCount: starts.get(course.id) ?? 0,
      dependents: index.courses.filter(candidate => candidate.prerequisiteCourseIds.includes(course.id)).length,
    }))
    .sort((a, b) => b.pathCount - a.pathCount || b.dependents - a.dependents || a.title.localeCompare(b.title))
    .slice(0, 2)
    .map(({ id, pathCount, dependents }) => ({
      id,
      reasons: [{
        code: 'starter',
        params: { pathCount, dependents },
      }],
    }));
}

export function dateLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric',
    ...(date.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}),
  }).format(date);
}

export function signInHref(hash) {
  return '#sign-in?return=' + encodeURIComponent(hash);
}

export const pathHref = slug => '#path/' + slug;
export const savedPathsHref = '#paths?saved=1';
