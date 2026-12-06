# Platform security architecture

Status: proposed for the account-backed platform initiative (Phase 0). It covers authentication, authorization, privacy and data integrity for the public and internal deployments. It does not cover infrastructure hardening such as host, container or network controls. Those belong to the deployment documentation.

This document is defensive. It states the controls Fieldbook must have and how tests show they are in place. It does not describe how to defeat them.

## Starting point

Fieldbook is a static React and Vite application today. It has no server, no accounts and no personal data that leaves the browser. Learning state lives in `localStorage` under keys that published learners depend on:

| Key | Owner | Contents |
| --- | --- | --- |
| `fieldbook-course-progress` | [catalog.js](../src/catalog.js) | Completed lesson IDs per course |
| `fieldbook-learning-records` | [learning.js](../src/learning.js) | Resume lesson and assessment scores per course, with assessment revision |
| `fieldbook-security-plus-practice-sy0-801-v1` | [readiness lab](../src/courses/security-plus/labs/readiness.js) | Security+ practice summary |
| `radar-fieldbook-theme` | [App](../src/app/App.jsx) | Theme preference |

[ADR 0001](adr/0001-course-navigation-and-learning-records.md) chose browser storage on purpose. It notes that a workplace identity, sharing and reporting model would need a separate decision. This document is part of that decision. `readLearningRecords` already discards scores whose total or revision does not match the current assessment. The server must apply the same validation, because client data is not trusted.

## Security objectives

1. A learner's records are visible and changeable only by that learner. Administrators curate learning paths. They do not get access to learner records.
2. Public and internal deployments share code and nothing else: no users, records, secrets, OAuth clients or databases.
3. Identity comes only from verified identity-provider assertions. Fieldbook never handles a password, including LDAP or Active Directory passwords.
4. Nothing a client sends can grant a role or select an organization.
5. Synchronization never silently loses valid progress or undoes an intentional reset.
6. Fieldbook collects the least personal data that cross-device learning needs, says what it keeps, and deletes it on request.
7. Startup fails when security configuration is missing or inconsistent.

## Trust boundaries and threat summary

| Boundary | Main concerns | Primary controls |
| --- | --- | --- |
| Browser and Fieldbook API | Forged cross-site requests, session theft, tampered payloads, cached data exposed to the next account | Same-origin API, Better Auth origin checks, `HttpOnly` `SameSite=Lax` `Secure` cookies, schema validation, `Cache-Control: no-store`, per-account local cache |
| Fieldbook and the identity provider | Tokens from the wrong issuer or audience, an organization claim that is only a hint, unsafe automatic linking | Discovery with ID token verification, PKCE, nonce, exact issuer, server-side `hd` enforcement, explicit linking only |
| Application roles | Self-assigned admin role, admins reading learner data | Server-owned role field, operator-only provisioning, route-level authorization, no user-browsing API for admins |
| Learner data | Cross-account reads, duplicate or reordered writes, stale offline writes after a reset | Ownership taken from the session, per-course generation, idempotency keys, transactions |
| Deployment and deployment | Data or credentials crossing between public and internal | Separate databases, secrets, OAuth clients and cookie names. Path export contains no personal data |
| Operators | Unrecorded privilege changes, secrets in the repository | CLI provisioning with an audit row, secrets only in the runtime environment |

Fieldbook makes no proctoring or certification claims. Assessment scores reported by the client are self-study evidence. Integrity controls aim to keep each account's own records consistent. They are not meant to stop a learner from misreporting their own score. The UI must not present scores as verified credentials (see the [glossary](../GLOSSARY.md) distinction between completion, assessment and readiness).

## Identity providers

### Principles that apply to every provider

- Use Better Auth's built-in Google provider and the `genericOAuth` plugin. Do not write a token verifier or a custom protocol.
- Pin the Better Auth version, and keep the provider tests below running on every upgrade. Several protections described here are library defaults. A default change on upgrade must fail CI rather than pass unnoticed.
- Request only `openid email profile`. Do not request offline access or refresh tokens. Fieldbook needs no provider API access after sign-in.
- Identify an external account by provider and subject (`iss` + `sub`). Better Auth stores this as `providerId` and `accountId`. Each configured `providerId` maps to exactly one issuer. The email address is a display and contact attribute, not an identifier. OIDC Core defines `sub` as unique only within its issuer, and Google says to use `sub`, not `email`, as the user key.
- Enable providers from validated deployment configuration only. Never enable them from the database or a request.
- Do not install the `@better-auth/sso` plugin in the first release. By default it lets any signed-in user register OIDC providers at runtime, and its server-side `signInSSO` call does not check `callbackURL` against `trustedOrigins`. Fieldbook's providers are fixed per deployment, so static `genericOAuth` configuration is enough. If self-service SSO is ever needed, it needs its own review covering `providersLimit: 0` for non-operators, DNS domain verification and package licensing.

