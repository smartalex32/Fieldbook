import { z } from 'zod';
import { profile, slug } from '../shared/contracts/common.ts';

const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);
const placeholder = /^(?:change.?me|replace|your[-_ ]|example[-_ ]|placeholder|insert[-_ ]|secret$|better-auth-secret)/i;
const credential = z.string().trim().min(1).refine(value => !placeholder.test(value));
const hostedDomain = z.string().max(253).regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/);
const discoverySuffix = '/.well-known/openid-configuration';
const providerKinds = ['google', 'github', 'oidc'] as const;
const authSecret = credential.refine(value => new TextEncoder().encode(value).length >= 32 && new Set(value).size >= 8);
const origin = z.url().refine(value => URL.canParse(value) && new URL(value).origin === value.replace(/\/$/, ''));
const discovery = z.url().refine(value => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return !url.username && !url.password && !url.search && !url.hash && url.pathname.endsWith(discoverySuffix);
});

const schema = z.object({
  FIELDBOOK_PROFILE: profile.default('development'),
  PUBLIC_ORIGIN: origin,
  BETTER_AUTH_SECRET: authSecret,
  BETTER_AUTH_TRUSTED_ORIGINS: z.literal('').optional(),
  GUEST_ACCESS: z.enum(['enabled', 'disabled']).default('enabled'),
  AUTH_PROVIDERS: z.string().default('').transform(value => value === '' ? [] : value.split(',').map(id => id.trim()))
    .pipe(z.array(z.enum(providerKinds)).refine(ids => ids.length === new Set(ids).size)),
  AUTH_GOOGLE_CLIENT_ID: credential.optional(),
  AUTH_GOOGLE_CLIENT_SECRET: credential.optional(),
  AUTH_GOOGLE_ALLOWED_HD: hostedDomain.optional(),
  AUTH_GITHUB_CLIENT_ID: credential.optional(),
  AUTH_GITHUB_CLIENT_SECRET: credential.optional(),
  AUTH_OIDC_ID: slug.refine(id => id !== 'google' && id !== 'github').optional(),
  AUTH_OIDC_NAME: z.string().trim().min(1).max(120).optional(),
  AUTH_OIDC_DISCOVERY_URL: discovery.optional(),
  AUTH_OIDC_ISSUER: z.url().optional(),
  AUTH_OIDC_CLIENT_ID: credential.optional(),
  AUTH_OIDC_CLIENT_SECRET: credential.optional(),
  AUTH_OIDC_TRUST_EMAIL_CLAIM: z.enum(['true', 'false']).default('false'),
  COOKIE_PREFIX: z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/).optional(),
  TRUST_PROXY_HEADER: z.string().regex(/^x-[a-z0-9][a-z0-9-]*$/).optional(),
  FEEDBACK_GITHUB_REPOSITORY: z.string().regex(/^[a-z\d][a-z\d-]*\/[a-z\d][a-z\d_.-]*$/i)
    .default('smartalex32/Fieldbook'),
  FEEDBACK_GITHUB_TOKEN: credential.optional(),
}).superRefine((env, ctx) => {
  function invalid(key: keyof typeof env) {
    ctx.addIssue({ code: 'custom', path: [key], message: 'Missing or invalid for the deployment profile' });
  }
  if (!isAllowedUrl(env.PUBLIC_ORIGIN, env.FIELDBOOK_PROFILE)) invalid('PUBLIC_ORIGIN');
  if (env.FIELDBOOK_PROFILE === 'public' && env.GUEST_ACCESS === 'disabled') invalid('GUEST_ACCESS');
  if (env.AUTH_OIDC_TRUST_EMAIL_CLAIM === 'true' &&
      (env.FIELDBOOK_PROFILE === 'public' || !env.AUTH_PROVIDERS.includes('oidc'))) invalid('AUTH_OIDC_TRUST_EMAIL_CLAIM');
  if (env.AUTH_PROVIDERS.includes('google')) {
    if (!env.AUTH_GOOGLE_CLIENT_ID) invalid('AUTH_GOOGLE_CLIENT_ID');
    if (!env.AUTH_GOOGLE_CLIENT_SECRET) invalid('AUTH_GOOGLE_CLIENT_SECRET');
    if (env.FIELDBOOK_PROFILE === 'internal' && !env.AUTH_GOOGLE_ALLOWED_HD) invalid('AUTH_GOOGLE_ALLOWED_HD');
  }
  if (env.AUTH_PROVIDERS.includes('github')) {
    if (!env.AUTH_GITHUB_CLIENT_ID) invalid('AUTH_GITHUB_CLIENT_ID');
    if (!env.AUTH_GITHUB_CLIENT_SECRET) invalid('AUTH_GITHUB_CLIENT_SECRET');
  }
  if (env.AUTH_PROVIDERS.includes('oidc')) {
    if (!env.AUTH_OIDC_ID) invalid('AUTH_OIDC_ID');
    if (!env.AUTH_OIDC_NAME) invalid('AUTH_OIDC_NAME');
    if (!env.AUTH_OIDC_DISCOVERY_URL || !isAllowedUrl(env.AUTH_OIDC_DISCOVERY_URL, env.FIELDBOOK_PROFILE)) {
      invalid('AUTH_OIDC_DISCOVERY_URL');
    }
    if (env.AUTH_OIDC_ISSUER && (
      !isAllowedUrl(env.AUTH_OIDC_ISSUER, env.FIELDBOOK_PROFILE) ||
      env.AUTH_OIDC_ISSUER.replace(/\/$/, '') + discoverySuffix !== env.AUTH_OIDC_DISCOVERY_URL
    )) invalid('AUTH_OIDC_ISSUER');
    if (!env.AUTH_OIDC_CLIENT_ID) invalid('AUTH_OIDC_CLIENT_ID');
    if (!env.AUTH_OIDC_CLIENT_SECRET) invalid('AUTH_OIDC_CLIENT_SECRET');
  }
  if (!env.AUTH_PROVIDERS.length && (env.GUEST_ACCESS === 'disabled' || env.FIELDBOOK_PROFILE !== 'development')) {
    invalid('AUTH_PROVIDERS');
  }
});

