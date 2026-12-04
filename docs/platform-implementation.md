# Account-backed Fieldbook implementation

Integration branch `fieldbook/account-backed-platform` starts at `b6a689c` on `main`. The 34 courses, 692 lessons and 710 indexed assessments at that revision establish the compatibility baseline.

## Work packages

| Package | Owner | Depends on | Acceptance evidence | Status |
| --- | --- | --- | --- | --- |
| Repository baseline | Codex | Existing catalog, app, documentation and tests | Inventory published routes and persistence, run Node, production build and Playwright | Passed, no baseline failures |
| Architecture and contracts | Claude, reviewed by Codex | Repository assessment and official dependency documentation | ADR with runtime and cost tradeoffs, schema, API and synchronization contracts | [Accepted](adr/0002-account-backed-platform.md) |
| Authentication and threat model | Claude, reviewed by Codex | Existing storage and configured provider model | Threat model, authorization and privacy constraints, verification cases | [Implemented](platform-security.md) and independently reviewed. See the findings below |
| Product design | Claude, reviewed by Codex | Existing rendered app, theme and interaction patterns | Implementation specification and responsive, accessible mockups | [Accepted](platform-design/README.md). Interactive mockups, representative captures and regeneration script included |
| Shared contracts and migration | Codex | Reviewed architecture and security | Validated request contracts, deterministic catalog projection and initial migrations | Type check and contract tests passed. Migration applied twice on PostgreSQL 17 |
| Backend and identity | Codex | Reviewed architecture and security contracts | PostgreSQL migration and integration tests, Node and Worker entrypoints, Google and corporate OIDC | Real PostgreSQL identity tests passed, including signed Workspace claims. Node and local Workerd passed HTTP tests with OIDC callbacks and mounted learner routes |
| Learning records | Codex | Database and session contracts | Consent-based guest import, account isolation, concurrent updates, offline retry, reset and assessment history | PostgreSQL transaction and sync tests passed. Chromium observed imported progress from an independent session and separate data after account switching |
| Learner interface | Codex, reviewed by Claude | Design, learning and session contracts | Existing catalog plus sign-in, account preferences, resume, progress and history across viewports and themes | Integrated and exercised in Chromium with the real Node API. Independent review findings addressed below |
| Learning paths and curation | Codex, reviewed by Claude | Design, catalog and account contracts | Published paths, derived progress, saved paths, path editor, suggestions and deterministic recommendations | Five seeds and the complete editor integrated. PostgreSQL and Chromium verified curator publication and learner access without deployment |
| Deployment and operations | Codex | Runtime configuration and migrations | Cloudflare and Neon configuration, rootless Podman, backup and restore, CI, local runbooks | [Manifests and runbook](platform-deployment.md) delivered. Worker dry run, both local asset policies and rootless ARM64 Podman checks passed |
| Regression and independent review | Codex and Claude | Integrated product and deployment | End-to-end acceptance, design and security review, accessible interaction, test and deployment evidence | Independent security, visual and architecture reviews completed. Resolutions and external checks below |

## Baseline

- `npm test` passed all 326 tests and `npm run test:browser` passed all 239 tests. `npm run build` succeeded with existing `lucide-react` module-directive and chunk-size warnings. The build contains 321 files, including a 4.1 MiB entry chunk.
- `src/courses.js` registers manifests and prerequisites. `src/catalog.js` owns indexed navigation and legacy Radar routes and progress migration. `docs/adr/0001-course-navigation-and-learning-records.md` records existing compatibility decisions.
- `fieldbook-course-progress` contains course-scoped lesson IDs and falls back to `radar-fieldbook-progress` for pre-catalog Radar data. `fieldbook-learning-records` holds resume pointers and the latest score per assessment. The reader checks the published assessment revision and question count. Legacy score entries lack timestamps.
- `radar-fieldbook-theme` holds the theme. Security+ practice uses `fieldbook-security-plus-practice-sy0-801-v1` for the latest form summary, with detailed answer review held in the current browser session. These keys also need an explicit account isolation decision.
- `src/app/App.jsx` connects hash routing, responsive navigation and browser-local records. Catalog search, completion display, assessments and lesson resume already use the course registry and learning helpers. It renders an inactive account control in the workspace header.
- The existing release artifact is a static Vite `dist/`. The repository begins without an API, database migrations, deployment manifests or GitHub Actions workflow.
- This ARM64 macOS host has native PostgreSQL 17 and Chromium. The `podman` and `podman-compose` commands are unavailable at baseline.

