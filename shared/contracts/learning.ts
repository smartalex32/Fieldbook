import { z } from 'zod';
import { difficulty, slug, timestamp, version } from './common.ts';

export const epoch = z.int().nonnegative().max(2147483647);
const scoreFields = {
  correct: z.int().nonnegative(),
  total: z.int().positive(),
  revision: version,
};
const validScore = (score: { correct: number; total: number }) => score.correct <= score.total;
const score = z.strictObject(scoreFields).refine(validScore);
const scoredBy = z.enum(['server', 'client']);
const source = z.enum(['app', 'import']);

export const attempt = z.strictObject({
  id: z.uuid(),
  courseId: slug,
  assessmentId: slug,
  ...scoreFields,
  submittedAt: timestamp,
  scoredBy,
  source,
  current: z.boolean(),
}).refine(validScore);

const latestAttempt = z.strictObject({
  attemptId: z.uuid(),
  ...scoreFields,
  submittedAt: timestamp,
  scoredBy,
}).refine(validScore);

export const courseLearning = z.strictObject({
  epoch,
  lastLessonId: slug.optional(),
  lastActivityAt: timestamp.optional(),
  completed: z.array(z.strictObject({ lessonId: slug, at: timestamp })),
  latest: z.record(slug, latestAttempt),
});

export const snapshot = z.strictObject({
  etag: z.string(),
  courses: z.record(slug, courseLearning),
});

const operationFields = { opId: z.uuid(), occurredAt: timestamp, courseId: slug, epoch };

export const learningOperation = z.discriminatedUnion('type', [
  z.strictObject({ ...operationFields, type: z.literal('lesson.set'), lessonId: slug, completed: z.boolean() }),
  z.strictObject({ ...operationFields, type: z.literal('course.visit'), lessonId: slug }),
  z.strictObject({
    ...operationFields,
    type: z.literal('assessment.submit'),
    attemptId: z.uuid(),
    assessmentId: slug,
    ...scoreFields,
    answers: z.record(slug, z.int().nonnegative()),
  }).refine(validScore),
]);

export const learningBatch = z.strictObject({ ops: z.array(learningOperation).min(1).max(100) });
export const operationResult = z.strictObject({
  opId: z.uuid(),
  status: z.enum(['applied', 'duplicate', 'superseded', 'stale_epoch', 'rejected']),
  reason: z.enum(['unknown_course', 'unknown_lesson', 'unknown_assessment', 'invalid', 'expired', 'attempt_limit']).optional(),
});

export const resetLearning = z.discriminatedUnion('scope', [
  z.strictObject({ scope: z.literal('course'), courseId: slug }),
  z.strictObject({ scope: z.literal('all') }),
]);

export const portableProgress = z.strictObject({
  format: z.literal('fieldbook-progress'),
  version: z.literal(1),
  exportedAt: timestamp,
  origin: z.url().optional(),
  completion: z.record(slug, z.array(slug)),
  resume: z.record(slug, slug),
  latestScores: z.record(slug, z.record(slug, score)),
});

export const importProgress = z.strictObject({
  progress: portableProgress,
  epochs: z.record(slug, epoch),
});

const preferenceFields = {
  interests: z.array(slug).max(20),
  experienceLevel: difficulty.nullable(),
  goals: z.array(slug).max(20),
};
export const writePreferences = z.strictObject({ ...preferenceFields, version: epoch });
export const preferences = writePreferences.extend({ updatedAt: timestamp.nullable() });

export const assessmentHistoryQuery = z.strictObject({
  courseId: slug.optional(),
  assessmentId: slug.optional(),
  before: z.string().max(140).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export type LearningOperation = z.infer<typeof learningOperation>;
export type OperationResult = z.infer<typeof operationResult>;
export type Snapshot = z.infer<typeof snapshot>;
export type PortableProgress = z.infer<typeof portableProgress>;
export type Preferences = z.infer<typeof preferences>;
