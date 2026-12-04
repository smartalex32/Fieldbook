import type { CatalogIndex } from '../catalog-index.ts';
import type { Preferences, Snapshot } from '../contracts/learning.ts';
import type { PathSummary } from '../contracts/paths.ts';
import { courseProgressById, pathProgress } from './progress.ts';

type Course = CatalogIndex['courses'][number];
type PreferenceInput = Pick<Preferences, 'interests' | 'experienceLevel' | 'goals'>;

export type RecommendationReason =
  | { code: 'interest_match'; params: { discipline: string } | { matchingCount: number; availableCount: number } }
  | { code: 'level_fit'; params: { difficulty: NonNullable<Course['difficulty']> } }
  | { code: 'builds_on'; params: { courseId: string } }
  | { code: 'prepares_for_goal'; params: { goalId: string } }
  | { code: 'partially_complete'; params: { completedCount: number; availableCount: number } };

type Rec = { id: string; score: number; reasons: RecommendationReason[] };

const levels = ['Foundations', 'Applied', 'Advanced'] as const;
const compareText = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;

function preparationFor(goalId: string, courses: ReadonlyMap<string, Course>) {
  const seen = new Set([goalId]);
  const ids: string[] = [];
  let frontier = [goalId];
  for (let depth = 0; depth < 2; depth += 1) {
    const next: string[] = [];
    for (const id of frontier) {
      for (const prerequisite of courses.get(id)?.prerequisiteCourseIds ?? []) {
        if (seen.has(prerequisite) || !courses.has(prerequisite)) continue;
        seen.add(prerequisite);
        next.push(prerequisite);
      }
    }
    ids.push(...next);
    frontier = next;
  }
  return ids;
}

function rank(items: (Rec & { title: string })[]): Rec[] {
  return items.sort((a, b) => b.score - a.score || compareText(a.title, b.title) || compareText(a.id, b.id))
    .map(({ id, score, reasons }) => ({ id, score, reasons }));
}

export function recommend({ index, snapshot, preferences, paths, savedPathIds }: {
  index: CatalogIndex;
  snapshot?: Pick<Snapshot, 'courses'> | null;
  preferences?: PreferenceInput | null;
  // Pass the published summaries returned by the public path API.
  paths: readonly Pick<PathSummary, 'id' | 'name' | 'courseIds'>[];
  savedPathIds: readonly string[];
}): { courses: Rec[]; paths: Rec[] } {
  const progress = courseProgressById(index, snapshot);
  const courses = new Map(index.courses.map(course => [course.id, course]));
  const completed = new Set([...progress.values()].filter(item => item.status === 'completed').map(item => item.courseId));
  const interests = new Set(preferences?.interests);
  const saved = new Set(savedPathIds);
  const highestLevel = levels.findLastIndex(level => index.courses.some(course =>
    course.difficulty === level && completed.has(course.id),
  ));
  const level = preferences?.experienceLevel ?? (highestLevel < 0 ? undefined : levels[Math.min(highestLevel + 1, levels.length - 1)]);
  const goalsByPreparation = new Map<string, string>();
  for (const goal of [...new Set(preferences?.goals)].sort(compareText)) {
    if (completed.has(goal)) continue;
    for (const id of preparationFor(goal, courses)) {
      if (!goalsByPreparation.has(id)) goalsByPreparation.set(id, goal);
    }
  }

  const courseRecommendations = index.courses.filter(course => !completed.has(course.id)).map(course => {
    const reasons: RecommendationReason[] = [];
    let score = 0;
    if (interests.has(course.discipline)) {
      reasons.push({ code: 'interest_match', params: { discipline: course.discipline } });
      score += 3;
    }
    if (course.difficulty && course.difficulty === level) {
      reasons.push({ code: 'level_fit', params: { difficulty: course.difficulty } });
      score += 2;
    }
    const preparation = [...new Set(course.prerequisiteCourseIds)].filter(id => completed.has(id)).sort(compareText).slice(0, 2);
    for (const id of preparation) {
      reasons.push({ code: 'builds_on', params: { courseId: id } });
      score += 2;
    }
    const goalId = goalsByPreparation.get(course.id);
    if (goalId) {
      reasons.push({ code: 'prepares_for_goal', params: { goalId } });
      score += 2;
    }
    return { id: course.id, title: course.title, score, reasons };
  });

  const pathRecommendations = paths.flatMap(path => {
    const state = pathProgress(path, progress);
    if (saved.has(path.id) || state.completedCount === state.availableCount) return [];
    const matchingCount = state.courses.filter(course => {
      const catalogCourse = courses.get(course.courseId);
      return catalogCourse && interests.has(catalogCourse.discipline);
    }).length;
    const reasons: RecommendationReason[] = [];
    let score = matchingCount / state.availableCount;
    if (matchingCount) {
      reasons.push({ code: 'interest_match', params: { matchingCount, availableCount: state.availableCount } });
    }
    if (state.courses.some(course => course.status !== 'not_started')) {
      reasons.push({ code: 'partially_complete', params: { completedCount: state.completedCount, availableCount: state.availableCount } });
      score += 2;
    }
    return [{ id: path.id, title: path.name, reasons, score }];
  });

  return { courses: rank(courseRecommendations), paths: rank(pathRecommendations) };
}