## Runtime experiment

An isolated Hono endpoint using Better Auth 1.7.29, pg 8.23.1 and Drizzle 0.45.4 bundled with Wrangler 4.171.0 at about 418 KiB compressed. After creating Better Auth's schema in native PostgreSQL 17, Node resolved a guest session and two local Workerd requests each completed a transaction and resolved a guest session. Before migration, Better Auth returned a schema mismatch as expected. The experiment used a request-scoped pool in Workerd and sent no cloud requests.

Chromium signed two independent contexts in through a loopback `oidc-provider` 9.16.0 instance with discovery, PKCE and ID-token verification. Both identities resolved through Workerd and signing out one left the other active. This establishes local driver and OIDC interoperability. Production Google and corporate callbacks, Workers CPU limits, Neon TLS and connection pooling still need validation against deployment configurations.

Prerequisite links include optional cross-references and cycles, such as Radar, RF and Electro-Optical & Infrared. Recommendation traversal needs a visited set and bounded explainable ranking. Seed sequences should reflect course coverage and learner preparation without treating every reference as a hard dependency.

## Integration checks to preserve

- Run the existing static-site Playwright suite against its original entrypoint. Add a separate platform suite against the production-style same-origin server, PostgreSQL and a loopback OIDC provider. Use independent browser contexts for cross-device and cross-account flows.
- Exercise legacy Radar completion, course completion and readiness as separate records. Include an old assessment revision in import and verify that current assessment displays use the current revision while history retains the old result with its revision context.
- Simulate two clients completing different lessons concurrently, retrying the same assessment, and applying a reset before an older offline update arrives. Include a sign-out or account change with an outstanding mutation. A request authenticated after the change must never apply the previous account's payload to the new account.
- Exercise both guest policies at the server. In a guest-disabled deployment, include direct requests for the course assets as well as navigation, published paths and learning records.
- Create and publish a path in the editor and read it in a separate learner context. Edit course ordering, add a course and archive the path. Check that the same existing course completion feeds each path and survives edits. Verify that ordinary users cannot call curator APIs and that curators cannot read another learner's records.
- Validate readiness, migration, restart, persistent data, backup and restore independently of browser functionality. Record operating system, architecture, Podman version and guest context for each container result.

## Integration evidence

- `npm test` passed 367 tests with all PostgreSQL suites enabled on PostgreSQL 17. The static Vite and focused platform fixtures passed 259 Chromium tests. Type checking, the Vite build, the Drizzle migration check, npm dependency audit and Wrangler dry run passed. The Vite build still reports the existing dependency directive and chunk-size warnings.
- Four production-style Chromium scenarios use the actual Node API, PostgreSQL and an independent loopback OIDC issuer. They cover consent-based import, synchronized progress across two browser contexts, account switching, editor creation and reordering, publication without redeployment, derived completion on overlapping paths and rejection of learners by the curator API. Targeted 503 responses exercise loading, retry and safe recovery from a failed session check.
- The runtime smoke suite verified the Node and private Worker signed-in flows and asset gates. The public Worker check also exercised the selective asset routing used by the production template, the static content security policy, public path browsing and the unauthenticated account API response. Wrangler used a local PostgreSQL connection, with no hosted Neon or Hyperdrive service involved.
- Rootless Podman 6.2.1 and `podman-compose` 1.6.0 on an ARM64 Linux VM managed by Podman Machine on macOS built and ran the app with PostgreSQL. Checks covered health, nonroot UID, migrations, network access, seed idempotency, database restart, persistence and custom-format dump and restore. A separate internal profile confirmed the guest asset gate and persisted its own path data. The validation used no Docker daemon or Podman Docker socket helper.
- The initial migration creates identity, session, role, learning, path, audit and rate-limit tables. The second migration adds receipt expiry indexing. Both run under a PostgreSQL advisory lock and are checked in with Drizzle metadata. Production deployments apply migrations separately with an authorized schema owner.

