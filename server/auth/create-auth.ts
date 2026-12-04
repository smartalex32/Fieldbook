import { betterAuth } from 'better-auth';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { createAuthMiddleware } from 'better-auth/api';
import { verifyProviderIdToken } from 'better-auth/oauth2';
import { genericOAuth } from 'better-auth/plugins/generic-oauth';
import type { BetterAuthPlugin } from 'better-auth';
import type { AppConfig } from '../config.ts';
import type { Database } from '../http.ts';
import * as authSchema from '../db/schema/auth.ts';

export const sessionFreshAge = 86_400;

type AuthOptions = {
  clientIpHeader: string;
  loadProviders?: boolean;
  backgroundTask?: (task: Promise<unknown>) => void;
  log?: (event: string) => void;
};

export function createAuth(config: AppConfig, db: Database, options: AuthOptions) {
  const { providers } = config;
  const google = providers.find(provider => provider.kind === 'google');
  const github = providers.find(provider => provider.kind === 'github');
  const oidc = providers.find(provider => provider.kind === 'oidc');
  const plugins: BetterAuthPlugin[] = [];
  if (options.loadProviders !== false && google) {
    plugins.push({
      id: 'fieldbook-google-callback-verification',
      init(ctx) {
        const provider = ctx.socialProviders.find(provider => provider.id === 'google');
        if (!provider) throw new Error('Google provider missing.');
        // In 1.7.29 the built-in callback profile reader decodes Google's
        // token. Apply the library's verifier before using that reader.
        const getUserInfo = provider.getUserInfo.bind(provider);
        provider.requiresIdTokenNonce = true;
        const authorize = provider.createAuthorizationURL.bind(provider);
        provider.createAuthorizationURL = async request => {
          const url = await authorize(request);
          if (request.idTokenNonce) url.searchParams.set('nonce', request.idTokenNonce);
          return url;
        };
        provider.getUserInfo = async tokens => {
          if (!tokens.idToken || !tokens.expectedIdTokenNonce ||
              !await verifyProviderIdToken(provider, tokens.idToken, tokens.expectedIdTokenNonce)) {
            options.log?.('google_identity_rejected');
            return null;
          }
          return getUserInfo(tokens);
        };
      },
    });
  }
  if (options.loadProviders !== false && oidc) {
    plugins.push(genericOAuth({
      config: [{
        providerId: oidc.id,
        name: oidc.name,
        clientId: oidc.clientId,
        clientSecret: oidc.clientSecret,
        discoveryUrl: oidc.discoveryUrl,
        requireIdTokenVerification: true,
        pkce: true,
        scopes: ['openid', 'email', 'profile'],
        accountSubject: ({ tokens, profile }) => {
          // The generic provider can otherwise obtain a profile from UserInfo
          // when the token response omits the ID token.
          if (!tokens.idToken || profile.iss !== oidc.issuer || typeof profile.sub !== 'string') {
            return '';
          }
          return profile.sub;
        },
        disableProviderLogout: true,
      }],
    }));
  }
  return betterAuth({
    appName: 'Fieldbook',
    baseURL: config.origin,
    basePath: '/api/auth',
    trustedOrigins: [config.origin],
    secret: config.secret,
    database: drizzleAdapter(db, { provider: 'pg', schema: authSchema, transaction: true }),
    socialProviders: options.loadProviders === false ? {} : {
      google: google && {
        clientId: google.clientId,
        clientSecret: google.clientSecret,
        hd: google.hd,
        prompt: 'select_account',
        accessType: 'online',
        includeGrantedScopes: false,
      },
      github: github && { clientId: github.clientId, clientSecret: github.clientSecret },
    },
    plugins,
    hooks: {
      before: createAuthMiddleware(async ctx => {
        if (ctx.path !== '/sign-out') return;
        const token = await ctx.getSignedCookie(ctx.context.authCookies.sessionToken.name, ctx.context.secret);
        // The built-in endpoint still clears the cookies. Surface a failed
        // database revocation instead of reporting a successful sign-out.
        if (token) await ctx.context.internalAdapter.deleteSession(token);
      }),
    },
    advanced: {
      trustedProxyHeaders: false,
      useSecureCookies: config.origin.startsWith('https:'),
      cookiePrefix: config.cookiePrefix,
      ipAddress: { ipAddressHeaders: [options.clientIpHeader] },
      backgroundTasks: options.backgroundTask && { handler: options.backgroundTask },
    },
    session: {
      expiresIn: 7 * 86_400,
      updateAge: 86_400,
      freshAge: sessionFreshAge,
      cookieCache: { enabled: false },
    },
    user: {
      validateUserInfo({ user, source }) {
        const provider = source.oauth?.providerId;
        const profile = source.oauth?.profile;
        const trustedEmail = user.emailVerified === true || (oidc?.id === provider && oidc?.trustEmailClaim);
        const accepted = source.method === 'oauth' && provider !== undefined &&
          providers.some(candidate => candidate.id === provider) && trustedEmail &&
          (provider !== 'google' || !google?.hd || profile?.hd === google.hd) &&
          (!oidc || provider !== oidc.id || profile?.iss === oidc.issuer);
        if (provider === 'google') options.log?.(accepted ? 'google_identity_accepted' : 'google_identity_rejected');
        if (!accepted) return { error: 'sign_in_failed' };
      },
    },
    account: {
      accountLinking: { enabled: false, trustedProviders: [] },
      storeStateStrategy: 'database',
      storeAccountCookie: false,
      updateAccountOnSignIn: false,
    },
    databaseHooks: {
      account: {
        create: {
          async before(data) {
            return { data: {
              ...data,
              accessToken: null,
              refreshToken: null,
              idToken: null,
              accessTokenExpiresAt: null,
              refreshTokenExpiresAt: null,
            } };
          },
        },
      },
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      window: 60,
      max: 120,
      customRules: { '/sign-in/social': { window: 60, max: 12 } },
    },
    onAPIError: { errorURL: `${config.origin}/?auth=failed` },
    // Better Auth may include provider response bodies in its error arguments.
    logger: { level: 'error', log: () => options.log?.('auth_error') },
  });
}

export type Auth = ReturnType<typeof createAuth>;