### Google, including Workspace restriction with `hd`

The `hd` authorization request parameter only changes the account chooser. Google says not to rely on it for access control, and that the `hd` claim in the ID token must be checked when access is restricted to a domain. An email suffix is not proof of Workspace membership.

Configuration:

- Public deployment: Google with no `hd` restriction. Any verified Google account may sign in when sign-up is open.
- Internal deployment with Google Workspace: set `socialProviders.google.hd` to the exact primary domain, for example `example.com`, from configuration. Better Auth then rejects ID tokens whose `hd` claim is missing or different. Do not use `"*"` internally, because it accepts every Workspace organization.
- Do not override `getUserInfo` for Google. Better Auth's documentation says a custom `getUserInfo` replaces the built-in `hd` check.
- As a second check, reject in `user.validateUserInfo` (or an equivalent before-create hook) when the configured domain and the verified `hd` claim differ. This keeps the restriction in place if a later library version changes how the first check works. Record the check's result in the sign-in audit event.
- If the organization has several Workspace domains, configure an explicit allowlist and check membership in the second check. Do not fall back to matching email suffixes.
- Treat `email_verified: false` as an unverified email. It must never trigger account linking.
- Set `prompt: "select_account"` so users on shared machines pick an account deliberately.

### Generic OIDC (corporate IdP, Keycloak, LDAP and Active Directory)

LDAP and Active Directory reach Fieldbook only through an OIDC provider, either an existing corporate IdP or Keycloak with user federation. Fieldbook never shows a password field and never binds to a directory.

Required `genericOAuth` settings for each provider:

| Setting | Value | Reason |
| --- | --- | --- |
| `discoveryUrl` | The issuer's `/.well-known/openid-configuration` over HTTPS | Supplies the issuer and `jwks_uri` for verification |
| `requireIdTokenVerification` | `true` | Skips the provider instead of decoding an unverified token when discovery has no usable issuer or keys |
| `pkce` | `true` (default) | Binds the authorization code to this client |
| `disableIdTokenNonceBinding` | Unset (`false`) | Keeps nonce binding as OIDC Core requires |
| `scopes` | `["openid", "email", "profile"]` | Least privilege |
| `disableImplicitSignUp` or `disableSignUp` | Set per deployment policy | Controls whether a first sign-in creates an account |
| `mapProfileToUser` | Display name and email only | Must never set a role, organization or other authorization attribute |

Operational requirements:

- Each deployment registers its own OIDC client with exact redirect URIs, never wildcards.
- Internal certificate authorities are trusted through the runtime's CA bundle, for example `NODE_EXTRA_CA_CERTS` on Node.js. Never turn off TLS verification.
- The IdP issuer origin goes in `trustedOrigins` only when the integration requires it.
- If Keycloak is deployed for Fieldbook, it gets a dedicated realm. Its admin console is not exposed through the Fieldbook reverse proxy, and its client maps `email_verified` from the directory honestly.
- IdP groups can control who may sign in, using an optional allowlist of required group values from a verified claim. Groups never grant the Fieldbook administrator role in the first release. This keeps the role model in one place and avoids directory group names becoming an authorization contract.

### Account linking

Linking two providers to one Fieldbook user is useful, but a wrong link hands one person's records to another.

- Set `account.accountLinking.disableImplicitLinking: true`. A sign-in that matches an existing user's email is rejected (`account_not_linked`) instead of being merged.
- Leave `trustedProviders` empty. Better Auth warns that trusted providers raise account takeover risk.
- Keep `allowDifferentEmails` off and `updateUserInfoOnLink` off.
- Allow linking only from an already signed-in session, through `linkSocial`, after a fresh authentication (within `session.freshAge`).
- Keep the default that blocks unlinking the last account (`allowUnlinkingAll` unset).
- Sign-in errors must not reveal whether an email is registered. Use one message for a rejected or unlinked sign-in. "Sign-in could not be completed with this account" is enough, with a support pointer.

