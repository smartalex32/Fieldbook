import { z } from 'zod';
import { difficulty, slug, version } from './contracts/common.ts';

const question = z.strictObject({
  id: slug,
  choices: z.int().min(2),
  correct: z.int().nonnegative(),
}).refine(item => item.correct < item.choices);

const assessment = z.strictObject({
  id: slug,
  title: z.string(),
  scope: z.enum(['Knowledge check', 'Unit assessment', 'Capstone']),
  revision: version,
  questions: z.array(question).min(1),
});

const course = z.strictObject({
  id: slug,
  title: z.string(),
  summary: z.string(),
  discipline: slug,
  difficulty: difficulty.nullable(),
  minutes: z.int().nonnegative(),
  lessonIds: z.array(slug).min(1),
  prerequisiteCourseIds: z.array(slug),
  assessments: z.array(assessment),
});

export const catalogIndex = z.strictObject({
  generatedFrom: z.string().regex(/^[a-f0-9]{64}$/),
  courses: z.array(course),
});

export type CatalogIndex = z.infer<typeof catalogIndex>;