function isAllowedUrl(value: string, deploymentProfile: z.infer<typeof profile>) {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' ||
    (deploymentProfile === 'development' && url.protocol === 'http:' && loopback.has(url.hostname));
}

type Client = { clientId: string; clientSecret: string };
type Provider = { id: string; name: string } & Client & (
  { kind: 'google'; hd?: string } |
  { kind: 'github' } |
  { kind: 'oidc'; discoveryUrl: string; issuer: string; trustEmailClaim: boolean }
);

export function readConfig(input: Record<string, unknown>) {
  const env = parseConfig(schema, input);
  const providers = env.AUTH_PROVIDERS.map<Provider>(kind => {
    if (kind === 'google') return {
      kind, id: 'google', name: 'Google', clientId: env.AUTH_GOOGLE_CLIENT_ID!,
      clientSecret: env.AUTH_GOOGLE_CLIENT_SECRET!, hd: env.AUTH_GOOGLE_ALLOWED_HD,
    };
    if (kind === 'github') return {
      kind, id: 'github', name: 'GitHub', clientId: env.AUTH_GITHUB_CLIENT_ID!,
      clientSecret: env.AUTH_GITHUB_CLIENT_SECRET!,
    };
    return {
      kind, id: env.AUTH_OIDC_ID!, name: env.AUTH_OIDC_NAME!, clientId: env.AUTH_OIDC_CLIENT_ID!,
      clientSecret: env.AUTH_OIDC_CLIENT_SECRET!, discoveryUrl: env.AUTH_OIDC_DISCOVERY_URL!,
      issuer: env.AUTH_OIDC_ISSUER ?? env.AUTH_OIDC_DISCOVERY_URL!.slice(0, -discoverySuffix.length),
      trustEmailClaim: env.AUTH_OIDC_TRUST_EMAIL_CLAIM === 'true',
    };
  });

  return {
    profile: env.FIELDBOOK_PROFILE,
    origin: new URL(env.PUBLIC_ORIGIN).origin,
    secret: env.BETTER_AUTH_SECRET,
    guestAccess: env.GUEST_ACCESS === 'enabled',
    providers,
    cookiePrefix: env.COOKIE_PREFIX ?? `fieldbook-${env.FIELDBOOK_PROFILE}`,
    proxyHeader: env.TRUST_PROXY_HEADER,
    feedback: env.FEEDBACK_GITHUB_TOKEN ? {
      repository: env.FEEDBACK_GITHUB_REPOSITORY,
      token: env.FEEDBACK_GITHUB_TOKEN,
    } : undefined,
  };
}

export type AppConfig = ReturnType<typeof readConfig>;

export function parseConfig<T>(validator: z.ZodType<T>, input: unknown): T {
  const result = validator.safeParse(input);
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map(issue => issue.path.join('.')))];
    throw new Error(`Missing or invalid configuration: ${fields.join(', ')}`);
  }
  return result.data;
}
