import { z } from 'zod';

export const slug = z.string().max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const timestamp = z.iso.datetime({ offset: true });
export const version = z.int().min(1).max(2147483647);
export const difficulty = z.enum(['Foundations', 'Applied', 'Advanced']);
export const profile = z.enum(['public', 'internal', 'development']);

export const configuration = z.strictObject({
  profile,
  guestAccess: z.boolean(),
  providers: z.array(z.strictObject({
    id: slug,
    name: z.string().min(1).max(120),
    kind: z.enum(['google', 'github', 'oidc']),
  })),
  catalogVersion: z.string(),
  feedbackEnabled: z.boolean().optional(),
});

export const account = z.strictObject({
  user: z.strictObject({
    id: z.string().min(1),
    name: z.string(),
    email: z.email(),
    image: z.string().nullable().optional(),
  }),
  roles: z.array(z.literal('admin')),
});

export const expectedAccountHeader = 'X-Fieldbook-Account';
export const errorEnvelope = z.strictObject({
  error: z.strictObject({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
