# Add an account-backed platform without forking the static catalog

- **Status:** Accepted for implementation after Codex review. Runtime and provider checks are listed under validation gates.
- **Date:** 2026-12-04
- **Supersedes:** The final sentence of [ADR 0001](0001-course-navigation-and-learning-records.md), which deferred identity and sharing. Everything else in ADR 0001 still applies.
- **Scope:** Runtime architecture, portability, data model, API and synchronization contracts, deployment profiles, and the work breakdown. The [security design](../platform-security.md) owns the threat model, session and cookie policy, CSRF, rate-limit values, account-linking rules, the Google Workspace `hd` enforcement mechanism, and the administrator-grant procedure. Where this ADR names a security default, the security deliverable can override it. The design deliverable owns visual and interaction design. This ADR only fixes the routes and data those designs use.

## Context

Fieldbook is a static React 19 and Vite 8 single-page app. It has 34 courses, 692 lessons and 710 indexed assessments at `b6a689c`. [`src/courses.js`](../../src/courses.js) registers Node-importable manifests. [`src/catalog/manifest.js`](../../src/catalog/manifest.js) validates them, and [`src/catalog.js`](../../src/catalog.js) resolves hash routes (`#course/<id>/<lesson>`, `#domain/<id>`, legacy Radar routes). The release artifact is `dist/`, and any static host can serve it. The repository has no API, database, deployment manifest or CI workflow.

The browser stores learner state in five `localStorage` keys:

| Key | Shape | Owner |
| --- | --- | --- |
| `fieldbook-course-progress` | `{ [courseId]: lessonId[] }`. Completion is a **toggle**, so learners can mark lessons incomplete. | `catalog.readProgress` |
| `radar-fieldbook-progress` | Pre-catalog Radar `lessonId[]`. Read only when the key above is absent. | `catalog.readProgress` |
| `fieldbook-learning-records` | `{ [courseId]: { lastLesson?, scores: { [assessmentId]: { correct, total, revision } } } }`. Holds only the latest score, with no timestamps. | `learning.readLearningRecords` |
| `radar-fieldbook-theme` | `'light' \| 'dark'`, read before first paint in `index.html`. | `App.jsx`, `index.html` |
| `fieldbook-security-plus-practice-sy0-801-v1` | Latest Security+ practice-form summary | Security+ lab |

The app has no notion of "course completed". The UI shows `completed / lessons.length`. Assessments have optional integer `revision` values (1 or 2 today), and stored scores are discarded when the revision or question count changes. Course-level preparation links (`overview.prerequisites[].courseId`, 117 unique edges) are optional cross-references and contain cycles, for example Radar ↔ RF ↔ EO/IR. Manifests have no competency tags.

[`docs/platform-implementation.md`](../platform-implementation.md) on `fieldbook/account-backed-platform` records a local spike. Hono, Better Auth 1.7.29, `pg` 8.23.1 and Drizzle 0.45.4, bundled by Wrangler 4.171.0, came to about 418 KiB compressed. In local workerd, the bundle ran a transaction against native PostgreSQL 17 with a request-scoped pool. It also completed OIDC sign-in with PKCE against a loopback provider. This ADR builds on that result. It has not been validated on the Workers CPU budget, against Neon TLS, or with production IdPs.

## Decisions