## Independent security review

Claude reviewed the backend, shared contracts, browser learning storage and deployment configuration at `63ce25f`. The review reported zero critical or high-severity findings. The resolutions are in `77c604d`.

| Finding | Resolution |
| --- | --- |
| Internal proxy clients shared a sign-in limiter bucket | Document the proxy-overwritten `x-real-ip` configuration and expose `TRUST_PROXY_HEADER` in the sample environment |
| Account activity could grow receipt and attempt storage without bound | Cap daily operations and stored attempts, keep a 30-day offline window, and delete receipts after 31 days. Verify growth limits and replay behavior in PostgreSQL |
| Some corporate providers omit `email_verified` | Keep verified emails as the default. Allow an explicit opt-in for a configured corporate issuer with operator-controlled email. Exercise absent-claim handling with the OIDC fixture |
| Static Worker policy, data retention and Podman defaults diverged from the runbook | Align static CSP, restrict the public Worker to guest-enabled operation, audit progress resets, schedule retention cleanup, and harden app containers. Document separate migration ownership |

## Independent visual review

Claude compared the shipped interface and Playwright evidence at `846bf7f` with the approved design and reviewed the tests for keyboard navigation, focus and mobile layout. The review confirmed the dashboard hierarchy, path progress sequence, mobile import sheet and curator editor. The integrated changes after review:

- Inset the learner navigation, preserve the navigation shell on optional sign-in, and share the progress-aware path card between the catalog and paths index.
- Use the same searchable course picker in the curator editor and learner suggestion form. Keep the desktop form sections together and explain the empty ordered list.
- Preserve curator table alignment, stack banner actions on phones and keep path card metadata together. Use a stable practice history link when there are zero attempts.

The curator sidebar links to Suggestions without a count. The account screen labels the active provider generically when several providers are configured. Device-local theme, button-based ordering in the learner suggestion form and the account import preview are documented in the [design handoff](platform-design/README.md). Independent visual review did not measure contrast or verify 200% zoom, populated practice history, or every conflict and sync state. Existing browser tests cover paginated practice history, suggestion review, stale edits and account interactions.

Regenerate the rendered evidence with the [browser suite](../platform-test/platform.browser.spec.mjs). Build first, point `PLATFORM_BROWSER_DATABASE_URL` at a fresh test database, and run `FIELDBOOK_CAPTURE_PLATFORM=1 npm run test:browser:platform`. Captures go to `platform-test-results/evidence/` and cover 390, 820 and 1440 pixels in both themes.

## Independent architecture review

Claude reviewed the runtime and operating procedures at `846bf7f`. The app keeps account and guest progress private when a fresh page cannot verify the session. A recovery test confirms that a failed verification leaves guest records untouched and that retry restores the authenticated session. PostgreSQL readiness now gates Compose startup, Node runs retention cleanup on startup as well as daily, and the [deployment runbook](platform-deployment.md) gives one-shot Quadlet migration, least-privilege grants and public backup and restore procedures. A compatibility fixture protects the published curriculum IDs. Detecting a newer catalog in an already open browser tab remains a possible improvement.

## External acceptance

Production Google and corporate OIDC callbacks, hosted Hyperdrive and Neon measurements, a native Linux Quadlet and SELinux installation, and AMD64 execution require their corresponding infrastructure. Public and internal deployment instructions, credential requirements, backup and rollback, and the initial hosting estimate are in the [deployment runbook](platform-deployment.md). This branch has no live deployment or pull request.
