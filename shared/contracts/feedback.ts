import { z } from 'zod';
import { slug } from './common.ts';

export const feedbackLimits = { summary: 120, comment: 4_000 };

const fields = {
  summary: z.string().trim().min(1).max(feedbackLimits.summary)
    .transform(value => value.replace(/\s+/gu, ' ')),
  comment: z.string().trim().min(1).max(feedbackLimits.comment)
    .transform(value => value.replace(/\r\n?/g, '\n')),
};

export const feedbackSubmission = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('course-request'), ...fields }),
  z.strictObject({ kind: z.literal('course-topic'), courseId: slug, ...fields }),
  z.strictObject({ kind: z.literal('lesson-error'), courseId: slug, lessonId: slug, ...fields }),
]);

export type FeedbackSubmission = z.infer<typeof feedbackSubmission>;
