import type { CatalogIndex } from '../catalog-index.ts';
import type { Snapshot } from '../contracts/learning.ts';

type Course = CatalogIndex['courses'][number];
type CourseLearning = Snapshot['courses'][string];

export type ProgressStatus = 'completed' | 'in_progress' | 'not_started';

export function courseProgress(course: Course, state?: CourseLearning) {
  const completed = new Set(state?.completed.map(item => item.lessonId));
  const unfinished = course.lessonIds.filter(id => !completed.has(id));
  const lessonCount = course.lessonIds.length;
  const completedCount = lessonCount - unfinished.length;
  const previous = state?.lastLessonId;
  const hasActivity = state?.lastActivityAt || (previous && course.lessonIds.includes(previous))
    || course.assessments.some(assessment => state && Object.hasOwn(state.latest, assessment.id));
  let status: ProgressStatus = 'not_started';
  if (lessonCount && !unfinished.length) status = 'completed';
  else if (completedCount || hasActivity) status = 'in_progress';

  const resumeLessonId = previous && unfinished.includes(previous) ? previous : unfinished[0];
  return { courseId: course.id, status, completedCount, lessonCount, resumeLessonId };
}

export function courseProgressById(index: CatalogIndex, snapshot?: Pick<Snapshot, 'courses'> | null) {
  const states = snapshot?.courses ?? {};
  return new Map(index.courses.map(course => [
    course.id,
    courseProgress(course, Object.hasOwn(states, course.id) ? states[course.id] : undefined),
  ]));
}

type CourseProgress = ReturnType<typeof courseProgress>;

export function pathProgress(
  path: { courseIds: readonly string[] },
  progress: ReadonlyMap<string, CourseProgress>,
) {
  const courses = [...new Set(path.courseIds)].flatMap(id => {
    const course = progress.get(id);
    return course ? [course] : [];
  });
  const completedCount = courses.filter(course => course.status === 'completed').length;
  return {
    courses,
    completedCount,
    availableCount: courses.length,
    nextCourseId: courses.find(course => course.status !== 'completed')?.courseId,
  };
}

export function continueLearning(index: CatalogIndex, snapshot: Pick<Snapshot, 'courses'>) {
  const progress = courseProgressById(index, snapshot);
  const resumable = index.courses.flatMap(course => {
    const current = progress.get(course.id);
    if (current?.status !== 'in_progress' || !current.resumeLessonId) return [];
    const record = snapshot.courses[course.id];
    const lastActivityTime = record.lastActivityAt ? Date.parse(record.lastActivityAt) : 0;
    const lessonIds = new Set(course.lessonIds);
    const activityTime = record.completed.reduce((latest, lesson) => lessonIds.has(lesson.lessonId)
      ? Math.max(latest, Date.parse(lesson.at))
      : latest, lastActivityTime);
    return [{ ...current, resumeLessonId: current.resumeLessonId, activityTime }];
  });
  return resumable.sort((a, b) => b.activityTime - a.activityTime || (a.courseId < b.courseId ? -1 : 1));
}