## Sessions, requests and redirects

| Control | Setting |
| --- | --- |
| Base URL | Set `baseURL` explicitly for each deployment. Leave `advanced.trustedProxyHeaders` off |
| Secret | A unique `BETTER_AUTH_SECRET` of at least 32 random bytes per deployment, kept only in the runtime secret store. Rotate with the documented `secrets` list. Startup fails if the secret is missing, short or a known placeholder |
| Cookies | `HttpOnly`, `SameSite=Lax`, `Secure` (`advanced.useSecureCookies: true` outside local development). Use a separate `advanced.cookiePrefix` per deployment, for example `fieldbook-public` and `fieldbook-internal`, so cookies stay distinct when hosts share a parent domain |
| Lifetime | `expiresIn` 7 days, `updateAge` 1 day. Internal deployments may shorten these by configuration |
| Fresh authentication | `freshAge` 1 day or less. Account deletion, linking and administrator mutations require a fresh session |
| Cookie cache | Off. A cached session can stay usable on another device after revocation until the cache expires. If performance later needs the cache, keep `maxAge` at 5 minutes or less and bypass it on administrator routes |
| Session rotation | A new session token is issued at sign-in. The test suite asserts that no pre-authentication cookie value survives as the session token |
| Sign-out | Revokes the server session, then clears the account's local cache (see [account isolation](#account-isolation-on-shared-browsers)). Users can list and revoke their other sessions |
| CSRF | Keep Better Auth origin checks on. Never set `disableCSRFCheck` or `disableOriginCheck`. `trustedOrigins` lists only the deployment's own origin, with no localhost in production. Fieldbook's own Hono routes require `Content-Type: application/json` on state-changing requests and reject an `Origin` that is not the deployment origin |
| Redirects | Accept only relative `callbackURL` values that start with a single `/`, as Better Auth does. Application code that builds redirects uses an allowlist of internal route prefixes. Server code that calls `auth.api` directly validates destinations itself, because those calls skip the `trustedOrigins` check |
| Rate limiting | Enable in every environment, including development and tests, so behavior matches production. Use `storage: "database"` or shared secondary storage, because in-memory counters are per Worker isolate or per process and do not hold across instances. On Cloudflare set `advanced.ipAddress.ipAddressHeaders: ["cf-connecting-ip"]`. Behind the internal reverse proxy, configure `trustedProxies` to match that proxy only. Add rules for the application's write endpoints (sync, suggestions, admin) |
| Response headers | API responses: `Cache-Control: no-store` and `Vary: Cookie`. Pages: a Content-Security-Policy with no inline scripts and an explicit `connect-src`, plus `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, and HSTS on HTTPS deployments |

## Roles and administrator provisioning

Fieldbook has three roles: guest (no session), user and administrator. An administrator curates learning paths. That is the only extra capability.

### Role storage

- Store `role` as a server-owned user field declared with `input: false`, so sign-up and update requests cannot set it. The default is `user`.
- Do not enable the Better Auth `admin` plugin in the first release. It adds user listing, session listing, banning and impersonation. Those are user-management powers that conflict with the rule that administrators do not get learner data, and impersonation would expose every learner record. If account suspension is needed later, add it as an operator CLI action.
- Authorization is a server-side check in one module, for example `requireRole('admin')`. Every administrator route uses it. The frontend hides admin navigation for convenience only.

### Provisioning

Administrator rights are granted only by someone with operator access to the deployment, never through the application UI or sign-up.

1. Bootstrap. An operator CLI command, run in the deployment's own environment (`podman exec`, or a one-off Worker task against Neon), grants or revokes the role for an existing user. The user is identified by provider and subject, or by user ID. The command prints the account's provider and email and asks for confirmation.
2. Optional declarative list. `FIELDBOOK_ADMIN_SUBJECTS` lists `providerId:subject` pairs that are promoted on sign-in. Entries are matched on provider and subject, never on email. Removing an entry demotes the user at the next sign-in, and the CLI can demote at once.
3. Audit. Every grant and revocation writes an append-only row with actor, target, time and method. Role changes revoke the target user's other sessions so the new role applies right away.
4. Least privilege. Keep at least one administrator per deployment, and ideally two people. A deployment can run with no administrators. Paths then come only from seeds.

### What administrators can and cannot reach

| Capability | User | Administrator |
| --- | --- | --- |
| Own records, preferences, saved paths | Yes | Yes (own only) |
| Another user's records, sessions or profile | No | No |
| Create, edit, publish, archive, import or export paths | No | Yes |
| Read suggestions | Own only | All. Shown with submitter display name only. No progress data |
| Aggregate statistics | No | Not in the first release. Any later aggregate needs its own privacy review and a minimum group size, and must not support per-person drill-down |

Account export and deletion for someone who cannot sign in is an operator procedure with a recorded reason. It is not an administrator feature.

## Consent and privacy

- Browsing and guest learning never require an account. The catalog does not load identity-provider scripts until the user chooses to sign in.
- The sign-in screen states in a few lines what is stored (identity, progress, assessment results, preferences, saved paths and suggestions), who can see it (the learner, plus operators for support and legal requests), and that administrators cannot see individual progress.
- Internal deployments show that notice too. It must say that Fieldbook does not report learning activity to managers. This matches the product rule that Fieldbook is not an LMS, and it is a promise that code review must protect.
- Guest progress import requires an explicit choice after sign-in. Show a summary of courses, lessons and attempts. Offer import, keep local only, or discard. Never import automatically, and never import into an account other than the one that just signed in.
- No third-party analytics, advertising or session replay. Operational logs record request metadata and pseudonymous user IDs, never lesson answers or email addresses.
- Suggestions are visible to administrators. The suggestion form says so.

## Deployment separation

Public and internal deployments are separate instances of one codebase.

- Each deployment has its own PostgreSQL database, auth secret, OAuth and OIDC clients, cookie prefix, `trustedOrigins`, administrator set and learning paths. Configuration validation refuses to start if a public-profile value such as a Neon host appears in an internal-profile configuration, or the reverse, where that can be detected.
- An internal deployment makes no runtime calls to Cloudflare, Neon or other public services. Google sign-in is optional and is the only external dependency an internal operator can choose.
- Learning path JSON export uses its own schema, made of path metadata and course IDs only. Import validates against that schema and the local catalog. It rejects unknown fields. It never carries user IDs, author identities, timestamps tied to people, or progress.
- A learner's personal export file can be imported into another deployment only by that learner, through the same guest-import confirmation. It carries course, lesson and assessment IDs with results, and no identity.
- Database backups of the internal deployment stay inside the internal environment and follow the organization's retention rules.

## Account isolation on shared browsers

Browser storage is per origin, not per person. The client must not let one account's cached records appear for another account.

- Keep the existing guest keys as the guest store. Store each signed-in account's cache under a key namespaced by an opaque user ID, for example `fieldbook-account-<userId>-records`. Never store the email address in the key.
- When the session user changes (sign-in, sign-out, switching accounts, or a session that expired server-side), drop all in-memory learning state before rendering account views.
- Sign-out deletes that account's namespaced cache and its outbound queue. Pending queued writes are sent first when online. Otherwise the user is told that unsynced changes will be discarded, and decides.
- Other tabs learn of sign-out through a `BroadcastChannel` or `storage` event and clear their state too.
- Guest progress stays in the guest store after sign-in until the user imports or discards it. It is never merged into an account silently.
- API responses carry `Cache-Control: no-store`, so no shared or browser cache serves one account's records to the next.

## Synchronization integrity and progress reset

The synchronization design is owned by the architecture document. These are the security and integrity rules it must meet.

### Ownership

- The user ID always comes from the server session. Request bodies and paths never carry a user ID for learner-record routes. The routes are written as `/api/me/...`.
- Every query on learner tables filters by the session user ID. A shared repository helper enforces this, and code review rejects raw queries on those tables outside it.

### Idempotency and concurrency

- Each client mutation carries a client-generated UUID idempotency key. `(user_id, idempotency_key)` is unique. A replay returns the original result without writing again.
- Lesson completion is a set of facts with `UNIQUE (user_id, course_id, lesson_id, generation)`. Repeated completions are no-ops.
- Assessment attempts are immutable inserts with their assessment revision. Duplicate submissions collapse through the idempotency key.
- Resume location and preferences are mutable. Use a per-row version or timestamp compare. A stale update is ignored, and the current value is returned to the client.

### Transactional reset

A reset must win over any write produced before it, including writes queued offline on another device.

- Each `(user, course)` has a `generation` integer, stored on a course-state row. A reset runs in one transaction. It locks that row (`SELECT ... FOR UPDATE`), increments `generation`, removes or supersedes completion and resume rows for earlier generations, and records a reset event.
- Every client write names the generation it was produced under. The write transaction locks or reads the same row and rejects a write whose generation is older than the current one with a specific `stale_generation` response. The client then discards that queued write and hydrates.
- Assessment attempts from before a reset are kept as history, marked with their generation, and excluded from current-generation summaries. Full deletion happens through account deletion, or through an explicit "delete my assessment history" action that is labeled as permanent.
- A full-account reset follows the same rule with an account-level generation.
- Use the database's transactional guarantees. Use Drizzle transactions on a driver that supports interactive transactions in each runtime. On Cloudflare Workers, confirm that the chosen Neon driver mode supports interactive transactions with row locks. The HTTP query mode does not, so use the WebSocket `Pool` or `Client` for these routes.

## Defensive validation

- Validate every request body against an explicit schema at the route boundary. Reject unknown fields. Bound string lengths, array sizes and body size. Path names, descriptions and suggestions are plain text with documented limits, rendered as text and never as HTML or Markdown that allows raw HTML.
- Course, lesson and assessment IDs must exist in the catalog built into the running deployment. Assessment results must match the current question count and revision, mirroring `readLearningRecords`. An ID that is no longer in the catalog is kept on existing records for history, but a new write that uses it is rejected.
- Learning path writes must name existing course IDs without duplicates (also a database `UNIQUE (path_id, course_id)`), have an allowed status transition, and carry an expected version so that concurrent edits get `409 Conflict` instead of overwriting each other.
- Slugs match a fixed pattern and are unique.
- Error responses use a stable code and a generic message. They never include stack traces, SQL or identity-provider responses. Detailed errors go to server logs with a request ID.
- Configuration is validated at startup with the same schema approach. Missing secrets, `hd` missing in a Workspace-restricted profile, an HTTP base URL in production, wildcard origins, or `disableCSRFCheck` all prevent startup.

## Data retention and deletion

| Data | Retention | Deletion |
| --- | --- | --- |
| User profile and linked accounts | While the account exists | Account deletion removes it, cascading to the tables below |
| Sessions | Until expiry or revocation. Expired rows are purged daily | Sign-out, "sign out other sessions", account deletion |
| Lesson completion, resume, course state | While the account exists | Reset (current generation only) or account deletion |
| Assessment attempts | While the account exists. Kept across resets as history | Explicit history deletion or account deletion |
| Preferences and saved paths | While the account exists | User removal or account deletion |
| Suggestions | Until dismissed or converted, plus 180 days | Converted paths keep content but lose the submitter link once the suggestion is purged. Account deletion removes the submitter link at once |
| Learning paths | Until archived and deleted by an administrator | Creator metadata becomes "deleted user" when the creator's account is deleted |
| Rate-limit and verification rows | Minutes to hours | Purged by the library or a scheduled job |
| Role-change and reset audit events | 1 year, configurable per deployment | Purged by a scheduled job. Personal fields are cleared on account deletion |
| Application logs | 30 days by default, configurable | Log rotation |
| Backups | Per deployment policy, documented with the backup procedure | A deleted account can remain in backups until they expire. The privacy notice says so |

Account export returns a JSON file with the profile, linked provider names (not tokens), course state, completions, assessment attempts, preferences, saved paths and the user's own suggestions. It is available to the signed-in user, after a fresh authentication. Account deletion requires a fresh authentication and explicit confirmation, runs in one transaction, revokes all sessions, and clears the local cache.

## Test assertions

The test engineer turns these into automated tests. Identity tests use a local OIDC test provider, such as a Keycloak container under Podman or an in-process test issuer, with keys generated for the test run. Persistence tests use real PostgreSQL. Each assertion checks that a control works. None of them depends on real credentials.

### Identity

- A Google profile whose `hd` claim is missing or differs from the configured domain creates no user and no session, in a Workspace-restricted configuration. A matching `hd` claim succeeds. An email address on the configured domain with no `hd` claim is rejected.
- Startup fails in the internal Workspace profile when `hd` is unset or `"*"`.
- An OIDC ID token with a wrong issuer, wrong audience, expired `exp`, mismatched nonce or unknown signing key is rejected. A provider whose discovery document has no `jwks_uri` is unavailable rather than unverified.
- A sign-in from a second provider with the same email as an existing user, with or without `email_verified`, does not attach to that user. The error response is the same as for an unknown email.
- Linking from a signed-in session with a fresh authentication succeeds. With a stale session it is refused.
- `mapProfileToUser` output and sign-up or update request bodies that include `role` leave the role as `user`.

### Sessions and requests

- Session cookies have `HttpOnly`, `Secure` (outside local development), `SameSite=Lax` and the deployment's prefix.
- The session token after sign-in differs from any cookie value present before sign-in.
- A state-changing request with a foreign `Origin` is rejected. A non-JSON content type is rejected.
- `callbackURL` values that are absolute to another origin, protocol-relative, or start with `//` or `/\` are refused or replaced with the default destination.
- Repeated sign-in attempts and sync writes beyond the configured limit return 429 in a multi-instance test setup that shares rate-limit storage.
- A revoked session cannot read `/api/me/...` on the next request.
- API responses include `Cache-Control: no-store`.

