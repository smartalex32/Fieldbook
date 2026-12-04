import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { catalog } from '../src/courses.js';

export function projectCatalog(source) {
  const courses = source.courses.map(course => ({
    id: course.id,
    title: course.title,
    summary: course.summary,
    discipline: source.domainOf(course).id,
    difficulty: course.overview?.difficulty ?? null,
    minutes: course.overview?.minutes ?? 0,
    lessonIds: course.lessons.map(lesson => lesson.id),
    prerequisiteCourseIds: [...new Set(
      (course.overview?.prerequisites ?? [])
        .map(link => link.courseId)
        .filter(id => id !== course.id && source.coursesById.has(id)),
    )],
    assessments: [...course.assessments.values()].map(assessment => ({
      id: assessment.id,
      title: assessment.title,
      scope: assessment.scope,
      revision: assessment.revision ?? 1,
      questions: assessment.questions.map(question => ({
        id: question.id,
        choices: question.choices.length,
        correct: question.correct,
      })),
    })),
  }));
  const generatedFrom = createHash('sha256').update(JSON.stringify(courses)).digest('hex');
  return { generatedFrom, courses };
}

if (import.meta.main) {
  const target = new URL('../shared/generated/catalog-index.json', import.meta.url);
  await mkdir(new URL('./', target), { recursive: true });
  await writeFile(target, JSON.stringify(projectCatalog(catalog)) + '\n');
}