1. **One repository, one build, two runtime entrypoints.** A runtime-independent Hono application (`createApp(deps)`) runs behind a Node entrypoint (`@hono/node-server`, internal and local profile) and a Workers entrypoint (public profile). The same Vite `dist/` serves both profiles. Deployment differences come from server configuration read at request time through `GET /api/config`, never from build flags.
2. **Keep hash routing and the static frontend.** New views are new hash routes. Server paths are limited to `/api/*` and `/healthz`. OAuth callbacks are real paths under `/api/auth/*`.
3. **TypeScript backend in erasable-syntax-only mode.** Server and shared code use `.ts` files that Node 24 LTS runs directly through type stripping. It needs no transpile step for Node, and Wrangler bundles for Workers. The tsconfig sets `erasableSyntaxOnly`, `allowImportingTsExtensions`, `verbatimModuleSyntax` and `noEmit`. Code writes explicit `.ts` import extensions and uses no enums or namespaces. The existing frontend stays in JS/JSX and imports shared `.ts` modules through Vite.
4. **PostgreSQL through `pg` in both runtimes.** Drizzle uses `drizzle-orm/node-postgres` everywhere. Node uses a module-scoped `pg.Pool`. Workers create the pool **per request** from the Hyperdrive binding and close it in `waitUntil`. This gives one dialect and identical interactive-transaction semantics. Hyperdrive [query caching must be disabled](#public-profile) for read-your-writes.
5. **Better Auth for identity. Its admin plugin is not used.** Better Auth uses stateful database sessions, built-in Google and GitHub providers, and the Generic OAuth plugin for one configured corporate OIDC provider. Email/password, magic links and the admin, organization and SSO plugins are disabled. Better Auth's admin plugin adds user listing, banning and **impersonation**, and impersonation would let an administrator read learner records. Fieldbook roles live in its own `app_role` table, which only an operator CLI can write.
6. **Repository content stays in the repository.** At build time the server receives a generated **catalog index**: course, lesson and assessment IDs, revisions and answer keys. A new course needs no migration and no database entry.
7. **Learning state is a set of per-record merges, not a document.** Lesson completion is a per-lesson last-writer-wins register. Assessment attempts are immutable inserts that a client-generated ID keeps idempotent. Resume location takes the maximum activity time. A per-course **reset epoch** fences off stale offline writes. The [Synchronization](#synchronization) section has the details.
8. **Learning paths, saved paths and suggestions are database-managed.** Path progress is always derived from course progress and never stored.
9. **Recommendations are a pure, deterministic shared module.** It runs in the browser over the learner snapshot, the catalog and published paths. It needs no recommendation endpoint and no AI service.
10. **Podman is the only container runtime.** The project ships an OCI `Containerfile`, a Compose file validated with `podman-compose`, and Quadlet units for persistent hosts. Nothing requires a Docker daemon, socket or Desktop.

## Trade study

Facts were checked against official sources on 2026-12-04. Versions come from the npm registry on the same date.

| Concern | Choice | Alternatives considered | Reason |
| --- | --- | --- | --- |
| HTTP framework | **Hono 4.13.x** (MIT) | Express, Fastify, itty-router | Hono builds on Web Standards and runs unchanged on Workers and on Node through `@hono/node-server` 2.x. Express and Fastify are Node-only. Hono v5 is in migration. Pin 4.x until it is GA. |
| Auth | **Better Auth 1.7.x, ≥ 1.7.16** (MIT) | Auth.js, Lucia (deprecated), custom OIDC | Better Auth is a maintained framework with a Drizzle adapter, social providers and Generic OAuth with discovery, PKCE and issuer validation. The 2026-11-03 security release fixed 12 issues in 1.7.16. The 1.7 line changed the account schema and Generic OAuth callback paths. Pin an exact version and upgrade all `better-auth` and `@better-auth/*` packages together. |
| Corporate IdP | **Generic OAuth plugin (OIDC discovery)** | `@better-auth/sso` (MIT) | Better Auth's SSO docs recommend Generic OAuth or social providers for providers configured in code. The SSO plugin targets providers registered at runtime and SAML, which multi-tenancy needs and Fieldbook does not. |
| LDAP and AD | **Through an IdP: the corporate IdP or Keycloak (Apache-2.0)** | Better Auth username/password plus LDAP bind | The brief forbids handling LDAP passwords. Keycloak user federation fronts LDAP and AD and exposes OIDC. The official image is `quay.io/keycloak/keycloak`. |
| ORM and migrations | **Drizzle ORM 0.45.x** (Apache-2.0) and **drizzle-kit 0.31.x** (MIT) | Kysely, Prisma | Drizzle supports `pg` on both runtimes and generates SQL migrations from TypeScript schemas. Better Auth's CLI can emit Drizzle schema. Prisma adds an engine binary and Workers driver adapters. |
| Workers DB driver | **`pg` per request through Hyperdrive** | `@neondatabase/serverless` (HTTP or WebSocket) | Cloudflare and Neon both recommend native TCP drivers with Hyperdrive and recommend a new client per request. Hyperdrive requires `pg` ≥ 8.16.3. Neon HTTP supports only non-interactive transactions, while the path editor and sync need interactive ones. Better Auth's Cloudflare guide forbids a **module-scope** `pg` pool, which this design does not use. **Fallback:** if Hyperdrive limits bind first, switch the Workers adapter to `drizzle-orm/neon-serverless` (WebSocket `Pool`, interactive transactions) behind the same `Database` port. |
| Validation | **Zod 4.x** (MIT) with `@hono/zod-validator` | Valibot | The same schemas validate requests on the server, type the client, and check the catalog index. Bundle size is acceptable because Worker size is not the binding constraint. |
| Compose provider | **`podman-compose`** | `docker-compose` binary through the Podman socket | `podman compose` wraps an external provider and prefers `docker-compose` when installed. Enterprise policy forbids Docker tooling, so document `podman-compose` and set `PODMAN_COMPOSE_PROVIDER=podman-compose`. The Compose file avoids provider-specific features. Its license is GPL-2.0-only, and it is an operator tool, so the license does not extend to Fieldbook. Verify the provider's feature coverage before Phase 7. |
| Persistent service | **Quadlet** (`.container`, `.volume`, `.network`) | `podman generate systemd` (deprecated), Compose under systemd | Quadlet is Podman's supported systemd integration. It handles rootless user units, `Secret=` and health checks, and AutoUpdate is optional. |
| Container base | **Build arg `NODE_IMAGE`**: UBI `nodejs-24-minimal` for enterprise, `node:24-*-slim` for public registries | Distroless | Both publish amd64 and arm64. Enterprises usually approve UBI. Confirm the exact UBI tag during Phase 7. |
| PostgreSQL | **Major 17** in development, internal and Neon | 18 | The baseline host has 17. The schema uses nothing newer than PostgreSQL 15 (`UNIQUE NULLS NOT DISTINCT`), so 18 can replace 17 later. |

**Runtime license summary:** Hono, Better Auth, `pg`, Zod and drizzle-kit use MIT. Drizzle ORM, Keycloak and Podman use Apache-2.0. Wrangler is MIT OR Apache-2.0, and PostgreSQL uses the PostgreSQL License. Avoid Better Auth's hosted "Infrastructure/dash" offering, because it is a service dependency.

## Architecture

```text
shared/                       pure, runtime-free, importable by server, browser and Node tests
  contracts/*.ts              Zod schemas and types for every request/response below
  catalog-index.ts            schema + loader for the generated index
  learning/merge.ts           sync merge rules (used by server and client optimistic apply)
  learning/progress.ts        course state, path progress, continue-learning
  learning/recommend.ts       deterministic recommendations
  paths/validate.ts           path definition and import/export validation
server/
  app.ts                      createApp({ config, database, auth, catalog, clock, log }) → Hono
  config.ts                   env → AppConfig (Zod). Fails startup with every invalid key listed
  db/schema/auth.ts           Better Auth tables (generated by its CLI, then committed)
  db/schema/app.ts            Fieldbook tables
  db/migrations/              drizzle-kit SQL, committed, append-only
  db/database.ts              Database port: withTx(fn), query handle; adapters below
  auth/create-auth.ts         createAuth(config, db) → Better Auth instance (cheap; per request on Workers)
  services/                   learning, paths, suggestions, account (take a Tx, return plain data)
  routes/                     Hono routers; authz middleware: requireUser, requireAdmin
  entry/node.ts               pg.Pool, serveStatic(dist) behind guest gate, /healthz, graceful shutdown
  entry/worker.ts             per-request pg.Pool({ connectionString: env.HYPERDRIVE.connectionString, max: 1 })
  cli/migrate.ts              drizzle migrator under pg_advisory_lock
  cli/admin.ts                grant | revoke | list administrators (operator only)
  cli/seed-paths.ts           idempotent seed (insert-if-absent)
scripts/build-catalog-index.mjs  imports src/courses.js → shared/generated/catalog-index.json
data/learning-paths/*.json    seed path definitions (repository-managed, validated in tests)
src/                          existing frontend, plus:
  api/client.js               fetch wrapper (same-origin, credentials, error envelope)
  learning-store/             LearningStore port: GuestStore (existing keys) | AccountStore (cache + outbox)
```

**Rules:**
- `shared/` imports nothing from `server/`, `src/` or any runtime.
- `services/` never reads `process.env` or bindings.
- Only `entry/*` knows the runtime.
- The frontend gets learner state only through the `LearningStore` port. That port keeps today's `progress` and `records` shapes, so `Catalog.jsx`, `CourseOverview.jsx`, `Lesson.jsx` and `Assessment.jsx` stay unchanged apart from new indicators.

**Request flow on Workers:** `fetch` creates the Database and Auth instances lazily per request. The router runs, then `ctx.waitUntil(pool.end())` closes the pool. Better Auth's `advanced.backgroundTasks.handler` receives `waitUntil`. Set its IP header to `cf-connecting-ip` so rate limiting is not one shared bucket.

**Catalog index** (generated by `prebuild` and `pretest` into `shared/generated/catalog-index.json`, and gitignored):

```ts
type CatalogIndex = {
  generatedFrom: string;            // git describe or content hash
  courses: Array<{
    id: string; title: string; summary: string; discipline: string; difficulty: 'Foundations'|'Applied'|'Advanced'|null;
    minutes: number; lessonIds: string[];                       // ordered
    prerequisiteCourseIds: string[];                            // deduped, self-links removed; may be cyclic
    assessments: Array<{ id: string; scope: 'Knowledge check'|'Unit assessment'|'Capstone';
                         title: string; revision: number; questions: Array<{ id: string; choices: number; correct: number }> }>;
  }>;
};
```

Answer keys already ship in the client bundle, so including them reveals nothing new. The server uses them to score submitted answers consistently. This does not make the result proctored. A test fails if the generator output differs from what the current manifests produce.

## Configuration

Both entrypoints parse the same variables. Workers read them from vars and secrets, and Node reads them from the environment or `*_FILE` variants for Podman secrets.

| Variable | Example | Notes |
| --- | --- | --- |
| `FIELDBOOK_PROFILE` | `public` / `internal` / `development` | Labels logs and `/api/config`. Never changes code paths beyond defaults. |
| `PUBLIC_ORIGIN` | `https://fieldbook.example` | Better Auth `baseURL`. Used for trusted origins and redirect validation. |
| `BETTER_AUTH_SECRET` | secret | Required at ≥ 32 bytes. |
| `DATABASE_URL` | `postgres://…` | Node only. Workers use the `HYPERDRIVE` binding. |
| `GUEST_ACCESS` | `enabled` / `disabled` | `disabled` serves only `/api/auth/*`, `/api/config`, `/healthz` and the sign-in shell to anonymous requests. |
| `AUTH_PROVIDERS` | `google,github,oidc` | Unknown or unconfigured providers fail startup. |
| `AUTH_GOOGLE_CLIENT_ID` / `_SECRET` | | |
| `AUTH_GOOGLE_ALLOWED_HD` | `corp.example` | One exact hosted domain, required when an internal deployment enables Google. The server verifies the ID-token `hd` claim. Enforcement is owned by the security deliverable. |
| `AUTH_GITHUB_CLIENT_ID` / `_SECRET` | | |
| `AUTH_OIDC_ID`, `AUTH_OIDC_NAME`, `AUTH_OIDC_DISCOVERY_URL`, `AUTH_OIDC_CLIENT_ID`, `AUTH_OIDC_CLIENT_SECRET` | `corp`, `Company SSO`, `https://idp/.well-known/openid-configuration` | One corporate provider in v1. Callback is `/api/auth/callback/<AUTH_OIDC_ID>` (the Better Auth 1.7 path). |
| `TRUST_PROXY_HEADER` | `x-real-ip` | Node behind a reverse proxy only. The proxy overwrites this header with one client IP. |
| `MIGRATE_ON_START` | `true` | Node only. Runs `cli/migrate` under an advisory lock before listening. |
| `NODE_EXTRA_CA_CERTS` | path | Internal CA for the IdP and database TLS. |
| `LOG_LEVEL` | `info` | JSON lines to stdout. |

## Data model

All tables live in schema `public` and use `timestamptz` columns. Fieldbook-owned IDs are `uuid` with `gen_random_uuid()`. Course, lesson and assessment IDs are `text` slugs from the repository and **have no foreign keys**, because content is not stored in the database. Every user-owned row cascades on user deletion.

**Better Auth tables (generated, then committed):** `user`, `session`, `account`, `verification` and `rate_limit` (when `rateLimit.storage = 'database'`). No additional `user` fields are client-writable.

```sql
-- Roles: only cli/admin.ts writes this table. No HTTP route can change it.
create table app_role (
  user_id     text primary key references "user"(id) on delete cascade,
  role        text not null check (role in ('admin')),
  granted_by  text not null,                 -- operator label from the CLI, not a user id
  granted_at  timestamptz not null default now()
);

-- One row per (user, course) the learner has touched. Holds resume pointer and reset fence.
create table course_state (
  user_id           text not null references "user"(id) on delete cascade,
  course_id         text not null,
  epoch             integer not null default 0,     -- incremented by every reset of this course
  last_lesson_id    text,
  last_activity_at  timestamptz,
  first_activity_at timestamptz,
  reset_at          timestamptz,
  updated_at        timestamptz not null default now(),
  primary key (user_id, course_id)
);

-- Per-lesson LWW register. completed=false rows are kept so an "uncomplete" can win over an older "complete".
create table lesson_completion (
  user_id      text not null references "user"(id) on delete cascade,
  course_id    text not null,
  lesson_id    text not null,
  completed    boolean not null,
  changed_at   timestamptz not null,               -- client occurredAt, clamped to [now-30d, now]
  op_id        uuid not null,                      -- tie-break and idempotency
  source       text not null check (source in ('app','import')),
  received_at  timestamptz not null default now(),
  primary key (user_id, course_id, lesson_id)
);

-- Immutable. Never updated. Removed only by account deletion.
create table assessment_attempt (
  id                  uuid not null,                -- client-generated attemptId
  user_id             text not null references "user"(id) on delete cascade,
  course_id           text not null,
  assessment_id       text not null,
  revision            integer not null check (revision >= 1),
  correct             integer not null check (correct >= 0),
  total               integer not null check (total > 0 and correct <= total),
  scored_by           text not null check (scored_by in ('server','client')),
  source              text not null check (source in ('app','import')),
  course_epoch        integer not null,             -- epoch at submit; older epochs are history only
  submitted_at        timestamptz not null,
  received_at         timestamptz not null default now(),
  primary key (user_id, id)
);
create index on assessment_attempt (user_id, course_id, assessment_id, submitted_at desc);
-- Imports derive a deterministic attempt ID within the user account.
-- learning_operation_receipt (user_id, op_id, received_at) prevents application across retries.

create table user_preference (
  user_id          text primary key references "user"(id) on delete cascade,
  interests        text[] not null default '{}',    -- discipline ids from src/learning.js
  experience_level text check (experience_level in ('Foundations','Applied','Advanced')),
  goals            text[] not null default '{}',    -- course ids the learner is working toward
  version          integer not null default 1,      -- optimistic concurrency
  updated_at       timestamptz not null default now()
);

create table learning_path (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name          text not null check (length(name) between 1 and 120),
  description   text not null default '' check (length(description) <= 4000),
  status        text not null default 'draft' check (status in ('draft','published','archived')),
  version       integer not null default 1,         -- bumped on every write; required by PUT/publish/archive
  origin        text not null check (origin in ('admin','seed','import','suggestion')),
  seed_key      text unique,                         -- set only for seeded paths
  created_by    text references "user"(id) on delete set null,
  updated_by    text references "user"(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  published_at  timestamptz,
  archived_at   timestamptz
);

create table learning_path_course (
  path_id    uuid not null references learning_path(id) on delete cascade,
  course_id  text not null,
  position   integer not null check (position >= 0),
  primary key (path_id, course_id),                  -- no duplicate courses
  unique (path_id, position)
);

create table saved_learning_path (
  user_id    text not null references "user"(id) on delete cascade,
  path_id    uuid not null references learning_path(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, path_id)
);

create table path_suggestion (
  id                uuid primary key default gen_random_uuid(),
  user_id           text not null references "user"(id) on delete cascade,
  name              text not null check (length(name) between 1 and 120),
  description       text not null check (length(description) <= 4000),
  course_ids        text[] not null check (cardinality(course_ids) between 1 and 40),
  status            text not null default 'open' check (status in ('open','dismissed','converted')),
  converted_path_id uuid references learning_path(id) on delete set null,
  reviewed_by       text references "user"(id) on delete set null,
  reviewed_at       timestamptz,
  created_at        timestamptz not null default now()
);

-- Curator and operator actions. No learner-record reads are ever logged here because none exist.
create table admin_audit_event (
  id          uuid primary key default gen_random_uuid(),
  actor_id    text references "user"(id) on delete set null,
  target_user_id text references "user"(id) on delete set null,
  action      text not null,
  target_id   text,
  detail      jsonb not null default '{}',
  at          timestamptz not null default now()
);
```

**Retention and deletion:**
- Account deletion (`DELETE /api/me`) removes the user row, which cascades to sessions, accounts, learning records, preferences, saved paths and suggestions. Paths and audit rows keep `null` actors.
- Expired `session` and `verification` rows and stale `rate_limit` rows are purged by a daily job: a Node timer, or a Workers Cron Trigger on the public profile.
- Course resets keep assessment attempts as history (`course_epoch` < current).
- No table stores IdP passwords or LDAP data. `account` stores provider tokens only if Better Auth requires them. Fieldbook requests no offline scope, uses local sign-out and minimizes provider token retention. Assessment answers are scored in memory and only result counts are persisted.

**Future, not in scope:** add `bookmark` and `note` as `(user_id, course_id, lesson_id, …)` tables using the same per-record sync pattern. Nothing in this design blocks them.

## API contracts

All requests are same-origin JSON under `/api`, and credentials are cookies. Mutations require `Content-Type: application/json` and must pass Better Auth's origin check, with the security deliverable's CSRF policy layered on top. Validate application input against the Zod schemas in `shared/contracts`. Private mutations send `X-Fieldbook-Account` with the client’s expected account ID. The session remains the source of ownership. A mismatch returns `409 account_changed` before reading or writing learner data.

Errors use one envelope: `{ "error": { "code": string, "message": string, "details"?: unknown } }`.

| Status | Codes |
| --- | --- |
| 400 | `invalid_request` |
| 401 | `unauthenticated` |
| 403 | `forbidden`, `guest_access_disabled` |
| 404 | `not_found` |
| 409 | `version_conflict`, `slug_taken`, `account_changed` |
| 413 | `too_large` |
| 422 | `unknown_course`, `empty_path`, `duplicate_course` |
| 429 | `rate_limited` |
| 503 | `unavailable` (the database cannot be reached) |

### Public and session

| Method and path | Auth | Request | Response |
| --- | --- | --- | --- |
| `GET /healthz` | none | | `{ status: 'ok' \| 'degraded', db: 'ok' \| 'unreachable', version }`. Readiness checks the DB. `?live=1` skips it. |
| `GET /api/config` | none | | `{ profile, guestAccess: boolean, providers: Array<{ id, name, kind: 'google'\|'github'\|'oidc' }>, catalogVersion }` with `Cache-Control: max-age=300` |
| `/api/auth/*` | | Better Auth handler: social sign-in, callbacks, `get-session`, `sign-out` | |
| `GET /api/me` | user | | `{ user: { id, name, email, image }, roles: ('admin')[] }` |

### Learning records (user)

```ts
type Snapshot = {
  etag: string;                                   // also sent as the ETag header; If-None-Match → 304
  courses: Record<CourseId, {
    epoch: number; lastLessonId?: string; lastActivityAt?: string;
    completed: Array<{ lessonId: string; at: string }>;          // completed=true rows only
    latest: Record<AssessmentId, { attemptId, correct, total, revision, submittedAt, scoredBy }>;
  }>;                                              // `latest` = newest attempt at current epoch per assessment, any revision
};
type Op = { opId: uuid; occurredAt: string; courseId: string; epoch: number } & (
  | { type: 'lesson.set';      lessonId: string; completed: boolean }
  | { type: 'course.visit';    lessonId: string }
  | { type: 'assessment.submit'; attemptId: uuid; assessmentId: string; revision: number;
      answers: Record<QuestionId, number>; correct: number; total: number }
);
type OpResult = { opId: uuid; status: 'applied' | 'duplicate' | 'superseded' | 'stale_epoch' | 'rejected';
                  reason?: 'unknown_course'|'unknown_lesson'|'unknown_assessment'|'invalid' };
```

| Method and path | Request | Response |
| --- | --- | --- |
| `GET /api/me/learning` | | `Snapshot`. About 100 KB worst case for the full catalog today, so it carries no deltas. |
| `POST /api/me/learning/ops` | `{ ops: Op[] }` (1–100, ≤ 64 KB) | `{ results: OpResult[], etag }`. Each op runs in its own savepoint within one transaction. |
| `POST /api/me/learning/reset` | `{ scope: 'course', courseId } \| { scope: 'all' }` | `{ epochs: Record<CourseId, number> }`. Online only and never queued. |
| `GET /api/me/assessment-attempts?courseId=&assessmentId=&before=&limit=` | | `{ attempts: Array<{ id, courseId, assessmentId, revision, correct, total, scoredBy, source, submittedAt, current: boolean }>, next? }`. `current` = current revision and current epoch. |
| `POST /api/me/learning/import` | `{ progress: ProgressExportV1, epochs: Record<CourseId, number> }` | `{ lessons: { added, kept }, attempts: { added, duplicate }, courses: string[], ignored: Array<{ kind, id, reason }> }` |
| `GET /api/me/export` | | Account export with `profile`, `progress`, `attempts`, `preferences`, `savedPaths` and `suggestions` (the account data export) |
| `DELETE /api/me` | `{ confirm: 'delete' }`, fresh session | `204`, with session cookies cleared |
| `GET /api/me/preferences` / `PUT` | `{ interests, experienceLevel, goals, version }` | the stored object. `409 version_conflict` returns the current value. |

```ts
// Portable progress file. Also produced and consumed by guests entirely in the browser (cross-origin migration).
type ProgressExportV1 = {
  format: 'fieldbook-progress'; version: 1; exportedAt: string; origin?: string;
  completion: Record<CourseId, LessonId[]>;
  resume: Record<CourseId, LessonId>;
  latestScores: Record<CourseId, Record<AssessmentId, { correct: number; total: number; revision: number }>>;
};
```

### Learning paths (public read, user save and suggest)

| Method and path | Auth | Request | Response |
| --- | --- | --- | --- |
| `GET /api/paths` | guest policy | | `{ paths: Array<PathSummary> }`. Published paths only, with `PathSummary = { id, slug, name, description, courseIds, updatedAt }`. Unavailable course IDs are filtered out. |
| `GET /api/paths/:slug` | guest policy | | `PathSummary`. Returns 404 unless the path is published. |
| `GET /api/me/saved-paths` | user | | `{ pathIds: uuid[] }`. Paths that are no longer published are omitted. |
| `PUT /api/me/saved-paths/:pathId` / `DELETE` | user | | `204`. Idempotent. Only published paths can be saved. |
| `POST /api/me/path-suggestions` | user | `{ name, description, courseIds }` | `201 { id }`. A user can have at most 10 open suggestions, else `429`. |
| `GET /api/me/path-suggestions` | user | | the user's own suggestions with status |

### Administration (admin, enforced by `requireAdmin` against `app_role` on every request)

```ts
type PathDetail = PathSummary & { status; version; origin; createdAt; updatedAt; publishedAt?; archivedAt?;
                                  unavailableCourseIds: string[] };     // stored ids absent from the catalog index
type PathWrite = { slug: string; name: string; description: string; courseIds: string[] }; // 1..40 unique ids
```

| Method and path | Request | Response and rules |
| --- | --- | --- |
| `GET /api/admin/paths?status=` | | `{ paths: PathDetail[] }` |
| `POST /api/admin/paths` | `PathWrite` | `201 PathDetail` (draft). Returns `422 unknown_course` if any ID is absent from the index. Returns `409 slug_taken`. |
| `GET /api/admin/paths/:id` | | `PathDetail` with any status. The editor's preview renders this data with the learner component. |
| `PUT /api/admin/paths/:id` | `PathWrite & { version }` | Replaces fields and rows in one transaction under `where version = $v`. A stale version returns `409 version_conflict` with the current `PathDetail`. New IDs must exist in the index. IDs that were stored before they became unavailable may stay. Edits to a **published** path go live on save. |
| `POST /api/admin/paths/:id/publish` | `{ version }` | Requires at least one available course. Sets `published_at`. |
| `POST /api/admin/paths/:id/archive` / `unarchive` | `{ version }` | Archive hides the path from learners and saved lists. Unarchive returns it to `draft`. |
| `POST /api/admin/paths/:id/duplicate` | | `201 PathDetail`: a draft with slug `<slug>-copy[-n]` and `origin = 'admin'`. |
| `GET /api/admin/paths/export?ids=` | | `{ format: 'fieldbook-paths', version: 1, paths: Array<PathWrite & { status }> }`. Contains no user or learner data. |
| `POST /api/admin/paths/import` | the export document | Creates **drafts** only. Slug collisions get `-imported[-n]`. Per-path results report `unknownCourseIds`. |
| `GET /api/admin/suggestions?status=open` | | suggestion text, ordered course IDs and status |
| `POST /api/admin/suggestions/:id/dismiss` | | `204` |
| `POST /api/admin/suggestions/:id/convert` | | `201 PathDetail` (draft, `origin = 'suggestion'`). Drops unknown IDs and reports them. |

No route returns another user's learning records, preferences or saved paths, including for administrators. An integration test enumerates the router table and asserts that every `/api/me/*` handler filters by `session.user.id` and that `/api/admin/*` exposes none of those tables.

## Synchronization

**Stores.**
- `GuestStore` keeps today's keys and formats unchanged and works without a network.
- `AccountStore` keeps `fieldbook-account-v1:<userId>` (snapshot and ETag) and `fieldbook-outbox-v1:<userId>` (pending `Op[]`).

The app renders from `snapshot ⊕ outbox`, using the shared `merge.ts` rules for optimistic display. A signed-in session never reads or writes guest keys, except through the explicit import flow.

**Hydration.**
1. On boot, call `get-session`.
2. With a user, load only that user's cache, render it, then `GET /api/me/learning` (with `If-None-Match`) and flush the outbox.
3. Without a user, use `GuestStore`. Caches for other user IDs are never loaded.

**Server merge rules,** applied in one transaction with `course_state` row-locked (`select … for update`, inserted if missing):

| Op | Rule |
| --- | --- |
| any | Reject `unknown_*` against the catalog index. Require `op.epoch === course_state.epoch`. A lower value returns `stale_epoch`, and a higher value is invalid. An operation receipt prevents reapplication with a newly clamped time. Clamp `occurredAt` to `[now − 30 days, now]`. |
| `lesson.set` | Upsert, applying only if `(occurredAt, opId) > (changed_at, op_id)` lexicographically. Otherwise return `superseded`. Same `opId` returns `duplicate`. Independent lessons never conflict. |
| `course.visit` | `last_lesson_id`/`last_activity_at` move forward only when `occurredAt > last_activity_at`. `first_activity_at` is set once. |
| `assessment.submit` | `insert … on conflict (id) do nothing` returns `duplicate` on conflict. Require the current revision and total and validate question IDs and choice bounds. Compute the score from the supplied answers and store `scored_by = 'server'`. Older revisions are retained in history and can enter only through the explicit legacy import. Attempts always bump activity. |
| reset (endpoint) | `epoch += 1` and `reset_at = now()`. Delete `lesson_completion` for the course. Clear the resume pointer and activity timestamps. Attempts remain as history. An all-course reset includes every catalog course and existing course state to fence off pending activity for never-synced courses. |

**Client outbox.**
- Ops are appended synchronously on user action.
- Ops queued for more than 30 days expire. The service keeps receipts for 31 days and accepts up to 2,500 ops per account per UTC day. An account can keep up to 10,000 assessment attempts. Existing history stays available if the account reaches its limit.
- The outbox flushes on change (2 s debounce), on `online`, on `visibilitychange → visible`, and before sign-out.
- Retries use exponential backoff with jitter (1 s → 5 min). `401` pauses and prompts sign-in. `4xx` results drop the op and surface it. `5xx`, `429` and network errors keep it.
- After each flush the client takes the returned ETag and refetches the snapshot if it changed.
- `stale_epoch` and `rejected` results are **reported to the learner**, for example "2 changes made offline were not applied because this course was reset on another device." They are never silently dropped.

**Rules for the brief's cases:**
- **Concurrent devices:** per-lesson registers and immutable attempts mean two devices completing different lessons both survive. Same-lesson conflicts resolve to the later intent.
- **Duplicate submissions:** the client generates `attemptId` once per submit, so retries are no-ops.
- **Removed or renamed lessons:** stored rows are retained. Derived views (`progress.ts`) count only IDs in the current index, so totals never exceed 100%. A future `lessonAliases` manifest field can migrate IDs without data loss. Ops for unknown IDs are rejected.
- **Assessment revisions:** `latest` shows the newest current-epoch attempt. The UI labels attempts whose revision differs from the current one as "earlier version" and keeps them in history, matching ADR 0001's discard-on-revision behavior for the headline score.
- **Course completion** is derived: every lesson currently in the index is completed. Completion is never stored, and it is distinct from assessment results.
- **Sign-out:** flush with a 5 s cap. If ops remain, offer "Export unsent changes" (a `ProgressExportV1` file), then delete that user's cache and outbox and call `sign-out`.
- **Account switching:** switching is always sign-out, then sign-in, under the rules above. Every private write declares the expected account in a header. The outbox is keyed by user and deleted on sign-out. Broadcast changes across tabs and drop in-memory state before a different account is shown.
- **Guest import:**
  - After sign-in, if guest keys contain any completion or score and `fieldbook-guest-import-v1` does not record this user, show the count and ask the learner to confirm.
  - On confirm, `POST /api/me/learning/import`. Import is a **union**: a lesson is added only if the server has no row for it, and scores become attempts with deterministic IDs, `source = 'import'`, `scored_by = 'client'`. Lock the same course state used by queued operations and import only when the confirmed epoch matches. Import never removes server data or overwrites an explicit incomplete result.
  - Afterwards, record the import marker and offer to clear guest data. Declining leaves guest data untouched.
- **Cross-origin migration:** guests can export and import `ProgressExportV1` files from the account menu, for example from localhost to production. The file goes into `GuestStore` locally, or into the account through the same endpoint.
- **Theme:** device-local and unchanged (`radar-fieldbook-theme`), because it is read before first paint.
- **Security+ practice summary:** a separate device-local readiness result. Guests retain their existing key. Signed-in results use account-scoped session state and clear on session change.

## Learning paths, suggestions and recommendations

- **Path progress** (`progress.ts`) is computed from the snapshot and the index for available courses. Each course is `completed`, `in_progress` (any completion or activity) or `not_started`. The path reports `completedCount / availableCount`. The next course is the first non-completed course in sequence order. Nothing is stored, so completing a course updates every path, and editing, reordering or archiving a path cannot change course progress.
- **Seeding:**
  - Seed definitions live in `data/learning-paths/*.json` as `{ seedKey, slug, name, description, courseIds }`.
  - Tests validate every ID against the index and reject duplicates.
  - `cli/seed-paths` inserts a path only when its `seed_key` is absent. It never updates or re-publishes, so administrator edits and deletions persist. Seeded paths start as `published` on first insert.
  - Course sequences come from actual coverage and the preparation graph, which is cyclic, so sequencing does not follow topological order. That curation is its own work package.
- **Recommendations** (`recommend.ts`): a pure function `recommend({ index, snapshot, preferences, paths, savedPathIds })` returns `{ courses: Rec[], paths: Rec[] }` with `Rec = { id, score, reasons: Array<{ code, params }> }`.
  - Course rules:
    - +3 when the course discipline is in `interests` (`interest_match`).
    - +2 when its difficulty equals `experienceLevel`, or the next level after the learner's highest completed difficulty (`level_fit`).
    - +2 for each preparation course already completed (`builds_on`), capped at +4.
    - +2 when a course in `goals` lists it as preparation (`prepares_for_goal`).
    - −∞ when the course is already completed.
  - Graph traversal uses a visited set and depth ≤ 2, which handles the cycles.
  - Path rules: the share of courses matching interests, +2 when the learner has started the path but not finished it (`partially_complete`), and exclusion when complete or already saved.
  - Ties break by course title, so results are deterministic.
  - The function runs in the browser for guests and users alike. Its golden tests run in Node.

## Deployment profiles

### Public

- **Runtime:** a Cloudflare Worker with Static Assets serving `dist/`.
- **`wrangler.jsonc`:**
  - `assets.directory = "dist"` and `assets.run_worker_first = ["/api/*", "/healthz"]`, so static requests stay free and unlimited and do not count as Worker invocations.
  - `compatibility_date` ≥ `2026-08-04`, which enables `nodejs_compat` by default. Set the flag explicitly anyway.
  - A `hyperdrive` binding with **caching disabled**. Hyperdrive caches read queries by default (60 s `max_age`) and does not invalidate the cache on writes. That would break read-your-writes for snapshots and the path editor. Create the configuration with `wrangler hyperdrive create … --caching-disabled`.
  - `localConnectionString` pointing to local PostgreSQL for `wrangler dev`.
  - A daily `cron` trigger for cleanup.
  - Keep `not_found_handling` at its default, because routing is hash-based. A `GUEST_ACCESS=disabled` Workers deployment would need `run_worker_first = true` and is not a target profile.
- **Database:** a Neon Free project on PostgreSQL 17. Hyperdrive uses Neon's **direct** (non-pooled) connection string, so no PgBouncer sits on top of Hyperdrive's pool. Migrations use the same direct URL from CI.
- **CI (GitHub Actions):**
  1. `npm ci`, `npm test`, `npm run build` and the Playwright static suite.
  2. The platform suite against Node, PostgreSQL 17 as a service container, and a loopback OIDC provider.
  3. On `main` with maintainer-approved secrets: `npm run db:migrate` against Neon, then `wrangler deploy`.
  4. Migrations are expand-only, so the previously deployed Worker keeps working if the deploy step fails.
- **Rollback:** `wrangler rollback` to the previous version. Schema changes stay backward compatible for one release. Destructive contractions ship one release later.

**Free-tier fit, from official docs on 2026-12-04. Verify again before launch.**

| Limit | Free allowance | Fieldbook implication |
| --- | --- | --- |
| Workers requests | 100,000 per day. Static asset requests are free and unlimited. | Only `/api/*` counts. At about 15 API calls per signed-in session, that is about 6,000 sessions per day. |
| Workers CPU | 10 ms per request. Cloudflare notes auth workloads typically use 10–20 ms. | **Primary risk.** Measure per-request Better Auth construction, session verification and OIDC callbacks on the real platform. Auth is constructed only on requests that need it. Session caching is disabled to preserve revocation. The escalation is Workers Paid at USD 5 per month. |
| Worker size | 64 MiB uncompressed | The spike was about 418 KiB compressed. Not a constraint. |
| Hyperdrive | 100,000 queries per day, about 20 origin connections | At about 3 queries per API request, this binds at about 33,000 API requests per day, before the Workers request cap. |
| Neon compute | 100 CU-hours per project per month. Scales to zero after 5 idle minutes and cannot be disabled on Free. | At 0.25 CU that is about 400 hours a month, or about 13 awake hours a day. Constant traffic exhausts it and **suspends compute** until the next period. |
| Neon storage and transfer | 1 GB per project and 5 GB transfer per month. Writes that grow storage fail at the cap. | Course content lives outside PostgreSQL. Monitor growth from attempts, sync receipts and activity records on a representative workload. |

Expected recurring cost is **USD 0**, excluding a domain. Paid infrastructure becomes necessary when any of these happens: sustained Workers CPU overruns (Workers Paid, USD 5 per month), reaching the Hyperdrive query cap at roughly 2,200 daily signed-in sessions in the example above, or exceeding the Neon compute allowance. During a database outage the public catalog remains accessible and verified guests can keep studying. An already verified account can keep working from its cache and outbox in the open tab. On a fresh load that cannot verify a session, Fieldbook keeps the catalog readable and pauses access to learning records and progress writes until verification succeeds.

### Internal (Podman)

**Image.** A multi-stage `Containerfile`:
1. `npm ci` and `npm run build`.
2. Prune to production dependencies.
3. The runtime stage copies `dist/`, `server/`, `shared/` and `node_modules`.

It runs as a non-root UID, `EXPOSE 8080`, with `CMD ["node", "server/entry/node.ts"]` and a `HEALTHCHECK` using `node -e "fetch('http://127.0.0.1:8080/healthz')…"`, because the image has no curl. Build multi-architecture images with `podman build --platform linux/amd64,linux/arm64 --manifest fieldbook:<ver> .`. That needs `qemu-user-static`, or use `podman farm build` with native nodes. It has no external runtime fetches: fonts and KaTeX are bundled, and the only outbound traffic goes to the configured IdP.

**`compose.yaml`.** The file uses only Compose-spec features and has these services:
- `db`: `postgres:17` with named volume `fieldbook-db` and a `pg_isready` health check.
- `app`: `MIGRATE_ON_START=true` for the local Compose profile. The database must pass its TCP health check before Compose starts the app. Startup migration failures log a redacted error code. The app publishes `127.0.0.1:8080:8080`.
- `keycloak` (optional, `profiles: [idp]`): has its own database. Keycloak handles LDAP and AD federation and exposes OIDC to Fieldbook.

Secrets come from `secrets:` files or `podman secret`.

**Quadlet** (`deploy/quadlet/`):
- `fieldbook.network`
- `fieldbook-db.volume`
- `fieldbook-db.container` with `Volume=fieldbook-db.volume:/var/lib/postgresql/data`, `HealthCmd=` and `Secret=`
- `fieldbook.container` with `After=` and `Requires=fieldbook-db.service`, `Network=fieldbook.network`, `Secret=`, `HealthCmd=`, `Restart=on-failure`, and optional `AutoUpdate=registry`

Rootless units go in `~/.config/containers/systemd/`, with `loginctl enable-linger <user>`.

**SELinux and rootless operation.**
- Named volumes need no relabeling.
- Any bind mount, such as backup directories or secrets files, uses `:Z` (private) or `:z` (shared).
- Never disable SELinux or use `--privileged`. Keep SELinux labeling enabled.
- The database container runs under the default rootless user namespace.
- Document `subuid`/`subgid` prerequisites and `podman unshare chown` for bind mounts.

**Edge.** The app listens on plain HTTP on loopback or the Podman network. The corporate reverse proxy terminates TLS. Set `PUBLIC_ORIGIN` to the HTTPS origin and `TRUST_PROXY_HEADER`, and pass `NODE_EXTRA_CA_CERTS` for the internal CA.

**Backup and restore.**
- Back up with `podman exec fieldbook-db pg_dump -Fc -U fieldbook fieldbook > backup-$(date +%F).dump`. An optional `.timer` unit can schedule it.
- Restore with `pg_restore --clean --if-exists` into a stopped-app database.
- Verify a restore by running `/healthz` and a snapshot read.

**Disconnected installs.** Export with `podman save --format oci-archive` and import with `podman load`. Mirror images through `registries.conf` to approved registries. Run Keycloak locally for identity, set `AUTH_PROVIDERS=oidc` and `GUEST_ACCESS` according to policy. The deployment has no Cloudflare, Neon or Google dependency.

**Isolation.** The public and internal deployments have separate databases, secrets, IdP clients, administrators and paths, and share no runtime connections. Only path definitions move between them, through export and import of curated JSON that has no user data.

## Migrations

1. Generate the Better Auth schema into `server/db/schema/auth.ts` with its CLI and review it.
2. Run `drizzle-kit generate`, which emits SQL into `server/db/migrations/`. Commit both and never edit applied migrations.
3. `cli/migrate.ts` applies the migrations under `pg_advisory_lock(hashtext('fieldbook-migrate'))`.
4. Workers never run migrations. CI runs them before deploy. Node runs them through `MIGRATE_ON_START` or the one-shot `podman run … node server/cli/migrate.ts`.
5. Migrations are expand then contract across releases.
6. Tests apply all migrations to an empty PostgreSQL 17 database and compare the result with `drizzle-kit check`.

## Work breakdown

Contracts land first on the integration branch. These files are owned by the orchestrator, and other packages change them only through it: `shared/contracts/*`, `server/db/schema/*`, `shared/catalog-index.ts` and the catalog-index generator. After that, the packages below run in separate worktrees.

| # | Package | Owner | Depends on | Acceptance criteria |
| --- | --- | --- | --- | --- |
| C0 | Contracts | Codex (orchestrator) | this ADR, security ADR | Zod contracts, Drizzle schema and first migration, catalog index generator and freshness test, `LearningStore` port signature. All are reviewed and merged before branching. |
| B1 | Backend foundation | Codex backend | C0 | `createApp`, config validation, error envelope, `/healthz`, both entrypoints, `Database` port with both adapters, migrate CLI. Integration tests on real PostgreSQL 17. `wrangler dev` with `localConnectionString` passes the same smoke suite. |
| B2 | Identity | Codex backend | B1, security ADR | Google, GitHub and generic OIDC configured from env. Loopback OIDC provider in tests. `app_role` with admin CLI. `requireUser` and `requireAdmin`. `hd` enforcement. Guest gate on Node, including static assets. Tests: unauthorized, forbidden, cross-account and admin-cannot-read-records. |
| B3 | Learning records | Codex backend | B1, B2 | Ops, snapshot, reset, attempts, import, export and delete per the contracts. Property tests for `merge.ts` (commutative, idempotent, epoch-fenced). Concurrent-ops integration test with two connections. Duplicate attempt test. Stale-offline-after-reset test. |
| F1 | Learning store and sync client | Codex frontend | C0, B3 contract | `GuestStore` keeps existing behavior, and the existing static Playwright suite passes unchanged. `AccountStore` with outbox and backoff. Sign-out and switch isolation. Guest import confirmation. File export and import. |
| F2 | Account UI and My Learning | Codex frontend | design spec, F1 | Matches the design spec. Playwright cross-device test with two contexts. Themes, viewports and keyboard. |
| P1 | Paths backend, seeds, recommendations | Codex backend | B2, C0 | Path CRUD with version conflicts, publish and archive, duplicate, import and export, suggestions, seed CLI idempotency test. `recommend.ts` golden tests including cyclic preparation. |
| P2 | Path learner and editor UI | Codex frontend | design spec, P1, F1 | Publish in an admin context, then visible in a learner context without redeploy. Drag-and-drop and keyboard reordering. Stale-edit conflict UI. Unavailable-course surfacing. |
| P3 | Seed path curation | Claude curriculum, Codex review | C0 | Five or six paths over real IDs with rationale per sequence, recorded in the roadmap. |
| D1 | Podman deployment | Codex infra | B1 | Containerfile, Compose, Quadlet, backup and restore scripts. Evidence recorded separately for macOS Podman Machine and Linux rootless with SELinux enforcing, with arch, OS and Podman version. |
| D2 | Public deployment | Codex infra | B1 | `wrangler.jsonc`, GitHub Actions, Neon and Hyperdrive runbook. **Measured Workers CPU per route on the real platform**, gated on maintainer authorization. |
| R | Review and acceptance | Claude and Codex | all | Brief §17 end-to-end scenario, security review, design review, documentation updates (README, development guide, glossary terms for *learning path*, *course completion* and *reset*). |

## Validation gates and open risks

1. **Workers CPU (D2).** If p95 for `get-session`, snapshot or ops exceeds 10 ms on Free, reduce unnecessary auth initialization and database traffic. Keep the cookie cache off for immediate revocation. If it still exceeds the limit, escalate the USD 5 per month decision to the maintainer.
2. **Hyperdrive per-request pool.** The spike validated it locally only. Verify on the real platform with Neon TLS. If it fails, use the `neon-serverless` adapter fallback.
3. **`podman-compose` feature coverage** for `secrets`, `profiles` and health checks. Pin a tested version and record it.
4. **UBI Node 24 minimal tag** availability on amd64 and arm64.
5. **Better Auth 1.7 churn** (account schema, callback paths). Pin an exact version and require the upgrade guide to be followed for minors.
6. **Clock skew** affects only same-lesson conflicts, and the 30-day clamp bounds it. Accepted.

## Consequences

- The static catalog, routes, storage keys and course authoring workflow are unchanged. Guests see no difference.
- Adding a course still means one manifest and one registry line. The catalog index regenerates at build.
- The repository gains a TypeScript server, a PostgreSQL dependency for account features, and a second test suite that needs PostgreSQL. Static-only contributors can still run `npm test`, `npm run build` and the existing Playwright suite without a database.
- Administrators curate paths but cannot see learning data. Fieldbook has no reporting surface.

## Sources (accessed 2026-12-04)

- Cloudflare Workers [limits](https://developers.cloudflare.com/workers/platform/limits/), [pricing](https://developers.cloudflare.com/workers/platform/pricing/), [static assets](https://developers.cloudflare.com/workers/static-assets/), [SPA routing and `run_worker_first`](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)
- Cloudflare Hyperdrive [pricing](https://developers.cloudflare.com/hyperdrive/platform/pricing/), [limits](https://developers.cloudflare.com/hyperdrive/platform/limits/), [connect to PostgreSQL](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/), [Neon](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/neon/), [query caching](https://developers.cloudflare.com/hyperdrive/concepts/query-caching/)
- Neon [plans](https://neon.com/docs/introduction/plans), [Free plan limits FAQ](https://neon.com/faqs/free-plan-limits-and-quotas), [choosing a connection method](https://neon.com/docs/connect/choose-connection), [Drizzle guide](https://neon.com/docs/guides/drizzle)
- Better Auth [Cloudflare guide](https://better-auth.com/docs/guides/cloudflare), [1.7 upgrade guide](https://better-auth.com/docs/guides/1-7-upgrade-guide), [2026-11-03 security release](https://better-auth.com/blog/security-release-2026-11-03), [Generic OAuth](https://better-auth.com/docs/plugins/generic-oauth), [SSO](https://better-auth.com/docs/plugins/sso), [admin plugin](https://better-auth.com/docs/plugins/admin), [session management](https://better-auth.com/docs/concepts/session-management), [rate limit](https://better-auth.com/docs/concepts/rate-limit), [options](https://better-auth.com/docs/reference/options)
- Hono [Node.js](https://hono.dev/docs/getting-started/nodejs), [Web Standards](https://hono.dev/docs/concepts/web-standard)
- Drizzle [Neon and PostgreSQL drivers](https://orm.drizzle.team/docs/get-started/neon-new)
- Google [OpenID Connect `hd` claim](https://developers.google.com/identity/openid-connect/openid-connect)
- Podman [podman-compose](https://docs.podman.io/en/latest/markdown/podman-compose.1.html), [Quadlet units](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html), [podman build multi-platform](https://docs.podman.io/en/latest/markdown/podman-build.1.html), [podman farm build](https://docs.podman.io/en/latest/markdown/podman-farm-build.1.html)
- podman-compose [license](https://github.com/containers/podman-compose/blob/main/LICENSE)
- Keycloak [repository and license](https://github.com/keycloak/keycloak), [container guide](https://www.keycloak.org/getting-started/getting-started-docker)
- npm registry versions and licenses: `better-auth` 1.7.29, `hono` 4.13.23, `@hono/node-server` 2.1.11, `drizzle-orm` 0.45.4, `drizzle-kit` 0.31.11, `pg` 8.23.1, `zod` 4.6.7, `wrangler` 4.171.0