### Authorization and isolation

- Without a session, every `/api/me/...` and admin route returns 401. As a user, every admin route returns 403. Run this as a table test over the route registry, so new routes are covered automatically.
- User A's requests can never read or change user B's records. The test runs every learner route with two seeded accounts and compares results.
- No route returns another user's progress to an administrator.
- The operator CLI grants and revokes the administrator role, writes an audit row, and revokes the target's other sessions.
- In the browser, after user A signs out and user B signs in in the same context, no A record is visible to B. A's namespaced storage keys are gone. A second tab is cleared too.
- Guest progress is not imported without the confirmation step.

### Synchronization

- Replaying a completion or assessment submission with the same idempotency key produces one row.
- Two concurrent completions for different lessons in one course both persist.
- After a reset, a queued write that names the earlier generation is rejected with `stale_generation`, and the completion count stays at zero. Run this as two concurrent transactions against real PostgreSQL, with the reset committing first and second.
- A stale resume-location update does not replace a newer one.
- An assessment result whose revision or total does not match the catalog is rejected.

### Deployment separation and data handling

- Exported learning path JSON contains only the documented path fields. Importing a file with extra fields or unknown course IDs is rejected with a field-level error.
- An internal-profile test configuration starts and passes health checks with outbound network access blocked, apart from the local IdP.
- Account deletion removes rows in every learner table for that user and leaves other users' rows unchanged. Account export contains no tokens or secrets.
- A repository scan in CI finds no committed secrets, and `.env.example` contains only placeholders that startup rejects.

