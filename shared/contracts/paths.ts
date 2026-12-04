import { z } from 'zod';
import { slug, timestamp, version } from './common.ts';

const uniqueCourseIds = z.array(slug).max(40)
  .refine(ids => new Set(ids).size === ids.length, 'A course can appear only once');

const content = z.strictObject({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(4000),
  courseIds: uniqueCourseIds,
});

export const suggestionWrite = content.refine(item => item.courseIds.length > 0, 'Choose at least one course');
export const pathWrite = content.extend({ slug });
export const updatePath = pathWrite.extend({ version });
export const pathVersion = z.strictObject({ version });

export const pathStatus = z.enum(['draft', 'published', 'archived']);
export const pathOrigin = z.enum(['admin', 'seed', 'import', 'suggestion']);
export const suggestionStatus = z.enum(['open', 'dismissed', 'converted']);

export const pathSummary = pathWrite.extend({ id: z.uuid(), updatedAt: timestamp });
export const pathDetail = pathSummary.extend({
  status: pathStatus,
  version,
  origin: pathOrigin,
  createdAt: timestamp,
  publishedAt: timestamp.optional(),
  archivedAt: timestamp.optional(),
  unavailableCourseIds: z.array(slug),
});

export const pathExport = z.strictObject({
  format: z.literal('fieldbook-paths'),
  version: z.literal(1),
  paths: z.array(pathWrite.extend({ status: pathStatus })).min(1).max(100),
});

export const pathSeed = pathWrite.extend({ seedKey: slug }).refine(item => item.courseIds.length > 0);

export type PathSummary = z.infer<typeof pathSummary>;
export type PathDetail = z.infer<typeof pathDetail>;