## Open decisions for the orchestrator

1. Confirm that the `admin` and `sso` plugins stay disabled, and that administrators come from the operator CLI plus the optional subject list.
2. Confirm that pre-reset assessment attempts are kept as history by default, as recommended here, rather than deleted.
3. Set default retention for suggestions, audit events and logs. The values above are proposals.
4. Confirm the Neon driver mode for transactional routes on Workers. The reset design depends on row locks.
5. Decide whether the public deployment allows open sign-up or `disableImplicitSignUp` behind an explicit "create account" action.

## Sources

- Better Auth: [Google provider](https://www.better-auth.com/docs/authentication/google), [Generic OAuth](https://www.better-auth.com/docs/plugins/generic-oauth), [SSO plugin](https://www.better-auth.com/docs/plugins/sso), [Admin plugin](https://www.better-auth.com/docs/plugins/admin), [Users and accounts](https://www.better-auth.com/docs/concepts/users-accounts), [Security reference](https://www.better-auth.com/docs/reference/security), [Session management](https://www.better-auth.com/docs/concepts/session-management), [Rate limit](https://www.better-auth.com/docs/concepts/rate-limit), [Cookies](https://www.better-auth.com/docs/concepts/cookies), [Database](https://www.better-auth.com/docs/concepts/database). Read December 2026. Behavior described as a default must be confirmed against the pinned version by the tests above.
- Google: [OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), for `hd` claim validation, the `hd` parameter as a hint only, and `sub` as the user key.
- OpenID Foundation: [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html), for ID token validation (section 3.1.3.7), nonce, and `sub` uniqueness within an issuer.
